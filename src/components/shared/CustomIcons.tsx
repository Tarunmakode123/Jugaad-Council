"use client";

interface IconProps {
  className?: string;
}

export function SutradharIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="#FFAA00" fillOpacity="0.18" stroke="#FFAA00" strokeWidth="1.75" />
      <path d="M16 6V10M16 22V26M6 16H10M22 16H26" stroke="#F4D96A" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M19.5 12.5L17.2 17.2L12.5 19.5L14.8 14.8L19.5 12.5Z" fill="#FFAA00" stroke="#21164F" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function KaryakartaIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="6" fill="#6366F1" fillOpacity="0.16" stroke="#818CF8" strokeWidth="1.75" />
      <path d="M10 12H22M10 17H18M10 22H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="20" r="4" fill="#FFAA00" />
      <path d="M20.5 20L21.6 21.1L23.7 19" stroke="#171039" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NuksdaarIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 4L26 8.5V15.5C26 21.6 21.7 26.8 16 28.5C10.3 26.8 6 21.6 6 15.5V8.5L16 4Z"
        fill="#F43F5E"
        fillOpacity="0.18"
        stroke="#FB7185"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M16 11V17" stroke="#FFAA00" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="21" r="1.4" fill="#FFAA00" />
    </svg>
  );
}

export function CollegeFestIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 24H27" stroke="#FFAA00" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 24V12L16 7L24 12V24" stroke="#F4D96A" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 14L16 20L20 14" stroke="#FFAA00" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="7" r="2.2" fill="#FFAA00" />
    </svg>
  );
}

export function WeddingSangeetIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M7 26V13C7 8.5 11 5.5 16 5.5C21 5.5 25 8.5 25 13V26" stroke="#FFAA00" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 13C10 15.5 13 15.5 16 13C19 15.5 22 15.5 25 13" stroke="#F4D96A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 16.5C16 16.5 19.5 19.5 19.5 22C19.5 23.9 17.9 25.5 16 25.5C14.1 25.5 12.5 23.9 12.5 22C12.5 19.5 16 16.5 16 16.5Z" fill="#FFAA00" />
    </svg>
  );
}

export function TechWorkshopIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="7" width="20" height="14" rx="3" fill="#FFAA00" fillOpacity="0.16" stroke="#FFAA00" strokeWidth="1.75" />
      <path d="M4 24H28" stroke="#F4D96A" strokeWidth="2" strokeLinecap="round" />
      <path d="M12.5 12L10 14L12.5 16M19.5 12L22 14L19.5 16M17 11.5L15 16.5" stroke="#FFAA00" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CorporateMeetupIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="7" y="6" width="11" height="20" rx="2" fill="#FFAA00" fillOpacity="0.16" stroke="#FFAA00" strokeWidth="1.75" />
      <rect x="18" y="12" width="7" height="14" rx="1.5" stroke="#F4D96A" strokeWidth="1.6" />
      <path d="M10.5 11H14.5M10.5 15H14.5M10.5 19H14.5" stroke="#FFAA00" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BirthdayIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="18" width="20" height="8" rx="2" fill="#FFAA00" fillOpacity="0.2" stroke="#FFAA00" strokeWidth="1.75" />
      <rect x="9" y="12" width="14" height="6" rx="1.5" stroke="#F4D96A" strokeWidth="1.6" />
      <path d="M16 12V8" stroke="#F4D96A" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="16" cy="6" r="2" fill="#FFAA00" />
    </svg>
  );
}

export function HousePartyIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 15L16 6L27 15" stroke="#FFAA00" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 13.5V25H24V13.5" stroke="#F4D96A" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="16" cy="18.5" r="3" fill="#FFAA00" />
    </svg>
  );
}

export function BudgetLockIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#FFAA00" fillOpacity="0.16" stroke="#FFAA00" strokeWidth="1.75" />
      <path d="M12 11H20M12 14.5H20M14 11C16.5 11 17.5 12.5 17.5 14.5C17.5 16.5 15.5 17.5 12.5 17.5L18.5 22.5" stroke="#FFAA00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MonsoonShieldIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 16C6 10.5 10.5 6 16 6C21.5 6 26 10.5 26 16H6Z" fill="#FFAA00" fillOpacity="0.2" stroke="#FFAA00" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M16 16V23.5C16 25 14.8 26 13.5 26C12.2 26 11.5 25.2 11.5 24" stroke="#F4D96A" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function ResilienceGaugeIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 21A10 10 0 1 1 26 21" stroke="#F4D96A" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 18L22 12" stroke="#FFAA00" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="18" r="2.5" fill="#FFAA00" />
    </svg>
  );
}
