import React, { useState } from 'react';
import {
  FileDown,
  AlertTriangle,
  Coffee,
  ClipboardList,
  ShieldAlert,
  Sparkles,
  CheckSquare,
  X,
  HelpCircle,
} from 'lucide-react';
import { BookingDetails, LanguageMode } from '../types';
import {
  ANNOUNCEMENTS,
  BUS_TYPES,
  KARNATAKA_CITIES,
  LANGUAGE_LABELS,
  LOST_AND_FOUND_ITEMS,
  PASSENGER_COMPLAINTS,
} from '../data/ksrtcData';
import { CartoonKsrtcBus, ParodySeal } from './RetroVisuals';
import { RunawayButton } from './RunawayButton';

interface HomePageProps {
  booking: BookingDetails;
  onUpdateBooking: (patch: Partial<BookingDetails>) => void;
  language: LanguageMode;
  onStartTypingExam: () => void;
  onHornClick: () => void;
  hornClicks: number;
  secretHornMode: boolean;
  onSealClick: () => void;
  onButtonEscape: () => void;
  onTriggerPopup: (kind: 'virus' | 'tea' | 'otp' | 'mood' | 'muhurat') => void;
  onConductorSpeak: (msg: string, mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak') => void;
  onRecordFailure: () => void;
  onRecordPopup: () => void;
  onTriggerEarthquake: () => void;
  onTriggerUpsideDown: () => void;
  layoutVariant: number;
}

type ExtraTab =
  | null
  | 'about'
  | 'complaints'
  | 'lostfound'
  | 'mummynoc'
  | 'endlessform'
  | 'pdf42mb';

export const HomePage: React.FC<HomePageProps> = ({
  booking,
  onUpdateBooking,
  language,
  onStartTypingExam,
  onHornClick,
  hornClicks,
  secretHornMode,
  onSealClick,
  onButtonEscape,
  onTriggerPopup,
  onConductorSpeak,
  onRecordFailure,
  onRecordPopup,
  onTriggerEarthquake,
  onTriggerUpsideDown,
  layoutVariant,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [mummyReply, setMummyReply] = useState<string | null>(null);
  const [activeExtraTab, setActiveExtraTab] = useState<ExtraTab>(null);
  const [pdfProgress, setPdfProgress] = useState<number>(0);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [nocStatus, setNocStatus] = useState<string | null>(null);
  const [endlessStep, setEndlessStep] = useState(1);
  const [newComplaint, setNewComplaint] = useState('');
  const [complaintsList, setComplaintsList] = useState(PASSENGER_COMPLAINTS);
  const [chaiPreference, setChaiPreference] = useState('Less Sugar, Maximum Drama');
  const [cancelLabelIdx, setCancelLabelIdx] = useState(0);

  const cancelLabels = [
    'Cancel (No Refund)',
    'Are You Sure? Cancel',
    'Still Trying to Cancel?',
    'Cancel Cancelled!',
  ];

  const langCopy = LANGUAGE_LABELS[language];

  const handleOpenBookConfirm = () => {
    setMummyReply(null);
    setShowConfirmModal(true);
    onRecordPopup();
    onConductorSpeak('Mummy permission ideya? First answer these 5 serious questions!', 'annoyed');
  };

  const handleAskMother = () => {
    setMummyReply('Mummy says: "First finish your homework. And did you eat properly?"');
    onRecordFailure();
    onConductorSpeak('Haha! Mummy rejected your trip! Go finish homework saar!', 'laughing');
  };

  const handleFakePdfDownload = () => {
    setActiveExtraTab('pdf42mb');
    if (pdfDownloading) return;
    setPdfDownloading(true);
    setPdfProgress(5);
    let current = 5;
    const interval = window.setInterval(() => {
      current += Math.floor(Math.random() * 24) + 12;
      if (current >= 100) {
        window.clearInterval(interval);
        setPdfProgress(100);
        setPdfDownloading(false);
        // Download a real hilarious tiny .txt file so nothing is dead!
        const content = [
          'KARNATAKA SEAT TORTURE CORPORATION (PARODY)',
          '===========================================',
          'You waited for a 42MB PDF on a 2001 dial-up connection.',
          'Here is the entire 1.2 KB manual instead:',
          '',
          'Rule 1: Type fast to get a window seat.',
          'Rule 2: Never argue with Conductor Rajanna.',
          'Rule 3: Bring exact ₹7 change.',
          'Rule 4: Tell your mother before travelling.',
        ].join('\n');
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'KSRTC_Definitely_42MB_Manual_Parody.txt';
        a.click();
        URL.revokeObjectURL(url);
        onConductorSpeak('42MB PDF compressed to 1KB by pure jugaad technology!', 'laughing');
      } else {
        setPdfProgress(current);
      }
    }, 350);
  };

  const handleSubmitComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaint.trim()) return;
    setComplaintsList((prev) => [
      {
        id: `CMP-${Math.floor(2027 + Math.random() * 900)}`,
        user: booking.passengerName || 'Angry Passenger',
        text: newComplaint.trim(),
        status: 'IGNORED SUCCESSFULLY',
      },
      ...prev,
    ]);
    setNewComplaint('');
    onConductorSpeak('Your complaint has been printed directly into the dustbin saar!', 'laughing');
  };

