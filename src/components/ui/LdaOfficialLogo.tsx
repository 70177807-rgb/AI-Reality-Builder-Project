import React from 'react';

export function LdaOfficialLogo({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Lahore Development Authority (LDA) Official Emblem"
    >
      <circle cx="60" cy="60" r="56" fill="#0F4C3A" stroke="#C5A059" strokeWidth="4" />
      <circle cx="60" cy="60" r="47" fill="none" stroke="#E5D1A1" strokeWidth="1.5" strokeDasharray="3 3" />
      {/* Minar-e-Pakistan / Mughal Arch Architectural Silhouette */}
      <path
        d="M60 22L65 36H55L60 22Z"
        fill="#DEC084"
      />
      <rect x="56" y="36" width="8" height="28" rx="1" fill="#FAF9F5" />
      <path
        d="M42 68C42 58 50 52 60 52C70 52 78 58 78 68V74H42V68Z"
        fill="#C5A059"
        fillOpacity="0.9"
      />
      <rect x="36" y="74" width="48" height="5" rx="2" fill="#FAF9F5" />
      <text
        x="60"
        y="95"
        textAnchor="middle"
        fill="#FAF9F5"
        fontSize="15"
        fontWeight="700"
        fontFamily="serif"
        letterSpacing="2.5"
      >
        LDA
      </text>
      <text
        x="60"
        y="106"
        textAnchor="middle"
        fill="#DEC084"
        fontSize="6.2"
        fontWeight="600"
        letterSpacing="1.2"
      >
        LAHORE
      </text>
    </svg>
  );
}
