/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AiAssistantView } from './components/AiAssistantView';
import { BookmarksView } from './components/BookmarksView';
import { ChargeCalculator } from './components/ChargeCalculator';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LawCatalog } from './components/LawCatalog';
import { LawReader } from './components/LawReader';
import { LawSidebar } from './components/LawSidebar';
import { ProcedureChecklist } from './components/ProcedureChecklist';
import { ActiveTab, TopBar } from './components/TopBar';
import { ALL_ORLANDO_LAWS } from './data/chartersData';
import { ChargeItem } from './types/legal';

const BOOKMARKS_STORAGE_KEY = 'orlando_legal_bookmarks';
const THEME_STORAGE_KEY = 'orlando_legal_theme';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedLawId, setSelectedLawId] = useState<string>('criminal-code');
  const [highlightedArticleId, setHighlightedArticleId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['uk-12-8', 'pk-1'];
    } catch {
      return ['uk-12-8', 'pk-1'];
    }
  });

  const [selectedCharges, setSelectedCharges] = useState<ChargeItem[]>([]);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // Ignore storage errors
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentLaw = useMemo(
    () => ALL_ORLANDO_LAWS.find((l) => l.id === selectedLawId) || ALL_ORLANDO_LAWS[0],
    [selectedLawId]
  );

  const handleOpenLaw = (lawId: string, articleId?: string) => {
    setSelectedLawId(lawId);
    setHighlightedArticleId(articleId || null);
    setActiveTab('reader');
    if (!articleId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleBookmark = (articleId: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId]
    );
  };

  const handleToggleCharge = (item: ChargeItem) => {
    setSelectedCharges((prev) =>
      prev.some((c) => c.articleId === item.articleId)
        ? prev.filter((c) => c.articleId !== item.articleId)
        : [...prev, item]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onNavigate={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSearch={() => setIsSearchOpen(true)}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={isMobileMenuOpen}
        chargeCount={selectedCharges.length}
        bookmarkCount={bookmarkedIds.length}
      />

      {/* Non-sticky mobile secondary navigation bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 md:hidden dark:border-slate-800 dark:bg-slate-950">
        {(
          [
            { id: 'catalog', label: 'Каталог' },
            { id: 'assistant', label: 'ИИ-помощник' },
            { id: 'calculator', label: `Калькулятор (${selectedCharges.length})` },
            { id: 'procedure', label: 'Задержание' },
            { id: 'bookmarks', label: `Закладки (${bookmarkedIds.length})` },
          ] as { id: ActiveTab; label: string }[]
        ).map((tab) => {
          const active =
            activeTab === tab.id || (tab.id === 'catalog' && activeTab === 'reader');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mx-auto flex max-w-[1440px]">
        <LawSidebar
          laws={ALL_ORLANDO_LAWS}
          selectedLawId={activeTab === 'reader' ? selectedLawId : null}
          onSelectLaw={(lawId) => handleOpenLaw(lawId)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1 pb-16">
          {activeTab === 'catalog' && (
            <LawCatalog
              laws={ALL_ORLANDO_LAWS}
              onOpenLaw={handleOpenLaw}
              onNavigate={setActiveTab}
              onOpenSearch={() => setIsSearchOpen(true)}
            />
          )}

          {activeTab === 'reader' && (
            <LawReader
              law={currentLaw}
              highlightedArticleId={highlightedArticleId}
              onSelectArticle={(articleId) => setHighlightedArticleId(articleId)}
              onBackToCatalog={() => setActiveTab('catalog')}
              bookmarkedIds={bookmarkedIds}
              onToggleBookmark={handleToggleBookmark}
              selectedChargeIds={selectedCharges.map((c) => c.articleId)}
              onToggleCharge={handleToggleCharge}
            />
          )}

          {activeTab === 'assistant' && <AiAssistantView />}

          {activeTab === 'calculator' && (
            <ChargeCalculator
              laws={ALL_ORLANDO_LAWS}
              selectedCharges={selectedCharges}
              onToggleCharge={handleToggleCharge}
              onClearCharges={() => setSelectedCharges([])}
              onOpenArticle={handleOpenLaw}
            />
          )}

          {activeTab === 'procedure' && (
            <ProcedureChecklist
              onOpenProceduralCode={() => handleOpenLaw('procedural-code')}
            />
          )}

          {activeTab === 'bookmarks' && (
            <BookmarksView
              laws={ALL_ORLANDO_LAWS}
              bookmarkedIds={bookmarkedIds}
              onRemoveBookmark={handleToggleBookmark}
              onOpenArticle={handleOpenLaw}
              onBrowseCatalog={() => setActiveTab('catalog')}
            />
          )}
        </main>
      </div>

      <GlobalSearchModal
        isOpen={isSearchOpen}
        laws={ALL_ORLANDO_LAWS}
        onClose={() => setIsSearchOpen(false)}
        onSelectLaw={handleOpenLaw}
      />
    </div>
  );
}
