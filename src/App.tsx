import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AlertTriangle,
  Award,
  Bus,
  Globe,
  Home,
  Keyboard,
  RotateCcw,
  Ticket,
  IndianRupee,
  Ghost,
} from 'lucide-react';
import {
  AnnoyanceStats,
  BookingDetails,
  ConductorMood,
  FloatingPopup,
  LanguageMode,
  PageId,
  SeatData,
  TypingResult,
} from './types';
import {
  ANNOUNCEMENTS,
  BUS_TYPES,
  CONDUCTOR_DIALOGUES,
  INITIAL_SEATS,
  KARNATAKA_CITIES,
  SEAL_MESSAGES,
} from './data/ksrtcData';
import {
  playBoing,
  playBusHorn,
  playErrorBonk,
  playKeyClick,
  playSuccessChime,
  speakConductor,
} from './utils/audio';
import { BusConductor } from './components/BusConductor';
import { AnnoyanceOverlays } from './components/AnnoyanceOverlays';
import { DisappearingScrollbar } from './components/RetroVisuals';
import { HomePage } from './components/HomePage';
import { TypingExamPage } from './components/TypingExamPage';
import { SeatSelectionPage } from './components/SeatSelectionPage';
import { PaymentTorturePage } from './components/PaymentTorturePage';
import { TicketConfirmationPage } from './components/TicketConfirmationPage';
import { AnnoyanceDashboard } from './components/AnnoyanceDashboard';

const STORAGE_KEY = 'ksrtc_seat_torture_state_v1';

function createDefaultStats(): AnnoyanceStats {
  return {
    totalClicks: 0,
    failedAttempts: 0,
    popupsEncountered: 0,
    buttonsEscaped: 0,
    seatsLost: 0,
    conductorInsults: 1,
    fakePaymentAttempts: 0,
    typingMistakes: 0,
    hornClicks: 0,
    conductorClicks: 0,
    sealClicks: 0,
    sessionStartTime: Date.now(),
  };
}

function createDefaultBooking(): BookingDetails {
  const today = new Date().toISOString().split('T')[0];
  return {
    passengerName: 'Dumbathon Judge',
    fromCity: KARNATAKA_CITIES[0],
    toCity: KARNATAKA_CITIES[1],
    busType: BUS_TYPES[0],
    journeyDate: today,
    selectedSeatId: null,
    selectedSeatNumber: null,
    selectedSeatCategory: null,
    totalPaidSimulated: 0,
    ticketId: `KSRTC-${Math.floor(100000 + Math.random() * 900000)}`,
    bookedAt: null,
  };
}

interface PersistedState {
  activePage: PageId;
  booking: BookingDetails;
  typingResult: TypingResult | null;
  stats: AnnoyanceStats;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  windowTaxApplied: boolean;
  disappearedOnce: boolean;
}

