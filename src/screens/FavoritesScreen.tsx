import { useMemo, useState } from 'react';
import { Check, Copy, Search, Trash2 } from 'lucide-react';
import { FAVORITE_FOLDERS } from '../constants';
import { formatRelativeTime } from '../lib/storage';
import { EmptyState } from '../components/EmptyState';
import type { FavoriteItem, ToolId } from '../types';

interface FavoritesScreenProps {
  favorites: FavoriteItem[];
  onRemoveFavorite: (id: string) => void;
  onMoveFolder: (id: string, folder: string) => void;
  onStartWriting: (toolId: ToolId) => void;
  onNotify: (msg: string) => void;
}

export function FavoritesScreen({
  favorites,
  onRemoveFavorite,
  onMoveFolder,
  onStartWriting,
  onNotify,
}: FavoritesScreenProps) {
  const [folder, setFolder] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return favorites.filter((fav) => {
      if (folder !== 'All' && fav.folder !== folder) return false;
      if (!q) return true;
      return (
        fav.text.toLowerCase().includes(q) ||
        fav.label.toLowerCase().includes(q) ||
        fav.tone.toLowerCase().includes(q) ||
        (fav.subject || '').toLowerCase().includes(q)
      );
    });
  }, [favorites, folder, query]);

  const handleCopy = async (fav: FavoriteItem) => {
    const content = fav.subject ? `Subject: ${fav.subject}\n\n${fav.text}` : fav.text;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Fallback
    }
    setCopiedId(fav.id);
    onNotify('Copied to clipboard');
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Favorites
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Organize your best replies, email templates, and everyday messages into folders.
        </p>
      </div>

      {favorites.length > 0 ? (
        <div className="surface-card rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved messages..."
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter favorites by folder">
            {FAVORITE_FOLDERS.map((f) => {
              const count = f === 'All' ? favorites.length : favorites.filter((item) => item.folder === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolder(f)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    folder === f
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {f} ({count})
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorites saved yet"
          description="Tap the heart icon on any generated message to keep your best lines organized here."
          actionLabel="Try Smart Reply"
          onAction={() => onStartWriting('smart-reply')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          showImage={false}
          title="Nothing in this folder yet"
          description="Switch folders or clear your search to see other saved messages."
          actionLabel="Show all favorites"
          onAction={() => {
            setFolder('All');
            setQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((fav) => (
            <article key={fav.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] mb-2">
                  <span>{fav.toolTitle} · {fav.tone}</span>
                  <span className="tabular-nums">{formatRelativeTime(fav.createdAt)}</span>
                </div>
                {fav.subject ? (
                  <p className="text-sm font-semibold text-[var(--text-primary)] mb-1.5">
                    Subject: {fav.subject}
                  </p>
                ) : null}
                <p className="text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
                  {fav.text}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Folder:</span>
                  <select
                    value={fav.folder}
                    onChange={(e) => onMoveFolder(fav.id, e.target.value)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {FAVORITE_FOLDERS.filter((f) => f !== 'All').map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(fav)}
                    className="min-h-[34px] px-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === fav.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === fav.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(fav.id)}
                    className="min-h-[34px] min-w-[34px] rounded-xl border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[#C93B47] hover:bg-[#FEF2F3] dark:hover:bg-[#311B1E] flex items-center justify-center cursor-pointer"
                    aria-label="Remove favorite"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
