import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { LawArticle, LawDocument } from '../types/legal';

interface GlobalSearchModalProps {
  isOpen: boolean;
  laws: LawDocument[];
  onClose: () => void;
  onSelectLaw: (lawId: string, articleId?: string) => void;
}

interface SearchMatch {
  type: 'law' | 'article';
  law: LawDocument;
  article?: LawArticle;
  chapterTitle?: string;
}

export function GlobalSearchModal({
  isOpen,
  laws,
  onClose,
  onSelectLaw,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo<SearchMatch[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return laws.slice(0, 8).map((law) => ({ type: 'law', law }));
    }

    const matches: SearchMatch[] = [];
    for (const law of laws) {
      if (
        law.shortName.toLowerCase().includes(q) ||
        law.title.toLowerCase().includes(q)
      ) {
        matches.push({ type: 'law', law });
      }
      for (const ch of law.chapters) {
        for (const art of ch.articles) {
          if (
            art.number.toLowerCase().includes(q) ||
            art.title.toLowerCase().includes(q) ||
            art.content.some((p) => p.toLowerCase().includes(q))
          ) {
            matches.push({
              type: 'article',
              law,
              article: art,
              chapterTitle: `${ch.number}. ${ch.title}`,
            });
          }
        }
      }
      if (matches.length >= 24) break;
    }
    return matches.slice(0, 24);
  }, [laws, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Глобальный поиск по законам Orlando"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введите номер статьи (17.1, 12.8), название закона или ключевое слово..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Ничего не найдено по запросу «{query}».
            </div>
          ) : (
            results.map((match, idx) => {
              if (match.type === 'law') {
                return (
                  <button
                    key={`law-${match.law.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectLaw(match.law.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-blue-700 dark:text-blue-400">
                        Документ целиком
                      </div>
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {match.law.title}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                );
              }

              const art = match.article!;
              return (
                <button
                  key={`art-${art.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    onSelectLaw(match.law.id, art.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {art.number}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {match.law.shortName}
                      </span>
                    </div>
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {art.title}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {art.content[0]}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
