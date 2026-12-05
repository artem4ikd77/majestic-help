import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { ALL_ORLANDO_LAWS } from './src/data/chartersData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface ClientMessage {
  role: 'user' | 'assistant';
  text: string;
}

function buildOrlandoSystemInstruction(): string {
  const verifiedCatalogSummary = ALL_ORLANDO_LAWS.map((law) => {
    const verifiedArticles = law.chapters
      .flatMap((ch) => ch.articles)
      .filter((art) => art.verifiedSource)
      .map(
        (art) =>
          `  - ${art.number} (${art.title}): ${art.content.join(' ')}${
            art.note ? ` [${art.note}]` : ''
          }`
      )
      .join('\n');

    return `• ${law.title} (${law.shortName})${
      verifiedArticles ? `\n${verifiedArticles}` : ''
    }`;
  }).join('\n');

  return [
    'Ты — быстрый и точный юридический ИИ-помощник по законодательной базе сервера Orlando (Majestic RP, штат Сан-Андреас).',
    'Отвечай на русском языке лаконично, структурированно и удобно для чтения: используй короткие абзацы, подзаголовки (###), списки и выделяй ключевые нормы и статьи жирным шрифтом.',
    'СТРОГОЕ ПРАВИЛО ТОЧНОСТИ: опирайся на проверенную базу Orlando ниже. Если в ней нет точного номера статьи, суммы штрафа или срока КПЗ, не придумывай цифры — честно укажи, что точные санкции нужно сверить на gov-orlando.org или docossum.com/legal/orlando.',
    'Проверенный реестр Orlando:',
    verifiedCatalogSummary,
  ].join('\n\n');
}

const SYSTEM_INSTRUCTION = buildOrlandoSystemInstruction();

function mapGeminiError(err: unknown): { status: number; message: string } {
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: number }).status)
      : 500;
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (status === 403 || status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: status === 400 ? 400 : 403,
      message:
        'Недействительный или отклонённый GEMINI_API_KEY. Проверьте ключ в настройках окружения.',
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Превышен лимит запросов к Gemini API. Подождите немного или проверьте квоту ключа.',
    };
  }

  return {
    status: 500,
    message: 'Ошибка при обращении к ИИ-помощнику. Попробуйте повторить запрос.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Ключ GEMINI_API_KEY пока не настроен на сервере. Добавьте его в панели Settings > Secrets (или в Environment Variables на Render).',
      });
      return;
    }

    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages: ClientMessage[] = rawMessages
      .filter(
        (m: unknown): m is ClientMessage =>
          typeof m === 'object' &&
          m !== null &&
          ((m as ClientMessage).role === 'user' ||
            (m as ClientMessage).role === 'assistant') &&
          typeof (m as ClientMessage).text === 'string' &&
          (m as ClientMessage).text.trim().length > 0
      )
      .slice(-14)
      .map((m: ClientMessage) => ({
        role: m.role,
        text: m.text.trim().slice(0, 4000),
      }));

    if (messages.length === 0) {
      res.status(400).json({ error: 'Введите вопрос для ИИ-помощника.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    try {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      let emittedAny = false;
      for await (const chunk of stream) {
        const piece = chunk.text;
        if (piece) {
          emittedAny = true;
          res.write(`data: ${JSON.stringify({ chunk: piece })}\n\n`);
        }
      }

      if (!emittedAny) {
        res.write(
          `data: ${JSON.stringify({
            error: 'Модель не вернула текстовый ответ. Попробуйте переформулировать запрос.',
          })}\n\n`
        );
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err: unknown) {
      const mapped = mapGeminiError(err);
      if (!res.headersSent) {
        res.status(mapped.status).json({ error: mapped.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      }
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Orlando Legal server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
