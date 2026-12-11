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
          <stop offset="0%" stopColor="#FF7315" />
          <stop offset="100%" stopColor="#FF5500" />
        </linearGradient>
      </defs>

      {/* Vibrant Orange Rounded Square */}
      <rect x="2" y="2" width="96" height="96" rx="22" fill="url(#bcLogoOrange)" />

      {/* Outer Beveled Shield Mane Outline */}
      <path
        d="M50 13 L69 18 L81 30 L81 49 L73 68 L50 86 L27 68 L19 49 L19 30 L31 18 Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Faceted Geometric Mane Spokes & Bridges */}
      <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1="50" y1="13" x2="50" y2="27" />
        <line x1="31" y1="18" x2="39" y2="29" />
        <line x1="69" y1="18" x2="61" y2="29" />
        <line x1="19" y1="30" x2="33" y2="36" />
        <line x1="81" y1="30" x2="67" y2="36" />
        <line x1="19" y1="49" x2="32" y2="49" />
        <line x1="81" y1="49" x2="68" y2="49" />
        <line x1="27" y1="68" x2="40" y2="63" />
        <line x1="73" y1="68" x2="60" y2="63" />
        <line x1="50" y1="86" x2="50" y2="73" />
        <polyline points="35,23 50,20 65,23" />
        <polyline points="24,39 24,58 36,69 50,79 64,69 76,58 76,39" />
      </g>

      {/* Solid White Lion Face Silhouette */}
      <path
        d="M50 28 C53.5 28 56.5 26 60 27.5 C63.5 26 68 27.5 69.5 31 C71 34 69 38 68 40 C70 44 69.5 50 66 55 C63 60 60 66 55.5 71 C53 74 47 74 44.5 71 C40 66 37 60 34 55 C30.5 50 30 44 32 40 C31 38 29 34 30.5 31 C32 27.5 36.5 26 40 27.5 C43.5 26 46.5 28 50 28 Z"
        fill="#FFFFFF"
      />

      {/* Sculpted Facial Features (Orange Cutouts) */}
      <path d="M34.5 40.5 L47 43.8 L45.5 46.5 L36.5 44.5 Z" fill="#FF6200" />
      <path d="M65.5 40.5 L53 43.8 L54.5 46.5 L63.5 44.5 Z" fill="#FF6200" />
      <path d="M48 43.5 L52 43.5 L52 54 L57 54.5 L50 62 L43 54.5 L48 54 Z" fill="#FF6200" />
      <path
        d="M50 61.5 L50 66 M44.5 66.2 Q50 69.2 55.5 66.2 M47.5 70.2 Q50 71.8 52.5 70.2"
        fill="none"
        stroke="#FF6200"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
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
    sm: { icon: 28, text: 'text-base sm:text-lg', badge: 'text-sm px-1.5 py-0.5 rounded', subtext: 'text-[8px]' },
    md: { icon: 38, text: 'text-lg sm:text-xl', badge: 'text-base sm:text-lg px-2 py-0.5 rounded-md', subtext: 'text-[9px]' },
    lg: { icon: 48, text: 'text-2xl', badge: 'text-xl px-2.5 py-0.5 rounded-lg', subtext: 'text-[10px]' },
    xl: { icon: 64, text: 'text-3xl sm:text-4xl', badge: 'text-2xl sm:text-3xl px-3 py-1 rounded-xl', subtext: 'text-xs' }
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
            <span className={`${currentSize.badge} font-black bg-[#FF6200] text-white ml-2 shadow-sm shadow-orange-500/40 leading-none`}>BC</span>
          </div>
          {showTagline && (
            <span className={`${currentSize.subtext} font-semibold uppercase tracking-[0.25em] text-orange-400/90 mt-1.5`}>
              The Future of Banking
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
