import React, { useState, useEffect, useRef } from 'react';
import { Keyboard, RotateCcw, Trophy, Coffee, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import { TypingResult } from '../types';
import {
  FAKE_LEADERBOARD,
  TIER_LABELS,
  TYPING_SENTENCES,
  TypingSentenceItem,
  calculateEligibleTier,
} from '../data/ksrtcData';
import { RunawayButton } from './RunawayButton';

interface TypingExamPageProps {
  existingResult: TypingResult | null;
  onCompleteExam: (result: TypingResult) => void;
  onProceedToSeats: () => void;
  onKeyTyped: () => void;
  onMistake: () => void;
  onButtonEscape: () => void;
  onConductorSpeak: (
    msg: string,
    mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak'
  ) => void;
  onRecordPopup: () => void;
  onTriggerTeaBreak: () => void;
}

export const TypingExamPage: React.FC<TypingExamPageProps> = ({
  existingResult,
  onCompleteExam,
  onProceedToSeats,
  onKeyTyped,
  onMistake,
  onButtonEscape,
  onConductorSpeak,
  onRecordPopup,
  onTriggerTeaBreak,
}) => {
  const [sentenceIdx, setSentenceIdx] = useState<number>(0);
  const sentenceItem: TypingSentenceItem = TYPING_SENTENCES[sentenceIdx];
  const targetText = sentenceItem.text;

  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [totalMistakes, setTotalMistakes] = useState<number>(0);
  const [finishedResult, setFinishedResult] = useState<TypingResult | null>(existingResult);

  // Funny typing interruptions & states (never corrupt actual user input!)
  const [showParents99Modal, setShowParents99Modal] = useState(false);
  const [parentsModalShownOnce, setParentsModalShownOnce] = useState(false);
  const [liveWarning, setLiveWarning] = useState<string | null>(null);
  const [keyboardTired, setKeyboardTired] = useState(false);
  const [disappointedBanner, setDisappointedBanner] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastFeedbackTimeRef = useRef<number>(0);

  // Live timer
  useEffect(() => {
    if (!startTime || finishedResult) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startTime);
    }, 100);
    return () => window.clearInterval(id);
  }, [startTime, finishedResult]);

  // Compute live accurate metrics
  const computeStats = (currentTyped: string, ms: number) => {
    let correctChars = 0;
    for (let i = 0; i < currentTyped.length; i++) {
      if (currentTyped[i] === targetText[i]) {
        correctChars++;
      }
    }
    const minutes = Math.max(ms / 60000, 1 / 60); // avoid division by zero on first char
    // Exact mandated formula: WPM = (Correct Characters / 5) / Time in Minutes
    const wpm = Math.round(correctChars / 5 / minutes);
    const totalTypedLen = Math.max(currentTyped.length, 1);
    const accuracy = Math.max(
      0,
      Math.min(100, Math.round((correctChars / totalTypedLen) * 100))
    );
    return { correctChars, wpm, accuracy };
  };

  const liveStats = computeStats(typed, startTime ? elapsedMs : 1000);
  const progressPct = Math.min(100, Math.round((typed.length / targetText.length) * 100));

  const finishTest = (finalTyped: string, finalMs: number, mistakesCount: number) => {
    const { correctChars, wpm, accuracy } = computeStats(finalTyped, Math.max(finalMs, 800));
    const { tier, downgradedForAccuracy } = calculateEligibleTier(wpm, accuracy);
    const result: TypingResult = {
      completed: true,
      wpm,
      accuracy,
      mistakes: mistakesCount,
      correctChars,
      totalChars: targetText.length,
      elapsedSeconds: Number((Math.max(finalMs, 800) / 1000).toFixed(1)),
      eligibleTier: tier,
      downgradedForAccuracy,
      sentenceUsed: targetText,
    };
    setFinishedResult(result);
    onCompleteExam(result);

    if (downgradedForAccuracy) {
      onConductorSpeak(
        `Speed is ${wpm} WPM, but accuracy is ${accuracy}% (<85%)! Premium window seat cancelled saar!`,
        'angry'
      );
    } else if (wpm > 40) {
      onConductorSpeak(
        `Wah! ${wpm} WPM with ${accuracy}% accuracy! Keyboard mele fire ide!`,
        'excited'
      );
    } else if (wpm < 15) {
      onConductorSpeak(
        `Only ${wpm} WPM?! Enjoy the legendary Middle Seat saar!`,
        'laughing'
      );
    } else {
      onConductorSpeak(
        `Exam passed: ${wpm} WPM (${accuracy}%). Go catch your seat before Uncle takes it!`,
        'idle'
      );
    }
  };

  const handleTypingChange = (nextVal: string) => {
    if (finishedResult || showParents99Modal) return;

    const now = Date.now();
    let activeStart = startTime;
    if (!activeStart && nextVal.length > 0) {
      activeStart = now;
      setStartTime(now);
    }

    onKeyTyped();

    // Check if the newly added character is a mistake
    let updatedMistakes = totalMistakes;
    if (nextVal.length > typed.length) {
      const idx = nextVal.length - 1;
      if (nextVal[idx] !== targetText[idx]) {
        updatedMistakes += 1;
        setTotalMistakes(updatedMistakes);
        onMistake();
        setLiveWarning('⚠️ Your window seat is crying! Wrong character typed!');
        if (now - lastFeedbackTimeRef.current > 2400) {
          onConductorSpeak('Ayyo! En madtiddira? Your window seat is crying!', 'annoyed');
          lastFeedbackTimeRef.current = now;
        }
      } else {
        setLiveWarning(null);
      }
    }

    // At 99% completion (1 character remaining), trigger the mandatory parent interruption ONCE!
    if (
      !parentsModalShownOnce &&
      nextVal.length >= targetText.length - 1 &&
      nextVal.length < targetText.length
    ) {
      setTyped(nextVal);
      setParentsModalShownOnce(true);
      setShowParents99Modal(true);
      onRecordPopup();
      onConductorSpeak('STOP AT 99%! Did you inform your parents first?!', 'angry');
      return;
    }

    // Trigger occasional funny non-blocking surprises mid-way
    if (nextVal.length === Math.floor(targetText.length * 0.45)) {
      setKeyboardTired(true);
    }
    if (nextVal.length === Math.floor(targetText.length * 0.72) && updatedMistakes > 0) {
      setDisappointedBanner(true);
    }

    // Live speed commentary (throttled so it never spams)
    if (activeStart && nextVal.length > 10 && now - lastFeedbackTimeRef.current > 3600) {
      const stats = computeStats(nextVal, now - activeStart);
      if (stats.wpm < 18) {
        onConductorSpeak('Ayyo saar! Bus is waiting! Swalpa fast maadi!', 'annoyed');
        lastFeedbackTimeRef.current = now;
      } else if (stats.wpm > 45) {
        onConductorSpeak('Wah! Keyboard mele fire ide!', 'excited');
        lastFeedbackTimeRef.current = now;
      }
    }

    setTyped(nextVal);

    // Complete when user reaches full sentence length
    if (nextVal.length >= targetText.length) {
      const finalMs = activeStart ? now - activeStart : 1000;
      setElapsedMs(finalMs);
      finishTest(nextVal.slice(0, targetText.length), finalMs, updatedMistakes);
    }
  };

  // Kannada clickable word helper so judges without a Kannada keyboard can still experience & pass the Kannada boss sentence!
  const handleAppendKannadaWord = (chunk: string) => {
    if (finishedResult || showParents99Modal) return;
    const nextVal = (typed + chunk).slice(0, targetText.length);
    handleTypingChange(nextVal);
    inputRef.current?.focus();
  };

  const resetExam = (nextIdx?: number) => {
    const chosenIdx =
      typeof nextIdx === 'number'
        ? nextIdx
        : (sentenceIdx + 1) % TYPING_SENTENCES.length;
    setSentenceIdx(chosenIdx);
    setTyped('');
    setStartTime(null);
    setElapsedMs(0);
    setTotalMistakes(0);
    setFinishedResult(null);
    setShowParents99Modal(false);
    setParentsModalShownOnce(false);
    setLiveWarning(null);
    setKeyboardTired(false);
    setDisappointedBanner(false);
    onConductorSpeak('New sentence loaded! Show your real speed saar!', 'idle');
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  // Confusing visual retro timer formatting
  const elapsedSec = (elapsedMs / 1000).toFixed(1);
  const teaCupsBoiled = (elapsedMs / 14500).toFixed(2);
  const confusingCountdown = Math.max(0, 999 - Math.floor(elapsedMs / 100));

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-[#002855] text-[#fff3b0] border-4 border-double border-[#ffd43b] p-4 shadow-[6px_6px_0_#777]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono-gov uppercase text-[#ffd43b]">
              STEP 2 OF 4 • MANDATORY QUALIFYING EXAMINATION
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-sans-gov flex items-center gap-2">
              <Keyboard className="w-6 h-6 text-[#ffd43b]" />
              KSRTC SEAT ELIGIBILITY TYPING SPEED EXAM
            </h1>
            <p className="text-xs font-comic text-[#f4efe1] mt-1">
              Type the exact sentence below. Higher WPM unlocks Window &amp; VIP Window seats! (85%+ accuracy mandatory for Window seats.)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => resetExam((sentenceIdx + 1) % TYPING_SENTENCES.length)}
              className="gov-button px-3 py-1.5 text-xs font-bold text-black inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Switch Sentence ({sentenceItem.language})
            </button>
            <button
              type="button"
              onClick={onTriggerTeaBreak}
              className="gov-button px-2.5 py-1.5 text-xs font-bold text-[#7c4700] inline-flex items-center gap-1"
            >
              <Coffee className="w-3.5 h-3.5" /> Tea Break
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* MAIN EXAM CONSOLE */}
        <div className="lg:col-span-8 bg-[#fffef4] border-4 border-[#002855] p-4 sm:p-5 shadow-[6px_6px_0_#777] space-y-4">
          {/* Confusing Live Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-gov text-xs">
            <div className="bg-[#f4efe1] bevel-in p-2">
              <div className="text-[10px] text-[#555] uppercase">Live Speed</div>
              <div className="text-xl font-bold text-[#002855]">
                {startTime ? liveStats.wpm : 0} <span className="text-xs">WPM</span>
              </div>
            </div>
            <div className="bg-[#f4efe1] bevel-in p-2">
              <div className="text-[10px] text-[#555] uppercase">Accuracy</div>
              <div
                className={`text-xl font-bold ${
                  liveStats.accuracy < 85 && typed.length > 3 ? 'text-[#b81d13]' : 'text-[#1f7a3d]'
                }`}
              >
                {typed.length > 0 ? liveStats.accuracy : 100}%
              </div>
            </div>
            <div className="bg-[#f4efe1] bevel-in p-2">
              <div className="text-[10px] text-[#555] uppercase">Mistakes</div>
              <div className="text-xl font-bold text-[#b81d13]">{totalMistakes}</div>
            </div>
            <div className="bg-[#111] text-[#39ff14] border-2 border-[#666] p-2">
              <div className="text-[9px] text-[#ffd43b] uppercase">Confusing Timer</div>
              <div className="text-base font-retro leading-tight">
                {elapsedSec}s | ⏳{confusingCountdown}
              </div>
              <div className="text-[9px] text-[#ccc]">{teaCupsBoiled} tea cups</div>
            </div>
          </div>

          {/* Random Disappointment Banner */}
          {disappointedBanner && !finishedResult && (
            <div className="bg-[#ffd43b] border-2 border-[#b81d13] px-3 py-1.5 text-xs font-bold font-comic text-[#b81d13] flex items-center justify-between gap-2">
              <span>😒 SYSTEM NOTICE: Your typing speed has disappointed the conductor.</span>
              <button
                type="button"
                onClick={() => setDisappointedBanner(false)}
                className="gov-button px-2 py-0.5 text-[10px] text-black"
              >
                Sorry Saar
              </button>
            </div>
          )}

          {/* Keyboard Tired Motivation Gag */}
          {keyboardTired && !finishedResult && (
            <div className="bg-[#e8f0fe] border-2 border-[#002855] px-3 py-2 text-xs font-comic flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#002855]">
                😴 Keyboard is tired. Please motivate it (typing still works!).
              </span>
              <button
                type="button"
                onClick={() => {
                  setKeyboardTired(false);
                  onConductorSpeak('Good motivation! Keyboard drank filter coffee!', 'excited');
                  inputRef.current?.focus();
                }}
                className="gov-button-blue px-2.5 py-1 text-[11px] font-bold"
              >
                👏 Say &ldquo;You Can Do It Keyboard!&rdquo;
              </button>
            </div>
          )}

          {/* Target Sentence Display */}
          <div className="bg-[#fff3b0] border-2 border-[#002855] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-gov">
              <span className="font-bold text-[#002855]">
                SENTENCE ({sentenceItem.language} • {sentenceItem.difficulty}):
              </span>
              <span className="text-[#b81d13] font-bold">
                Progress: {progressPct}% ({typed.length}/{targetText.length} chars)
              </span>
            </div>

            <div
              className={`p-3 bg-white bevel-in text-lg sm:text-xl leading-relaxed tracking-wide select-none ${
                sentenceItem.language === 'Kannada' ? 'font-kannada' : 'font-mono-gov'
              }`}
              aria-label="Target sentence to type"
            >
              {targetText.split('').map((char, idx) => {
                let cls = 'text-[#555]';
                if (idx < typed.length) {
                  cls =
                    typed[idx] === char
                      ? 'bg-[#c6f6d5] text-[#14532d] font-bold'
                      : 'bg-[#fecaca] text-[#991b1b] underline font-bold';
                } else if (idx === typed.length) {
                  cls = 'bg-[#002855] text-[#fff3b0] font-bold';
                }
                return (
                  <span key={`${idx}-${char}`} className={cls}>
                    {char}
                  </span>
                );
              })}
            </div>

            {/* Live Progress Bar */}
            <div className="w-full h-4 bg-[#d9d9d9] bevel-in overflow-hidden">
              <div
                className="h-full bg-[#1f7a3d] transition-all duration-150 flex items-center justify-end pr-1 text-[10px] font-mono-gov text-white font-bold"
                style={{ width: `${progressPct}%` }}
              >
                {progressPct > 12 ? `${progressPct}%` : ''}
              </div>
            </div>
          </div>

          {/* Optional Kannada Assist Buttons (only shown on Kannada sentence so non-Kannada keyboards are never blocked) */}
          {sentenceItem.language === 'Kannada' && !finishedResult && (
            <div className="bg-[#f4efe1] border-2 border-dashed border-[#b81d13] p-2.5 space-y-1.5">
              <p className="text-[11px] font-comic font-bold text-[#b81d13]">
                No Kannada Keyboard? Tap words in order below (or click &ldquo;Switch Sentence&rdquo; for English!):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {targetText.split(' ').map((word, idx, arr) => {
                  const chunk = idx < arr.length - 1 ? `${word} ` : word;
                  return (
                    <button
                      key={`${word}-${idx}`}
                      type="button"
                      onClick={() => handleAppendKannadaWord(chunk)}
                      className="gov-button px-2.5 py-1 text-sm font-kannada font-bold"
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actual Keyboard Input Field (NEVER corrupted!) */}
          <div className="space-y-2">
            <label htmlFor="ksrtc-typing-input" className="block text-xs font-bold font-sans-gov uppercase text-[#002855]">
              Type Here (Timer starts on your very first keystroke):
            </label>
            <input
              id="ksrtc-typing-input"
              ref={inputRef}
              type="text"
              value={typed}
              disabled={Boolean(finishedResult)}
              onChange={(e) => handleTypingChange(e.target.value)}
              onPaste={(e) => {
                e.preventDefault();
                onConductorSpeak('Ayyo! Copy-Paste detected! No cheating in KSRTC exam!', 'angry');
                setLiveWarning('🚫 COPY-PASTE BANNED BY CONDUCTOR! Type with your own fingers!');
              }}
              placeholder="Start typing the sentence above..."
              autoComplete="off"
              spellCheck={false}
              className={`w-full bg-white bevel-in px-3 py-3 text-base sm:text-lg focus:outline-2 focus:outline-[#b81d13] disabled:bg-[#e5e5e5] ${
                sentenceItem.language === 'Kannada' ? 'font-kannada' : 'font-mono-gov'
              }`}
            />
            {liveWarning && !finishedResult && (
              <p className="text-xs font-bold font-comic text-[#b81d13] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {liveWarning}
              </p>
            )}
          </div>

          {/* FINAL EXAM SCORE CARD */}
          {finishedResult && (
            <div className="bg-[#fff3b0] border-4 border-double border-[#1f7a3d] p-4 space-y-3 shadow-[5px_5px_0_#002855]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#002855] pb-2">
                <h2 className="text-lg font-bold font-sans-gov text-[#1f7a3d] inline-flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  TYPING EXAMINATION RESULT DECLARED!
                </h2>
                <span className="font-mono-gov text-xs font-bold bg-[#002855] text-[#fff3b0] px-2 py-0.5">
                  MERIT CERTIFIED
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-gov text-xs">
                <div className="bg-white border border-black p-2">
                  <div className="text-[10px] text-[#555]">Final Speed</div>
                  <div className="text-xl font-bold text-[#002855]">{finishedResult.wpm} WPM</div>
                </div>
                <div className="bg-white border border-black p-2">
                  <div className="text-[10px] text-[#555]">Accuracy</div>
                  <div className="text-xl font-bold text-[#1f7a3d]">{finishedResult.accuracy}%</div>
                </div>
                <div className="bg-white border border-black p-2">
                  <div className="text-[10px] text-[#555]">Mistakes</div>
                  <div className="text-xl font-bold text-[#b81d13]">{finishedResult.mistakes}</div>
                </div>
                <div className="bg-white border border-black p-2">
                  <div className="text-[10px] text-[#555]">Time Taken</div>
                  <div className="text-xl font-bold">{finishedResult.elapsedSeconds}s</div>
                </div>
              </div>

              <div className="bg-[#fffef4] border-2 border-[#b81d13] p-3 text-sm font-comic">
                <p className="font-bold text-[#002855]">
                  ELIGIBLE SEAT CATEGORY:{' '}
                  <span className="text-[#b81d13] underline">
                    {TIER_LABELS[finishedResult.eligibleTier]}
                  </span>
                </p>
                {finishedResult.downgradedForAccuracy && (
                  <p className="text-xs text-[#b81d13] font-bold mt-1">
                    ⚠️ ACCURACY PENALTY: Your accuracy ({finishedResult.accuracy}%) was below 85%, so
                    premium Window Seat access was downgraded to Regular Seat. Retry to reclaim your Window Seat!
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => resetExam()}
                  className="gov-button px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Retry for Better Seat
                </button>
                <RunawayButton
                  label="PROCEED TO BUS SEAT SELECTION →"
                  tauntLabels={['Catch me to pick seat!', 'Window seat escaping!', 'Almost!']}
                  onSuccessClick={onProceedToSeats}
                  onEscape={onButtonEscape}
                  maxEscapes={2}
                  variant="red"
                  className="font-comic"
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR: Fake Typing Leaderboard & Quick Sentence Picker */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-[#ece6d6] bevel-out p-3">
            <h3 className="bg-[#b81d13] text-[#fff3b0] px-2 py-1 text-xs font-bold font-mono-gov uppercase flex items-center gap-1.5 mb-2">
              <Trophy className="w-4 h-4 text-[#ffd43b]" /> ALL-KARNATAKA TYPING LEADERBOARD (FAKE)
            </h3>
            <table className="w-full text-[11px] font-mono-gov bg-white border-collapse">
              <thead>
                <tr className="bg-[#d9d9d9] border-b border-black text-left">
                  <th className="p-1.5 border border-[#888]">#</th>
                  <th className="p-1.5 border border-[#888]">Passenger</th>
                  <th className="p-1.5 border border-[#888]">WPM</th>
                </tr>
              </thead>
              <tbody>
                {FAKE_LEADERBOARD.map((row) => (
                  <tr key={row.rank} className={row.rank === 1 ? 'bg-[#fff3b0]' : ''}>
                    <td className="p-1.5 border border-[#888] font-bold">{row.rank}</td>
                    <td className="p-1.5 border border-[#888]">
                      <div className="font-bold text-[#002855]">{row.name}</div>
                      <div className="text-[10px] text-[#555]">{row.seat}</div>
                    </td>
                    <td className="p-1.5 border border-[#888] font-bold text-[#b81d13]">
                      {row.wpm}
                    </td>
                  </tr>
                ))}
                {finishedResult && (
                  <tr className="bg-[#d8f3dc] font-bold">
                    <td className="p-1.5 border border-black">YOU</td>
                    <td className="p-1.5 border border-black">
                      <div>Current Passenger</div>
                      <div className="text-[10px] text-[#1f7a3d]">
                        {TIER_LABELS[finishedResult.eligibleTier]}
                      </div>
                    </td>
                    <td className="p-1.5 border border-black text-[#002855]">
                      {finishedResult.wpm}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Choose Another Sentence */}
          <div className="bg-[#fffef0] border-2 border-[#002855] p-3 space-y-2 text-xs">
            <h3 className="font-bold font-sans-gov text-[#002855] uppercase flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-[#b81d13]" /> Available Exam Sentences
            </h3>
            <div className="space-y-1.5">
              {TYPING_SENTENCES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => resetExam(idx)}
                  className={`w-full text-left p-2 border cursor-pointer text-xs ${
                    idx === sentenceIdx
                      ? 'bg-[#fff3b0] border-[#b81d13] font-bold'
                      : 'bg-[#f4efe1] border-[#888] hover:bg-white'
                  }`}
                >
                  <div className="font-mono-gov text-[10px] text-[#002855] uppercase">
                    {s.language} • {s.difficulty}
                  </div>
                  <div className={s.language === 'Kannada' ? 'font-kannada text-xs mt-0.5' : 'font-comic text-xs mt-0.5'}>
                    &ldquo;{s.text.slice(0, 48)}...&rdquo;
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* 99% COMPLETION INTERRUPTION MODAL */}
      {showParents99Modal && (
        <div
          className="fixed inset-0 z-[88] bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="99 Percent Completion Parent Check"
        >
          <div className="w-full max-w-md bg-[#fff3b0] border-4 border-[#b81d13] p-5 shadow-[8px_8px_0_#000] space-y-3 text-center">
            <p className="font-mono-gov text-xs font-bold text-[#b81d13] uppercase">
              ⚠️ EMERGENCY BRAKE APPLIED AT 99% COMPLETION ⚠️
            </p>
            <h3 className="text-xl font-bold font-comic text-[#002855]">
              STOP EVERYTHING! Did you inform your parents?
            </h3>
            <p className="text-xs font-sans-gov text-[#333]">
              KSRTC regulations prohibit reaching 100% typing completion without parental acknowledgement.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowParents99Modal(false);
                  onConductorSpeak('Good child! Now type the last letter fast!', 'excited');
                  window.setTimeout(() => inputRef.current?.focus(), 60);
                }}
                className="gov-button-blue px-4 py-2 text-xs font-bold"
              >
                YES, MUMMY KNOWS! LET ME FINISH!
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowParents99Modal(false);
                  onConductorSpeak('Text them on WhatsApp immediately saar! Finish typing!', 'annoyed');
                  window.setTimeout(() => inputRef.current?.focus(), 60);
                }}
                className="gov-button px-3 py-2 text-xs font-bold"
              >
                I Will Call After Getting Seat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
