/**
 * Fixed background canvas reproducing the soft blush-white & swirling
 * pastel pink/lavender ribbon waves of the Mozhiva brand artwork.
 */
export function MozhivaCanvas() {
  return (
    <div
      aria-hidden="true"
      className="mozhiva-canvas-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-95 dark:opacity-45"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mz-wave-top-left" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8B4DD" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#F4C7F0" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="mz-wave-mid-soft" x1="0%" y1="30%" x2="100%" y2="70%">
            <stop offset="0%" stopColor="#E9CBF9" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#FCE0F3" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F7B8E4" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="mz-wave-bottom-right" x1="15%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F9D5EE" stopOpacity="0.48" />
            <stop offset="58%" stopColor="#F3AEE0" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#DFADF6" stopOpacity="0.48" />
          </linearGradient>

          <linearGradient id="mz-wave-bottom-deep" x1="0%" y1="80%" x2="100%" y2="15%">
            <stop offset="0%" stopColor="#F5BBE6" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#E4A3EC" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#D78BEA" stopOpacity="0.38" />
          </linearGradient>
        </defs>

        {/* Top-left silky blush wave */}
        <path
          d="M-60,0 L420,0 C310,120 190,155 85,260 C25,320 -15,390 -60,440 Z"
          fill="url(#mz-wave-top-left)"
        />
        <path
          d="M-40,210 C80,145 190,70 280,-10 L-40,-10 Z"
          fill="url(#mz-wave-top-left)"
          opacity="0.6"
        />

        {/* Sweeping translucent central lavender-pink arc */}
        <path
          d="M-80,505 C140,635 385,685 650,620 C915,555 1135,380 1510,415 L1510,940 L-80,940 Z"
          fill="url(#mz-wave-mid-soft)"
        />

        {/* Bottom-right signature rising silk wave */}
        <path
          d="M460,940 C720,860 950,690 1190,565 C1310,502 1405,455 1510,445 L1510,940 Z"
          fill="url(#mz-wave-bottom-right)"
        />
        <path
          d="M720,940 C940,835 1145,700 1350,605 C1415,575 1470,560 1510,555 L1510,940 Z"
          fill="url(#mz-wave-bottom-deep)"
        />

        {/* Subtle four-point diamond highlights matching the brand artwork */}
        <path
          d="M1292,755 L1301,781 L1327,790 L1301,799 L1292,825 L1283,799 L1257,790 L1283,781 Z"
          fill="#FFFFFF"
          opacity="0.62"
        />
        <path
          d="M168,142 L173,156 L187,161 L173,166 L168,180 L163,166 L149,161 L163,156 Z"
          fill="#FFFFFF"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}
