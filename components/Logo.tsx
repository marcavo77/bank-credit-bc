import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
  onClick?: () => void;
}

export const BankCreditLionIcon: React.FC<{ size?: number | string; className?: string }> = ({
  size = 36,
  className = ''
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`flex-shrink-0 drop-shadow-md ${className}`}
    >
      <defs>
        <linearGradient id="bcLogoOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7A1A" />
          <stop offset="55%" stopColor="#FF6200" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="bcLogoNavy" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0A194E" />
          <stop offset="100%" stopColor="#050B24" />
        </linearGradient>
      </defs>

      <rect width="100" height="100" rx="24" fill="url(#bcLogoOrange)" />
      <rect width="94" height="94" x="3" y="3" rx="21" fill="none" stroke="rgba(255, 255, 255, 0.28)" strokeWidth="2" />

      <path
        d="M50 14 L61 20 L73 19 L77 31 L85 40 L80 53 L82 65 L71 73 L64 84 L50 86 L36 84 L29 73 L18 65 L20 53 L15 40 L23 31 L27 19 L39 20 Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M35 34 L50 28 L65 34 L68 50 L61 66 L50 74 L39 66 L32 50 Z"
        fill="#FFFFFF"
      />
      <path d="M38 44 L45 46 L42 49 Z" fill="url(#bcLogoNavy)" />
      <path d="M62 44 L55 46 L58 49 Z" fill="url(#bcLogoNavy)" />
      <path d="M46 55 L54 55 L50 61 Z" fill="url(#bcLogoNavy)" />
      <path d="M44 65 Q50 69 56 65" fill="none" stroke="url(#bcLogoNavy)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  showTagline = false,
  className = '',
  onClick
}) => {
  const sizeMap = {
    sm: { icon: 28, text: 'text-base sm:text-lg', subtext: 'text-[8px]' },
    md: { icon: 38, text: 'text-lg sm:text-xl', subtext: 'text-[9px]' },
    lg: { icon: 48, text: 'text-2xl', subtext: 'text-[10px]' },
    xl: { icon: 64, text: 'text-3xl sm:text-4xl', subtext: 'text-xs' }
  };

  const currentSize = sizeMap[size];

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      <BankCreditLionIcon size={currentSize.icon} />

      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center tracking-wider font-sans">
            <span className={`${currentSize.text} font-black text-white`}>BANK CREDIT</span>
            <span className={`${currentSize.text} font-black text-[#FF6200] ml-1.5 px-1.5 py-0.5 rounded bg-[#FF6200]/15 border border-[#FF6200]/40`}>BC</span>
          </div>
          {showTagline && (
            <span className={`${currentSize.subtext} font-semibold uppercase tracking-[0.25em] text-orange-400/90 mt-1`}>
              The Future of Banking
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
