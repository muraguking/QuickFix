
import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: 'dark' | 'light';
}

export const GoogleLogo: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10", showText = false, variant = 'dark' }) => {
  return (
    <div className={`flex items-center gap-2 ${showText ? 'flex-row' : ''}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="logoGradient" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="#6750A4" />
            <stop offset="100%" stopColor="#7D5260" />
          </linearGradient>
        </defs>

        <rect x="10" y="10" width="80" height="80" rx="24" fill="url(#logoGradient)" className="shadow-md" />
        
        <path 
          d="M62 32C62 27.5817 58.4183 24 54 24C51.2865 24 48.8866 25.3474 47.4224 27.3956L36.5 42L32 46.5L40 54.5L54 40.5L61.8353 49.3044C62.5826 48.3744 63.1574 47.2691 63.4986 46.0532C63.8271 44.8824 64 43.664 64 42.4142V34C64 32.8954 63.1046 32 62 32Z" 
          fill="white" 
          fillOpacity="0.9"
        />
        <path
          d="M43 59L34 68C32.8954 69.1046 32.8954 70.8954 34 72C35.1046 73.1046 36.8954 73.1046 38 72L47 63L43 59Z"
          fill="white"
          fillOpacity="0.9"
        />

        <path
          d="M58 28L48 44H56L46 68L72 46H62L70 28H58Z"
          fill="#FFB400"
          stroke="white"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-extrabold tracking-tight ${variant === 'light' ? 'text-surface-on' : 'text-primary-on'} text-xl`}>
            Quick<span className="text-primary">Fix</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
