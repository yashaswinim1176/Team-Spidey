import React, { useState } from 'react';
import { Volume2, VolumeX, MessageSquare, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { ConductorMood } from '../types';

interface BusConductorProps {
  dialogue: string;
  mood: ConductorMood;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  conductorClicks: number;
  secretVipMode: boolean;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onConductorClick: () => void;
  onAskRandomDialogue: () => void;
}

export const BusConductor: React.FC<BusConductorProps> = ({
  dialogue,
  mood,
  soundEnabled,
  voiceEnabled,
  conductorClicks,
  secretVipMode,
  onToggleSound,
  onToggleVoice,
  onConductorClick,
  onAskRandomDialogue,
}) => {
  const [minimized, setMinimized] = useState(false);

  const moodBadge = (() => {
    switch (mood) {
      case 'angry':
        return 'MOOD: FURIOUS';
      case 'excited':
        return 'MOOD: IMPRESSED!';
      case 'annoyed':
        return 'MOOD: JUDGING YOU';
      case 'laughing':
        return 'MOOD: LAUGHING';
      case 'teaBreak':
        return 'MOOD: CHAI BREAK';
      case 'secretVip':
        return 'VIP TORTURE BOSS';
      default:
        return 'MOOD: STRICT';
    }
  })();

  const mouthPath = (() => {
    switch (mood) {
      case 'excited':
      case 'laughing':
      case 'secretVip':
        return 'M 38 66 Q 50 77 62 66';
      case 'angry':
      case 'annoyed':
        return 'M 39 72 Q 50 64 61 72';
      case 'teaBreak':
        return 'M 45 69 A 5 5 0 1 0 55 69 A 5 5 0 1 0 45 69';
      default:
        return 'M 41 69 L 59 69';
    }
  })();

  return (
    <aside
      className="no-print fixed bottom-3 right-3 z-50 max-w-[270px] sm:max-w-[300px]"
      aria-label="Sarcastic KSRTC Bus Conductor Assistant"
    >
      {/* Speech Bubble */}
      {!minimized && (
        <div
          className={`mb-2 p-2.5 border-2 border-black shadow-[4px_4px_0_#000] text-xs font-comic leading-snug relative ${
            secretVipMode ? 'bg-[#ffe066] text-[#111]' : 'bg-[#fffef0] text-[#141414]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1 border-b border-dashed border-[#888] pb-1">
            <span className="font-bold text-[10px] font-mono-gov uppercase text-[#b81d13]">
              {secretVipMode ? '★ VIP CONDUCTOR RAJANNA' : 'CONDUCTOR RAJANNA'}
            </span>
            <span className="text-[9px] font-mono-gov text-[#002855] font-bold">
              {moodBadge}
            </span>
          </div>
          <p className="font-bold text-[13px] text-[#111]">{dialogue}</p>
          {secretVipMode && (
            <p className="mt-1 text-[10px] font-mono-gov text-[#b81d13] font-bold">
              ★ SECRET MODE: Welcome to the VIP Torture Package!
            </p>
          )}
          <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
            <button
              type="button"
              onClick={onAskRandomDialogue}
              className="gov-button px-1.5 py-0.5 text-[10px] font-sans-gov inline-flex items-center gap-1"
            >
              <MessageSquare className="w-3 h-3" /> Poke Conductor
            </button>
            <span className="text-[9px] font-mono-gov text-[#555]">
              Taps: {conductorClicks}/5
            </span>
          </div>
        </div>
      )}

      {/* Conductor Control Dock */}
      <div
        className={`flex items-center gap-2 p-1.5 bevel-out shadow-[4px_4px_0_rgba(0,0,0,0.45)] ${
          secretVipMode ? 'bg-[#f4c430]' : 'bg-[#d9d2be]'
        }`}
      >
        <button
          type="button"
          onClick={onConductorClick}
          className="relative shrink-0 w-16 h-16 bg-[#f8f3e3] border-2 border-[#002855] cursor-pointer hover:scale-105 active:scale-95 transition-transform"
          title="Click Conductor 5 times to unlock Secret Conductor Mode!"
          aria-label="Click KSRTC Conductor"
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Khaki Uniform Shoulders */}
            <path d="M 15 98 Q 50 74 85 98 Z" fill="#c2a266" stroke="#1a1a1a" strokeWidth="2.5" />
            {/* Leather Ticket Bag Strap */}
            <line x1="28" y1="84" x2="72" y2="98" stroke="#4a2c11" strokeWidth="5" />
            {/* Whistle hanging */}
            <circle cx="54" cy="89" r="3.5" fill="#d9d9d9" stroke="#111" strokeWidth="1" />

            {/* Face */}
            <circle cx="50" cy="52" r="24" fill="#c68642" stroke="#1a1a1a" strokeWidth="2.5" />

            {/* Khaki Cap */}
            <path d="M 24 38 Q 50 14 76 38 Z" fill="#b39256" stroke="#1a1a1a" strokeWidth="2.5" />
            <rect x="20" y="34" width="60" height="7" rx="3" fill="#3a2f1d" stroke="#1a1a1a" strokeWidth="1.5" />
            <circle cx="50" cy="27" r="4" fill="#ffd43b" stroke="#111" strokeWidth="1" />

            {/* Eyes or Secret VIP Sunglasses */}
            {secretVipMode ? (
              <g>
                <rect x="31" y="45" width="16" height="9" rx="2" fill="#111" stroke="#ffd43b" strokeWidth="1.5" />
                <rect x="53" y="45" width="16" height="9" rx="2" fill="#111" stroke="#ffd43b" strokeWidth="1.5" />
                <line x1="47" y1="49" x2="53" y2="49" stroke="#ffd43b" strokeWidth="2" />
              </g>
            ) : (
              <g>
                <circle cx="40" cy="49" r="3.5" fill="#fff" stroke="#111" strokeWidth="1" />
                <circle cx="60" cy="49" r="3.5" fill="#fff" stroke="#111" strokeWidth="1" />
                <circle cx="40" cy="49" r="1.8" fill="#111" />
                <circle cx="60" cy="49" r="1.8" fill="#111" />
                {/* Eyebrows based on mood */}
                {mood === 'angry' || mood === 'annoyed' ? (
                  <>
                    <line x1="34" y1="42" x2="45" y2="45" stroke="#111" strokeWidth="2.5" />
                    <line x1="66" y1="42" x2="55" y2="45" stroke="#111" strokeWidth="2.5" />
                  </>
                ) : (
                  <>
                    <line x1="35" y1="43" x2="45" y2="43" stroke="#111" strokeWidth="2" />
                    <line x1="55" y1="43" x2="65" y2="43" stroke="#111" strokeWidth="2" />
                  </>
                )}
              </g>
            )}

            {/* Majestic Mustache */}
            <path
              d="M 35 61 Q 43 56 50 61 Q 57 56 65 61 Q 57 65 50 62 Q 43 65 35 61 Z"
              fill="#1a1a1a"
            />

            {/* Mouth */}
            <path d={mouthPath} fill="none" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round" />

            {/* Tea Cup if tea break */}
            {mood === 'teaBreak' && (
              <g>
                <rect x="74" y="68" width="14" height="14" rx="2" fill="#fff" stroke="#111" strokeWidth="1.5" />
                <path d="M 88 71 Q 94 74 88 79" fill="none" stroke="#111" strokeWidth="1.5" />
              </g>
            )}
          </svg>
          {secretVipMode && (
            <Sparkles className="w-4 h-4 text-[#b81d13] absolute -top-1.5 -right-1.5" />
          )}
        </button>

        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold font-sans-gov text-[#002855] truncate">
              {secretVipMode ? 'VIP Conductor' : 'KSRTC Conductor'}
            </span>
            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              className="gov-button p-0.5"
              title={minimized ? 'Show conductor speech' : 'Minimize conductor speech'}
              aria-label={minimized ? 'Expand conductor' : 'Minimize conductor'}
            >
              {minimized ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleSound}
              className={`px-2 py-1 text-[10px] font-bold font-mono-gov border border-black cursor-pointer inline-flex items-center gap-1 ${
                soundEnabled ? 'bg-[#1f7a3d] text-white' : 'bg-[#777] text-white'
              }`}
              title="Toggle Bus Horn & Sound Effects"
            >
              {soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
              SFX {soundEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={onToggleVoice}
              className={`px-2 py-1 text-[10px] font-bold font-mono-gov border border-black cursor-pointer ${
                voiceEnabled ? 'bg-[#002855] text-[#fff3b0]' : 'bg-[#999] text-white'
              }`}
              title="Toggle Conductor Speech Narration"
            >
              VOICE {voiceEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
