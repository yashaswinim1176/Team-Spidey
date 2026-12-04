export type PageId =
  | 'home'
  | 'typing'
  | 'seats'
  | 'payment'
  | 'ticket'
  | 'dashboard';

export type SeatTier =
  | 'middle'
  | 'regular'
  | 'window'
  | 'front-window'
  | 'vip-window';

export type SeatStatus = 'available' | 'booked' | 'unavailable';

export interface NeighborProfile {
  name: string;
  age: number;
  habit: string;
  threatLevel: string;
}

export interface SeatData {
  id: string;
  number: string;
  row: number;
  col: number; // 0: left window, 1: left aisle, 2: aisle/middle, 3: right aisle, 4: right window
  positionLabel: 'Window' | 'Aisle' | 'Middle' | 'Front Window' | 'VIP Window' | 'Back Bench';
  tier: SeatTier;
  status: SeatStatus;
  basePrice: number;
  neighbor: NeighborProfile;
}

export interface TypingResult {
  completed: boolean;
  wpm: number;
  accuracy: number;
  mistakes: number;
  correctChars: number;
  totalChars: number;
  elapsedSeconds: number;
  eligibleTier: SeatTier;
  downgradedForAccuracy: boolean;
  sentenceUsed: string;
}

export interface BookingDetails {
  passengerName: string;
  fromCity: string;
  toCity: string;
  busType: string;
  journeyDate: string;
  selectedSeatId: string | null;
  selectedSeatNumber: string | null;
  selectedSeatCategory: string | null;
  totalPaidSimulated: number;
  ticketId: string;
  bookedAt: string | null;
}

export interface AnnoyanceStats {
  totalClicks: number;
  failedAttempts: number;
  popupsEncountered: number;
  buttonsEscaped: number;
  seatsLost: number;
  conductorInsults: number;
  fakePaymentAttempts: number;
  typingMistakes: number;
  hornClicks: number;
  conductorClicks: number;
  sealClicks: number;
  sessionStartTime: number;
}

export type ConductorMood =
  | 'idle'
  | 'annoyed'
  | 'excited'
  | 'angry'
  | 'laughing'
  | 'teaBreak'
  | 'secretVip';

export type LanguageMode = 'EN' | 'KN' | 'HI';

export interface FloatingPopup {
  id: string;
  title: string;
  body: string;
  kind: 'warning' | 'virus' | 'tea' | 'otp' | 'mood' | 'muhurat' | 'info' | 'seal';
  position: 'top-right' | 'bottom-left' | 'top-left' | 'center';
  compact?: boolean;
  actionLabel?: string;
  secondaryLabel?: string;
}
