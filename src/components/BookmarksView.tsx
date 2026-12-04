import { useMemo } from 'react';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { LawArticle, LawDocument } from '../types/legal';

interface BookmarksViewProps {
  laws: LawDocument[];
  bookmarkedIds: string[];
  onRemoveBookmark: (articleId: string) => void;
  onOpenArticle: (lawId: string, articleId: string) => void;
  onBrowseCatalog: () => void;
}

export function BookmarksView({
  laws,
  bookmarkedIds,
  onRemoveBookmark,
  onOpenArticle,
  onBrowseCatalog,
}: BookmarksViewProps) {
  const savedItems = useMemo(() => {
    const results: { law: LawDocument; article: LawArticle }[] = [];
    for (const law of laws) {
      for (const ch of law.chapters) {
        for (const art of ch.articles) {
          if (bookmarkedIds.includes(art.id)) {
            results.push({ law, article: art });
          }
        }
      }
    }
    return results;
  }, [laws, bookmarkedIds]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Сохранённые нормы · Быстрый доступ
        </div>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Закладки ({savedItems.length})
        </h1>
      </div>

      {savedItems.length === 0 ? (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Bookmark className="mx-auto h-7 w-7 text-slate-400" />
          <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            Нет сохранённых статей
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Нажимайте на значок закладки рядом с любой статьёй в законах, чтобы быстро возвращаться
            к ней.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Перейти к каталогу законов
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {savedItems.map(({ law, article }) => (
            <div
              key={article.id}
              className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onOpenArticle(law.id, article.id)}
                className="group min-w-0 flex-1 text-left"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                    {article.number}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{law.shortName}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                  <span>{article.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                  {article.content[0]}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onRemoveBookmark(article.id)}
                aria-label={`Удалить ${article.number} из закладок`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