  return (
    <div className="space-y-5">
      {/* Unnecessary Cluttered Secondary Bureaucratic Menu Bar */}
      <section className="bg-[#d9d9d9] bevel-out p-2">
        <div className="flex flex-wrap items-center gap-1.5 justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveExtraTab(activeExtraTab === 'about' ? null : 'about')}
              className="gov-button px-2.5 py-1 text-xs font-sans-gov font-bold"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => setActiveExtraTab(activeExtraTab === 'complaints' ? null : 'complaints')}
              className="gov-button px-2.5 py-1 text-xs font-sans-gov font-bold"
            >
              Passenger Complaints
            </button>
            <button
              type="button"
              onClick={() => setActiveExtraTab(activeExtraTab === 'lostfound' ? null : 'lostfound')}
              className="gov-button px-2.5 py-1 text-xs font-sans-gov font-bold"
            >
              Lost &amp; Found
            </button>
            <button
              type="button"
              onClick={() => onTriggerPopup('tea')}
              className="gov-button px-2.5 py-1 text-xs font-sans-gov font-bold inline-flex items-center gap-1"
            >
              <Coffee className="w-3.5 h-3.5 text-[#7c4700]" /> Emergency Tea Break
            </button>
            <button
              type="button"
              onClick={handleFakePdfDownload}
              className="gov-button-blue px-2.5 py-1 text-xs font-mono-gov font-bold inline-flex items-center gap-1"
            >
              <FileDown className="w-3.5 h-3.5" /> Download 42MB PDF
            </button>
            <button
              type="button"
              onClick={() => setActiveExtraTab(activeExtraTab === 'mummynoc' ? null : 'mummynoc')}
              className="gov-button-red px-2.5 py-1 text-xs font-comic font-bold"
            >
              Mummy NOC Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveExtraTab(activeExtraTab === 'endlessform' ? null : 'endlessform')}
              className="gov-button px-2 py-0.5 text-[10px] font-mono-gov"
            >
              Endless Application Form
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => onTriggerPopup('muhurat')}
              className="gov-button px-2 py-1 text-[11px] font-comic font-bold text-[#7c4700]"
            >
              🔮 Shubh Muhurat
            </button>
            <button
              type="button"
              onClick={() => onTriggerPopup('virus')}
              className="gov-button px-2 py-1 text-[10px] font-mono-gov text-[#b81d13] font-bold"
            >
              ⚠️ Free Window Seat.exe
            </button>
          </div>
        </div>
      </section>

      {/* Expandable Absurd Extra Portal Drawers */}
      {activeExtraTab && (
        <section className="bg-[#fffef0] border-4 border-double border-[#002855] p-4 shadow-[5px_5px_0_#999]">
          <div className="flex items-center justify-between border-b-2 border-[#002855] pb-2 mb-3">
            <h3 className="font-bold text-base font-sans-gov text-[#002855] uppercase">
              {activeExtraTab === 'about' && 'About Karnataka Seat Torture Corporation (Parody)'}
              {activeExtraTab === 'complaints' && 'Passenger Complaints Redressal Shredder'}
              {activeExtraTab === 'lostfound' && 'Majestic Bus Stand Lost & Found Registry'}
              {activeExtraTab === 'mummynoc' && 'Official Mummy No-Objection Certificate (NOC) Portal'}
              {activeExtraTab === 'endlessform' && `Endless Bus Pass Form — Page ${endlessStep} of ∞`}
              {activeExtraTab === 'pdf42mb' && 'Downloading 42MB Official Seat Rules PDF (1998 Dial-Up)'}
            </h3>
            <button
              type="button"
              onClick={() => setActiveExtraTab(null)}
              className="gov-button px-2 py-0.5 text-xs font-bold inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
          </div>

          {activeExtraTab === 'about' && (
            <div className="text-sm font-comic space-y-2">
              <p>
                Founded in 2001 by a developer who discovered HTML tables, marquee tags, and Comic Sans
                on the same afternoon. Our mission: make booking a ₹120 bus seat feel like applying for
                a passport during lunch break.
              </p>
              <p className="text-xs font-mono-gov bg-[#fff3b0] border border-[#b81d13] p-2">
                PARODY DISCLAIMER: This is a 100% satirical Dumbathon hackathon creation and is NOT
                affiliated with the real Karnataka State Road Transport Corporation (KSRTC).
              </p>
            </div>
          )}

          {activeExtraTab === 'complaints' && (
            <div className="space-y-3">
              <form onSubmit={handleSubmitComplaint} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newComplaint}
                  onChange={(e) => setNewComplaint(e.target.value)}
                  placeholder="Type your complaint (we promise to ignore it promptly)..."
                  className="flex-1 bg-white bevel-in px-3 py-1.5 text-sm font-sans-gov"
                />
                <button type="submit" className="gov-button-red px-4 py-1.5 text-xs font-bold">
                  FILE COMPLAINT
                </button>
              </form>
              <div className="space-y-2">
                {complaintsList.map((c) => (
                  <div key={c.id} className="bg-[#f4efe1] border border-[#888] p-2 text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono-gov font-bold text-[#002855]">{c.id}</span> —{' '}
                      <strong>{c.user}:</strong> &ldquo;{c.text}&rdquo;
                    </div>
                    <span className="font-mono-gov font-bold text-[#b81d13]">{c.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeExtraTab === 'lostfound' && (
            <ul className="list-disc pl-5 text-sm font-comic space-y-1">
              {LOST_AND_FOUND_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {activeExtraTab === 'mummynoc' && (
            <div className="space-y-3 text-sm font-comic">
              <p>Upload your mother&apos;s verbal approval to unlock emotional clearance for bus travel.</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNocStatus('DENIED: Mummy noticed you left the wet towel on the bed.');
                    onRecordFailure();
                    onConductorSpeak('Wet towel on bed! No window seat for you saar!', 'laughing');
                  }}
                  className="gov-button-red px-3 py-1.5 text-xs font-bold"
                >
                  Request Instant Mummy NOC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNocStatus('PROVISIONALLY APPROVED: Call Mummy every 20 minutes during journey.');
                    onConductorSpeak('Mummy approved! Keep phone battery 100% saar!', 'excited');
                  }}
                  className="gov-button-blue px-3 py-1.5 text-xs font-bold"
                >
                  Promise to Take Sweater &amp; Tiffin
                </button>
              </div>
              {nocStatus && (
                <div className="bg-[#fff3b0] border-2 border-[#002855] p-2 font-mono-gov text-xs font-bold">
                  {nocStatus}
                </div>
              )}
            </div>
          )}

          {activeExtraTab === 'endlessform' && (
            <div className="space-y-3 text-xs font-sans-gov">
              <p className="font-bold text-[#b81d13]">
                Mandatory Section {endlessStep}: Please confirm your 4th grade seat partner&apos;s favorite biscuit.
              </p>
              <input
                type="text"
                placeholder={`Enter arbitrary answer for Page ${endlessStep}...`}
                className="w-full max-w-md bg-white bevel-in px-2.5 py-1.5"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEndlessStep((s) => s + 1);
                    onRecordFailure();
                    onConductorSpeak(`Only ${999 - endlessStep} pages left saar! Keep filling!`, 'laughing');
                  }}
                  className="gov-button-blue px-3 py-1 font-bold"
                >
                  Save &amp; Go to Page {endlessStep + 1} of ∞
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExtraTab(null)}
                  className="gov-button px-3 py-1 font-bold"
                >
                  Give Up Like a Sane Person
                </button>
              </div>
            </div>
          )}

          {activeExtraTab === 'pdf42mb' && (
            <div className="space-y-2 text-xs font-mono-gov">
              <p>Dial-up Speed: 14.4 kbps • Estimated Time: 3 business days (or 2 seconds)</p>
              <div className="w-full h-5 bg-[#d9d9d9] bevel-in overflow-hidden">
                <div
                  className="h-full bg-[#002855] text-[#fff3b0] text-[10px] font-bold flex items-center justify-center transition-all"
                  style={{ width: `${pdfProgress}%` }}
                >
                  {pdfProgress}%
                </div>
              </div>
              {pdfProgress === 100 && (
                <p className="text-[#1f7a3d] font-bold">
                  Download complete! Check your downloads folder for KSRTC_Definitely_42MB_Manual_Parody.txt!
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* MAIN HERO SPLIT (Intentionally Cluttered 2001 Govt Layout, Shifts slightly after Disappearing Website restore!) */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-4 items-start ${
          layoutVariant % 2 === 1 ? 'lg:flex-row-reverse' : ''
        }`}
      >
        {/* LEFT COLUMN: Portal Hero & Journey Planner */}
        <div
          className={`${
            layoutVariant % 2 === 1 ? 'lg:order-2' : 'lg:order-1'
          } lg:col-span-8 bg-[#fffef4] border-4 border-[#002855] p-4 sm:p-5 shadow-[6px_6px_0_#777]`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-double border-[#b81d13] pb-4 mb-4">
            <div className="space-y-1 flex-1 min-w-[220px]">
              <p className="text-[11px] font-mono-gov font-bold text-[#b81d13] uppercase tracking-wider">
                ★ GOVT. OF PATIENCE &amp; TRANSPORT (100% PARODY PORTAL) ★
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#002855] leading-tight">
                {langCopy.portalTitle}
              </h1>
              <p className="text-sm sm:text-base font-comic font-bold text-[#b81d13]">
                {langCopy.subtitle}
              </p>
              <p className="text-xs sm:text-sm italic bg-[#fff3b0] border border-[#002855] px-2.5 py-1 inline-block mt-1">
                &ldquo;{langCopy.tagline}&rdquo;
              </p>
            </div>
            <ParodySeal onSealClick={onSealClick} />
          </div>

          {/* Cartoon Bus Showcase + Quick Chaos Controls */}
          <div className="bg-[#f4efe1] bevel-in p-3 mb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <CartoonKsrtcBus
              onHornClick={onHornClick}
              hornClicks={hornClicks}
              secretHornMode={secretHornMode}
              destinationText={`${booking.fromCity.split(' ')[0].toUpperCase()} → ${booking.toCity.split(' ')[0].toUpperCase()}`}
            />
            <div className="space-y-2 text-xs font-comic max-w-xs">
              <div className="bg-[#fff3b0] border-2 border-dashed border-[#b81d13] p-2">
                <p className="font-bold text-[#b81d13] text-sm">HOW SEAT TORTURE WORKS:</p>
                <ol className="list-decimal pl-4 mt-1 space-y-0.5 text-[#111]">
                  <li>Survive the 5-question Mummy Interrogation.</li>
                  <li>Pass the Mandatory Typing Speed Exam (WPM decides your seat!).</li>
                  <li>Catch your runaway seat before Uncle steals it.</li>
                  <li>Pay absurd fake fees &amp; collect your Ticket + Trauma Certificate!</li>
                </ol>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={onTriggerEarthquake}
                  className="gov-button px-2 py-1 text-[10px] font-mono-gov font-bold"
                >
                  🌋 Test Pothole Mode
                </button>
                <button
                  type="button"
                  onClick={onTriggerUpsideDown}
                  className="gov-button px-2 py-1 text-[10px] font-mono-gov font-bold"
                >
                  🔄 Test Bus U-Turn
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerPopup('otp')}
                  className="gov-button px-2 py-1 text-[10px] font-mono-gov font-bold"
                >
                  ☎️ Landline OTP
                </button>
              </div>
            </div>
          </div>

          {/* Journey Reservation Form (Mismatched Retro Fields + Absurd Dropdown) */}
          <div className="bg-[#e8e3d3] bevel-out p-3.5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#888] pb-1.5">
              <h2 className="text-sm sm:text-base font-bold font-sans-gov text-[#002855] uppercase">
                PASSENGER INTERROGATION &amp; ROUTE FORM (FORM 420-B)
              </h2>
              <span className="text-[10px] font-mono-gov text-[#b81d13] font-bold">
                *ALL FIELDS JUDGED BY CONDUCTOR
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans-gov">
              <label className="block space-y-1">
                <span className="font-bold text-[11px] uppercase">Passenger Full Name:</span>
                <input
                  type="text"
                  value={booking.passengerName}
                  onChange={(e) => onUpdateBooking({ passengerName: e.target.value })}
                  placeholder="e.g. Dumbathon Judge"
                  className="w-full bg-white bevel-in px-2.5 py-2 text-sm font-comic"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-[10px] uppercase text-[#555]">
                  Preferred Bus Trauma Class:
                </span>
                <select
                  value={booking.busType}
                  onChange={(e) => onUpdateBooking({ busType: e.target.value })}
                  className="w-full bg-white bevel-in px-2 py-2 text-xs font-mono-gov"
                >
                  {BUS_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-[11px] uppercase">Boarding From:</span>
                <select
                  value={booking.fromCity}
                  onChange={(e) => onUpdateBooking({ fromCity: e.target.value })}
                  className="w-full bg-white bevel-in px-2 py-2 text-xs"
                >
                  {KARNATAKA_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-[11px] uppercase">Destination (Maybe):</span>
                <select
                  value={booking.toCity}
                  onChange={(e) => onUpdateBooking({ toCity: e.target.value })}
                  className="w-full bg-white bevel-in px-2 py-2 text-xs"
                >
                  {KARNATAKA_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-[10px] uppercase">Unnecessary Chai Preference:</span>
                <select
                  value={chaiPreference}
                  onChange={(e) => {
                    setChaiPreference(e.target.value);
                    onConductorSpeak(`Chai noted: ${e.target.value}. Still no refund saar!`, 'idle');
                  }}
                  className="w-full bg-[#fffef0] bevel-in px-2 py-1.5 text-xs font-comic"
                >
                  <option>Less Sugar, Maximum Drama</option>
                  <option>Bypass Road Ginger Chai (Extra Hot)</option>
                  <option>Filter Kaapi Only (Elitist Bengaluru Mode)</option>
                  <option>No Tea, Only Emotional Support</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-bold text-[10px] uppercase">Journey Date:</span>
                <input
                  type="date"
                  value={booking.journeyDate}
                  onChange={(e) => onUpdateBooking({ journeyDate: e.target.value })}
                  className="w-full bg-white bevel-in px-2 py-1.5 text-xs font-mono-gov"
                />
              </label>
            </div>

            {/* Huge Button Beside Tiny Confusing Buttons (Explicit Visual Brief!) */}
            <div className="pt-3 border-t-2 border-dashed border-[#888] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <RunawayButton
                  label={`🚌 ${langCopy.bookBtn}`}
                  tauntLabels={['Catch me to book!', 'Bus moving saar!', 'Run faster!']}
                  onSuccessClick={handleOpenBookConfirm}
                  onEscape={onButtonEscape}
                  maxEscapes={2}
                  variant="red"
                  className="text-base sm:text-lg px-6 py-3 font-comic tracking-wide shadow-[4px_4px_0_#000]"
                />
                <button
                  type="button"
                  onClick={handleOpenBookConfirm}
                  className="gov-button px-2 py-0.5 text-[10px] font-mono-gov"
                  title="Backup accessible button if you refuse to chase the big button"
                >
                  (tiny calm book btn)
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCancelLabelIdx((i) => (i + 1) % cancelLabels.length);
                  onConductorSpeak('Ticket cancel madidre refund illa saar!', 'angry');
                  onRecordFailure();
                }}
                className="gov-button px-2 py-1 text-[11px] font-sans-gov text-[#b81d13]"
              >
                {cancelLabels[cancelLabelIdx]}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Cluttered Ridiculous Announcements & Notice Board */}
        <aside
          className={`${
            layoutVariant % 2 === 1 ? 'lg:order-1' : 'lg:order-2'
          } lg:col-span-4 space-y-4`}
        >
          <div className="bg-[#fff3b0] border-4 border-[#b81d13] p-3 shadow-[5px_5px_0_#002855]">
            <div className="bg-[#b81d13] text-[#fff3b0] px-2 py-1 font-bold text-xs font-mono-gov uppercase flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> OFFICIAL NOTICE BOARD
              </span>
              <span className="animate-retro-blink text-[#ffd43b]">NEW!!</span>
            </div>
            <ul className="space-y-2 text-xs font-comic">
              {ANNOUNCEMENTS.slice(0, 5).map((note, idx) => (
                <li
                  key={note}
                  className="bg-[#fffef4] border border-[#b81d13] p-2 leading-snug"
                >
                  <span className="font-mono-gov font-bold text-[#b81d13]">
                    [{idx + 1}]
                  </span>{' '}
                  {note}
                </li>
              ))}
            </ul>
          </div>

          {/* Seat Typing Eligibility Chart */}
          <div className="bg-[#ece6d6] bevel-out p-3">
            <h3 className="bg-[#002855] text-[#fff3b0] px-2 py-1 text-xs font-bold font-mono-gov uppercase mb-2 flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5" /> SEAT MERIT CUTOFF (WPM)
            </h3>
            <table className="w-full text-xs font-mono-gov border-collapse bg-white">
              <thead>
                <tr className="bg-[#d9d9d9] border-b-2 border-black text-left">
                  <th className="p-1.5 border border-[#888]">Speed</th>
                  <th className="p-1.5 border border-[#888]">Seat Fate</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-1.5 border border-[#888]">&lt; 15 WPM</td>
                  <td className="p-1.5 border border-[#888] text-[#b81d13] font-bold">Middle Seat</td>
                </tr>
                <tr>
                  <td className="p-1.5 border border-[#888]">15–25 WPM</td>
                  <td className="p-1.5 border border-[#888]">Regular Seat</td>
                </tr>
                <tr>
                  <td className="p-1.5 border border-[#888]">26–40 WPM</td>
                  <td className="p-1.5 border border-[#888] text-[#002855] font-bold">Window Seat*</td>
                </tr>
                <tr>
                  <td className="p-1.5 border border-[#888]">41–55 WPM</td>
                  <td className="p-1.5 border border-[#888] text-[#1f7a3d] font-bold">Front Window*</td>
                </tr>
                <tr>
                  <td className="p-1.5 border border-[#888]">&gt; 55 WPM</td>
                  <td className="p-1.5 border border-[#888] bg-[#fff3b0] font-bold">VIP Window*</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[10px] font-sans-gov text-[#444] mt-1.5">
              *Minimum 85% typing accuracy required for premium window seats. Below 85% = Conductor demotes you!
            </p>
          </div>

          {/* Mood-based Seat Approval Check */}
          <div className="bg-[#fffef0] border-2 border-[#002855] p-3 text-xs space-y-2">
            <div className="flex items-center justify-between font-bold text-[#002855] font-sans-gov">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#b81d13]" /> Mood-Based Seat Approval
              </span>
              <span className="font-mono-gov text-[#b81d13]">UNSTABLE</span>
            </div>
            <p className="font-comic text-[#333]">
              Check if Conductor Rajanna&apos;s current mood permits you to sit near a window today.
            </p>
            <button
              type="button"
              onClick={() => onTriggerPopup('mood')}
              className="gov-button-blue w-full py-1.5 text-xs font-bold"
            >
              CHECK CONDUCTOR MOOD METER
            </button>
          </div>
        </aside>
      </div>

      {/* UNNECESSARY 5-QUESTION CONFIRMATION POPUP BEFORE TYPING EXAM */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-[88] bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mandatory Pre-Booking Confirmation"
        >
          <div className="w-full max-w-lg bg-[#ece6d6] bevel-out shadow-[8px_8px_0_#000]">
            <div className="bg-[#002855] text-[#fff3b0] px-3 py-2 flex items-center justify-between font-bold font-sans-gov text-sm">
              <span className="inline-flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#ffd43b]" />
                MANDATORY KSRTC MORAL INTERROGATION
              </span>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="bg-[#d9d9d9] text-black border border-black w-6 h-6 flex items-center justify-center cursor-pointer"
                aria-label="Close confirmation modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-sm font-comic">
              <p className="font-bold text-[#b81d13]">
                Before proceeding to the Typing Speed Examination, please confirm under oath:
              </p>
              <ol className="bg-[#fffef4] border-2 border-[#002855] p-3 space-y-2 text-sm font-sans-gov">
                <li className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[#1f7a3d] shrink-0 mt-0.5" />
                  <span>1. Did you brush your teeth today?</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[#1f7a3d] shrink-0 mt-0.5" />
                  <span>2. Did you inform your mother?</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[#1f7a3d] shrink-0 mt-0.5" />
                  <span>3. Did you complete your assignments?</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[#1f7a3d] shrink-0 mt-0.5" />
                  <span>4. Did you bring enough money (plus exact ₹7 change)?</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[#1f7a3d] shrink-0 mt-0.5" />
                  <span>5. Are you mentally prepared for KSRTC?</span>
                </li>
              </ol>

              {mummyReply && (
                <div className="bg-[#fff3b0] border-2 border-[#b81d13] p-2.5 text-sm font-bold text-[#b81d13] flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 shrink-0" />
                  <span>{mummyReply}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAskMother}
                  className="gov-button px-4 py-2 text-xs sm:text-sm font-bold font-comic"
                >
                  📞 ASK MY MOTHER
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmModal(false);
                    onStartTypingExam();
                  }}
                  className="gov-button-red px-5 py-2 text-xs sm:text-sm font-bold font-comic"
                >
                  ✅ YES, I AM READY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
