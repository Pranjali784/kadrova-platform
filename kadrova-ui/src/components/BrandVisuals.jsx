import React from 'react';

export function EnterpriseHeroVisual() {
  return (
    <div className="hero-visual-frame" aria-hidden="true">
      <svg viewBox="0 0 460 320" className="hero-svg">
        <defs>
          <linearGradient id="kadrovaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="428" height="288" rx="18" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
        <rect x="36" y="38" width="150" height="12" rx="6" fill="#dbeafe" />
        <rect x="36" y="60" width="210" height="8" rx="4" fill="#e2e8f0" />

        {/* Left module card */}
        <rect x="36" y="90" width="182" height="92" rx="12" fill="#f8fafc" stroke="#cbd5e1" />
        <circle cx="60" cy="114" r="10" fill="url(#kadrovaGrad)" />
        <rect x="80" y="108" width="110" height="8" rx="4" fill="#1e293b" />
        <rect x="80" y="122" width="82" height="6" rx="3" fill="#64748b" />
        <rect x="48" y="146" width="156" height="22" rx="6" fill="#eff6ff" />
        <rect x="58" y="154" width="90" height="6" rx="3" fill="#1d4ed8" />

        {/* Right candidate assessment panel */}
        <rect x="234" y="90" width="190" height="186" rx="12" fill="#0f172a" />
        <text x="252" y="120" fill="#93c5fd" fontSize="10.5" fontWeight="700">ROLE FIT ASSESSMENT</text>
        <text x="252" y="154" fill="#ffffff" fontSize="28" fontWeight="700">92%</text>
        <rect x="252" y="168" width="154" height="7" rx="3.5" fill="#1e293b" />
        <rect x="252" y="168" width="138" height="7" rx="3.5" fill="#38bdf8" />

        <rect x="252" y="192" width="154" height="32" rx="8" fill="#1e293b" />
        <text x="264" y="212" fill="#e2e8f0" fontSize="10">Skill Alignment: High</text>

        <rect x="252" y="234" width="154" height="28" rx="8" fill="#1d4ed8" />
        <text x="276" y="252" fill="#ffffff" fontSize="10.5" fontWeight="600">Referral Attribution</text>

        {/* Bottom left policy scope pill */}
        <rect x="36" y="198" width="182" height="78" rx="12" fill="#f0fdf4" stroke="#bbf7d0" />
        <text x="50" y="222" fill="#166534" fontSize="10" fontWeight="700">LOCATION GOVERNANCE</text>
        <text x="50" y="242" fill="#15803d" fontSize="9.8">Office &amp; remote boundaries</text>
        <text x="50" y="258" fill="#166534" fontSize="9.5">Role-scoped access control</text>
      </svg>
    </div>
  );
}

export function AboutEditorialBanner() {
  return (
    <div className="editorial-banner-art" aria-hidden="true">
      <svg viewBox="0 0 520 150" className="banner-svg">
        <rect x="0" y="12" width="520" height="126" rx="16" fill="#eff6ff" />
        <circle cx="84" cy="75" r="34" fill="#1d4ed8" opacity="0.12" />
        <circle cx="84" cy="75" r="18" fill="#1d4ed8" />
        <line x1="102" y1="75" x2="225" y2="75" stroke="#93c5fd" strokeWidth="3" strokeDasharray="6 6" />
        <rect x="225" y="45" width="120" height="60" rx="10" fill="#ffffff" stroke="#bfdbfe" />
        <text x="242" y="70" fill="#1e3a8a" fontSize="11" fontWeight="700">ROLE ACCESS</text>
        <text x="242" y="88" fill="#475569" fontSize="9.5">Guest · Employee · HR</text>
        <line x1="345" y1="75" x2="410" y2="75" stroke="#93c5fd" strokeWidth="3" strokeDasharray="6 6" />
        <circle cx="436" cy="75" r="24" fill="#0ea5e9" opacity="0.16" />
        <circle cx="436" cy="75" r="12" fill="#0284c7" />
      </svg>
    </div>
  );
}
