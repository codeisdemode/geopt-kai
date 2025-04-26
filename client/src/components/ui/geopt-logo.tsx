import React from "react";

interface GeoptLogoProps {
  variant?: "default" | "light";
  className?: string;
}

export function GeoptLogo({ variant = "default", className = "" }: GeoptLogoProps) {
  const primaryColor = variant === "default" ? "#3B82F6" : "#FFFFFF";
  const secondaryColor = variant === "default" ? "#6366F1" : "#A5B4FC";
  const textColor = variant === "default" ? "#1E293B" : "#FFFFFF";
  const accentColor = variant === "default" ? "#10B981" : "#34D399";

  return (
    <div className={className}>
      <svg viewBox="0 0 240 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
        {/* AI Graph Element */}
        <g className="logo-graph">
          <path d="M30 30C30 41.0457 21.0457 50 10 50C10 38.9543 18.9543 30 30 30Z" fill={primaryColor} />
          <path d="M30 30C30 18.9543 21.0457 10 10 10C10 21.0457 18.9543 30 30 30Z" fill={secondaryColor} />
          <circle cx="10" cy="30" r="5" fill={accentColor} />
          <path d="M30 30L50 20M30 30L50 40" stroke={primaryColor} strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="20" r="4" fill={secondaryColor} />
          <circle cx="50" cy="40" r="4" fill={primaryColor} />
        </g>

        {/* Text */}
        <g className="logo-text">
          <text x="70" y="35" fontSize="24" fontWeight="bold" fontFamily="Inter, sans-serif" fill={textColor}>
            GEOPT
          </text>
        </g>

        {/* Tagline */}
        <text x="70" y="50" fontSize="10" fontFamily="sans-serif" fontWeight="500" fill={textColor}>
          AI-FIRST OPTIMIZATION
        </text>
      </svg>
    </div>
  );
}

export default GeoptLogo;