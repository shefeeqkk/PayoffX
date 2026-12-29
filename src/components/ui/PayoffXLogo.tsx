interface PayoffXLogoProps {
  className?: string;
}

export function PayoffXLogo({ className = 'h-9 w-9' }: PayoffXLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="payoffxLogoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="55%" stopColor="#111118" />
          <stop offset="100%" stopColor="#06281E" />
        </linearGradient>
        <linearGradient id="payoffxLogoA" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A5B4FC" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id="payoffxLogoB" x1="16" y1="48" x2="48" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#payoffxLogoBg)"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.5"
      />
      <path d="M18 19L46 47" stroke="url(#payoffxLogoA)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M18 47L46 19" stroke="url(#payoffxLogoB)" strokeWidth="6.5" strokeLinecap="round" />
      <path
        d="M37 19H46V28"
        stroke="#34D399"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
