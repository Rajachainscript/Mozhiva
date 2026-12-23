import { useEffect, useState } from 'react';
import {
  Briefcase,
  Clock,
  Heart,
  Home,
  Settings,
} from 'lucide-react';
import { APP_NAME, TOOLS } from './constants';
import {
  clearAllAppData,
  createId,
  exportAppDataJson,
  loadAppState,
  saveAppState,
} from './lib/storage';
import type {
  AppStateSnapshot,
  AppView,
  FavoriteItem,
  HistoryItem,
  PrimaryTab,
  ToolId,
  UserPreferences,
  UserProfile,
} from './types';
import { MozhivaCanvas } from './components/MozhivaCanvas';
import { MozhivaIcon } from './components/MozhivaBrand';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ToolWorkspace } from './screens/ToolWorkspace';
import { HistoryScreen } from './screens/HistoryScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PortfolioScreen } from './screens/PortfolioScreen';
import { ToolIcon } from './components/ToolIcon';
import { ToastBanner } from './components/FeedbackBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const NAV_ITEMS: Array<{ id: PrimaryTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [state, setState] = useState<AppStateSnapshot>(() => loadAppState());
  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'portfolio' || window.location.hash === '#portfolio') {
      return 'portfolio';
    }
    return 'home';
  });
  const [toolInitialPrompt, setToolInitialPrompt] = useState('');
  const [toolReusePayload, setToolReusePayload] = useState<Record<string, string> | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync persistence
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(state.preferences.darkMode));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.preferences.darkMode ? '#140E21' : '#FDF5FC');
    }
  }, [state.preferences.darkMode]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2200);
  };

  const handleCompleteOnboarding = (displayName: string) => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      profile: displayName ? { ...prev.profile, name: displayName } : prev.profile,
    }));
    setView('home');
  };

  const handleOpenTool = (toolId: ToolId, initialPrompt = '') => {
    setToolReusePayload(undefined);
    setToolInitialPrompt(initialPrompt);
    setView(toolId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReuseHistoryItem = (item: HistoryItem) => {
    setToolInitialPrompt(item.promptSummary);
    setToolReusePayload(item.reusePayload || { primaryInput: item.promptSummary, tone: item.tone, language: item.language });
    setView(item.toolId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveHistory = (item: HistoryItem) => {
    setState((prev) => ({
      ...prev,
      history: [item, ...prev.history].slice(0, 80),
    }));
  };

  const handleDeleteHistoryItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((item) => item.id !== id),
    }));
    showToast('Removed from history');
  };

  const handleClearHistory = () => {
    setState((prev) => ({ ...prev, history: [] }));
    showToast('History cleared');
  };

  const handleToggleFavorite = (entry: Omit<FavoriteItem, 'id' | 'createdAt'>) => {
    setState((prev) => {
      const existing = prev.favorites.find((f) => f.text.trim() === entry.text.trim());
      if (existing) {
        showToast('Removed from favorites');
        return {
          ...prev,
          favorites: prev.favorites.filter((f) => f.id !== existing.id),
        };
      }
      showToast('Saved to favorites');
      return {
        ...prev,
        favorites: [
          {
            ...entry,
            id: createId('fav'),
            createdAt: Date.now(),
          },
          ...prev.favorites,
        ],
      };
    });
  };

  const handleRemoveFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.filter((f) => f.id !== id),
    }));
    showToast('Removed from favorites');
  };

  const handleMoveFavoriteFolder = (id: string, folder: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.map((f) => (f.id === id ? { ...f, folder } : f)),
    }));
    showToast(`Moved to ${folder}`);
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleUpdatePreferences = (patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const handleAddMemory = (content: string) => {
    setState((prev) => ({
      ...prev,
      memory: [{ id: createId('mem'), content, createdAt: Date.now() }, ...prev.memory],
    }));
  };

  const handleDeleteMemory = (id: string) => {
    setState((prev) => ({
      ...prev,
      memory: prev.memory.filter((m) => m.id !== id),
    }));
  };

  const handleClearMemory = () => {
    setState((prev) => ({ ...prev, memory: [] }));
  };

  const handleClearAllData = () => {
    const fresh = clearAllAppData();
    setState(fresh);
    setView('home');
  };

  if (view === 'portfolio') {
    return (
      <>
        <PortfolioScreen
          darkMode={Boolean(state.preferences.darkMode)}
          onToggleDarkMode={() =>
            handleUpdatePreferences({ darkMode: !state.preferences.darkMode })
          }
          onOpenApp={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTool={(toolId) => {
            if (!state.hasCompletedOnboarding) {
              setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
            }
            handleOpenTool(toolId);
          }}
          onNotify={showToast}
        />
        <OfflineIndicator />
        {toastMessage ? <ToastBanner message={toastMessage} /> : null}
      </>
    );
  }

  if (!state.hasCompletedOnboarding) {
    return <OnboardingScreen onComplete={handleCompleteOnboarding} />;
  }

  const isToolView = TOOLS.some((t) => t.id === view);
  const activeTab: PrimaryTab = isToolView ? 'home' : (view as PrimaryTab);

  return (
    <div className="min-h-screen relative text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Signature Mozhiva pastel wave canvas behind all pages */}
      <MozhivaCanvas />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[var(--surface-canvas)]/82 backdrop-blur-xl border-r border-[var(--border-subtle)] px-4 py-6 justify-between overflow-y-auto">
        <div className="space-y-7">
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-3 px-2 text-left cursor-pointer w-full"
          >
            <MozhivaIcon size="md" />
            <span className="font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
              {APP_NAME}
            </span>
          </button>

          <nav aria-label="Primary navigation" className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full min-h-[42px] px-3 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{label}</span>
                  {id === 'favorites' && state.favorites.length > 0 ? (
                    <span className="ml-auto text-xs tabular-nums text-[var(--text-muted)]">
                      {state.favorites.length}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <p className="px-3 text-xs font-medium text-[var(--text-muted)] mb-2">
              Tools
            </p>
            <div className="space-y-0.5">
              {TOOLS.map((tool) => {
                const active = view === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleOpenTool(tool.id)}
                    className={`w-full min-h-[38px] px-3 rounded-xl text-[13px] flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <ToolIcon toolId={tool.id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tool.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setView('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-tint-soft)] text-sm font-medium text-[var(--text-primary)] flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Briefcase className="w-4 h-4 shrink-0 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
            <span>Portfolio page</span>
          </button>
          <PWAInstallButton variant="sidebar" />
          <button
            type="button"
            onClick={() => setView('settings')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-tint-soft)] text-left transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] font-display font-bold text-sm flex items-center justify-center shrink-0">
              {(state.profile.name.trim()[0] || 'M').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {state.profile.name.trim() || 'Guest profile'}
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {state.preferences.defaultLanguage}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-[var(--surface-canvas)]/88 backdrop-blur-lg border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setView('home')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer"
        >
          <MozhivaIcon size="sm" />
          <span className="font-display text-base font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
            {APP_NAME}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenTool('smart-reply')}
          className="min-h-[34px] px-3 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Smart Reply
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-9 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto">
          {view === 'home' ? (
            <HomeScreen
              profile={state.profile}
              history={state.history}
              favorites={state.favorites}
              onOpenTool={handleOpenTool}
              onNavigateTab={(tab) => setView(tab)}
              onOpenHistoryItem={handleReuseHistoryItem}
            />
          ) : null}

          {isToolView ? (
            <ToolWorkspace
              toolId={view as ToolId}
              initialPrompt={toolInitialPrompt}
              initialReusePayload={toolReusePayload}
              preferences={state.preferences}
              profile={state.profile}
              memory={state.memory}
              favorites={state.favorites}
              onBack={() => setView('home')}
              onSaveHistory={handleSaveHistory}
              onToggleFavorite={handleToggleFavorite}
              onNotify={showToast}
            />
          ) : null}

          {view === 'history' ? (
            <HistoryScreen
              history={state.history}
              favorites={state.favorites}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
              onReuseItem={handleReuseHistoryItem}
              onToggleFavorite={handleToggleFavorite}
              onStartWriting={handleOpenTool}
              onNotify={showToast}
            />
          ) : null}

          {view === 'favorites' ? (
            <FavoritesScreen
              favorites={state.favorites}
              onRemoveFavorite={handleRemoveFavorite}
              onMoveFolder={handleMoveFavoriteFolder}
              onStartWriting={handleOpenTool}
              onNotify={showToast}
            />
          ) : null}

          {view === 'settings' ? (
            <SettingsScreen
              profile={state.profile}
              preferences={state.preferences}
              memory={state.memory}
              onUpdateProfile={handleUpdateProfile}
              onUpdatePreferences={handleUpdatePreferences}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
              onClearMemory={handleClearMemory}
              onExportData={() => exportAppDataJson(state)}
              onReplayOnboarding={() =>
                setState((prev) => ({ ...prev, hasCompletedOnboarding: false }))
              }
              onClearAllData={handleClearAllData}
              onOpenPortfolio={() => {
                setView('portfolio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNotify={showToast}
            />
          ) : null}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation (64px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-[var(--surface-canvas)]/92 backdrop-blur-lg border-t border-[var(--border-subtle)] grid grid-cols-4 items-center"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setView(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--accent-primary)] dark:text-[var(--accent-soft)]'
                  : 'text-[var(--text-muted)]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
      {toastMessage ? <ToastBanner message={toastMessage} /> : null}
    </div>
  );
}
