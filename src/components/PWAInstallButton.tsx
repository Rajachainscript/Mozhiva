import { useState } from 'react';
import { CheckCircle2, Download, Monitor, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'settings';
}

export function PWAInstallButton({ variant = 'sidebar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="inline-flex items-center gap-2 text-sm font-medium text-[#1E8A58] dark:text-[#57D89E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Running in App Mode</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-tint-soft)] hover:bg-[var(--surface-tint)] text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-soft)] flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{isInstallable ? 'Install App' : 'Use App Mode'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[42px] px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isInstallable ? 'Install Mozhiva App' : 'How to use App Mode'}</span>
        </button>
      )}

      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261047]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="surface-card-solid rounded-3xl p-6 w-full max-w-md shadow-[var(--shadow-elevated)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  Open Mozhiva in App Mode
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Install Mozhiva on your home screen for a full-screen app experience with its custom icon.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[34px] min-w-[34px] rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Close instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[var(--text-secondary)]">
              <div className={`rounded-2xl border p-3.5 ${isIOS ? 'border-[var(--accent-soft)] bg-[var(--surface-tint-soft)]' : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'}`}>
                <p className="font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-1">
                  <Share className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
                  <span>iPhone / iPad (Safari)</span>
                </p>
                <p className="text-xs leading-relaxed">
                  1. Open your published Mozhiva link in Safari.<br />
                  2. Tap the <strong>Share</strong> button.<br />
                  3. Select <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <p className="font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-1">
                  <Smartphone className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
                  <span>Android (Chrome)</span>
                </p>
                <p className="text-xs leading-relaxed">
                  1. Open your published Mozhiva link in Chrome.<br />
                  2. Tap the <strong>Menu (⋮)</strong> button.<br />
                  3. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                <p className="font-semibold text-[var(--text-primary)] flex items-center gap-2 mb-1">
                  <Monitor className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
                  <span>Desktop (Chrome / Edge)</span>
                </p>
                <p className="text-xs leading-relaxed">
                  Click the <strong>Install icon</strong> in the right side of the browser address bar to launch Mozhiva in its own window.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[42px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
