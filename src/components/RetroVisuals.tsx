import React, { useState, useEffect } from 'react';

interface CartoonKsrtcBusProps {
  onHornClick: () => void;
  hornClicks: number;
  secretHornMode: boolean;
  destinationText?: string;
  compact?: boolean;
  onBusBodyClick?: () => void;
}

export const CartoonKsrtcBus: React.FC<CartoonKsrtcBusProps> = ({
  onHornClick,
  hornClicks,
  secretHornMode,
  destinationText = 'BENGALURU → PATIENCE NAGAR',
  compact = false,
  onBusBodyClick,
}) => {
  const [honking, setHonking] = useState(false);

  const triggerHorn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHonking(true);
    onHornClick();
    window.setTimeout(() => setHonking(false), 550);
  };

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${
        secretHornMode ? 'animate-disco-bus' : 'animate-bus-bounce'
      }`}
      onClick={onBusBodyClick}
    >
      {honking && (
        <div className="absolute -top-8 right-2 z-20 bg-[#fff3b0] border-2 border-[#b81d13] px-2 py-0.5 text-xs font-bold font-comic text-[#b81d13] shadow-md">
          POMMM-POMMM!! 📢
        </div>
      )}

      {secretHornMode && (
        <div className="mb-1 bg-[#b81d13] text-[#fff3b0] border-2 border-black px-3 py-0.5 text-xs font-bold font-retro tracking-wider">
          🎉 SECRET HORN DISCO PARADE UNLOCKED! (10+ HORNS!) 🎉
        </div>
      )}

      <svg
        viewBox="0 0 360 155"
        className={compact ? 'w-64 h-auto' : 'w-full max-w-[380px] h-auto'}
        role="img"
        aria-label="Parody Cartoon KSRTC Red Bus"
      >
        {/* Exhaust smoke puffs */}
        <circle cx="24" cy="118" r="7" fill="#b0b0b0" opacity="0.65" />
        <circle cx="11" cy="112" r="5" fill="#c8c8c8" opacity="0.5" />
        <circle cx="36" cy="121" r="4" fill="#999999" opacity="0.7" />

        {/* Road shadow */}
        <ellipse cx="192" cy="144" rx="145" ry="7" fill="#5b5447" opacity="0.35" />

        {/* Main Bus Chassis (Iconic Red & Cream Sarige Parody) */}
        <rect
          x="42"
          y="26"
          width="290"
          height="98"
          rx="12"
          fill="#c41e16"
          stroke="#1a1a1a"
          strokeWidth="3.5"
        />
        {/* Cream top stripe */}
        <rect x="44" y="28" width="286" height="22" rx="9" fill="#f7eed6" />
        {/* Yellow middle racing stripe */}
        <rect x="43" y="84" width="288" height="10" fill="#ffd43b" stroke="#1a1a1a" strokeWidth="1.5" />

        {/* Roof luggage carrier */}
        <rect x="70" y="16" width="205" height="10" fill="#6b6b6b" stroke="#1a1a1a" strokeWidth="2" />
        <rect x="92" y="8" width="38" height="10" rx="2" fill="#8d5524" stroke="#1a1a1a" strokeWidth="1.5" />
        <rect x="144" y="10" width="28" height="8" rx="2" fill="#2b59c3" stroke="#1a1a1a" strokeWidth="1.5" />

        {/* Destination board */}
        <rect x="180" y="31" width="142" height="15" rx="2" fill="#002855" stroke="#111" strokeWidth="1.5" />
        <text
          x="251"
          y="42"
          textAnchor="middle"
          fill="#fff3b0"
          fontSize="7.5"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {destinationText.slice(0, 26)}
        </text>

        {/* Side label */}
        <text
          x="110"
          y="42"
          textAnchor="middle"
          fill="#b81d13"
          fontSize="11"
          fontFamily="serif"
          fontWeight="bold"
        >
          KSRTC PARODY
        </text>

        {/* Passenger Windows */}
        {[58, 102, 146, 190, 234].map((wx, idx) => (
          <g key={wx}>
            <rect
              x={wx}
              y="54"
              width="36"
              height="25"
              rx="3"
              fill="#d8ecff"
              stroke="#1a1a1a"
              strokeWidth="2"
            />
            {/* Silly passenger silhouettes */}
            <circle cx={wx + 18} cy={65} r="5.5" fill={idx % 2 === 0 ? '#3a2d28' : '#5e4339'} />
            <path
              d={`M ${wx + 9} 78 Q ${wx + 18} 69 ${wx + 27} 78`}
              fill={idx === 2 ? '#002855' : '#4a5568'}
            />
          </g>
        ))}

        {/* Front windshield + stressed driver */}
        <path
          d="M 282 54 L 324 54 Q 330 54 330 62 L 330 81 L 282 81 Z"
          fill="#c4e4ff"
          stroke="#1a1a1a"
          strokeWidth="2"
        />
        {/* Driver head */}
        <circle cx="305" cy="67" r="6.5" fill="#8d5524" stroke="#1a1a1a" strokeWidth="1.2" />
        {/* Driver Khaki cap */}
        <rect x="298" y="59" width="14" height="4" fill="#c2a266" stroke="#1a1a1a" strokeWidth="1" />
        {/* Steering wheel */}
        <line x1="313" y1="77" x2="323" y2="71" stroke="#111" strokeWidth="2.5" />

        {/* Side lettering */}
        <text
          x="166"
          y="109"
          textAnchor="middle"
          fill="#fff3b0"
          fontSize="9"
          fontFamily="monospace"
          fontWeight="bold"
        >
          SEAT TORTURE EXPRESS • EST 2001
        </text>

        {/* Front Headlight */}
        <circle
          cx="328"
          cy="106"
          r="7"
          fill={honking ? '#ffff00' : '#fff3b0'}
          stroke="#1a1a1a"
          strokeWidth="2"
        />
        {honking && (
          <polygon points="335,100 359,90 359,122 335,112" fill="#fff066" opacity="0.65" />
        )}

        {/* Bumper */}
        <rect x="36" y="116" width="302" height="9" rx="3" fill="#4a4a4a" stroke="#111" strokeWidth="2" />

        {/* Rear Wheel */}
        <g className="animate-wheel-spin">
          <circle cx="106" cy="126" r="18" fill="#222" stroke="#000" strokeWidth="2.5" />
          <circle cx="106" cy="126" r="8" fill="#d9d9d9" stroke="#555" strokeWidth="2" />
          <line x1="106" y1="118" x2="106" y2="134" stroke="#333" strokeWidth="2" />
          <line x1="98" y1="126" x2="114" y2="126" stroke="#333" strokeWidth="2" />
        </g>

        {/* Front Wheel */}
        <g className="animate-wheel-spin">
          <circle cx="272" cy="126" r="18" fill="#222" stroke="#000" strokeWidth="2.5" />
          <circle cx="272" cy="126" r="8" fill="#d9d9d9" stroke="#555" strokeWidth="2" />
          <line x1="272" y1="118" x2="272" y2="134" stroke="#333" strokeWidth="2" />
          <line x1="264" y1="126" x2="280" y2="126" stroke="#333" strokeWidth="2" />
        </g>
      </svg>

      <div className="flex items-center gap-2 mt-1">
        <button
          type="button"
          onClick={triggerHorn}
          className="gov-button-red px-3 py-1 text-xs font-bold font-comic tracking-wide"
          title="Honk the KSRTC airhorn (click 10 times for a secret!)"
        >
          📢 HONK BUS HORN ({hornClicks}/10)
        </button>
      </div>
    </div>
  );
};

interface ParodySealProps {
  onSealClick: () => void;
  size?: 'sm' | 'md';
}

export const ParodySeal: React.FC<ParodySealProps> = ({ onSealClick, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-20 h-20' : 'w-28 h-28';
  return (
    <button
      type="button"
      onClick={onSealClick}
      className={`${dim} relative shrink-0 rounded-full cursor-pointer hover:scale-105 active:scale-95 transition-transform focus:outline-2 focus:outline-[#b81d13]`}
      title="Click Official Parody Rubber Seal for Bureaucratic Wisdom"
      aria-label="Click Fake Government Parody Seal"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm">
        <circle cx="60" cy="60" r="56" fill="#fff3b0" stroke="#b81d13" strokeWidth="4" strokeDasharray="6 3" />
        <circle cx="60" cy="60" r="46" fill="none" stroke="#002855" strokeWidth="2.5" />
        <text x="60" y="34" textAnchor="middle" fill="#b81d13" fontSize="9.5" fontWeight="bold" fontFamily="serif">
          KSRTC PARODY
        </text>
        <text x="60" y="54" textAnchor="middle" fill="#002855" fontSize="13" fontWeight="bold" fontFamily="monospace">
          APPROVED
        </text>
        <text x="60" y="69" textAnchor="middle" fill="#b81d13" fontSize="8.5" fontWeight="bold" fontFamily="serif">
          DEPT OF DELAYS
        </text>
        <text x="60" y="84" textAnchor="middle" fill="#002855" fontSize="7.5" fontWeight="bold" fontFamily="monospace">
          EST. 2001 • FAKE
        </text>
        <text x="60" y="99" textAnchor="middle" fill="#b81d13" fontSize="8">
          ★ ★ ★
        </text>
      </svg>
    </button>
  );
};

