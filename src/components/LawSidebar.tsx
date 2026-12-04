import { useMemo, useState } from 'react';
import { ChevronRight, Moon, Search, Sun } from 'lucide-react';
import { LawCategory, LawDocument } from '../types/legal';

interface LawSidebarProps {
  laws: LawDocument[];
  selectedLawId: string | null;
  onSelectLaw: (lawId: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_LABELS: { id: LawCategory; label: string }[] = [
  { id: 'codes', label: 'Кодексы штата' },
  { id: 'constitutional', label: 'Конституционные законы' },
  { id: 'laws', label: 'Законы штата' },
  { id: 'charters', label: 'Уставы ведомств' },
];

export function LawSidebar({
  laws,
  selectedLawId,
  onSelectLaw,
  isDark,
  onToggleTheme,
  isOpenMobile,
  onCloseMobile,
}: LawSidebarProps) {
  const [filterText, setFilterText] = useState('');

  const groupedLaws = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return CATEGORY_LABELS.map((cat) => {
      const items = laws.filter((law) => {
        if (law.category !== cat.id) return false;
        if (!q) return true;
        return (
          law.shortName.toLowerCase().includes(q) ||
          law.title.toLowerCase().includes(q)
        );
      });
      return { ...cat, items };
    }).filter((group) => group.items.length > 0);
  }, [laws, filterText]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-950">
      <div className="border-b border-slate-200 p-3 dark:border-slate-800">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Фильтр законов..."
            aria-label="Фильтр законов в меню"
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500"
          />
        </div>
      </div>

      <nav
        aria-label="Список законов Orlando"
        className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5"
      >
        {groupedLaws.length === 0 ? (
          <p className="px-2 py-4 text-xs text-slate-500 dark:text-slate-400">
            Документы не найдены.
          </p>
        ) : (
          groupedLaws.map((group) => (
            <div key={group.id}>
              <div className="px-2 pb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((law) => {
                  const isActive = selectedLawId === law.id;
                  return (
                    <li key={law.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectLaw(law.id);
                          onCloseMobile();
                        }}
                        className={`group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isActive
                            ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="truncate">{law.shortName}</span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                            isActive
                              ? 'opacity-100 text-blue-600 dark:text-blue-400'
                              : 'opacity-0 group-hover:opacity-60'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span>{isDark ? 'Светлая тема' : 'Тёмная тема'}</span>
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 h-[calc(100vh-3.5rem)] sticky top-14">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
