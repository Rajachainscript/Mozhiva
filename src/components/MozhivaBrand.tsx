import { useState } from 'react';

export const MOZHIVA_LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_87a92024.png';

interface MozhivaIconProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Displays the rounded-square Mozhiva app icon directly from the user's
 * attached brand sheet using a precision viewport crop (no extra files).
 */
export function MozhivaIcon({ size = 'md', className = '' }: MozhivaIconProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-[10px]'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-9 h-9 rounded-xl';

  if (failed) {
    return (
      <div
        className={`${dims} bg-[linear-gradient(135deg,#8B3FE8_0%,#E85AA7_100%)] text-white flex items-center justify-center font-display font-bold shrink-0 ${className}`}
      >
        M
      </div>
    );
  }

  return (
    <div
      className={`${dims} relative overflow-hidden bg-white border border-[var(--border-subtle)] shadow-xs shrink-0 ${className}`}
    >
      <img
        src={MOZHIVA_LOGO_SRC}
        alt="Mozhiva icon"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="absolute max-w-none pointer-events-none select-none"
        style={{
          width: '298%',
          height: '298%',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -76.5%)',
        }}
      />
    </div>
  );
}

interface MozhivaFullLogoProps {
  className?: string;
}

/**
 * Displays the full Mozhiva brand artwork on its matching pastel wave canvas.
 */
export function MozhivaFullLogo({ className = '' }: MozhivaFullLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`aspect-square w-full flex flex-col items-center justify-center p-8 text-center rounded-3xl bg-[var(--surface-tint-soft)] border border-[var(--border-subtle)] ${className}`}
      >
        <p className="font-display text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Mozhiva
        </p>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Say Better. Connect Deeper.
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-2">
          AI Message Maker
        </p>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[#FDF4FB] shadow-[var(--shadow-card)] ${className}`}
    >
      <img
        src={MOZHIVA_LOGO_SRC}
        alt="Mozhiva — Say Better. Connect Deeper. AI Message Maker"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
