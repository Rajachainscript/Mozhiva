import { useState } from 'react';
import { Mail } from 'lucide-react';
import { EMPTY_STATE_IMAGE_SRC } from '../constants';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  showImage?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  showImage = true,
}: EmptyStateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="surface-card rounded-3xl p-8 md:p-10 text-center flex flex-col items-center">
      {showImage ? (
        <div className="w-48 h-36 rounded-2xl overflow-hidden mb-5 bg-[var(--surface-tint-soft)] border border-[var(--border-subtle)] flex items-center justify-center">
          {!imgFailed ? (
            <img
              src={EMPTY_STATE_IMAGE_SRC}
              alt="Minimalist white stationery with a pale blush ribbon"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Mail className="w-8 h-8 text-[var(--accent-soft)]" />
          )}
        </div>
      ) : null}
      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="text-sm text-[var(--text-secondary)] max-w-sm mt-1.5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 min-h-[42px] px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
