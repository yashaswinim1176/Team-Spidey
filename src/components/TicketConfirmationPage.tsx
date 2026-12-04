import React from 'react';
import { Download, Printer, RotateCcw, Ticket, Award } from 'lucide-react';
import { AnnoyanceStats, BookingDetails, TypingResult } from '../types';
import { ParodySeal } from './RetroVisuals';

interface TicketConfirmationPageProps {
  booking: BookingDetails;
  typingResult: TypingResult;
  frustrationLevel: number;
  stats: AnnoyanceStats;
  onBookAnotherSeat: () => void;
  onRestartJourney: () => void;
  onOpenDashboard: () => void;
  onSealClick: () => void;
  onConductorSpeak: (
    msg: string,
    mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak'
  ) => void;
}

export const TicketConfirmationPage: React.FC<TicketConfirmationPageProps> = ({
  booking,
  typingResult,
  frustrationLevel,
  stats,
  onBookAnotherSeat,
  onRestartJourney,
  onOpenDashboard,
  onSealClick,
  onConductorSpeak,
}) => {
  const passenger = booking.passengerName.trim() || 'Dumbathon Judge';
  const fromShort = booking.fromCity.split(' (')[0];
  const toShort = booking.toCity.split(' (')[0];

  // Genuine PNG Ticket Generator using HTML5 Canvas!
  const handleDownloadTicket = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 860;
    canvas.height = 660;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cream retro ticket paper background
    ctx.fillStyle = '#fffef0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Double navy & red border
    ctx.strokeStyle = '#002855';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
    ctx.strokeStyle = '#b81d13';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    // Header band
    ctx.fillStyle = '#002855';
    ctx.fillRect(32, 32, canvas.width - 64, 92);
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KARNATAKA SEAT TORTURE CORPORATION', canvas.width / 2, 74);
    ctx.font = 'bold 17px monospace';
    ctx.fillStyle = '#ffd43b';
    ctx.fillText('OFFICIAL PARODY BUS TICKET  •  DUMBATHON EDITION', canvas.width / 2, 106);

    // Ticket body fields
    ctx.textAlign = 'left';
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 18px monospace';

    const rows: [string, string][] = [
      ['Ticket ID:', booking.ticketId],
      ['Passenger:', passenger],
      ['From:', fromShort],
      ['To:', toShort],
      ['Bus:', booking.busType],
      ['Seat:', `${booking.selectedSeatNumber || '07'} – ${booking.selectedSeatCategory || 'Window Seat'}`],
      ['Typing Speed:', `${typingResult.wpm} WPM`],
      ['Accuracy:', `${typingResult.accuracy}% (${typingResult.mistakes} mistakes)`],
      ['Annoyance Level:', `${frustrationLevel}% (${stats.totalClicks} clicks survived)`],
      ['Booking Status:', 'CONFIRMED (FINALLY!)'],
    ];

    let y = 166;
    rows.forEach(([label, value]) => {
      ctx.fillStyle = '#555555';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(label, 56, y);
      ctx.fillStyle = label === 'Booking Status:' ? '#1f7a3d' : '#002855';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(value, 255, y);
      y += 30;
    });

    // Divider
    ctx.strokeStyle = '#888888';
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(52, y + 6);
    ctx.lineTo(canvas.width - 52, y + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    // Special instructions
    y += 36;
    ctx.fillStyle = '#b81d13';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('SPECIAL INSTRUCTIONS:', 56, y);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '15px monospace';
    const instructions = [
      "1. Don't argue with the conductor.",
      "2. Don't ask for window opening.",
      '3. Carry your own patience.',
      "4. Don't forget your mother's permission.",
    ];
    instructions.forEach((line, idx) => {
      ctx.fillText(line, 56, y + 26 + idx * 23);
    });

    // Footer sign-off
    ctx.fillStyle = '#002855';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAPPY JOURNEY, SAAR!', canvas.width / 2, 608);

    // Parody red stamp circle on right
    ctx.save();
    ctx.translate(720, 290);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#b81d13';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b81d13';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('CONFIRMED', 0, -6);
    ctx.font = 'bold 11px monospace';
    ctx.fillText('KSRTC PARODY', 0, 14);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `KSRTC_Seat_Torture_Ticket_${booking.ticketId}.png`;
    a.click();

    onConductorSpeak('Ticket downloaded! Show it at Majestic Platform 47.5 saar!', 'excited');
  };

  const handlePrintTicket = () => {
    onConductorSpeak('Printing ticket! Hope your printer doesn’t jam like ours!', 'idle');
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Success Header */}
      <div className="no-print bg-[#1f7a3d] text-[#fffef4] border-4 border-double border-[#fff3b0] p-4 shadow-[6px_6px_0_#002855] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-gov uppercase text-[#fff3b0]">
            MISSION IMPOSSIBLE ACCOMPLISHED
          </p>
          <h1 className="text-xl sm:text-2xl font-bold font-sans-gov flex items-center gap-2">
            <Ticket className="w-6 h-6 text-[#ffd43b]" />
            YOUR OFFICIAL KSRTC PARODY TICKET IS READY!
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenDashboard}
          className="gov-button px-3 py-2 text-xs font-bold text-black inline-flex items-center gap-1.5"
        >
          <Award className="w-4 h-4 text-[#b81d13]" /> View Trauma Certificate ({frustrationLevel}%)
        </button>
      </div>

      {/* PRINTABLE / VISUAL RETRO TICKET */}
      <article className="print-only-card max-w-3xl mx-auto bg-[#fffef0] border-4 border-[#002855] shadow-[10px_10px_0_#777] overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#002855] text-[#fff3b0] p-4 border-b-4 border-[#b81d13] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-mono-gov tracking-widest text-[#ffd43b] uppercase">
              PARODY GOVERNMENT TRANSPORT TICKET • EST. 2001
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-wide">
              KARNATAKA SEAT TORTURE CORPORATION
            </h2>
            <p className="text-xs font-mono-gov text-[#f4efe1]">
              OFFICIAL TICKET • REF: {booking.ticketId}
            </p>
          </div>
          <ParodySeal onSealClick={onSealClick} size="sm" />
        </div>

        {/* Ticket Details Grid */}
        <div className="p-5 sm:p-6 space-y-5 font-mono-gov text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#f4efe1] bevel-in p-4">
            <div>
              <div className="text-[10px] uppercase text-[#555]">Passenger</div>
              <div className="text-base font-bold text-[#002855]">{passenger}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#555]">Booking Status</div>
              <div className="text-base font-bold text-[#1f7a3d]">BOOKING STATUS: CONFIRMED</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#555]">From</div>
              <div className="font-bold text-[#111]">{fromShort}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#555]">To</div>
              <div className="font-bold text-[#111]">{toShort}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#555]">Bus Service</div>
              <div className="font-bold text-[#b81d13]">{booking.busType}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#555]">Seat</div>
              <div className="text-base font-bold text-[#002855] bg-[#ffe066] inline-block px-2 py-0.5 border border-black">
                {booking.selectedSeatNumber || '07'} – {booking.selectedSeatCategory || 'Window Seat'}
              </div>
            </div>
          </div>

          {/* Typing & Annoyance Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="bg-white border-2 border-[#002855] p-2.5">
              <div className="text-[10px] text-[#555] uppercase">Typing Speed</div>
              <div className="text-lg font-bold text-[#002855]">{typingResult.wpm} WPM</div>
            </div>
            <div className="bg-white border-2 border-[#002855] p-2.5">
              <div className="text-[10px] text-[#555] uppercase">Accuracy</div>
              <div className="text-lg font-bold text-[#1f7a3d]">{typingResult.accuracy}%</div>
            </div>
            <div className="bg-white border-2 border-[#b81d13] p-2.5">
              <div className="text-[10px] text-[#555] uppercase">Annoyance Level</div>
              <div className="text-lg font-bold text-[#b81d13]">{frustrationLevel}%</div>
            </div>
            <div className="bg-white border-2 border-[#002855] p-2.5">
              <div className="text-[10px] text-[#555] uppercase">Fake Fee Paid</div>
              <div className="text-lg font-bold text-[#111]">₹{booking.totalPaidSimulated}</div>
            </div>
          </div>

          {/* Special Instructions */}
          <div className="bg-[#fff3b0] border-2 border-dashed border-[#b81d13] p-4 space-y-1.5">
            <h3 className="font-bold text-[#b81d13] text-sm uppercase">SPECIAL INSTRUCTIONS:</h3>
            <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm font-comic text-[#141414]">
              <li>Don&apos;t argue with the conductor.</li>
              <li>Don&apos;t ask for window opening.</li>
              <li>Carry your own patience.</li>
              <li>Don&apos;t forget your mother&apos;s permission.</li>
            </ol>
          </div>

          {/* Retro Barcode + Signoff */}
          <div className="border-t-2 border-dashed border-[#777] pt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div
                className="h-10 w-52 bg-[repeating-linear-gradient(90deg,#111_0px,#111_2px,#fff_2px,#fff_4px,#111_4px,#111_7px,#fff_7px,#fff_9px)] border border-black"
                aria-hidden="true"
              />
              <div className="text-[10px] mt-1 text-[#555]">{booking.ticketId} • PARODY PASS</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-[#002855] font-comic">
                HAPPY JOURNEY, SAAR! 🚌
              </div>
              <div className="text-[10px] text-[#666]">
                Generated at {booking.bookedAt || new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* WORKING ACTION BUTTONS */}
      <div className="no-print max-w-3xl mx-auto bg-[#ece6d6] bevel-out p-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadTicket}
          className="gov-button-blue px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" /> Download Ticket (PNG)
        </button>
        <button
          type="button"
          onClick={handlePrintTicket}
          className="gov-button px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
        >
          <Printer className="w-4 h-4" /> Print Ticket
        </button>
        <button
          type="button"
          onClick={onBookAnotherSeat}
          className="gov-button-red px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
        >
          <Ticket className="w-4 h-4" /> Book Another Seat
        </button>
        <button
          type="button"
          onClick={onRestartJourney}
          className="gov-button px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Restart Journey
        </button>
      </div>
    </div>
  );
};
