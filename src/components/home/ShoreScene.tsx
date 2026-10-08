"use client";

import "./shore.css";

/** Drawn shore. The lamp turns; the water moves. Not a photograph, not a diagram. */
export function ShoreScene() {
  return (
    <div className="shore" aria-hidden>
      <div className="shore-sky" />
      <div className="shore-cloud shore-cloud-a" />
      <div className="shore-cloud shore-cloud-b" />

      <svg className="shore-sea" viewBox="0 0 1200 480" preserveAspectRatio="none">
        <path className="shore-wave" fill="#1a2c34" d="M0 180 C 80 140 140 220 220 180 C 300 140 360 220 440 180 C 520 140 580 220 660 180 C 740 140 800 220 880 180 C 960 140 1020 220 1100 180 C 1160 150 1200 170 1280 160 L1280 480 L-80 480 Z" />
        <path className="shore-wave shore-wave-b" fill="#243840" d="M-40 240 C 60 200 140 280 240 240 C 340 200 420 280 520 240 C 620 200 700 280 800 240 C 900 200 980 280 1080 240 C 1160 210 1240 230 1320 220 L1320 480 L-80 480 Z" />
        <path className="shore-wave shore-wave-c" fill="#1c333c" d="M0 300 C 100 270 180 330 280 300 C 380 270 460 330 560 300 C 660 270 740 330 840 300 C 940 270 1020 330 1120 300 L1280 280 L1280 480 L0 480 Z" />
        <path fill="#15262c" d="M0 360 C 200 340 400 380 600 350 C 800 320 1000 370 1200 340 L1200 480 L0 480 Z" />
      </svg>

      <svg className="shore-land" viewBox="0 0 480 520" preserveAspectRatio="xMaxYMax meet">
        <path
          fill="#2a3338"
          d="M480 520 L480 210 C 430 180 390 230 340 250 C 280 274 250 220 190 250 C 140 274 120 340 70 360 C 30 376 0 350 0 390 L0 520 Z"
        />
        <path
          fill="#343e44"
          d="M480 520 L480 280 C 420 250 380 300 320 318 C 270 334 250 300 200 320 C 160 336 140 390 90 408 L40 430 L0 460 L0 520 Z"
        />
        <path
          fill="#3a444a"
          d="M300 430 C 340 390 390 400 430 370 C 450 390 470 420 480 430 L480 520 L260 520 C 250 490 270 460 300 430 Z"
        />
      </svg>

      <div className="shore-station">
        <svg className="shore-tower" viewBox="0 0 160 340">
        <path fill="#242c30" d="M18 318 C 40 286 120 286 142 318 L150 340 L10 340 Z" />
        <path fill="#e6e1d6" d="M58 312 L70 118 H90 L102 312 Z" />
        <path fill="#cfc8ba" d="M80 118 L102 312 H90 L80 118 Z" />
        <path fill="#3c342c" d="M74 312 v-26 h12 v26 Z" />
        <rect x="75" y="250" width="10" height="16" rx="1" fill="#2c3438" />
        <rect x="75" y="204" width="10" height="16" rx="1" fill="#2c3438" />
        <rect x="75" y="158" width="10" height="16" rx="1" fill="#2c3438" />
        <path fill="#4e4840" d="M62 122 H98 L104 136 H56 Z" />
        <rect x="64" y="100" width="32" height="24" rx="1" fill="#1c1e20" />
        <rect x="68" y="104" width="6" height="16" fill="#f2c46b" />
        <rect x="77" y="104" width="6" height="16" fill="#ffe3a6" />
        <rect x="86" y="104" width="6" height="16" fill="#f2c46b" opacity="0.8" />
        <path fill="#2a2c2e" d="M62 100 Q80 74 98 100 Z" />
        <path stroke="#2a2c2e" strokeWidth="2" d="M80 74 V62" />
        <circle cx="80" cy="60" r="2.4" fill="#f2c46b" />
      </svg>

      <div className="shore-lamp">
        <div className="shore-glow" />
        <div className="shore-beam" />
        <div className="shore-beam shore-beam-back" />
      </div>
      </div>
    </div>
  );
}
