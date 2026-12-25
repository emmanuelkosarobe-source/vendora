interface VendoraLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

export function VendoraLogo({ variant = 'light', showTagline = false }: VendoraLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-vendora-navy';
  const markBg = variant === 'light' ? 'bg-white text-vendora-navy' : 'bg-vendora-navy text-white';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`w-9 h-9 rounded-xl ${markBg} flex items-center justify-center shadow-sm`}>
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6l8 13L20 6" />
          <path d="M9 6l3 5 3-5" stroke="#1463E8" strokeWidth="2.4" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`text-xl font-extrabold tracking-tight ${textColor}`}>
          Vendora
        </span>
        {showTagline && (
          <span className={`text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${variant === 'light' ? 'text-blue-200' : 'text-slate-500'}`}>
            Discover. Connect. Grow.
          </span>
        )}
      </div>
    </div>
  );
}