function loadSavedState(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useRef(loadSavedState()).current;

  const [activePage, setActivePage] = useState<PageId>(saved.activePage || 'home');
  const [booking, setBooking] = useState<BookingDetails>(saved.booking || createDefaultBooking());
  const [typingResult, setTypingResult] = useState<TypingResult | null>(saved.typingResult || null);
  const [stats, setStats] = useState<AnnoyanceStats>(saved.stats || createDefaultStats());
  const [windowTaxApplied, setWindowTaxApplied] = useState<boolean>(
    Boolean(saved.windowTaxApplied)
  );
  const [disappearedOnce, setDisappearedOnce] = useState<boolean>(Boolean(saved.disappearedOnce));

  // Audio & Language
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    saved.soundEnabled !== undefined ? saved.soundEnabled : true
  );
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(Boolean(saved.voiceEnabled));
  const [language, setLanguage] = useState<LanguageMode>('EN');

  // Conductor State
  const [conductorDialogue, setConductorDialogue] = useState<string>(
    CONDUCTOR_DIALOGUES.welcome[0]
  );
  const [conductorMood, setConductorMood] = useState<ConductorMood>('idle');

  // Extreme Hide-and-Seek Global Modes
  const [disappearingSite, setDisappearingSite] = useState(false);
  const [upsideDown, setUpsideDown] = useState(false);
  const [earthquake, setEarthquake] = useState(false);
  const [layoutVariant, setLayoutVariant] = useState(0);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [progressPercent, setProgressPercent] = useState(15);
  const [reverseProgressMsg, setReverseProgressMsg] = useState<string | null>(null);
  const [boosted100, setBoosted100] = useState(false);

  // Rapid click tracking for "Ondu sala click maadi saar!"
  const recentClickTimestamps = useRef<number[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        activePage,
        booking,
        typingResult,
        stats,
        soundEnabled,
        voiceEnabled,
        windowTaxApplied,
        disappearedOnce,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    activePage,
    booking,
    typingResult,
    stats,
    soundEnabled,
    voiceEnabled,
    windowTaxApplied,
    disappearedOnce,
  ]);

  const secretVipMode = stats.conductorClicks >= 5;
  const secretHornMode = stats.hornClicks >= 10;

  // Compute live Frustration Level (0-100%) from real user interactions
  const rawFrustration = Math.min(
    100,
    Math.round(
      stats.totalClicks * 0.9 +
        stats.failedAttempts * 6 +
        stats.popupsEncountered * 5 +
        stats.buttonsEscaped * 4 +
        stats.seatsLost * 8 +
        stats.conductorInsults * 3 +
        stats.fakePaymentAttempts * 10 +
        stats.typingMistakes * 1.5
    )
  );
  const frustrationLevel = boosted100 ? 100 : Math.min(100, Math.max(8, rawFrustration));

  const conductorSpeak = useCallback(
    (msg: string, mood: ConductorMood = 'idle', countAsInsult = true) => {
      setConductorDialogue(msg);
      setConductorMood(stats.conductorClicks >= 5 && mood === 'idle' ? 'secretVip' : mood);
      if (countAsInsult) {
        setStats((s) => ({ ...s, conductorInsults: s.conductorInsults + 1 }));
      }
      speakConductor(msg, voiceEnabled);
    },
    [voiceEnabled, stats.conductorClicks]
  );

  // Global click counter + rapid click scolding + occasional random bus horn!
  useEffect(() => {
    const onWindowClick = () => {
      const now = Date.now();
      recentClickTimestamps.current = [
        ...recentClickTimestamps.current.filter((t) => now - t < 1500),
        now,
      ];

      setStats((prev) => {
        const nextClicks = prev.totalClicks + 1;
        // Random bus horn every 15th click!
        if (nextClicks % 15 === 0) {
          playBusHorn(soundEnabled);
        }
        return { ...prev, totalClicks: nextClicks };
      });

      if (recentClickTimestamps.current.length >= 5) {
        recentClickTimestamps.current = [];
        setConductorDialogue('Ondu sala click maadi saar! Mouse muribeda!');
        setConductorMood('angry');
        playErrorBonk(soundEnabled);
        speakConductor('Ondu sala click maadi saar!', voiceEnabled);
      }
    };

    window.addEventListener('click', onWindowClick);
    return () => window.removeEventListener('click', onWindowClick);
  }, [soundEnabled, voiceEnabled]);

  // Reverse Progress Bar helper on step transitions!
  const advanceStepWithReverseGag = (targetPage: PageId, targetProgress: number) => {
    const dipped = Math.max(4, progressPercent - 18);
    setProgressPercent(dipped);
    setReverseProgressMsg('Congratulations! You are going backwards successfully.');
    setActivePage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    window.setTimeout(() => {
      setProgressPercent(targetProgress);
    }, 1150);

    window.setTimeout(() => {
      setReverseProgressMsg(null);
    }, 3200);
  };

  // Trigger Desktop Hide & Seek Popups
  const triggerPopup = useCallback(
    (kind: FloatingPopup['kind']) => {
      const positions: FloatingPopup['position'][] = [
        'top-right',
        'bottom-left',
        'top-left',
        'center',
      ];
      const pos = positions[Math.floor(Math.random() * positions.length)];
      const id = `pop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      let title = 'KSRTC NOTICE';
      let body = 'Please adjust saar!';
      let actionLabel = 'OK SAAR';
      let secondaryLabel: string | undefined;

      if (kind === 'virus') {
        title = '⚠️ HARMLESS JOKE ALERT: FREEDOM.EXE';
        body =
          'WARNING: Too much freedom detected!\n(Relax — this is 100% a harmless Dumbathon joke. Your browser is completely safe!)';
        actionLabel = 'Accept Less Freedom';
        secondaryLabel = 'Close Joke';
        playErrorBonk(soundEnabled);
      } else if (kind === 'tea') {
        title = '☕ CONDUCTOR TEA BREAK IN PROGRESS';
        body =
          'Conductor Rajanna has gone for bypass-road ginger tea and bun maska. Website speed reduced by 40% out of solidarity.';
        actionLabel = 'Order Tea For Conductor';
        setConductorMood('teaBreak');
      } else if (kind === 'otp') {
        title = '☎️ LANDLINE OTP DISPATCHED';
        body =
          'We sent a 4-digit OTP (1998) to your neighbour’s 1996 BSNL landline (080-2222-NOPE). Please run next door to hear it.';
        actionLabel = 'Got It (1998)';
      } else if (kind === 'mood') {
        const moods = [
          'Conductor Mood: 32% Happy — Window seat allowed only if you smile politely.',
          'Conductor Mood: 88% Hungry — Bribe with Mysore Pak recommended.',
          'Conductor Mood: 12% Grumpy — Expect immediate middle seat reassignment.',
        ];
        title = '🎭 MOOD-BASED SEAT APPROVAL METER';
        body = moods[Math.floor(Math.random() * moods.length)];
        actionLabel = 'Respect Conductor Mood';
      } else if (kind === 'muhurat') {
        title = '🔮 SHUBH MUHURAT SEAT CHECKER';
        body =
          'Astrological Verdict: Rahu Kaala ends in 3 minutes. Mars is aligned with Seat #07. Avoid sitting next to Uncle with steel tiffin today.';
        actionLabel = 'Book During Good Vibes';
      } else if (kind === 'seal') {
        title = '🏛️ OFFICIAL PARODY RUBBER STAMP';
        body = SEAL_MESSAGES[stats.sealClicks % SEAL_MESSAGES.length];
        actionLabel = 'Stamp Again Later';
      }

      setPopups((prev) => [
        ...prev.slice(-2),
        {
          id,
          title,
          body,
          kind,
          position: pos,
          compact: pos === 'top-right',
          actionLabel,
          secondaryLabel,
        },
      ]);
      setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }));
    },
    [soundEnabled, stats.sealClicks]
  );

  const handleDismissPopup = (id: string) => {
    setPopups((prev) => prev.filter((p) => p.id !== id));
  };

  // Desktop Hide & Seek: clicking action on a popup moves it once if non-center, or dismisses cleanly!
  const handlePopupAction = (popup: FloatingPopup) => {
    if (popup.kind === 'tea') {
      conductorSpeak('Thanks for the ginger tea saar! Back to duty!', 'excited');
    }
    handleDismissPopup(popup.id);
  };

  const handleTriggerEarthquake = useCallback(() => {
    setEarthquake(true);
    playErrorBonk(soundEnabled);
    window.setTimeout(() => {
      setEarthquake(false);
    }, 2400);
  }, [soundEnabled]);

  const handleTriggerUpsideDown = useCallback(() => {
    setUpsideDown(true);
    playBusHorn(soundEnabled);
    conductorSpeak('BUS TOOK A U-TURN! Please adjust your screen saar!', 'laughing');
  }, [soundEnabled, conductorSpeak]);

  const handleHornClick = useCallback(() => {
    playBusHorn(soundEnabled);
    setStats((prev) => {
      const next = prev.hornClicks + 1;
      if (next === 10) {
        conductorSpeak('10 HORNS! SECRET DISCO BUS PARADE UNLOCKED SAAR!!', 'excited');
      }
      return { ...prev, hornClicks: next };
    });
  }, [soundEnabled, conductorSpeak]);

  const handleConductorClick = () => {
    playBoing(soundEnabled);
    setStats((prev) => {
      const next = prev.conductorClicks + 1;
      if (next === 5) {
        setConductorMood('secretVip');
        setConductorDialogue('Welcome to the VIP Torture Package! Sunglasses ON saar!');
        playSuccessChime(soundEnabled);
        speakConductor('Welcome to the VIP Torture Package!', voiceEnabled);
      } else if (next < 5) {
        const line =
          CONDUCTOR_DIALOGUES.generic[next % CONDUCTOR_DIALOGUES.generic.length];
        setConductorDialogue(`${line} (${5 - next} more taps for a secret!)`);
        speakConductor(line, voiceEnabled);
      } else {
        setConductorDialogue('VIP Torture Package Active! Extra pothole suspension enabled!');
      }
      return { ...prev, conductorClicks: next };
    });
  };

  const handleSealClick = () => {
    playSuccessChime(soundEnabled);
    setStats((prev) => ({ ...prev, sealClicks: prev.sealClicks + 1 }));
    triggerPopup('seal');
  };

  const handleButtonEscape = () => {
    playBoing(soundEnabled);
    setStats((prev) => ({ ...prev, buttonsEscaped: prev.buttonsEscaped + 1 }));
  };

  const handleNavigate = (target: PageId) => {
    // STRICT RULE: Do not allow direct seat selection before completing typing exam!
    if (target === 'seats' && !typingResult?.completed) {
      playErrorBonk(soundEnabled);
      setStats((s) => ({ ...s, failedAttempts: s.failedAttempts + 1 }));
      conductorSpeak(
        'STOP SAAR! Complete the Typing Speed Examination first! No direct seat selection!',
        'angry'
      );
      setActivePage('typing');
      setProgressPercent(35);
      return;
    }

    if (target === 'payment' && (!typingResult?.completed || !booking.selectedSeatId)) {
      playErrorBonk(soundEnabled);
      setStats((s) => ({ ...s, failedAttempts: s.failedAttempts + 1 }));
      conductorSpeak('First earn and select a bus seat before paying fake fees saar!', 'annoyed');
      setActivePage(typingResult?.completed ? 'seats' : 'typing');
      return;
    }

    if (target === 'ticket' && !booking.bookedAt) {
      playErrorBonk(soundEnabled);
      conductorSpeak('Complete the fake payment first to print your ticket saar!', 'annoyed');
      return;
    }

    // Playful random language switch occasionally when jumping nav (user can switch back anytime)
    if (Math.random() < 0.16 && target === 'home') {
      const langs: LanguageMode[] = ['EN', 'KN', 'HI'];
      setLanguage(langs[Math.floor(Math.random() * langs.length)]);
    }

    setActivePage(target);
    const mapProgress: Record<PageId, number> = {
      home: 15,
      typing: 40,
      seats: 68,
      payment: 88,
      ticket: 100,
      dashboard: 100,
    };
    setProgressPercent(mapProgress[target]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSeat = (seat: SeatData, hasWindowTax: boolean) => {
    setBooking((prev) => ({
      ...prev,
      selectedSeatId: seat.id,
      selectedSeatNumber: seat.number,
      selectedSeatCategory: seat.positionLabel,
    }));
    setWindowTaxApplied(hasWindowTax);

    // Signature Hide-and-Seek feature: First time confirming a seat hides the website for tea!
    if (!disappearedOnce) {
      setDisappearedOnce(true);
      setDisappearingSite(true);
      setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }));
      playBusHorn(soundEnabled);
      conductorSpeak('Where are you searching? Your seat went for tea!', 'laughing');
      return;
    }

    playSuccessChime(soundEnabled);
    advanceStepWithReverseGag('payment', 85);
    conductorSpeak('Seat locked! Now pay ₹1,700+ in completely fake fees saar!', 'excited');
  };

  const handleRestoreDisappearingSite = () => {
    setDisappearingSite(false);
    setLayoutVariant((v) => v + 1);
    playSuccessChime(soundEnabled);
    if (booking.selectedSeatId && activePage === 'seats') {
      advanceStepWithReverseGag('payment', 85);
      conductorSpeak('Website dragged back from tea break! Proceeding to fake checkout!', 'excited');
    } else {
      conductorSpeak('Website is back! Notice the layout mysteriously shifted!', 'laughing');
    }
  };

  const handlePaymentComplete = (simulatedTotal: number) => {
    playSuccessChime(soundEnabled);
    setBooking((prev) => ({
      ...prev,
      totalPaidSimulated: simulatedTotal,
      ticketId: `KSRTC-${Math.floor(100000 + Math.random() * 900000)}`,
      bookedAt: new Date().toLocaleTimeString(),
    }));
    advanceStepWithReverseGag('ticket', 100);
    conductorSpeak('Ticket confirm aagide. Happy journey, saar!', 'excited');
  };

  const handleBookAnotherSeat = () => {
    setBooking((prev) => ({
      ...prev,
      selectedSeatId: null,
      selectedSeatNumber: null,
      selectedSeatCategory: null,
      bookedAt: null,
    }));
    setActivePage(typingResult?.completed ? 'seats' : 'typing');
    conductorSpeak('Booking another seat? Your patience is truly legendary saar!', 'excited');
  };

  const handleRestartJourney = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setBooking(createDefaultBooking());
    setTypingResult(null);
    setStats(createDefaultStats());
    setWindowTaxApplied(false);
    setDisappearedOnce(false);
    setDisappearingSite(false);
    setUpsideDown(false);
    setEarthquake(false);
    setPopups([]);
    setLanguage('EN');
    setBoosted100(false);
    setProgressPercent(15);
    setActivePage('home');
    conductorSpeak('Fresh torture session started! Yen saar, ellige hogbeku?', 'idle', false);
  };

  const selectedSeatObj = INITIAL_SEATS.find((s) => s.id === booking.selectedSeatId);

  return (
    <div className="min-h-screen retro-bg-pattern text-[#141414] pb-24">
      {/* Shy Disappearing Custom Scrollbar (native wheel/touchpad/keys always work!) */}
      <DisappearingScrollbar
        onDodge={() => setStats((s) => ({ ...s, buttonsEscaped: s.buttonsEscaped + 1 }))}
      />

      {/* All Chaotic Overlays (Disappearing Website, Upside-Down Bar, Earthquake Banner, Hide & Seek Popups) */}
      <AnnoyanceOverlays
        disappearingSite={disappearingSite}
        onRestoreSite={handleRestoreDisappearingSite}
        upsideDown={upsideDown}
        onRestoreUpsideDown={() => {
          setUpsideDown(false);
          conductorSpeak('Bus straightened out! Neck pain is complimentary saar!', 'excited');
        }}
        earthquake={earthquake}
        popups={popups}
        onDismissPopup={handleDismissPopup}
        onPopupAction={handlePopupAction}
        onHornClick={handleHornClick}
        hornClicks={stats.hornClicks}
        secretHornMode={secretHornMode}
        reverseProgressMsg={reverseProgressMsg}
      />

      {/* MAIN ROTATABLE & SHAKABLE PORTAL CONTAINER */}
      <div
        className={`transition-transform duration-500 ${upsideDown ? 'upside-down-mode' : ''} ${
          earthquake ? 'animate-earthquake' : ''
        }`}
      >
        {/* TOP 2001 GOVERNMENT PORTAL HEADER */}
        <header className="no-print bg-[#002855] text-[#fff3b0] border-b-4 border-[#b81d13] shadow-md">
          {/* Top Warning Strip */}
          <div className="bg-[#b81d13] text-[#fffef4] px-3 py-1 text-[11px] font-mono-gov flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">
              ⚠️ PARODY WEBSITE FOR DUMBATHON — NOT AFFILIATED WITH REAL KSRTC ⚠️
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" /> Language:
              </span>
              {(['EN', 'KN', 'HI'] as LanguageMode[]).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => {
                    setLanguage(lng);
                    conductorSpeak(
                      lng === 'KN'
                        ? 'Kannada mode ON saar! Namma KSRTC!'
                        : lng === 'HI'
                          ? 'Hindi mode chalu ho gaya saar!'
                          : 'Back to English saar!',
                      'idle'
                    );
                  }}
                  className={`px-1.5 py-0.5 text-[10px] font-bold border cursor-pointer ${
                    language === lng
                      ? 'bg-[#fff3b0] text-[#002855] border-black'
                      : 'bg-[#8a120a] text-white border-[#ff9a8b]'
                  }`}
                >
                  {lng === 'KN' ? 'ಕನ್ನಡ' : lng === 'HI' ? 'हिंदी' : 'EN'}
                </button>
              ))}
            </div>
          </div>

          {/* Confusing Primary Navigation Bar (Includes Multiple Home Buttons to Different Sections!) */}
          <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="text-left cursor-pointer group"
            >
              <div className="text-lg sm:text-xl font-bold tracking-wide text-[#fff3b0] flex items-center gap-2">
                <Bus className="w-6 h-6 text-[#ffd43b] shrink-0" />
                <span>KSRTC – Karnataka Seat Torture Corp.</span>
              </div>
              <div className="text-[10px] font-mono-gov text-[#d9e6f2]">
                Best Viewed in Internet Explorer 5.5 at 800×600 • Visitor #00004201
              </div>
            </button>

            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Portal Navigation">
              {/* Multiple Home Buttons Leading to Different Sections (Explicit Feature!) */}
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className={`px-2.5 py-1 text-xs font-bold font-sans-gov inline-flex items-center gap-1 ${
                  activePage === 'home' ? 'gov-button-red' : 'gov-button'
                }`}
              >
                <Home className="w-3.5 h-3.5" /> Home
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('typing')}
                className={`px-2.5 py-1 text-xs font-bold font-sans-gov inline-flex items-center gap-1 ${
                  activePage === 'typing' ? 'gov-button-red' : 'gov-button'
                }`}
                title="Confusingly named Home 2 -> Typing Exam"
              >
                <Keyboard className="w-3.5 h-3.5" /> Home (Typing Exam)
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('seats')}
                className={`px-2.5 py-1 text-xs font-bold font-sans-gov inline-flex items-center gap-1 ${
                  activePage === 'seats' ? 'gov-button-red' : 'gov-button'
                }`}
              >
                <Bus className="w-3.5 h-3.5" /> Seat Picker
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('payment')}
                className={`px-2.5 py-1 text-xs font-bold font-sans-gov inline-flex items-center gap-1 ${
                  activePage === 'payment' ? 'gov-button-red' : 'gov-button'
                }`}
              >
                <IndianRupee className="w-3.5 h-3.5" /> Fake Pay
              </button>
              {booking.bookedAt && (
                <button
                  type="button"
                  onClick={() => handleNavigate('ticket')}
                  className={`px-2.5 py-1 text-xs font-bold font-sans-gov inline-flex items-center gap-1 ${
                    activePage === 'ticket' ? 'gov-button-red' : 'gov-button'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5" /> Ticket
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className={`px-2.5 py-1 text-xs font-bold font-mono-gov inline-flex items-center gap-1 ${
                  activePage === 'dashboard'
                    ? 'bg-[#ffd43b] text-black border-2 border-black'
                    : 'gov-button-blue'
                }`}
              >
                <Award className="w-3.5 h-3.5" /> Home (Trauma {frustrationLevel}%)
              </button>
            </nav>
          </div>

          {/* Scrolling Fake Government Announcement Marquee */}
          <div className="bg-[#fff3b0] text-[#b81d13] border-t-2 border-b-2 border-black overflow-hidden py-1">
            <div className="animate-marquee font-mono-gov text-xs font-bold">
              {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((item, i) => (
                <span key={`${i}-${item.slice(0, 12)}`} className="mx-6">
                  ★ {item}
                </span>
              ))}
            </div>
          </div>

          {/* Reverse Progress Bar & Quick Hide-and-Seek Triggers */}
          <div className="bg-[#ece6d6] text-[#111] border-b-2 border-[#777] px-3 sm:px-5 py-1.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-gov">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <span className="font-bold text-[#002855] whitespace-nowrap">
                  TORTURE PROGRESS: {progressPercent}%
                </span>
                <div className="flex-1 max-w-xs h-3.5 bg-white bevel-in overflow-hidden">
                  <div
                    className="h-full bg-[#b81d13] transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[#b81d13] font-bold">
                  Clicks: {stats.totalClicks} | Escapes: {stats.buttonsEscaped} | Frustration:{' '}
                  {frustrationLevel}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDisappearingSite(true);
                    setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }));
                    playBusHorn(soundEnabled);
                  }}
                  className="gov-button px-2 py-0.5 text-[10px] font-bold inline-flex items-center gap-1"
                  title="Trigger Disappearing Website Mode"
                >
                  <Ghost className="w-3 h-3" /> Hide Website
                </button>
                <button
                  type="button"
                  onClick={handleRestartJourney}
                  className="gov-button px-2 py-0.5 text-[10px] font-bold inline-flex items-center gap-1"
                  title="Restart full journey"
                >
                  <RotateCcw className="w-3 h-3" /> Restart
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN VIEWPORT CONTENT */}
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          {activePage === 'home' && (
            <HomePage
              booking={booking}
              onUpdateBooking={(patch) => setBooking((prev) => ({ ...prev, ...patch }))}
              language={language}
              onStartTypingExam={() => {
                playSuccessChime(soundEnabled);
                advanceStepWithReverseGag('typing', 40);
                conductorSpeak('Welcome to Typing Exam! Faster fingers = better seat saar!', 'excited');
              }}
              onHornClick={handleHornClick}
              hornClicks={stats.hornClicks}
              secretHornMode={secretHornMode}
              onSealClick={handleSealClick}
              onButtonEscape={handleButtonEscape}
              onTriggerPopup={(kind) => triggerPopup(kind)}
              onConductorSpeak={conductorSpeak}
              onRecordFailure={() => {
                playErrorBonk(soundEnabled);
                setStats((s) => ({ ...s, failedAttempts: s.failedAttempts + 1 }));
              }}
              onRecordPopup={() =>
                setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }))
              }
              onTriggerEarthquake={handleTriggerEarthquake}
              onTriggerUpsideDown={handleTriggerUpsideDown}
              layoutVariant={layoutVariant}
            />
          )}

          {activePage === 'typing' && (
            <TypingExamPage
              existingResult={typingResult}
              onCompleteExam={(res) => {
                setTypingResult(res);
                playSuccessChime(soundEnabled);
              }}
              onProceedToSeats={() => {
                playSuccessChime(soundEnabled);
                advanceStepWithReverseGag('seats', 68);
                conductorSpeak(
                  'Choose your seat carefully! Uncle and Hide-and-Seek seats are active!',
                  'idle'
                );
              }}
              onKeyTyped={() => playKeyClick(soundEnabled)}
              onMistake={() => {
                playErrorBonk(soundEnabled);
                setStats((s) => ({ ...s, typingMistakes: s.typingMistakes + 1 }));
              }}
              onButtonEscape={handleButtonEscape}
              onConductorSpeak={conductorSpeak}
              onRecordPopup={() =>
                setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }))
              }
              onTriggerTeaBreak={() => triggerPopup('tea')}
            />
          )}

          {activePage === 'seats' && typingResult && (
            <SeatSelectionPage
              typingResult={typingResult}
              selectedSeatId={booking.selectedSeatId}
              onSelectSeat={(seat) =>
                setBooking((prev) => ({
                  ...prev,
                  selectedSeatId: seat ? seat.id : null,
                  selectedSeatNumber: seat ? seat.number : null,
                  selectedSeatCategory: seat ? seat.positionLabel : null,
                }))
              }
              onConfirmSeat={handleConfirmSeat}
              onRetakeTyping={() => {
                setActivePage('typing');
                setProgressPercent(40);
              }}
              onTriggerEarthquake={handleTriggerEarthquake}
              onButtonEscape={handleButtonEscape}
              onSeatLost={() => setStats((s) => ({ ...s, seatsLost: s.seatsLost + 1 }))}
              onRecordPopup={() =>
                setStats((s) => ({ ...s, popupsEncountered: s.popupsEncountered + 1 }))
              }
              onConductorSpeak={conductorSpeak}
            />
          )}

          {activePage === 'payment' && (
            <PaymentTorturePage
              booking={booking}
              baseSeatPrice={selectedSeatObj?.basePrice || 150}
              windowTaxApplied={windowTaxApplied}
              onPaymentComplete={handlePaymentComplete}
              onFakePaymentAttempt={() =>
                setStats((s) => ({ ...s, fakePaymentAttempts: s.fakePaymentAttempts + 1 }))
              }
              onButtonEscape={handleButtonEscape}
              onRecordFailure={() => {
                playErrorBonk(soundEnabled);
                setStats((s) => ({ ...s, failedAttempts: s.failedAttempts + 1 }));
              }}
              onConductorSpeak={conductorSpeak}
              onBackToSeats={() => setActivePage('seats')}
            />
          )}

          {activePage === 'ticket' && typingResult && (
            <TicketConfirmationPage
              booking={booking}
              typingResult={typingResult}
              frustrationLevel={frustrationLevel}
              stats={stats}
              onBookAnotherSeat={handleBookAnotherSeat}
              onRestartJourney={handleRestartJourney}
              onOpenDashboard={() => handleNavigate('dashboard')}
              onSealClick={handleSealClick}
              onConductorSpeak={conductorSpeak}
            />
          )}

          {activePage === 'dashboard' && (
            <AnnoyanceDashboard
              stats={stats}
              frustrationLevel={frustrationLevel}
              passengerName={booking.passengerName}
              secretVipMode={secretVipMode}
              secretHornMode={secretHornMode}
              onBoostTo100={() => {
                setBoosted100(true);
                playSuccessChime(soundEnabled);
                conductorSpeak(
                  '100% ANNOYANCE REACHED! Special Platinum Trauma Certificate unlocked saar!',
                  'excited'
                );
              }}
              onResetAll={handleRestartJourney}
              onSealClick={handleSealClick}
              onConductorSpeak={conductorSpeak}
            />
          )}
        </main>

        {/* RETRO FOOTER */}
        <footer className="no-print max-w-7xl mx-auto px-3 sm:px-5 pt-4 pb-6">
          <div className="bg-[#d9d2be] bevel-out p-3 text-center text-[11px] font-mono-gov text-[#333] space-y-1">
            <p className="font-bold text-[#002855]">
              KSRTC – Karnataka Seat Torture Corporation • Dumbathon Hackathon Parody Edition (Est. 2001)
            </p>
            <p className="inline-flex items-center justify-center gap-1 text-[#b81d13]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Disclaimer: 100% satirical parody application. No real government affiliation, no real bookings, no real payments collected.
            </p>
          </div>
        </footer>
      </div>

      {/* PERSISTENT SARCASTIC BUS CONDUCTOR CORNER CHARACTER */}
      <BusConductor
        dialogue={conductorDialogue}
        mood={secretVipMode && conductorMood === 'idle' ? 'secretVip' : conductorMood}
        soundEnabled={soundEnabled}
        voiceEnabled={voiceEnabled}
        conductorClicks={stats.conductorClicks}
        secretVipMode={secretVipMode}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onToggleVoice={() => setVoiceEnabled((v) => !v)}
        onConductorClick={handleConductorClick}
        onAskRandomDialogue={() => {
          const pool = CONDUCTOR_DIALOGUES.generic;
          const line = pool[Math.floor(Math.random() * pool.length)];
          conductorSpeak(line, 'annoyed');
        }}
      />
    </div>
  );
}
