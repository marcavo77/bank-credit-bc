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
  const dimension = typeof size === 'number' ? `${size}px` : size;

  return (
    <img
      src="/logo.png"
      alt="Bank credit BC"
      style={{ width: dimension, height: dimension }}
      className={`flex-shrink-0 object-contain drop-shadow-md select-none ${className}`}
      draggable={false}
    />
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
