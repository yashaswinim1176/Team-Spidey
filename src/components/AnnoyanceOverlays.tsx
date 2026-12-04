import React from 'react';
import { X, AlertTriangle, Coffee, PhoneCall, ShieldAlert, Sparkles } from 'lucide-react';
import { FloatingPopup } from '../types';
import { CartoonKsrtcBus } from './RetroVisuals';

interface AnnoyanceOverlaysProps {
  disappearingSite: boolean;
  onRestoreSite: () => void;
  upsideDown: boolean;
  onRestoreUpsideDown: () => void;
  earthquake: boolean;
  popups: FloatingPopup[];
  onDismissPopup: (id: string) => void;
  onPopupAction: (popup: FloatingPopup) => void;
  onHornClick: () => void;
  hornClicks: number;
  secretHornMode: boolean;
  reverseProgressMsg: string | null;
}

export const AnnoyanceOverlays: React.FC<AnnoyanceOverlaysProps> = ({
  disappearingSite,
  onRestoreSite,
  upsideDown,
  onRestoreUpsideDown,
  earthquake,
  popups,
  onDismissPopup,
  onPopupAction,
  onHornClick,
  hornClicks,
  secretHornMode,
  reverseProgressMsg,
}) => {
  return (
    <>
      {/* DISAPPEARING WEBSITE MODE */}
      {disappearingSite && (
        <div
          className="fixed inset-0 z-[90] bg-[#f4efe1] flex flex-col items-center justify-center p-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Website disappeared for tea"
        >
          <div className="max-w-lg bg-[#fff3b0] border-4 border-double border-[#b81d13] p-6 shadow-[8px_8px_0_#002855]">
            <p className="text-xs font-mono-gov uppercase text-[#b81d13] font-bold mb-2">
              ERROR 418: WEBSITE WENT TO DARSHINI HOTEL
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-comic text-[#002855] mb-4">
              Where are you searching? Your seat went for tea.
            </h2>
            <div className="my-4 flex justify-center">
              <CartoonKsrtcBus
                onHornClick={onHornClick}
                hornClicks={hornClicks}
                secretHornMode={secretHornMode}
                destinationText="TEA BREAK EXPRESS"
                onBusBodyClick={onRestoreSite}
              />
            </div>
            <p className="text-sm font-sans-gov text-[#333] mb-4">
              Click the bus (or the button below) to drag the website back from its tea break!
            </p>
            <button
              type="button"
              onClick={onRestoreSite}
              className="gov-button-blue px-5 py-2.5 font-bold font-comic text-sm"
            >
              🚌 CLICK BUS TO RESTORE WEBSITE
            </button>
          </div>
        </div>
      )}

      {/* UPSIDE-DOWN MODE SAFE CONTROL BAR (ALWAYS RIGHT-SIDE UP SO USER CAN RESTORE!) */}
      {upsideDown && (
        <div className="no-print fixed top-2 left-1/2 -translate-x-1/2 z-[85] bg-[#b81d13] text-[#fff3b0] border-4 border-[#fff3b0] px-4 py-2.5 shadow-[6px_6px_0_#000] flex flex-wrap items-center justify-center gap-3 max-w-[95vw]">
          <span className="font-bold font-retro text-lg tracking-wide">
            🔄 BUS TOOK A U-TURN. PLEASE ADJUST YOUR SCREEN.
          </span>
          <button
            type="button"
            onClick={onRestoreUpsideDown}
            className="gov-button px-3 py-1 text-xs font-bold text-black"
          >
            CONFIRM U-TURN & FIX SCREEN
          </button>
        </div>
      )}

      {/* EARTHQUAKE / POTHOLE TERRITORY BANNER */}
      {earthquake && (
        <div className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-[80] bg-[#ffd43b] text-black border-4 border-[#b81d13] px-5 py-2 shadow-[5px_5px_0_#000] font-bold font-mono-gov text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#b81d13] shrink-0" />
          <span>WARNING: BUS ENTERED POTHOLE TERRITORY! HOLD YOUR SEAT!</span>
        </div>
      )}

      {/* REVERSE PROGRESS TOAST */}
      {reverseProgressMsg && (
        <div className="no-print fixed bottom-24 left-4 z-[75] max-w-xs bg-[#002855] text-[#fff3b0] border-2 border-[#ffd43b] p-3 shadow-[5px_5px_0_#000] text-xs font-comic">
          <p className="font-bold text-[#ffd43b] mb-0.5">📉 REVERSE PROGRESS ACHIEVED!</p>
          <p>{reverseProgressMsg}</p>
        </div>
      )}

      {/* DESKTOP HIDE & SEEK MOVING POPUPS */}
      {popups.map((popup, index) => {
        const posClass =
          popup.position === 'top-right'
            ? 'top-20 right-4'
            : popup.position === 'bottom-left'
              ? 'bottom-6 left-4'
              : popup.position === 'top-left'
                ? 'top-24 left-4'
                : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';

        const headerBg =
          popup.kind === 'virus'
            ? 'bg-[#b81d13] text-[#fff3b0]'
            : popup.kind === 'tea'
              ? 'bg-[#7c4700] text-[#fff3b0]'
              : 'bg-[#002855] text-white';

        const Icon =
          popup.kind === 'virus'
            ? ShieldAlert
            : popup.kind === 'tea'
              ? Coffee
              : popup.kind === 'otp'
                ? PhoneCall
                : popup.kind === 'muhurat'
                  ? Sparkles
                  : AlertTriangle;

        return (
          <div
            key={popup.id}
            style={{
              zIndex: 65 + index,
              transform: popup.compact ? 'scale(0.92)' : undefined,
            }}
            className={`no-print fixed ${posClass} w-[300px] sm:w-[340px] max-w-[92vw] bg-[#ece6d6] bevel-out shadow-[6px_6px_0_rgba(0,0,0,0.5)] transition-all duration-300`}
            role="dialog"
            aria-label={popup.title}
          >
            <div className={`${headerBg} px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs font-bold font-sans-gov`}>
              <span className="inline-flex items-center gap-1.5 truncate">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {popup.title}
              </span>
              <button
                type="button"
                onClick={() => onDismissPopup(popup.id)}
                className="bg-[#d9d9d9] text-black border border-black w-5 h-5 flex items-center justify-center cursor-pointer hover:bg-white shrink-0"
                aria-label="Close popup"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3 text-xs sm:text-sm font-comic text-[#1a1a1a] space-y-2.5">
              <p className="whitespace-pre-line leading-snug">{popup.body}</p>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {popup.secondaryLabel && (
                  <button
                    type="button"
                    onClick={() => onDismissPopup(popup.id)}
                    className="gov-button px-2.5 py-1 text-xs font-bold"
                  >
                    {popup.secondaryLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onPopupAction(popup)}
                  className="gov-button-blue px-3 py-1 text-xs font-bold"
                >
                  {popup.actionLabel || 'OK SAAR'}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};
