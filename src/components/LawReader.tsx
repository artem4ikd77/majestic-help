import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Plus,
  Search,
} from 'lucide-react';
import { ChargeItem, LawArticle, LawCategory, LawDocument } from '../types/legal';

interface LawReaderProps {
  law: LawDocument;
  highlightedArticleId: string | null;
  onSelectArticle: (articleId: string) => void;
  onBackToCatalog: () => void;
  bookmarkedIds: string[];
  onToggleBookmark: (articleId: string) => void;
  selectedChargeIds: string[];
  onToggleCharge: (item: ChargeItem) => void;
}

const CATEGORY_TEXT: Record<LawCategory, string> = {
  codes: 'Кодексы',
  constitutional: 'Конституционные законы',
  laws: 'Законы штата',
  charters: 'Уставы ведомств',
};

export function LawReader({
  law,
  highlightedArticleId,
  onSelectArticle,
  onBackToCatalog,
  bookmarkedIds,
  onToggleBookmark,
  selectedChargeIds,
  onToggleCharge,
}: LawReaderProps) {
  const [activeChapterId, setActiveChapterId] = useState<string>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Reset chapter filter when law changes, unless a specific article is targeted
  useEffect(() => {
    setActiveChapterId('all');
    setLocalSearch('');
  }, [law.id]);

  // Scroll smoothly to highlighted article when opened from search or quick links
  useEffect(() => {
    if (!highlightedArticleId) return;
    setActiveChapterId('all');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`article-${highlightedArticleId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedArticleId, law.id]);

  const visibleChapters = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return law.chapters
      .filter((ch) => activeChapterId === 'all' || ch.id === activeChapterId)
      .map((ch) => {
        if (!q) return ch;
        const filteredArticles = ch.articles.filter(
          (art) =>
            art.number.toLowerCase().includes(q) ||
            art.title.toLowerCase().includes(q) ||
            art.content.some((p) => p.toLowerCase().includes(q)) ||
            (art.note && art.note.toLowerCase().includes(q))
        );
        return { ...ch, articles: filteredArticles };
      })
      .filter((ch) => ch.articles.length > 0);
  }, [law.chapters, activeChapterId, localSearch]);

  const totalArticles = useMemo(
    () => law.chapters.reduce((sum, ch) => sum + ch.articles.length, 0),
    [law.chapters]
  );

  const handleCopyArticle = async (article: LawArticle) => {
    const text = `${article.number} (${law.shortName}) — ${article.title}\n${article.content.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-8">
      {/* Contextual Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Все законы</span>
        </button>
        <span aria-hidden="true">/</span>
        <span>{CATEGORY_TEXT[law.category]}</span>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium dark:text-slate-200">{law.shortName}</span>
      </div>

      {/* Document Header */}
      <header className="mt-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white text-balance">
          {law.title}
        </h1>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{law.authority}</span>
          <span aria-hidden="true">·</span>
          <span>{law.updatedAt}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{law.chapters.length} гл.</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{totalArticles} ст.</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {law.summary}
        </p>

        {/* Chapter Filter & In-Document Search */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveChapterId('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeChapterId === 'all'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Все главы
            </button>
            {law.chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapterId(ch.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeChapterId === ch.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {ch.number}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Поиск внутри закона..."
              aria-label="Поиск внутри закона"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </header>

      {/* Chapters & Clickable Articles */}
      <div className="mt-7 space-y-8">
        {visibleChapters.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Статьи по запросу «{localSearch}» не найдены.
            </p>
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                setActiveChapterId('all');
              }}
              className="mt-3 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600"
            >
              Показать все статьи
            </button>
          </div>
        ) : (
          visibleChapters.map((chapter) => (
            <section key={chapter.id} aria-labelledby={`heading-${chapter.id}`}>
              <div className="mb-3 flex items-baseline gap-2.5 border-b border-slate-200 pb-2 dark:border-slate-800">
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {chapter.number}
                </span>
                <h2
                  id={`heading-${chapter.id}`}
                  className="font-display text-lg font-semibold text-slate-900 dark:text-white"
                >
                  {chapter.title}
                </h2>
              </div>

              <div className="space-y-3">
                {chapter.articles.map((article) => {
                  const isHighlighted = highlightedArticleId === article.id;
                  const isBookmarked = bookmarkedIds.includes(article.id);
                  const isInCalculator = selectedChargeIds.includes(article.id);
                  const isCopied = copiedId === article.id;

                  return (
                    <article
                      key={article.id}
                      id={`article-${article.id}`}
                      onClick={() => onSelectArticle(article.id)}
                      className={`cursor-pointer rounded-lg border p-4 transition-colors ${
                        isHighlighted
                          ? 'border-blue-600 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/25'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                              {article.number}
                            </span>
                            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                              {article.title}
                            </h3>
                          </div>

                          {/* Clean unboxed penalty metadata line */}
                          {article.penalty && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-600 dark:text-slate-300">
                              {typeof article.penalty.stars === 'number' && (
                                <span
                                  className={
                                    article.penalty.stars >= 4
                                      ? 'font-semibold text-red-700 dark:text-red-400'
                                      : 'font-semibold text-amber-700 dark:text-amber-400'
                                  }
                                >
                                  Розыск: {article.penalty.stars}★
                                </span>
                              )}
                              {typeof article.penalty.prisonMonths === 'number' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Срок: {article.penalty.prisonMonths} мес.</span>
                                </>
                              )}
                              {typeof article.penalty.fine === 'number' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    Штраф: ${article.penalty.fine.toLocaleString('en-US')}
                                  </span>
                                </>
                              )}
                              {typeof article.penalty.bailAllowed === 'boolean' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      article.penalty.bailAllowed
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-red-700 dark:text-red-400'
                                    }
                                  >
                                    {article.penalty.bailAllowed
                                      ? `Залог: $${(article.penalty.bailAmount || 0).toLocaleString('en-US')}`
                                      : 'Без залога'}
                                  </span>
                                </>
                              )}
                              {article.penalty.jurisdiction && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-slate-500 dark:text-slate-400">
                                    {article.penalty.jurisdiction}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Interactive Article Actions */}
                        <div
                          className="flex items-center gap-1.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {article.penalty && (
                            <button
                              type="button"
                              onClick={() =>
                                onToggleCharge({
                                  lawId: law.id,
                                  lawShortName: law.shortName,
                                  articleId: article.id,
                                  articleNumber: article.number,
                                  articleTitle: article.title,
                                  penalty: article.penalty!,
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                isInCalculator
                                  ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                              }`}
                            >
                              {isInCalculator ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>В расчёте</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>В расчёт</span>
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleCopyArticle(article)}
                            aria-label={`Скопировать ${article.number}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Скопировано</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Копировать</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleBookmark(article.id)}
                            aria-label={
                              isBookmarked
                                ? `Удалить ${article.number} из закладок`
                                : `Добавить ${article.number} в закладки`
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors shrink-0 ${
                              isBookmarked
                                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-400'
                                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white'
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Article Prose */}
                      <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {article.content.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>

                      {article.note && (
                        <div className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Примечание:{' '}
                          </span>
                          {article.note}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
