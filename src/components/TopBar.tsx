import { Menu, Search, X } from 'lucide-react';

export type ActiveTab =
  | 'catalog'
  | 'reader'
  | 'calculator'
  | 'procedure'
  | 'bookmarks'
  | 'assistant';

interface TopBarProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onToggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
  chargeCount: number;
  bookmarkCount: number;
}

export function TopBar({
  activeTab,
  onNavigate,
  onOpenSearch,
  onToggleMobileMenu,
  isMobileMenuOpen,
  chargeCount,
  bookmarkCount,
}: TopBarProps) {
  const navItems: { id: ActiveTab; label: string; count?: number }[] = [
    { id: 'catalog', label: 'Каталог законов' },
    { id: 'assistant', label: 'ИИ-помощник' },
    { id: 'calculator', label: 'Калькулятор статей', count: chargeCount },
    { id: 'procedure', label: 'Процедура задержания' },
    { id: 'bookmarks', label: 'Закладки', count: bookmarkCount },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Закрыть меню законов' : 'Открыть меню законов'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('catalog');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            Orlando Legal
          </a>
        </div>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              activeTab === item.id || (item.id === 'catalog' && activeTab === 'reader');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                  isActive
                    ? 'text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="ml-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                    ({item.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Поиск по базе</span>
          </button>
        </div>
      </div>
    </header>
  );
}
