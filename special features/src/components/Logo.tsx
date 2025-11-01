export const Logo = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {/* Clean SVG Logo */}
      <svg 
        width="160" 
        height="40" 
        viewBox="0 0 160 40" 
        className="transition-transform duration-300 hover:scale-[1.02]"
      >
        <defs>
          <linearGradient id="ecleverGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: '#4ade80', stopOpacity: 1 }} />
            <stop offset="50%" style={{ stopColor: '#22c55e', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#86efac', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        
        {/* Stylized "e" icon */}
        <g transform="translate(0, 5)">
          <path
            d="M 15 5 C 20 5 25 8 25 15 C 25 22 20 25 15 25 C 10 25 5 22 5 15 L 15 15 L 15 12 C 12 12 10 13 10 15 C 10 17 12 18 15 18 C 18 18 20 17 20 15 C 20 10 18 8 15 8 C 12 8 10 9 8 11"
            fill="none"
            stroke="url(#ecleverGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="8" r="2" fill="#22c55e" opacity="0.6" />
        </g>
        
        {/* "eclever" text */}
        <text 
          x="32" 
          y="26" 
          fontFamily="system-ui, -apple-system, sans-serif" 
          fontSize="20" 
          fontWeight="600"
          fill="url(#ecleverGradient)"
          letterSpacing="0.5"
        >
          eclever
        </text>
      </svg>
      
      {/* Slogan */}
      <p className="text-xs font-semibold text-muted-foreground pl-1">
        Smart Trading. Smarter Results.
      </p>
    </div>
  );
};
