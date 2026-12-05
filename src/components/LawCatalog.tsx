import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, MessageSquareText, Search } from 'lucide-react';
import { LawCategory, LawDocument } from '../types/legal';
import { ActiveTab } from './TopBar';

interface LawCatalogProps {
  laws: LawDocument[];
  onOpenLaw: (lawId: string, articleId?: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
}

type CategoryFilter = 'all' | LawCategory;

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Все документы' },
  { id: 'codes', label: 'Кодексы' },
  { id: 'constitutional', label: 'Конституционные' },
  { id: 'laws', label: 'Законы и ПГО' },
  { id: 'charters', label: 'Уставы ведомств' },
];

const CATEGORY_TEXT: Record<LawCategory, string> = {
  codes: 'Кодекс',
  constitutional: 'Конституционный закон',
  laws: 'Закон / Правила',
  charters: 'Устав ведомства',
};

const VERIFIED_QUICK_ARTICLES = [
  {
    lawId: 'criminal-code',
    articleId: 'uk-12-8',
    code: 'ст. 12.8 УК',
    label: 'Незаконный оборот оружия, спецсредств и медпрепаратов',
    meta: 'Подтверждено · ACT.311',
  },
  {
    lawId: 'criminal-code',
    articleId: 'uk-15-6',
    code: 'ст. 15.6 УК (ч. 1)',
    label: 'Халатность должностного лица',
    meta: 'Подтверждено · gov-orlando.org',
  },
  {
    lawId: 'procedural-code',
    articleId: 'pk-1',
    code: 'ст. 1 ПК',
    label: 'Цели Процессуального кодекса (ч. 1–2)',
    meta: 'Подтверждено · gov-orlando.org',
  },
  {
    lawId: 'procedural-code',
    articleId: 'pk-17-1',
    code: 'ст. 17.1 ПК',
    label: 'Задержание сотрудников Weazel News',
    meta: 'Подтверждено · gov-orlando.org',
  },
  {
    lawId: 'criminal-appendix-zones',
    articleId: 'uk-app-6',
    code: 'ст. 6 Прил. к УК',
    label: 'Цветовое зонирование охраняемых территорий',
    meta: 'Подтверждено · gov-orlando.org',
  },
  {
    lawId: 'rules-state-orgs',
    articleId: 'pgo-10-5',
    code: 'ст. 10.5 ПГО',
    label: 'Правила подачи объявлений и новостей',
    meta: 'Подтверждено · gov-orlando.org',
  },
];

export function LawCatalog({
  laws,
  onOpenLaw,
  onNavigate,
  onOpenSearch,
}: LawCatalogProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');

  const filteredLaws = useMemo(() => {
    const q = query.trim().toLowerCase();
    return laws.filter((law) => {
      if (categoryFilter !== 'all' && law.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        law.shortName.toLowerCase().includes(q) ||
        law.title.toLowerCase().includes(q) ||
        law.summary.toLowerCase().includes(q)
      );
    });
  }, [laws, categoryFilter, query]);

  const totalArticles = useMemo(
    () =>
      laws.reduce(
        (sum, law) =>
          sum + law.chapters.reduce((cSum, ch) => cSum + ch.articles.length, 0),
        0
      ),
    [laws]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      {/* Header Section */}
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Штат Сан-Андреас · Сервер Orlando · Проверенный реестр нормативных актов
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white text-balance">
          Законы, кодексы и уставы сервера Orlando
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Нажмите на любой документ для просмотра. В базу включены только проверенные по
          открытым материалам Orlando (docossum.com и gov-orlando.org) статьи — без
          выдуманных сумм штрафов и непроверенной нумерации.
        </p>

        {/* Quick Workspace Action Strip */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/80"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Глобальный поиск
              </div>
              <div className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {laws.length} документов · {totalArticles} разделов и статей
              </div>
            </div>
            <Search className="h-4 w-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/80"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                ИИ-помощник
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Консультация по законам Orlando
              </div>
            </div>
            <MessageSquareText className="h-4 w-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('procedure')}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-600/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/50 dark:hover:bg-slate-800/80"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Процедура задержания
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Этапы ПК, Миранда и таймер
              </div>
            </div>
            <BookOpen className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Verified Quick Articles */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Проверенные статьи Orlando для быстрого перехода
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_QUICK_ARTICLES.map((item) => (
            <button
              key={item.articleId}
              type="button"
              onClick={() => onOpenLaw(item.lawId, item.articleId)}
              className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-blue-600/60 hover:bg-blue-50/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {item.code}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.label}
                </div>
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {item.meta}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Filter & Catalog */}
      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Категории документов"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
          >
            {FILTER_TABS.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти закон по названию..."
              aria-label="Найти закон по названию"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Clickable Law Cards Grid */}
        {filteredLaws.length === 0 ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              По запросу «{query}» законы не найдены.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
              }}
              className="mt-3 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Сбросить фильтр
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredLaws.map((law) => {
              const articleCount = law.chapters.reduce(
                (acc, ch) => acc + ch.articles.length,
                0
              );
              return (
                <button
                  key={law.id}
                  type="button"
                  onClick={() => onOpenLaw(law.id)}
                  className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-blue-600/60 hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {CATEGORY_TEXT[law.category]} · {law.chapters.length} разд. ·{' '}
                        <span className="tabular-nums">{articleCount} ст.</span>
                      </span>
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                      {law.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {law.summary}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span>{law.authority}</span>
                    <span className="font-medium text-blue-700 group-hover:underline dark:text-blue-400">
                      Открыть документ
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
