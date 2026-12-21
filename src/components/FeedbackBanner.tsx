import { AlertCircle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#F3C6CA] dark:border-[#6B2D34] bg-[#FEF4F5] dark:bg-[#2F1A1D] p-4 flex flex-wrap items-start justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <AlertCircle className="w-5 h-5 text-[#C93B47] dark:text-[#F07A84] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[#8E222B] dark:text-[#F9C6CB]">
            Could not complete request
          </p>
          <p className="text-sm text-[#7A2A32] dark:text-[#EBB3B8] mt-0.5">
            {message}
          </p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border border-[#E7B1B6] dark:border-[#7B353E] bg-white dark:bg-[#3A2024] text-[#8E222B] dark:text-[#F9C6CB] hover:bg-[#FCE8EA] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Try again</span>
        </button>
      ) : null}
    </div>
  );
}

interface LoadingCardProps {
  label?: string;
}

export function LoadingState({ label = 'Crafting your options...' }: LoadingCardProps) {
  return (
    <div className="surface-card rounded-2xl p-6 space-y-4" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>{label}</span>
      </div>
      <div className="space-y-2.5">
        <div className="h-4 w-2/5 rounded-lg bg-[var(--surface-tint-soft)]" />
        <div className="h-4 w-full rounded-lg bg-[var(--surface-tint-soft)]" />
        <div className="h-4 w-5/6 rounded-lg bg-[var(--surface-tint-soft)]" />
      </div>
    </div>
  );
}

interface ToastProps {
  message: string;
}

export function ToastBanner({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-elevated)] px-4 py-3 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
    >
      <CheckCircle2 className="w-4 h-4 text-[#1E8A58] dark:text-[#4AD196] shrink-0" />
      <span>{message}</span>
    </div>
  );
}
