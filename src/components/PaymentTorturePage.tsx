import React, { useState } from 'react';
import {
  IndianRupee,
  PhoneCall,
  ShieldAlert,
  Printer,
  AlertTriangle,
  Car,
  CheckCircle2,
} from 'lucide-react';
import { BookingDetails } from '../types';
import { RunawayButton } from './RunawayButton';

interface PaymentTorturePageProps {
  booking: BookingDetails;
  baseSeatPrice: number;
  windowTaxApplied: boolean;
  onPaymentComplete: (simulatedTotal: number) => void;
  onFakePaymentAttempt: () => void;
  onButtonEscape: () => void;
  onRecordFailure: () => void;
  onConductorSpeak: (
    msg: string,
    mood?: 'idle' | 'annoyed' | 'excited' | 'angry' | 'laughing' | 'teaBreak'
  ) => void;
  onBackToSeats: () => void;
}

export const PaymentTorturePage: React.FC<PaymentTorturePageProps> = ({
  booking,
  baseSeatPrice,
  windowTaxApplied,
  onPaymentComplete,
  onFakePaymentAttempt,
  onButtonEscape,
  onRecordFailure,
  onConductorSpeak,
  onBackToSeats,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'mummy' | 'upi' | 'change' | 'landline'>('mummy');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaAttempts, setCaptchaAttempts] = useState(0);
  const [captchaPassed, setCaptchaPassed] = useState(false);
  const [captchaMsg, setCaptchaMsg] = useState<string | null>(null);

  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');

  const [trafficJamLoading, setTrafficJamLoading] = useState(false);
  const [trafficMsg, setTrafficMsg] = useState('');
  const [paymentUnavailableStage, setPaymentUnavailableStage] = useState(false);
  const [printerJammed, setPrinterJammed] = useState(false);

  const pageLoadingFee = 999;
  const convenienceFee = 99;
  const windowUpgradeFee = windowTaxApplied ? 49 : 0;
  const techSupportFee = 499;
  const refundProcessingFee = 75;
  const simulatedTotal =
    baseSeatPrice +
    pageLoadingFee +
    convenienceFee +
    windowUpgradeFee +
    techSupportFee +
    refundProcessingFee;

  const handleCaptchaVerify = () => {
    const attempt = captchaAttempts + 1;
    setCaptchaAttempts(attempt);

    if (attempt === 1) {
      onRecordFailure();
      setCaptchaMsg(
        'WRONG CAPTCHA! Even though you typed it right, our server disagrees emotionally. Click Verify once more!'
      );
      onConductorSpeak('Captcha failed saar! Are you a robot from Silk Board?', 'laughing');
      return;
    }

    setCaptchaPassed(true);
    setCaptchaMsg('CAPTCHA PASSED! You are 91% confirmed human (9% frustrated passenger).');
    onConductorSpeak('Okay human verified! Now pay fake fees fast!', 'excited');
  };

  const handleSendLandlineOtp = () => {
    setOtpSent(true);
    onConductorSpeak('Fake OTP 1998 sent to your grandfather’s BSNL landline 080-2222-NOPE!', 'laughing');
  };

  const handleSimulatePayment = () => {
    if (!captchaPassed) {
      onRecordFailure();
      setCaptchaMsg('First pass the annoying CAPTCHA above, saar!');
      return;
    }

    onFakePaymentAttempt();
    setTrafficJamLoading(true);
    setTrafficMsg('🚗 Stuck in Silk Board Traffic Jam... Waiting for payment gateway...');

    window.setTimeout(() => {
      setTrafficMsg('🚌 KSRTC Bus overtaking an auto... Negotiating ₹7 exact change...');
    }, 900);

    window.setTimeout(() => {
      setTrafficJamLoading(false);
      setPaymentUnavailableStage(true);
      onConductorSpeak(
        'Payment successful! Unfortunately your page is still unavailable haha!',
        'laughing'
      );
    }, 2000);
  };

  const handleTestPrinter = () => {
    setPrinterJammed(true);
    onRecordFailure();
    onConductorSpeak('Ayyo! Thermal ticket printer ran out of pink paper roll!', 'angry');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-[#002855] text-[#fff3b0] border-4 border-double border-[#ffd43b] p-4 shadow-[6px_6px_0_#777]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono-gov uppercase text-[#ffd43b]">
              STEP 4 OF 4 • SIMULATED FEE EXTRACTION GATEWAY
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-sans-gov flex items-center gap-2">
              <IndianRupee className="w-6 h-6 text-[#ffd43b]" />
              KSRTC COMPLETELY FAKE PAYMENT TORTURE
            </h1>
            <p className="text-xs font-comic text-[#f4efe1] mt-1">
              100% HARMLESS PARODY SIMULATION — Never enter real card or bank details. Zero real money is charged!
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToSeats}
            className="gov-button px-3 py-1.5 text-xs font-bold text-black"
          >
            ← Change Seat
          </button>
        </div>
      </section>

      {/* FAKE TRAFFIC JAM LOADING SCREEN */}
      {trafficJamLoading && (
        <div className="bg-[#fff3b0] border-4 border-[#b81d13] p-6 text-center space-y-3 shadow-[6px_6px_0_#000]">
          <Car className="w-10 h-10 text-[#b81d13] mx-auto animate-bounce" />
          <h2 className="text-xl font-bold font-comic text-[#002855]">{trafficMsg}</h2>
          <p className="text-xs font-mono-gov text-[#555]">
            DO NOT REFRESH OR CONDUCTOR WILL CHARGE ₹999 EXTRA PATIENCE FEE
          </p>
          <div className="w-full max-w-md mx-auto h-4 bg-[#d9d9d9] bevel-in overflow-hidden">
            <div className="h-full w-3/4 bg-[#b81d13] animate-pulse" />
          </div>
        </div>
      )}

      {/* POST-PAYMENT "UNAVAILABLE" STAGE */}
      {!trafficJamLoading && paymentUnavailableStage && (
        <div className="bg-[#fffef4] border-4 border-[#b81d13] p-6 shadow-[7px_7px_0_#002855] space-y-4 text-center">
          <div className="inline-flex items-center gap-2 bg-[#d8f3dc] border-2 border-[#1f7a3d] px-4 py-1.5 text-sm font-bold font-mono-gov text-[#1f7a3d]">
            <CheckCircle2 className="w-5 h-5" /> SIMULATED PAYMENT PROCESSED (₹0 REAL MONEY)
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-comic text-[#b81d13]">
            &ldquo;Payment successful. Unfortunately, your page is still unavailable.&rdquo;
          </h2>

          <p className="text-sm font-sans-gov text-[#333] max-w-xl mx-auto">
            Classic 2001 government portal magic! Your fake ₹{simulatedTotal} was accepted enthusiastically,
            and our ticket server immediately went on a lunch break.
          </p>

          {printerJammed && (
            <div className="max-w-lg mx-auto bg-[#fff3b0] border-2 border-[#b81d13] p-3 text-xs font-mono-gov text-[#b81d13] font-bold">
              🖨️ TICKET PRINTER FAILURE #404: Paper jammed inside conductor’s belt machine! Please use Force Generate below!
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestPrinter}
              className="gov-button px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Try Official Dot-Matrix Printer
            </button>
            <RunawayButton
              label="FORCE GENERATE MY OFFICIAL TICKET →"
              tauntLabels={['Ticket running away!', 'Server still at lunch!', 'Okay catch me!']}
              onSuccessClick={() => onPaymentComplete(simulatedTotal)}
              onEscape={onButtonEscape}
              maxEscapes={2}
              variant="red"
              className="font-comic"
            />
          </div>
        </div>
      )}

      {/* MAIN SIMULATED CHECKOUT */}
      {!trafficJamLoading && !paymentUnavailableStage && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: Absurd Itemized Bill */}
          <div className="lg:col-span-5 bg-[#fffef4] border-4 border-[#002855] p-4 shadow-[6px_6px_0_#777] space-y-3">
            <h2 className="bg-[#b81d13] text-[#fff3b0] px-2.5 py-1.5 text-xs font-bold font-mono-gov uppercase">
              ITEMIZED ABSURD FARE BREAKDOWN (FAKE ₹)
            </h2>
            <table className="w-full text-xs font-mono-gov border-collapse">
              <tbody>
                <tr className="border-b border-[#ccc]">
                  <td className="py-1.5">
                    Seat #{booking.selectedSeatNumber || '07'} ({booking.selectedSeatCategory || 'Seat'})
                  </td>
                  <td className="py-1.5 text-right font-bold">₹{baseSeatPrice}</td>
                </tr>
                <tr className="border-b border-[#ccc] bg-[#fff3b0]/60">
                  <td className="py-1.5 text-[#b81d13]">Page Loading Fee (2001 HTML Tax)</td>
                  <td className="py-1.5 text-right font-bold text-[#b81d13]">₹{pageLoadingFee}</td>
                </tr>
                <tr className="border-b border-[#ccc]">
                  <td className="py-1.5">Inconvenience / Convenience Fee</td>
                  <td className="py-1.5 text-right font-bold">₹{convenienceFee}</td>
                </tr>
                {windowUpgradeFee > 0 && (
                  <tr className="border-b border-[#ccc]">
                    <td className="py-1.5">Window Seat Fresh Dust Upgrade</td>
                    <td className="py-1.5 text-right font-bold">₹{windowUpgradeFee}</td>
                  </tr>
                )}
                <tr className="border-b border-[#ccc]">
                  <td className="py-1.5">Technical Support Fee (Nobody Answers)</td>
                  <td className="py-1.5 text-right font-bold">₹{techSupportFee}</td>
                </tr>
                <tr className="border-b border-[#ccc]">
                  <td className="py-1.5">Pre-Charged Refund Processing Fee</td>
                  <td className="py-1.5 text-right font-bold">₹{refundProcessingFee}</td>
                </tr>
                <tr className="bg-[#002855] text-[#fff3b0] text-sm font-bold">
                  <td className="p-2">TOTAL FAKE AMOUNT</td>
                  <td className="p-2 text-right">₹{simulatedTotal} (FAKE)</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[11px] font-comic text-[#555]">
              *Actual real-world cost: ₹0.00. Only your patience is deducted.
            </p>
          </div>

          {/* RIGHT: Silly Payment Options + Wrong CAPTCHA + Landline OTP */}
          <div className="lg:col-span-7 bg-[#ece6d6] bevel-out p-4 space-y-4">
            {/* Silly Payment Methods */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold font-sans-gov uppercase text-[#002855]">
                1. SELECT SIMULATED PAYMENT METHOD (NO REAL CARDS!)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-comic">
                {[
                  { id: 'mummy', label: "🙏 Mummy's Emotional Blessing Pay" },
                  { id: 'upi', label: '📱 Fake UPI: conductor.chai@ksrtc' },
                  { id: 'change', label: '🪙 Promise Exact ₹7 Change on Bus' },
                  { id: 'landline', label: '☎️ Imaginary Landline OTP Pay' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`p-2.5 text-left border-2 cursor-pointer font-bold ${
                      paymentMethod === m.id
                        ? 'bg-[#fff3b0] border-[#b81d13] text-[#002855]'
                        : 'bg-white border-[#888] text-[#333]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Imaginary Landline OTP Box */}
            <div className="bg-[#fffef4] border-2 border-[#002855] p-3 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold font-sans-gov text-[#002855] inline-flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-[#b81d13]" />
                  OPTIONAL FAKE OTP TO IMAGINARY LANDLINE (080-2222-NOPE)
                </span>
                <button
                  type="button"
                  onClick={handleSendLandlineOtp}
                  className="gov-button-blue px-2.5 py-1 text-[11px] font-bold"
                >
                  Send Landline OTP
                </button>
              </div>
              {otpSent && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={otpValue}
                    onChange={(e) => setOtpValue(e.target.value)}
                    placeholder="Enter fake OTP (hint: 1998)"
                    className="bg-white bevel-in px-2.5 py-1 text-xs font-mono-gov"
                  />
                  <span className="text-[11px] font-comic text-[#1f7a3d] font-bold">
                    ☎️ Ringing landline... Fake OTP is 1998!
                  </span>
                </div>
              )}
            </div>

            {/* Wrong CAPTCHA Challenge */}
            <div className="bg-[#fff3b0] border-2 border-dashed border-[#b81d13] p-3 space-y-2 text-xs">
              <div className="font-bold font-mono-gov text-[#b81d13] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> 2. UNNECESSARILY JUDGMENTAL CAPTCHA
              </div>
              <p className="font-comic text-sm text-[#111]">
                Question: Type <strong>PATIENCE</strong> (or literally anything) to prove you are not an auto driver rejecting Koramangala:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Type PATIENCE here..."
                  className="bg-white bevel-in px-2.5 py-1.5 text-xs font-mono-gov flex-1 min-w-[160px]"
                />
                <button
                  type="button"
                  onClick={handleCaptchaVerify}
                  className="gov-button-blue px-3 py-1.5 text-xs font-bold"
                >
                  VERIFY CAPTCHA
                </button>
              </div>
              {captchaMsg && (
                <p
                  className={`font-bold font-comic text-xs flex items-center gap-1 ${
                    captchaPassed ? 'text-[#1f7a3d]' : 'text-[#b81d13]'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {captchaMsg}
                </p>
              )}
            </div>

            {/* Pay Now Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-[11px] font-mono-gov text-[#444]">
                Mode: {paymentMethod.toUpperCase()} (Simulated)
              </span>
              <RunawayButton
                label={`PAY FAKE ₹${simulatedTotal} NOW`}
                tauntLabels={['Pay button escaped!', 'Hold on saar!', 'Almost paid!']}
                onSuccessClick={handleSimulatePayment}
                onEscape={onButtonEscape}
                maxEscapes={2}
                variant="red"
                className="font-comic"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
