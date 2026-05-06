import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-12 h-12", showText = false, light = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src="/assets/Logo app fiso.png" 
        alt="Fisio Saúde Logo" 
        className="w-full h-full object-contain"
      />
      
      {showText && (
        <div className={`flex flex-col leading-none ${light ? 'text-white' : 'text-slate-900'}`}>
          <span className="text-xl font-bold tracking-tight">Fisio</span>
          <span className="text-xl font-light">Saúde</span>
        </div>
      )}
    </div>
  );
};
