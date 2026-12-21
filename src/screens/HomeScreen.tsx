import { useState, type FormEvent } from 'react';
import { ArrowRight, Clock, Heart } from 'lucide-react';
import { APP_SUBTITLE, TOOLS } from '../constants';
import { MozhivaFullLogo } from '../components/MozhivaBrand';
import { ToolIcon } from '../components/ToolIcon';
import { formatRelativeTime } from '../lib/storage';
import type { FavoriteItem, HistoryItem, ToolId, UserProfile } from '../types';

interface HomeScreenProps {
  profile: UserProfile;
  history: HistoryItem[];
  favorites: FavoriteItem[];
  onOpenTool: (toolId: ToolId, initialPrompt?: string) => void;
  onNavigateTab: (tab: 'history' | 'favorites') => void;
  onOpenHistoryItem: (item: HistoryItem) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({
  profile,
  history,
  favorites,
  onOpenTool,
  onNavigateTab,
  onOpenHistoryItem,
}: HomeScreenProps) {
  const [quickPrompt, setQuickPrompt] = useState('');

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    onOpenTool('message-generator', quickPrompt.trim());
    setQuickPrompt('');
  };

  const recentItems = history.slice(0, 3);
  const recentFavorites = favorites.slice(0, 3);
  const displayName = profile.name.trim();

  return (
    <div className="space-y-10">
      {/* Hero Composer Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 surface-card rounded-3xl p-6 md:p-8 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)]">
              {getGreeting()}{displayName ? `, ${displayName}` : ''} · {APP_SUBTITLE}
            </p>
            <h1 className="font-display text-3xl md:text-[2.25rem] font-bold tracking-tight text-[var(--text-primary)] leading-tight mt-2 text-balance">
              Write every message with clarity and warmth.
            </h1>
            <p className="text-[15px] text-[var(--text-secondary)] leading-relaxed mt-3 max-w-xl">
              Describe what you want to say, paste a conversation to reply to, or polish an email in your natural voice.
            </p>
          </div>

          <form onSubmit={handleQuickSubmit} className="mt-7">
            <label htmlFor="quick-compose" className="sr-only">
              Describe the message you want to create
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="quick-compose"
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ask HR about interview results, thank a client, reply warmly..."
                className="flex-1 min-h-[48px] rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card-solid)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Draft message</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        <div className="hidden lg:flex lg:col-span-4 items-stretch">
          <MozhivaFullLogo className="w-full h-full" />
        </div>
      </section>

      {/* Eight AI Tools Grid */}
      <section aria-labelledby="tools-heading">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 id="tools-heading" className="font-display text-xl font-bold text-[var(--text-primary)]">
              Communication tools
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Choose a focused workspace tailored to what you are writing.
            </p>
          </div>
          <span className="text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap shrink-0">
            {TOOLS.length} tools
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onOpenTool(tool.id)}
              className="group surface-card rounded-2xl p-5 text-left flex flex-col justify-between transition-all duration-200 hover:border-[var(--accent-ring)] hover:-translate-y-0.5 cursor-pointer min-h-[164px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] flex items-center justify-center shrink-0">
                    <ToolIcon toolId={tool.id} className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">{tool.category}</span>
                </div>
                <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent-primary)] dark:group-hover:text-[var(--accent-soft)] transition-colors">
                  {tool.title}
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed mt-1.5">
                  {tool.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Activity & Favorites */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Recent messages
              </h2>
            </div>
            {history.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigateTab('history')}
                className="text-xs font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View all
              </button>
            ) : null}
          </div>

          {recentItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                Your generated drafts will appear here automatically.
              </p>
              <button
                type="button"
                onClick={() => onOpenTool('smart-reply')}
                className="mt-3 text-sm font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline cursor-pointer"
              >
                Try Smart Reply
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onOpenHistoryItem(item)}
                    className="w-full py-3.5 text-left hover:bg-[var(--surface-tint-soft)] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                      <span>{item.toolTitle} · {item.tone}</span>
                      <span className="tabular-nums shrink-0">{formatRelativeTime(item.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[var(--text-primary)] mt-1 line-clamp-2 leading-snug">
                      {item.primaryText}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Saved favorites
              </h2>
            </div>
            {favorites.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigateTab('favorites')}
                className="text-xs font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View all
              </button>
            ) : null}
          </div>

          {recentFavorites.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[var(--text-secondary)]">
                Save helpful replies, emails, and phrases to reuse anytime.
              </p>
              <button
                type="button"
                onClick={() => onOpenTool('email-writer')}
                className="mt-3 text-sm font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline cursor-pointer"
              >
                Write an email
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentFavorites.map((fav) => (
                <li key={fav.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>{fav.label} · {fav.folder}</span>
                    <span className="tabular-nums shrink-0">{formatRelativeTime(fav.createdAt)}</span>
                  </div>
                  <p className="text-sm text-[var(--text-primary)] mt-1 line-clamp-2 leading-snug">
                    {fav.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
