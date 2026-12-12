import React from 'react';

interface VeilLogoProps {
  variant?: 'full' | 'compact' | 'symbol';
  className?: string;
}

export const VeilLogo: React.FC<VeilLogoProps> = ({
  variant = 'full',
  className = '',
}) => {
  const SymbolSvg = (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={variant === 'symbol' ? 'w-12 h-12' : variant === 'compact' ? 'w-8 h-8' : 'w-12 h-12'}
    >
      <rect
        x="6"
        y="6"
        width="108"
        height="108"
        stroke="#A98C57"
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <path
        d="M22 22H42L60 78L78 22H98L64 98H56L22 22Z"
        fill="#E5DEC9"
      />
      <path
        d="M58.8 20H61.2V65L60 72L58.8 65V20Z"
        fill="#A98C57"
      />
      <rect x="51" y="103" width="18" height="2.4" fill="#8C2733" />
    </svg>
  );

  if (variant === 'symbol') {
    return <span className={`inline-flex items-center ${className}`}>{SymbolSvg}</span>;
  }

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        {SymbolSvg}
        <span className="font-editorial text-xl tracking-[0.34em] text-[#E5DEC9] leading-none">
          VEIL
        </span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-4 ${className}`}>
      {SymbolSvg}
      <div className="flex flex-col">
        <span className="font-editorial text-4xl sm:text-5xl tracking-[0.32em] text-[#E5DEC9] leading-none">
          VEIL
        </span>
        <span className="mt-1.5 border-t border-[#A98C57]/40 pt-1 font-archive text-[10px] sm:text-[11px] tracking-[0.32em] text-[#C7AB74] uppercase">
          THE TRUTH BEHIND THE SILENCE
        </span>
      </div>
    </div>
  );
};
