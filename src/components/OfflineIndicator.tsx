import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-4 lg:left-[272px] z-50 rounded-2xl border border-[#F3C6CA] dark:border-[#6B2D34] bg-[#FEF4F5] dark:bg-[#2F1A1D] px-4 py-2.5 shadow-[var(--shadow-elevated)] flex items-center gap-2 text-xs font-semibold text-[#8E222B] dark:text-[#F9C6CB]"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline mode — History and Favorites remain available.</span>
    </div>
  );
}
