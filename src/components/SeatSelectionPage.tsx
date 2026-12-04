import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  RotateCw,
  UserCheck,
  Sparkles,
  Lock,
  ArrowLeft,
  ShieldAlert,
} from 'lucide-react';
import { SeatData, TypingResult } from '../types';
import { INITIAL_SEATS, TIER_LABELS, TIER_ORDER } from '../data/ksrtcData';
import { RunawayButton } from './RunawayButton';
import { WhatsAppDramaPanel } from './WhatsAppDramaPanel';

interface SeatSelectionPageProps {
  typingResult: TypingResult;
  selectedSeatId: string | null;
  onSelectSeat: (seat: SeatData | null) => void;
  onConfirmSeat: (seat: SeatData, windowTaxApplied: boolean) => void;
  onRetakeTyping: () => void;
  onTriggerEarthquake: () => void;
  onButtonEscape: () => void;
  onSeatLost: () => void;
  onRecordPopup: () => void;
  onConductorSpeak: (
    msg: string,
    mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak'
  ) => void;
}

export const SeatSelectionPage: React.FC<SeatSelectionPageProps> = ({
  typingResult,
  selectedSeatId,
  onSelectSeat,
  onConfirmSeat,
  onRetakeTyping,
  onTriggerEarthquake,
  onButtonEscape,
  onSeatLost,
  onRecordPopup,
  onConductorSpeak,
}) => {
  const [seats, setSeats] = useState<SeatData[]>(INITIAL_SEATS);
  const [hiddenSeatIds, setHiddenSeatIds] = useState<string[]>([]);
  const [runawayCounts, setRunawayCounts] = useState<Record<string, number>>({});
  const [runawayOffsets, setRunawayOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [busRotated, setBusRotated] = useState(false);
  const [seatShake, setSeatShake] = useState(false);
  const [selectionClickCount, setSelectionClickCount] = useState(0);

  // Interactive annoying modals/alerts inside Seat Selection
  const [windowTaxNotice, setWindowTaxNotice] = useState(false);
  const [uncleExchangeSeat, setUncleExchangeSeat] = useState<SeatData | null>(null);
  const [fakeBookedAlert, setFakeBookedAlert] = useState<SeatData | null>(null);
  const [middleDowngradeAlert, setMiddleDowngradeAlert] = useState<SeatData | null>(null);
  const [conductorSuggestion, setConductorSuggestion] = useState<SeatData | null>(null);

  // Feature 4: SEAT HIDE AND SEEK — periodically hide 2 available seats briefly and reveal them
  useEffect(() => {
    const interval = window.setInterval(() => {
      const availableIds = seats
        .filter((s) => s.status === 'available' && s.id !== selectedSeatId)
        .map((s) => s.id);
      if (availableIds.length < 3) return;
      const picked: string[] = [];
      for (let i = 0; i < 2; i++) {
        const rnd = availableIds[Math.floor(Math.random() * availableIds.length)];
        if (!picked.includes(rnd)) picked.push(rnd);
      }
      setHiddenSeatIds(picked);
      window.setTimeout(() => {
        setHiddenSeatIds([]);
      }, 1500);
    }, 5200);
    return () => window.clearInterval(interval);
  }, [seats, selectedSeatId]);

  const userTierLevel = TIER_ORDER[typingResult.eligibleTier];
  const isSeatEligible = (seat: SeatData) => TIER_ORDER[seat.tier] <= userTierLevel;

  const selectedSeat = seats.find((s) => s.id === selectedSeatId) || null;

  // Feature 1: RUNAWAY SEAT (dodges slightly up to 2 times for window/front seats, then lets user click!)
  const handleSeatHover = (seat: SeatData) => {
    if (seat.status !== 'available' || !isSeatEligible(seat)) return;
    if (seat.id === selectedSeatId) return;
    // Apply runaway behavior to specific high-demand seats
    if (!['S01', 'S04', 'S08', 'S09', 'S12', 'S20'].includes(seat.id)) return;

    const currentCount = runawayCounts[seat.id] || 0;
    if (currentCount >= 2) return;

    setRunawayCounts((prev) => ({ ...prev, [seat.id]: currentCount + 1 }));
    setRunawayOffsets((prev) => ({
      ...prev,
      [seat.id]: {
        x: currentCount === 0 ? 18 : -16,
        y: currentCount === 0 ? -12 : 10,
      },
    }));
    onButtonEscape();

    window.setTimeout(() => {
      setRunawayOffsets((prev) => ({ ...prev, [seat.id]: { x: 0, y: 0 } }));
    }, 700);
  };

  const handleSeatClick = (seat: SeatData) => {
    if (seat.status === 'booked' || seat.status === 'unavailable') {
      onConductorSpeak(
        `Seat ${seat.number} is ${seat.status.toUpperCase()} saar! Choose a green available seat!`,
        'annoyed'
      );
      return;
    }

    if (!isSeatEligible(seat)) {
      onConductorSpeak(
        `Ayyo! Seat ${seat.number} requires ${TIER_LABELS[seat.tier]}. Your speed was ${typingResult.wpm} WPM (${typingResult.accuracy}% acc). Retake exam or pick eligible seat!`,
        'angry'
      );
      return;
    }

    const nextClick = selectionClickCount + 1;
    setSelectionClickCount(nextClick);

    // Feature 5: BUS EARTHQUAKE on seat selection
    setSeatShake(true);
    onTriggerEarthquake();
    window.setTimeout(() => setSeatShake(false), 1200);

    const isWindowSeat =
      seat.tier === 'window' || seat.tier === 'front-window' || seat.tier === 'vip-window';

    // Feature 7: FAKE RESERVATION (happens on 2nd seat click as a hilarious prank, reclaimable!)
    if (nextClick === 2) {
      setFakeBookedAlert(seat);
      onSeatLost();
      onRecordPopup();
      onConductorSpeak('Ayyo! Someone booked that seat 0.1 seconds ago saar!', 'laughing');
      return;
    }

    // Feature 3: MIDDLE SEAT SURPRISE (on 3rd click if picking window seat, can reclaim!)
    if (nextClick === 3 && isWindowSeat) {
      const middleFallback = seats.find((s) => s.id === 'S23') || seat;
      onSelectSeat(middleFallback);
      setMiddleDowngradeAlert(seat);
      onSeatLost();
      onRecordPopup();
      onConductorSpeak('Surprise! Window seat upgraded to Deluxe Middle Seat #23!', 'laughing');
      return;
    }

    // Normal functional seat selection!
    onSelectSeat(seat);

    // Feature 2: WINDOW SEAT TAX
    if (isWindowSeat) {
      setWindowTaxNotice(true);
      onConductorSpeak('Window seat ge competition ide! Fake ₹999 Window Tax applied!', 'excited');
    } else if (seat.tier === 'middle') {
      setWindowTaxNotice(false);
      onConductorSpeak('Nimma future bright ide, seat matra middle!', 'laughing');
    } else {
      setWindowTaxNotice(false);
      onConductorSpeak(`Seat ${seat.number} selected! Adjust maadi saar!`, 'idle');
    }

    // Feature 10: SEAT EXCHANGE (Uncle wants your window seat on 1st window selection)
    if (isWindowSeat && nextClick === 1) {
      setUncleExchangeSeat(seat);
      onRecordPopup();
    }

    // Feature 8: RANDOM SEAT ROTATION (on 4th click, temporary & auto-restores!)
    if (nextClick === 4) {
      setBusRotated(true);
      onConductorSpeak('Driver took sharp Mysuru Road curve! Seat map rotated!', 'annoyed');
      window.setTimeout(() => setBusRotated(false), 2600);
    }

    // Feature 6: CONDUCTOR OVERRIDE suggestion (every 5th click or on aisle seat)
    if (nextClick === 5 || (!isWindowSeat && nextClick === 1)) {
      const alt = seats.find(
        (s) => s.status === 'available' && s.id !== seat.id && isSeatEligible(s)
      );
      if (alt) {
        setConductorSuggestion(alt);
      }
    }
  };

  const rows = [1, 2, 3, 4, 5, 6];

  const getSeatColors = (seat: SeatData) => {
    if (seat.id === selectedSeatId) {
      return 'bg-[#ffe066] border-[#002855] text-black ring-2 ring-[#b81d13] font-bold';
    }
    if (seat.status === 'booked') {
      return 'bg-[#d93829] border-[#5a0a05] text-white cursor-not-allowed opacity-90';
    }
    if (seat.status === 'unavailable' || !isSeatEligible(seat)) {
      return 'bg-[#a6a6a6] border-[#555] text-[#222] cursor-not-allowed opacity-85';
    }
    return 'bg-[#2e9e52] border-[#0f4722] text-white hover:bg-[#237d40] cursor-pointer';
  };

  return (
    <div className="space-y-5">
      {/* Header Eligibility Summary */}
      <section className="bg-[#002855] text-[#fff3b0] border-4 border-double border-[#ffd43b] p-4 shadow-[6px_6px_0_#777]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono-gov uppercase text-[#ffd43b]">
              STEP 3 OF 4 • INTERACTIVE KSRTC SEAT TORTURE PICKER (25 SEATS)
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-sans-gov">
              CHOOSE YOUR SEAT (IF IT DOESN&apos;T RUN AWAY)
            </h1>
            <p className="text-xs font-comic text-[#f4efe1] mt-1">
              Exam Score: <strong>{typingResult.wpm} WPM</strong> • Accuracy:{' '}
              <strong>{typingResult.accuracy}%</strong> • Unlocked Tier:{' '}
              <span className="bg-[#b81d13] text-[#fff3b0] px-1.5 py-0.5 font-mono-gov font-bold">
                {TIER_LABELS[typingResult.eligibleTier]}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRetakeTyping}
              className="gov-button px-3 py-1.5 text-xs font-bold text-black inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Retake Typing Exam
            </button>
            <button
              type="button"
              onClick={() => setBusRotated((r) => !r)}
              className="gov-button px-3 py-1.5 text-xs font-bold text-[#002855] inline-flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> {busRotated ? 'Fix Rotation' : 'Rotate Bus'}
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: REALISTIC INTERACTIVE KSRTC BUS LAYOUT */}
        <div className="lg:col-span-8 space-y-4">
          {/* Legend with explicit colors + text symbols */}
          <div className="bg-[#fffef4] bevel-out p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-gov">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 bg-[#2e9e52] border border-black inline-block" /> Green: Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 bg-[#d93829] border border-black inline-block" /> Red: Booked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 bg-[#ffe066] border border-black inline-block" /> Yellow: Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 bg-[#a6a6a6] border border-black inline-block" /> Grey: Locked / Unavailable
              </span>
            </div>
            <span className="text-[10px] text-[#b81d13] font-bold">
              *Seats occasionally play Hide &amp; Seek!
            </span>
          </div>

          {/* Interactive Bus Cabin */}
          <div
            className={`bg-[#ece6d6] border-4 border-[#002855] p-4 shadow-[7px_7px_0_#777] transition-transform duration-500 ${
              seatShake ? 'animate-earthquake' : ''
            }`}
            style={{
              transform: busRotated ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          >
            {/* Front Cabin: Front Door + Engine Bonnet + Driver Section */}
            <div className="flex items-center justify-between gap-3 border-b-4 border-dashed border-[#002855] pb-3 mb-4">
              <div className="bg-[#fff3b0] border-2 border-[#b81d13] px-3 py-2 text-xs font-mono-gov font-bold text-[#b81d13]">
                🚪 FRONT DOOR (NO FOOTBOARDING!)
              </div>
              <div className="hidden sm:block text-[11px] font-comic font-bold text-[#002855]">
                ↑ FRONT OF BUS (KA-01-F-4201) ↑
              </div>
              <div className="bg-[#002855] text-[#fff3b0] border-2 border-black px-3 py-2 text-xs font-mono-gov font-bold flex items-center gap-2">
                <span>🛞 DRIVER</span>
              </div>
            </div>

            {/* Column Labels */}
            <div className="grid grid-cols-5 gap-2 mb-2 text-center text-[10px] font-mono-gov font-bold text-[#444] uppercase">
              <div>Left Window</div>
              <div>Left Aisle</div>
              <div>Aisle / Mid</div>
              <div>Right Aisle</div>
              <div>Right Window</div>
            </div>

            {/* 6 Rows of Realistic Seats (25 total seats!) */}
            <div className="space-y-2.5">
              {rows.map((rowNum) => {
                const rowSeats = seats.filter((s) => s.row === rowNum);
                const getSeatAtCol = (c: number) => rowSeats.find((s) => s.col === c);

                return (
                  <div key={rowNum} className="grid grid-cols-5 gap-2 items-center">
                    {[0, 1, 2, 3, 4].map((colIdx) => {
                      const seat = getSeatAtCol(colIdx);
                      if (!seat) {
                        return (
                          <div
                            key={`aisle-${rowNum}-${colIdx}`}
                            className="h-14 flex items-center justify-center text-[10px] font-mono-gov text-[#888] border-x border-dashed border-[#bbb] bg-[#f4efe1]/60"
                          >
                            {rowNum === 3 ? 'AISLE' : '⋮'}
                          </div>
                        );
                      }

                      const isHidden = hiddenSeatIds.includes(seat.id);
                      const eligible = isSeatEligible(seat);
                      const offset = runawayOffsets[seat.id] || { x: 0, y: 0 };

                      return (
                        <div key={seat.id} className="relative h-16 flex items-center justify-center">
                          <button
                            type="button"
                            onMouseEnter={() => handleSeatHover(seat)}
                            onClick={() => handleSeatClick(seat)}
                            style={{
                              transform: `translate(${offset.x}px, ${offset.y}px)`,
                              opacity: isHidden ? 0.08 : 1,
                              transition: 'transform 150ms ease, opacity 240ms ease',
                            }}
                            className={`w-full h-full border-2 p-1 flex flex-col items-center justify-center text-center shadow-[2px_2px_0_#333] ${getSeatColors(
                              seat
                            )}`}
                            title={`Seat ${seat.number} (${seat.positionLabel}) - ${
                              seat.status === 'available'
                                ? eligible
                                  ? `₹${seat.basePrice} Available`
                                  : `Locked: requires ${TIER_LABELS[seat.tier]}`
                                : seat.status.toUpperCase()
                            }`}
                          >
                            <span className="font-mono-gov text-sm font-bold leading-none flex items-center gap-0.5">
                              {!eligible && seat.status === 'available' && (
                                <Lock className="w-3 h-3 shrink-0" />
                              )}
                              {seat.number}
                            </span>
                            <span className="text-[9px] font-sans-gov leading-tight mt-0.5 truncate max-w-full">
                              {seat.status === 'booked'
                                ? 'BOOKED'
                                : seat.status === 'unavailable'
                                  ? 'BROKEN'
                                  : seat.positionLabel}
                            </span>
                            <span className="text-[9px] font-mono-gov opacity-90">
                              {seat.status === 'available' ? `₹${seat.basePrice}` : '—'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-2 border-t-2 border-dashed border-[#777] text-center text-[11px] font-mono-gov text-[#555]">
              BACK 5-SEATER BOUNCY BENCH (FREE ZERO-GRAVITY EXPERIENCE ON SPEEDBREAKERS)
            </div>
          </div>

          {/* Window Seat Fake ₹999 Tax Notice */}
          {windowTaxNotice && selectedSeat && (
            <div className="bg-[#fff3b0] border-4 border-[#b81d13] p-3 text-xs font-comic flex flex-wrap items-center justify-between gap-2 shadow-[4px_4px_0_#000]">
              <div>
                <p className="font-bold text-[#b81d13] text-sm">
                  💸 WINDOW SEAT LUXURY TAX APPLIED: +₹999 (Fake Charge!)
                </p>
                <p className="text-[#222]">
                  Includes: 1 jammed aluminum window latch, 40 km/h dust breeze, and unlimited envy from middle-seat passengers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWindowTaxNotice(false)}
                className="gov-button px-2.5 py-1 text-[11px] font-bold"
              >
                Accept Fake Tax
              </button>
            </div>
          )}

          {/* Conductor Override Suggestion */}
          {conductorSuggestion && (
            <div className="bg-[#e8f0fe] border-2 border-[#002855] p-3 text-xs font-comic flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="text-[#002855]">🗣️ CONDUCTOR OVERRIDE SUGGESTION:</strong>{' '}
                &ldquo;Saar, why don&apos;t you take Seat #{conductorSuggestion.number} ({conductorSuggestion.positionLabel}) instead? Very nice airflow!&rdquo;
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectSeat(conductorSuggestion);
                    setConductorSuggestion(null);
                    onConductorSpeak('Good passenger! Always listen to conductor!', 'excited');
                  }}
                  className="gov-button-blue px-2.5 py-1 text-[11px] font-bold"
                >
                  Take Seat #{conductorSuggestion.number}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConductorSuggestion(null);
                    onConductorSpeak('Okay okay don’t get angry saar!', 'annoyed');
                  }}
                  className="gov-button px-2 py-1 text-[11px] font-bold"
                >
                  No Thanks
                </button>
              </div>
            </div>
          )}

          {/* Selected Seat Details + Feature 9: NEIGHBOUR SURPRISE + Confirm Runaway CTA */}
          <div className="bg-[#fffef4] border-4 border-[#002855] p-4 shadow-[5px_5px_0_#777] space-y-3">
            {selectedSeat ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#888] pb-2">
                  <div>
                    <h2 className="text-base font-bold font-sans-gov text-[#002855]">
                      SELECTED SEAT: #{selectedSeat.number} — {selectedSeat.positionLabel}
                    </h2>
                    <p className="text-xs font-mono-gov text-[#555]">
                      Base Fare: ₹{selectedSeat.basePrice}
                      {windowTaxNotice ? ' + ₹999 Fake Window Tax' : ''}
                    </p>
                  </div>
                  <span className="bg-[#ffe066] border border-black px-2 py-0.5 text-xs font-mono-gov font-bold">
                    READY FOR TORTURE
                  </span>
                </div>

                {/* Feature 9: NEIGHBOUR SURPRISE */}
                <div className="bg-[#fff3b0] border-2 border-[#b81d13] p-3 text-xs space-y-1">
                  <div className="font-bold font-mono-gov text-[#b81d13] uppercase flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" /> NEIGHBOUR SURPRISE PROFILE (SITTING BESIDE YOU):
                  </div>
                  <p className="font-bold text-sm font-comic text-[#002855]">
                    {selectedSeat.neighbor.name} (Age {selectedSeat.neighbor.age})
                  </p>
                  <p className="font-comic text-[#222]">
                    <strong>Signature Habit:</strong> {selectedSeat.neighbor.habit}
                  </p>
                  <p className="font-mono-gov text-[11px] text-[#b81d13] font-bold">
                    THREAT LEVEL: {selectedSeat.neighbor.threatLevel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSeat(null);
                      setWindowTaxNotice(false);
                    }}
                    className="gov-button px-3 py-2 text-xs font-bold"
                  >
                    Clear Seat
                  </button>
                  <RunawayButton
                    label={`CONFIRM SEAT #${selectedSeat.number} & PROCEED →`}
                    tauntLabels={['Catch me to confirm!', 'Seat slipping away!', 'Almost!']}
                    onSuccessClick={() => onConfirmSeat(selectedSeat, windowTaxNotice)}
                    onEscape={onButtonEscape}
                    maxEscapes={2}
                    variant="red"
                    className="font-comic"
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-4 space-y-1">
                <p className="font-bold font-comic text-[#002855] text-base">
                  👆 Click any GREEN seat above to begin Seat Torture!
                </p>
                <p className="text-xs font-sans-gov text-[#555]">
                  Warning: Seats may shake, hide, rotate, or get negotiated by an imaginary uncle.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR: WhatsApp Trip Group Drama + Quick Chaos */}
        <aside className="lg:col-span-4 space-y-4">
          <WhatsAppDramaPanel />

          <div className="bg-[#fffef0] border-2 border-[#002855] p-3 text-xs space-y-2">
            <h3 className="font-bold font-sans-gov text-[#002855] uppercase flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-[#b81d13]" /> Seat Eligibility Reminder
            </h3>
            <p className="font-comic text-[#333]">
              Grey seats with a lock icon require a faster WPM or &ge;85% accuracy. Want a VIP Window Seat? Retake the typing exam and unleash your inner keyboard warrior!
            </p>
          </div>
        </aside>
      </div>

      {/* FEATURE 10: SEAT EXCHANGE UNCLE MODAL */}
      {uncleExchangeSeat && (
        <div
          className="fixed inset-0 z-[88] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Uncle Seat Exchange Request"
        >
          <div className="w-full max-w-md bg-[#ece6d6] bevel-out shadow-[8px_8px_0_#000]">
            <div className="bg-[#b81d13] text-[#fff3b0] px-3 py-2 font-bold text-sm font-sans-gov flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> EMOTIONAL BLACKMAIL ALERT
            </div>
            <div className="p-4 space-y-3 text-sm font-comic">
              <p className="font-bold text-[#002855] text-base">
                &ldquo;Beta, an uncle wants your window seat (#{uncleExchangeSeat.number}). Will you exchange?&rdquo;
              </p>
              <p className="text-xs text-[#444]">
                He promises he has mild motion sickness, even though he just ate two masala dosas.
              </p>
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const middle = seats.find((s) => s.id === 'S18') || uncleExchangeSeat;
                    onSelectSeat(middle);
                    setWindowTaxNotice(false);
                    setUncleExchangeSeat(null);
                    onSeatLost();
                    onConductorSpeak('Respect for elders! Enjoy Middle Seat #18 beta!', 'laughing');
                  }}
                  className="gov-button px-3 py-2 text-xs font-bold"
                >
                  Yes, Give Window to Uncle (Take Middle #18)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUncleExchangeSeat(null);
                    onConductorSpeak('Brave choice! Uncle is glaring at you silently.', 'annoyed');
                  }}
                  className="gov-button-blue px-3 py-2 text-xs font-bold"
                >
                  NO! I EARNED THIS WITH MY WPM!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FEATURE 7: FAKE RESERVATION 0.1 SECONDS AGO MODAL */}
      {fakeBookedAlert && (
        <div
          className="fixed inset-0 z-[88] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fake Reservation Warning"
        >
          <div className="w-full max-w-md bg-[#fff3b0] border-4 border-[#b81d13] p-4 shadow-[8px_8px_0_#000] space-y-3">
            <div className="font-bold font-mono-gov text-xs text-[#b81d13] uppercase flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" /> HEARTBREAK ERROR 0.1s
            </div>
            <h3 className="text-lg font-bold font-comic text-[#002855]">
              Someone booked Seat #{fakeBookedAlert.number} 0.1 seconds ago!
            </h3>
            <p className="text-xs font-sans-gov text-[#333]">
              Just kidding (mostly). You can either pick another seat or boldly reclaim Seat #{fakeBookedAlert.number} before they put their handkerchief on it!
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setFakeBookedAlert(null)}
                className="gov-button px-3 py-1.5 text-xs font-bold"
              >
                Pick Another Seat
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectSeat(fakeBookedAlert);
                  setFakeBookedAlert(null);
                  onConductorSpeak(`Handkerchief thrown! Seat #${fakeBookedAlert.number} reclaimed!`, 'excited');
                }}
                className="gov-button-red px-3 py-1.5 text-xs font-bold"
              >
                🧣 Throw Handkerchief &amp; Reclaim Seat #{fakeBookedAlert.number}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FEATURE 3: MIDDLE SEAT SURPRISE MODAL */}
      {middleDowngradeAlert && (
        <div
          className="fixed inset-0 z-[88] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Middle Seat Surprise"
        >
          <div className="w-full max-w-md bg-[#ece6d6] bevel-out p-4 shadow-[8px_8px_0_#000] space-y-3">
            <h3 className="text-base font-bold font-sans-gov text-[#b81d13] uppercase">
              🎭 MIDDLE SEAT SURPRISE!
            </h3>
            <p className="text-sm font-comic text-[#111]">
              To promote &ldquo;passenger bonding,&rdquo; your window seat (#{middleDowngradeAlert.number}) has been automatically changed to <strong>Middle Seat #23</strong>!
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setMiddleDowngradeAlert(null)}
                className="gov-button px-3 py-1.5 text-xs font-bold"
              >
                Accept Middle Seat #23
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectSeat(middleDowngradeAlert);
                  setMiddleDowngradeAlert(null);
                  onConductorSpeak('Okay okay! Window seat restored saar!', 'annoyed');
                }}
                className="gov-button-blue px-3 py-1.5 text-xs font-bold"
              >
                Fight Back &amp; Restore Seat #{middleDowngradeAlert.number}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
