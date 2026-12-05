import { FormEvent, useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Scale, Send, Square, User } from 'lucide-react';
import { AssistantMessage } from '../types/legal';
import { FormattedLegalText } from './FormattedLegalText';

const SUGGESTED_QUESTIONS = [
  'Что входит в статью 12.8 УК Orlando с учётом поправки ACT.311?',
  'Что регулирует статья 17.1 Процессуального кодекса Orlando?',
  'Какие штрафы предусмотрены Этическим кодексом Orlando?',
  'Что определяет Приложение к УК о закрытых и охраняемых территориях?',
];

export function AiAssistantView() {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const stopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    const timestamp = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp,
    };

    const assistantId = `assistant-${Date.now() + 1}`;
    const placeholderAssistantMsg: AssistantMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      timestamp,
    };

    const historyForApi = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistantMsg]);
    setInput('');
    setErrorMessage(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyForApi }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('application/json')) {
        const data = (await response.json()) as { reply?: string; error?: string };
        if (!response.ok) {
          throw new Error(
            data.error || `Ошибка сервера (${response.status}). Попробуйте позже.`
          );
        }
        if (data.reply) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: data.reply! } : m))
          );
          return;
        }
      }

      if (!response.body) {
        throw new Error('Сервер не вернул поток данных.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const event of events) {
          const lines = event.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const payload = line.slice(6).trim();
            if (payload === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(payload) as {
                chunk?: string;
                error?: string;
              };
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.chunk) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, text: m.text + parsed.chunk } : m
                  )
                );
              }
            } catch (parseErr) {
              if (
                parseErr instanceof Error &&
                !parseErr.message.includes('JSON')
              ) {
                throw parseErr;
              }
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const msg =
        err instanceof Error
          ? err.message
          : 'Не удалось связаться с сервером ассистента.';
      setErrorMessage(msg);
      // Remove empty assistant placeholder on error
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantId && m.text.trim() === ''))
      );
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col px-4 py-6 sm:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Сервер Orlando · Быстрая консультация по проверенной базе
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            ИИ-помощник по законам Orlando
          </h1>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              stopStreaming();
              setMessages([]);
              setErrorMessage(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Новый диалог</span>
          </button>
        )}
      </div>

      {/* Chat Viewport */}
      <div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-5 py-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Вопросы по законодательству штата Сан-Андреас
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Задайте вопрос по кодексам, статьям УК/ПК/ПГО, полномочиям госструктур или
                процедуре задержания. Ответы приходят в реальном времени по потоку, без
                выдуманных статей и лишнего ожидания.
              </p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Примеры запросов
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendQuestion(q)}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-800 transition-colors hover:border-blue-600/60 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-800/70"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            const isActiveStreamTarget =
              !isUser && isStreaming && index === messages.length - 1;

            return (
              <div
                key={msg.id}
                className={
                  isUser ? 'flex justify-end' : 'flex justify-start'
                }
              >
                <div
                  className={
                    isUser
                      ? 'max-w-[85%] rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/30'
                      : 'w-full rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900'
                  }
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                      {isUser ? (
                        <User className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Scale className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                      )}
                      <span>
                        {isUser ? 'Ваш вопрос' : 'Юридический помощник Orlando'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono">{msg.timestamp}</span>
                      {!isUser && msg.text.trim().length > 0 && !isActiveStreamTarget && (
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              <span>Скопировано</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Копировать</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3">
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                        {msg.text}
                      </p>
                    ) : msg.text.length > 0 ? (
                      <FormattedLegalText text={msg.text} />
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Подбираю нормы Orlando...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 flex items-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendQuestion(input);
            }
          }}
          placeholder="Спросите про статью, порядок задержания, ордера или полномочия ведомства..."
          aria-label="Вопрос ИИ-помощнику"
          className="min-h-[52px] flex-1 resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={stopStreaming}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Остановить</span>
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Send className="h-4 w-4" />
            <span>Спросить</span>
          </button>
        )}
      </form>
    </div>
  );
}
