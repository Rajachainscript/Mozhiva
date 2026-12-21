import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Heart,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { TOOLS } from '../constants';
import { formatRelativeTime } from '../lib/storage';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { FavoriteItem, HistoryItem, ToolId } from '../types';

interface HistoryScreenProps {
  history: HistoryItem[];
  favorites: FavoriteItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onReuseItem: (item: HistoryItem) => void;
  onToggleFavorite: (entry: Omit<FavoriteItem, 'id' | 'createdAt'>) => void;
  onStartWriting: (toolId: ToolId) => void;
  onNotify: (msg: string) => void;
}

export function HistoryScreen({
  history,
  favorites,
  onDeleteItem,
  onClearAll,
  onReuseItem,
  onToggleFavorite,
  onStartWriting,
  onNotify,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');
  const [selectedTool, setSelectedTool] = useState<'all' | ToolId>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (selectedTool !== 'all' && item.toolId !== selectedTool) return false;
      if (!q) return true;
      return (
        item.promptSummary.toLowerCase().includes(q) ||
        item.primaryText.toLowerCase().includes(q) ||
        item.toolTitle.toLowerCase().includes(q) ||
        item.tone.toLowerCase().includes(q)
      );
    });
  }, [history, query, selectedTool]);

  const handleCopy = async (key: string, text: string, subject?: string) => {
    const content = subject ? `Subject: ${subject}\n\n${text}` : text;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedKey(key);
    onNotify('Copied to clipboard');
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const isFavorited = (text: string) => favorites.some((f) => f.text.trim() === text.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            History
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Search, revisit, and reuse your past drafts. Saved locally on this device.
          </p>
        </div>

        {history.length > 0 ? (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-subtle)] text-xs font-medium text-[#C93B47] hover:bg-[#FEF2F3] dark:hover:bg-[#311B1E] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear history</span>
          </button>
        ) : null}
      </div>

      {history.length > 0 ? (
        <div className="surface-card rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts, replies, emails, or tones..."
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter history by tool">
            <button
              type="button"
              onClick={() => setSelectedTool('all')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedTool === 'all'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({history.length})
            </button>
            {TOOLS.map((tool) => {
              const count = history.filter((h) => h.toolId === tool.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setSelectedTool(tool.id)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedTool === tool.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tool.shortTitle} ({count})
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {history.length === 0 ? (
        <EmptyState
          title="No messages yet"
          description="Generate your first smart reply, email, or rewrite and it will appear right here for quick reuse."
          actionLabel="Open Message Generator"
          onAction={() => onStartWriting('message-generator')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          showImage={false}
          title="No matching messages"
          description="Try clearing your search term or selecting a different tool filter."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setSelectedTool('all');
          }}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = expandedId === item.id;
            const favActive = isFavorited(item.primaryText);
            return (
              <article key={item.id} className="surface-card rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)]">
                        {item.toolTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.language}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatRelativeTime(item.createdAt)}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-1">
                      Prompt: {item.promptSummary}
                    </p>
                    {item.subject ? (
                      <p className="text-sm font-semibold text-[var(--text-primary)] mt-2">
                        Subject: {item.subject}
                      </p>
                    ) : null}
                    <p className={`text-[15px] text-[var(--text-primary)] leading-relaxed mt-1.5 whitespace-pre-wrap break-words ${isOpen ? '' : 'line-clamp-3'}`}>
                      {item.primaryText}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.primaryText, item.subject)}
                      className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-tint-soft)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === item.id ? <Check className="w-3.5 h-3.5 text-[#1E8A58]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === item.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleFavorite({
                          toolId: item.toolId,
                          toolTitle: item.toolTitle,
                          label: item.toolTitle,
                          tone: item.tone,
                          language: item.language,
                          subject: item.subject,
                          text: item.primaryText,
                          folder: item.toolId === 'email-writer' ? 'Emails' : item.toolId === 'smart-reply' ? 'Replies' : 'Personal',
                        })
                      }
                      className={`min-h-[36px] min-w-[36px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        favActive
                          ? 'border-[var(--accent-soft)] bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)]'
                      }`}
                      aria-label={favActive ? 'Remove from favorites' : 'Save to favorites'}
                    >
                      <Heart className={`w-4 h-4 ${favActive ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {isOpen && item.allTexts.length > 1 ? (
                  <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-3">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      All generated options ({item.allTexts.length})
                    </p>
                    {item.allTexts.map((opt, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className="rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {opt.label} · {opt.tone}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${item.id}-${idx}`, opt.text)}
                            className="text-xs font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline cursor-pointer"
                          >
                            {copiedKey === `${item.id}-${idx}` ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap break-words leading-relaxed">
                          {opt.text}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onReuseItem(item)}
                      className="font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reuse prompt</span>
                    </button>
                    {item.allTexts.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isOpen ? 'Hide options' : `Show all ${item.allTexts.length} options`}</span>
                        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="font-medium text-[var(--text-muted)] hover:text-[#C93B47] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all history?"
        description="This will remove all previously generated drafts from this device. Your saved favorites will remain safe."
        confirmLabel="Clear history"
        destructive
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearAll();
        }}
      />
    </div>
  );
}
