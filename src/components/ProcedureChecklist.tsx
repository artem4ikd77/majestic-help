import { useEffect, useState } from 'react';
import { Check, Copy, Pause, Play, RotateCcw } from 'lucide-react';
import { DETENTION_STAGES, MIRANDA_TEXT } from '../data/chartersData';

interface ProcedureChecklistProps {
  onOpenProceduralCode: () => void;
}

export function ProcedureChecklist({ onOpenProceduralCode }: ProcedureChecklistProps) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [copiedMiranda, setCopiedMiranda] = useState(false);

  // Practical RP timer for lawyer response (5m) / arrival (10m) / phone call (5m)
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState<string>('Таймер не запущен');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const startTimer = (minutes: number, label: string) => {
    setSecondsLeft(minutes * 60);
    setTimerLabel(label);
    setTimerRunning(true);
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleCopyMiranda = async () => {
    try {
      await navigator.clipboard.writeText(MIRANDA_TEXT);
      setCopiedMiranda(true);
      window.setTimeout(() => setCopiedMiranda(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Процессуальный кодекс · Глава II · ст. 17–18 ПК
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Порядок задержания и правило Миранды
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenProceduralCode}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Открыть Процессуальный кодекс
        </button>
      </div>

      {/* Miranda & Lawyer Timers */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Текст правила Миранды
            </h2>
            <button
              type="button"
              onClick={handleCopyMiranda}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {copiedMiranda ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Скопировать текст</span>
                </>
              )}
            </button>
          </div>
          <blockquote className="mt-3 rounded-md bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            «{MIRANDA_TEXT}»
          </blockquote>
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Необходимо получить прямой ответ задержанного. При отрицательном ответе права
            зачитываются повторно (не более 2 раз).
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Процессуальный таймер
            </div>
            <div className="mt-1 font-mono text-3xl font-bold text-slate-900 dark:text-white">
              {formatTime(secondsLeft)}
            </div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">{timerLabel}</div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => startTimer(5, 'Ожидание ответа адвоката (5 мин)')}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                5 мин · Ответ / Звонок
              </button>
              <button
                type="button"
                onClick={() => startTimer(10, 'Ожидание прибытия адвоката (10 мин)')}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                10 мин · Прибытие
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={secondsLeft === 0}
                onClick={() => setTimerRunning((prev) => !prev)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{timerRunning ? 'Пауза' : 'Продолжить'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(0);
                  setTimerLabel('Таймер сброшен');
                }}
                aria-label="Сбросить таймер"
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 10 Detention Stages */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Чек-лист этапов задержания ({completedSteps.length}/{DETENTION_STAGES.length})
          </h2>
          {completedSteps.length > 0 && (
            <button
              type="button"
              onClick={() => setCompletedSteps([])}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Сбросить отметки
            </button>
          )}
        </div>

        <div className="mt-3 space-y-2.5">
          {DETENTION_STAGES.map((stage) => {
            const done = completedSteps.includes(stage.id);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => toggleStep(stage.id)}
                className={`flex w-full items-start gap-3.5 rounded-lg border p-4 text-left transition-colors ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                    done
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : stage.step}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        done
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {stage.title}
                    </span>
                    <span className="font-mono text-xs text-blue-700 dark:text-blue-400">
                      {stage.legalBasis}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {stage.requirement}
                  </p>
                  {stage.criticalNote && (
                    <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
                      Важно: {stage.criticalNote}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
