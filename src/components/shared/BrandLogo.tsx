import { useId } from "react";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const bgId = `jc-bg-${uid}`;
  const goldId = `jc-gold-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A1C6A" />
          <stop offset="100%" stopColor="#140D33" />
        </linearGradient>
        <linearGradient id={goldId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4D96A" />
          <stop offset="55%" stopColor="#FFAA00" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        stroke={`url(#${goldId})`}
        strokeOpacity="0.6"
        strokeWidth="2"
      />
      <circle cx="32" cy="21" r="10" stroke="#FFAA00" strokeWidth="2.4" strokeOpacity="0.92" />
      <circle cx="22" cy="39" r="10" stroke="#818CF8" strokeWidth="2.4" strokeOpacity="0.92" />
      <circle cx="42" cy="39" r="10" stroke="#FB7185" strokeWidth="2.4" strokeOpacity="0.92" />
      <path
        d="M32 23.5L35.2 30.8L42.5 34L35.2 37.2L32 44.5L28.8 37.2L21.5 34L28.8 30.8L32 23.5Z"
        fill={`url(#${goldId})`}
      />
      <circle cx="32" cy="34" r="2.6" fill="#140D33" />
    </svg>
  );
}
