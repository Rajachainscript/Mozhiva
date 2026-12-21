import { useState, useEffect } from 'react';
import { Check, Copy, Heart, Pencil, RotateCcw } from 'lucide-react';

interface ResultCardProps {
  label: string;
  tone?: string;
  note?: string;
  text: string;
  subject?: string;
  isFavorite: boolean;
  onToggleFavorite: (editedText: string, editedSubject?: string) => void;
  onCopy: (copiedText: string) => void;
  onRegenerate?: () => void;
  indexLabel?: string;
}

export function ResultCard({
  label,
  tone,
  note,
  text,
  subject,
  isFavorite,
  onToggleFavorite,
  onCopy,
  onRegenerate,
  indexLabel,
}: ResultCardProps) {
  const [draftText, setDraftText] = useState(text);
  const [draftSubject, setDraftSubject] = useState(subject || '');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraftText(text);
    setDraftSubject(subject || '');
    setIsEditing(false);
  }, [text, subject]);

  const handleCopy = async () => {
    const fullCopy = subject ? `Subject: ${draftSubject}\n\n${draftText}` : draftText;
    try {
      await navigator.clipboard.writeText(fullCopy);
      setCopied(true);
      onCopy(fullCopy);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopy(fullCopy);
    }
  };

  return (
    <article className="surface-card rounded-2xl p-5 transition-colors duration-200">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
            {indexLabel ? <span className="tabular-nums font-medium">{indexLabel}</span> : null}
            {indexLabel && tone ? <span aria-hidden="true">·</span> : null}
            {tone ? <span>{tone}</span> : null}
          </div>
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)] leading-snug">
            {label}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="min-h-[38px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-pressed={isEditing}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Done' : 'Edit'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(draftText, subject ? draftSubject : undefined)}
            className={`min-h-[38px] min-w-[38px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
              isFavorite
                ? 'border-[var(--accent-soft)] bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)]'
            }`}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            title={isFavorite ? 'Saved in Favorites' : 'Save to Favorites'}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2.5">
          {subject !== undefined ? (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Subject line
              </label>
              <input
                type="text"
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>
          ) : null}
          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={Math.max(4, Math.min(10, draftText.split('\n').length + 2))}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] resize-y"
          />
        </div>
      ) : (
        <div className="space-y-2">
          {subject !== undefined ? (
            <p className="text-sm font-medium text-[var(--text-primary)] pb-2 border-b border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] font-normal mr-1.5">Subject:</span>
              {draftSubject}
            </p>
          ) : null}
          <p className="text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
            {draftText}
          </p>
        </div>
      )}

      {(note || onRegenerate) ? (
        <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <p className="max-w-prose">{note}</p>
          {onRegenerate ? (
            <button
              type="button"
              onClick={onRegenerate}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
