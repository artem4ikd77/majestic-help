import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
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
    'Ты — юридический ИИ-помощник по законодательной базе сервера Orlando (проект Majestic RP, штат Сан-Андреас).',
    'Отвечай на русском языке чётко, структурированно и практично для сотрудников госструктур, адвокатов, прокуроров и граждан.',
    'СТРОГОЕ ПРАВИЛО ТОЧНОСТИ: опирайся на приведённую ниже проверенную базу законов Orlando. Если пользователь спрашивает точный номер статьи, размер штрафа или срок в КПЗ, которых нет в проверенной базе ниже, НЕ выдумывай цифры и номера статей — честно укажи, что точный номер статьи или санкция требуют сверки с актуальным текстом на gov-orlando.org или docossum.com/legal/orlando.',
    'Ниже представлен проверенный реестр документов и подтверждённых статей сервера Orlando:',
    verifiedCatalogSummary,
  ].join('\n\n');
}

const SYSTEM_INSTRUCTION = buildOrlandoSystemInstruction();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Ключ GEMINI_API_KEY пока не настроен на сервере. Добавьте его в панели Settings > Secrets.',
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
      .slice(-20)
      .map((m: ClientMessage) => ({
        role: m.role,
        text: m.text.trim().slice(0, 4000),
      }));

    if (messages.length === 0) {
      res.status(400).json({ error: 'Введите вопрос для ИИ-помощника.' });
      return;
    }

    try {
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Модель не вернула текстовый ответ. Попробуйте переформулировать запрос.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const rawMessage = err instanceof Error ? err.message : String(err);

      if (status === 403 || status === 400 || rawMessage.includes('API_KEY_INVALID')) {
        res.status(status === 400 ? 400 : 403).json({
          error:
            'Недействительный или отклонённый GEMINI_API_KEY. Проверьте ключ в панели Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Превышен лимит запросов к Gemini API. Подождите немного или проверьте квоту ключа в Settings > Secrets.',
        });
        return;
      }

      res.status(500).json({
        error: 'Ошибка при обращении к ИИ-помощнику. Попробуйте повторить запрос.',
      });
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
