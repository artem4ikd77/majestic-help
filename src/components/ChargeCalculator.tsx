import { useMemo, useState } from 'react';
import { Check, Copy, Plus, Search, Trash2 } from 'lucide-react';
import { ChargeItem, LawDocument } from '../types/legal';

interface ChargeCalculatorProps {
  laws: LawDocument[];
  selectedCharges: ChargeItem[];
  onToggleCharge: (item: ChargeItem) => void;
  onClearCharges: () => void;
  onOpenArticle: (lawId: string, articleId: string) => void;
}

export function ChargeCalculator({
  laws,
  selectedCharges,
  onToggleCharge,
  onClearCharges,
  onOpenArticle,
}: ChargeCalculatorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sumTerms, setSumTerms] = useState(true);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const allSanctionedArticles = useMemo(() => {
    const items: ChargeItem[] = [];
    for (const law of laws) {
      for (const ch of law.chapters) {
        for (const art of ch.articles) {
          if (art.penalty) {
            items.push({
              lawId: law.id,
              lawShortName: law.shortName,
              articleId: art.id,
              articleNumber: art.number,
              articleTitle: art.title,
              penalty: art.penalty,
            });
          }
        }
      }
    }
    return items;
  }, [laws]);

  const filteredAvailable = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allSanctionedArticles;
    return allSanctionedArticles.filter(
      (item) =>
        item.articleNumber.toLowerCase().includes(q) ||
        item.articleTitle.toLowerCase().includes(q) ||
        item.lawShortName.toLowerCase().includes(q)
    );
  }, [allSanctionedArticles, searchQuery]);

  const totals = useMemo(() => {
    let maxStars = 0;
    let totalMonths = 0;
    let maxMonths = 0;
    let totalFine = 0;
    let bailDenied = false;
    let maxBail = 0;
    let criminalRecord = false;

    for (const item of selectedCharges) {
      const p = item.penalty;
      if (p.stars && p.stars > maxStars) maxStars = p.stars;
      if (p.prisonMonths) {
        totalMonths += p.prisonMonths;
        if (p.prisonMonths > maxMonths) maxMonths = p.prisonMonths;
      }
      if (p.fine) totalFine += p.fine;
      if (p.bailAllowed === false) bailDenied = true;
      if (p.bailAllowed && p.bailAmount && p.bailAmount > maxBail) {
        maxBail = p.bailAmount;
      }
      if (p.criminalRecord) criminalRecord = true;
    }

    const finalMonths = sumTerms ? Math.min(totalMonths, 50) : maxMonths;
    const bailPossible =
      selectedCharges.length > 0 && !bailDenied && finalMonths > 0 && maxBail > 0;

    return {
      maxStars,
      finalMonths,
      totalFine,
      bailPossible,
      bailAmount: bailPossible ? maxBail : 0,
      criminalRecord,
    };
  }, [selectedCharges, sumTerms]);

  const handleCopySummary = async () => {
    if (selectedCharges.length === 0) return;
    const codesList = selectedCharges
      .map((c) => `${c.articleNumber} (${c.lawShortName})`)
      .join(', ');
    const summary = `Статьи: ${codesList} | Розыск: ${totals.maxStars}★ | Срок: ${totals.finalMonths} мес. | Штраф: $${totals.totalFine.toLocaleString('en-US')} | Залог: ${
      totals.bailPossible
        ? `$${totals.bailAmount.toLocaleString('en-US')}`
        : 'Запрещён'
    }`;

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Приложение №1 к Уголовному кодексу · DataBase
        </div>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Калькулятор статей, сроков и штрафов
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Выбирайте вменяемые статьи для расчёта приоритета розыска, срока в ФТ/КПЗ, общей суммы
          штрафа и допустимости выхода под залог.
        </p>
      </div>

      {/* Summary KPI Row */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Приоритет розыска</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
            {totals.maxStars} ★
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Срок (макс. 50 мес.)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
            {totals.finalMonths} мес.
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Общий штраф</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">
            ${totals.totalFine.toLocaleString('en-US')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Выход под залог</div>
          <div
            className={`mt-1 font-mono text-lg font-bold ${
              selectedCharges.length === 0
                ? 'text-slate-400'
                : totals.bailPossible
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-700 dark:text-red-400'
            }`}
          >
            {selectedCharges.length === 0
              ? '—'
              : totals.bailPossible
                ? `$${totals.bailAmount.toLocaleString('en-US')}`
                : 'Запрещён'}
          </div>
        </div>
      </div>

      {/* Main Two-Column Calculator Workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Selected Charges */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Вменяемые статьи ({selectedCharges.length})
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSumTerms((prev) => !prev)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                {sumTerms ? 'Сложение сроков: вкл' : 'Макс. статья'}
              </button>
              {selectedCharges.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCharges}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-slate-800 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  Очистить
                </button>
              )}
            </div>
          </div>

          {selectedCharges.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Список вменяемых статей пуст. Выберите статьи справа или нажмите «В расчёт» при
                чтении УК, АК или ДК.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
              {selectedCharges.map((item) => (
                <div
                  key={item.articleId}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenArticle(item.lawId, item.articleId)}
                    className="min-w-0 text-left hover:underline"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {item.articleNumber}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.lawShortName}
                      </span>
                    </div>
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.articleTitle}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {item.penalty.stars ? `${item.penalty.stars}★ · ` : ''}
                      {item.penalty.prisonMonths ? `${item.penalty.prisonMonths} мес. · ` : ''}
                      ${(item.penalty.fine || 0).toLocaleString('en-US')}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleCharge(item)}
                    aria-label={`Удалить ${item.articleNumber}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedCharges.length > 0 && (
            <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Судимость (DataBase):</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {totals.criminalRecord ? 'Да, оформляется' : 'Нет'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Сводка скопирована для DataBase</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Скопировать сводку для DataBase</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right: Quick Picker */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Добавить статью из УК, АК или ДК
            </h2>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Номер или название (напр. 17.1, 12.8, угон, штраф)..."
              aria-label="Поиск статей для калькулятора"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="max-h-[460px] overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
            {filteredAvailable.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Подходящие статьи не найдены.
              </div>
            ) : (
              filteredAvailable.map((item) => {
                const isSelected = selectedCharges.some(
                  (c) => c.articleId === item.articleId
                );
                return (
                  <button
                    key={item.articleId}
                    type="button"
                    onClick={() => onToggleCharge(item)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                          {item.articleNumber}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {item.lawShortName}
                        </span>
                      </div>
                      <div className="truncate text-sm text-slate-900 dark:text-slate-100">
                        {item.articleTitle}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        ${(item.penalty.fine || 0).toLocaleString('en-US')}
                      </span>
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
