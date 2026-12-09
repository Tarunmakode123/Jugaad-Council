export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#21164F" />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="13.5"
        stroke="#FFAA00"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M32 15L47 41H17L32 15Z"
        stroke="#F4D96A"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeOpacity="0.9"
      />
      <circle cx="32" cy="33" r="6" fill="#FFAA00" />
      <circle
        cx="32"
        cy="15"
        r="4.5"
        fill="#FFAA00"
        stroke="#21164F"
        strokeWidth="1.5"
      />
      <circle
        cx="17"
        cy="41"
        r="4.5"
        fill="#818CF8"
        stroke="#21164F"
        strokeWidth="1.5"
      />
      <circle
        cx="47"
        cy="41"
        r="4.5"
        fill="#FB7185"
        stroke="#21164F"
        strokeWidth="1.5"
      />
    </svg>
  );
}
