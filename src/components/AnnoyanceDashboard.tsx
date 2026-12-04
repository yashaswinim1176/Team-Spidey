import React, { useEffect, useState } from 'react';
import { Award, Download, Flame, RotateCcw, Sparkles, Printer } from 'lucide-react';
import { AnnoyanceStats } from '../types';
import { ParodySeal } from './RetroVisuals';

interface AnnoyanceDashboardProps {
  stats: AnnoyanceStats;
  frustrationLevel: number;
  passengerName: string;
  secretVipMode: boolean;
  secretHornMode: boolean;
  onBoostTo100: () => void;
  onResetAll: () => void;
  onSealClick: () => void;
  onConductorSpeak: (
    msg: string,
    mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak'
  ) => void;
}

export const AnnoyanceDashboard: React.FC<AnnoyanceDashboardProps> = ({
  stats,
  frustrationLevel,
  passengerName,
  secretVipMode,
  secretHornMode,
  onBoostTo100,
  onResetAll,
  onSealClick,
  onConductorSpeak,
}) => {
  const [elapsedSec, setElapsedSec] = useState(
    Math.max(1, Math.floor((Date.now() - stats.sessionStartTime) / 1000))
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.floor((Date.now() - stats.sessionStartTime) / 1000)));
    }, 1000);
    return () => window.clearInterval(t);
  }, [stats.sessionStartTime]);

  const patienceRemaining = Math.max(0, 100 - frustrationLevel);
  const isPlatinum100 = frustrationLevel >= 100;
  const displayName = passengerName.trim() || 'Dumbathon Judge';

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}m ${rem}s`;
  };

  // Downloadable PNG Trauma Certificate (special Platinum version at 100% frustration!)
  const handleDownloadCertificate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 920;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = isPlatinum100 ? '#fff9db' : '#fffef2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ornate retro borders
    ctx.strokeStyle = isPlatinum100 ? '#b81d13' : '#002855';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b81d13';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(
      'KARNATAKA SEAT TORTURE CORPORATION • JUGAADYATRA REPORT',
      canvas.width / 2,
      86
    );

    ctx.fillStyle = '#002855';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(
      isPlatinum100
        ? '★ 100% PLATINUM TRAUMA CERTIFICATE ★'
        : 'OFFICIAL CERTIFICATE OF DIGITAL TRAUMA',
      canvas.width / 2,
      142
    );

    ctx.fillStyle = '#333333';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('This is to proudly certify that', canvas.width / 2, 196);

    ctx.fillStyle = '#b81d13';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText(displayName, canvas.width / 2, 244);

    ctx.fillStyle = '#1a1a1a';
    ctx.font = '18px monospace';
    ctx.fillText(
      `survived ${stats.totalClicks} clicks, ${stats.buttonsEscaped} runaway buttons, ${stats.popupsEncountered} popups,`,
      canvas.width / 2,
      294
    );
    ctx.fillText(
      `${stats.conductorInsults} conductor insults, and ${stats.seatsLost} stolen seats in ${formatTime(elapsedSec)}.`,
      canvas.width / 2,
      324
    );

    // Big frustration badge
    ctx.fillStyle = '#002855';
    ctx.fillRect(240, 355, 440, 68);
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(
      `FRUSTRATION LEVEL: ${frustrationLevel}% | PATIENCE: ${patienceRemaining}%`,
      canvas.width / 2,
      398
    );

    ctx.fillStyle = '#1f7a3d';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(
      'CONGRATULATIONS! You are now officially eligible for Indian government services.',
      canvas.width / 2,
      472
    );

    // Signature lines
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('_________________________', 95, 550);
    ctx.fillText('Conductor Rajanna (Chief Irritator)', 95, 574);

    ctx.textAlign = 'right';
    ctx.fillText('_________________________', 825, 550);
    ctx.fillText('Dept. of Unnecessary Delays (Parody)', 825, 574);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = isPlatinum100
      ? 'KSRTC_100_Percent_Platinum_Trauma_Certificate.png'
      : 'KSRTC_Trauma_Certificate.png';
    a.click();

    onConductorSpeak('Trauma Certificate downloaded! Frame it in your living room saar!', 'excited');
  };

  const metrics = [
    { label: 'Total Clicks', value: stats.totalClicks },
    { label: 'Failed Attempts', value: stats.failedAttempts },
    { label: 'Unnecessary Popups', value: stats.popupsEncountered },
    { label: 'Buttons Escaped', value: stats.buttonsEscaped },
    { label: 'Seats Lost / Pranked', value: stats.seatsLost },
    { label: 'Conductor Insults', value: stats.conductorInsults },
    { label: 'Fake Payment Attempts', value: stats.fakePaymentAttempts },
    { label: 'Typing Mistakes', value: stats.typingMistakes },
    { label: 'Time Spent Suffering', value: formatTime(elapsedSec) },
    { label: 'Patience Remaining', value: `${patienceRemaining}%` },
  ];

  return (
    <div className="space-y-5">
      {/* Main Report Card */}
      <section className="print-only-card bg-[#fffef4] border-4 border-[#002855] p-5 shadow-[8px_8px_0_#777] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-double border-[#b81d13] pb-4">
          <div>
            <p className="text-xs font-mono-gov font-bold text-[#b81d13] uppercase">
              LIVE FRUSTRATION TELEMETRY • SAVED IN LOCALSTORAGE
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#002855]">
              JUGAADYATRA USER EXPERIENCE REPORT
            </h1>
            <p className="text-xs font-comic text-[#444]">
              Passenger Under Observation: <strong>{displayName}</strong>
            </p>
          </div>
          <ParodySeal onSealClick={onSealClick} />
        </div>

        {/* Big Frustration Meter */}
        <div className="bg-[#fff3b0] border-4 border-[#b81d13] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-gov">
            <span className="text-base sm:text-lg font-bold text-[#b81d13] inline-flex items-center gap-1.5">
              <Flame className="w-5 h-5" /> FRUSTRATION LEVEL: {frustrationLevel}%
            </span>
            <span className="text-sm font-bold text-[#002855]">
              PATIENCE REMAINING: {patienceRemaining}%
            </span>
          </div>
          <div className="w-full h-6 bg-[#d9d9d9] bevel-in overflow-hidden">
            <div
              className={`h-full transition-all duration-300 flex items-center justify-end pr-2 text-xs font-mono-gov font-bold text-white ${
                isPlatinum100 ? 'bg-[#b81d13]' : 'bg-[#002855]'
              }`}
              style={{ width: `${Math.min(100, frustrationLevel)}%` }}
            >
              {frustrationLevel}%
            </div>
          </div>

          <div className="pt-1 text-center font-comic font-bold text-sm sm:text-base text-[#1f7a3d]">
            CONGRATULATIONS! You are now officially eligible for Indian government services.
          </div>
        </div>

        {/* Special 100% Annoyance Secret Unlock Banner */}
        {isPlatinum100 ? (
          <div className="bg-[#ffe066] border-4 border-double border-[#b81d13] p-4 text-center space-y-1 shadow-[5px_5px_0_#000]">
            <div className="text-sm font-mono-gov font-bold text-[#b81d13] uppercase flex items-center justify-center gap-1.5">
              <Sparkles className="w-5 h-5" /> SECRET 100% ANNOYANCE ACHIEVEMENT UNLOCKED! <Sparkles className="w-5 h-5" />
            </div>
            <p className="font-comic font-bold text-[#002855] text-base">
              You have achieved Legendary 100% Frustration! Your downloadable certificate has been upgraded to the PLATINUM SURVIVOR EDITION!
            </p>
          </div>
        ) : (
          <div className="no-print bg-[#f4efe1] border border-dashed border-[#002855] p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-comic">
            <span>
              <strong>Secret Tip:</strong> Reach 100% Annoyance to unlock the Special Platinum Trauma Certificate!
            </span>
            <button
              type="button"
              onClick={onBoostTo100}
              className="gov-button-red px-3 py-1 text-xs font-bold"
            >
              🔥 Trigger Instant 100% Annoyance Secret
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono-gov">
          {metrics.map((m) => (
            <div key={m.label} className="bg-[#f4efe1] bevel-in p-3 text-center">
              <div className="text-[10px] text-[#555] uppercase leading-tight">{m.label}</div>
              <div className="text-xl font-bold text-[#002855] mt-1">{m.value}</div>
            </div>
          ))}
        </div>

        {/* Secret Achievements Tracker (Section 12) */}
        <div className="bg-[#ece6d6] bevel-out p-4 space-y-2">
          <h2 className="text-xs font-bold font-mono-gov uppercase text-[#002855] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#b81d13]" /> SECRET DUMBATHON EASTER EGGS TRACKER
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-comic">
            <div className={`p-2 border ${secretVipMode ? 'bg-[#d8f3dc] border-[#1f7a3d]' : 'bg-white border-[#888]'}`}>
              <strong>1. Click Conductor 5×:</strong>{' '}
              {secretVipMode ? 'UNLOCKED — VIP Torture Package!' : `Progress: ${stats.conductorClicks}/5`}
            </div>
            <div className={`p-2 border ${secretHornMode ? 'bg-[#d8f3dc] border-[#1f7a3d]' : 'bg-white border-[#888]'}`}>
              <strong>2. Click Bus Horn 10×:</strong>{' '}
              {secretHornMode ? 'UNLOCKED — Secret Disco Bus Parade!' : `Progress: ${stats.hornClicks}/10`}
            </div>
            <div className={`p-2 border ${isPlatinum100 ? 'bg-[#d8f3dc] border-[#1f7a3d]' : 'bg-white border-[#888]'}`}>
              <strong>3. Reach 100% Annoyance:</strong>{' '}
              {isPlatinum100 ? 'UNLOCKED — Platinum Trauma Certificate!' : `Current: ${frustrationLevel}%`}
            </div>
            <div className={`p-2 border ${stats.sealClicks > 0 ? 'bg-[#d8f3dc] border-[#1f7a3d]' : 'bg-white border-[#888]'}`}>
              <strong>4. Click Fake Government Seal:</strong>{' '}
              {stats.sealClicks > 0 ? `UNLOCKED (${stats.sealClicks} stamps!)` : 'Click the round rubber seal!'}
            </div>
          </div>
        </div>

        {/* Download / Print / Reset Actions */}
        <div className="no-print flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleDownloadCertificate}
            className="gov-button-blue px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            {isPlatinum100
              ? 'Download 100% PLATINUM Trauma Certificate (PNG)'
              : 'Download Trauma Certificate (PNG)'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="gov-button px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="gov-button-red px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Reset All Stats &amp; Restart
          </button>
        </div>
      </section>
    </div>
  );
};