// Signature Hide-and-Seek Disappearing Custom Scrollbar (native wheel/touchpad/keyboard always works!)
export const DisappearingScrollbar: React.FC<{ onDodge?: () => void }> = ({ onDodge }) => {
  const [scrollPercent, setScrollPercent] = useState(0);
  const [dodged, setDodged] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) {
        setScrollPercent(0);
        return;
      }
      setScrollPercent(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleApproach = () => {
    setDodged(true);
    onDodge?.();
    window.setTimeout(() => {
      setDodged(false);
    }, 1100);
  };

  return (
    <div
      onMouseEnter={handleApproach}
      aria-hidden="true"
      className="no-print hidden lg:flex fixed right-1 top-24 bottom-24 z-30 w-5 flex-col items-center justify-between bg-[#d9d9d9] bevel-in p-0.5 transition-transform duration-200 select-none"
      style={{
        transform: dodged ? 'translateX(-48px) scaleY(0.85)' : 'translateX(0)',
        opacity: dodged ? 0.55 : 0.95,
      }}
      title="KSRTC Shy Scrollbar (Use Mouse Wheel / Touchpad / Arrow Keys!)"
    >
      <button
        type="button"
        onClick={() => window.scrollBy({ top: -180, behavior: 'smooth' })}
        className="w-full h-4 bg-[#c0c0c0] border border-black text-[9px] leading-none flex items-center justify-center cursor-pointer"
        tabIndex={-1}
      >
        ▲
      </button>
      <div className="relative flex-1 w-full my-0.5 bg-[#ece6d6]">
        <div
          className="absolute left-0 right-0 h-12 bg-[#002855] border border-white flex items-center justify-center text-[8px] text-[#fff3b0] font-mono-gov"
          style={{ top: `calc(${scrollPercent}% - ${scrollPercent * 0.48}px)` }}
        >
          {dodged ? 'RUN!' : 'BUS'}
        </div>
      </div>
      <button
        type="button"
        onClick={() => window.scrollBy({ top: 180, behavior: 'smooth' })}
        className="w-full h-4 bg-[#c0c0c0] border border-black text-[9px] leading-none flex items-center justify-center cursor-pointer"
        tabIndex={-1}
      >
        ▼
      </button>
    </div>
  );
};
