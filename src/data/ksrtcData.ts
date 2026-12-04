import { SeatData, SeatTier } from '../types';

export const ANNOUNCEMENTS: string[] = [
  'URGENT NOTICE: Window seats are reserved for fast typists only.',
  'Passengers must bring their own patience and exact ₹7 change.',
  'Your happiness is not guaranteed. Complaints will be printed and folded into samosa cones.',
  'Bus departure depends strictly on conductor mood and tea temperature.',
  'ALERT: Server runs on 1998 Pentium II cooled by Majestic bus stand ceiling fan.',
  'Mummy NOC is mandatory for all window seat upgrades after 8:00 PM.',
  'NEW RULE: If you blink during booking, your seat goes to an uncle from Hubballi.',
];

export const KARNATAKA_CITIES = [
  'Bengaluru (Majestic Platform 47.5)',
  'Mysuru (Palace Bus Stand)',
  'Mangaluru (Bejai Depot)',
  'Hubballi (Old Bus Stand)',
  'Belagavi (Central)',
  'Shivamogga',
  'Udupi',
  'Coorg (Madikeri)',
  'Hampi (Hosapete)',
  'Goa (Trip That Never Happens)',
];

export const BUS_TYPES = [
  'Express Frustration Service (Non-AC)',
  'Rajahamsa Pothole Special',
  'Airavat Headache Club Class',
  'Sarige Red Bone-Shaker Deluxe',
  'Ambaari Sleeper (Awake Edition)',
  'Ashwamedha Backpain Express',
];

export interface TypingSentenceItem {
  id: string;
  text: string;
  language: 'English' | 'Kannada';
  difficulty: string;
}

export const TYPING_SENTENCES: TypingSentenceItem[] = [
  {
    id: 'en-1',
    text: 'I deserve a window seat because I am a professional passenger.',
    language: 'English',
    difficulty: 'Standard Torture',
  },
  {
    id: 'en-2',
    text: 'KSRTC bus journeys require patience and strong mental health.',
    language: 'English',
    difficulty: 'Bureaucratic Certified',
  },
  {
    id: 'en-3',
    text: 'Please adjust saar, bus already left Majestic ten minutes ago.',
    language: 'English',
    difficulty: 'Conductor Approved',
  },
  {
    id: 'kn-1',
    text: 'ನನಗೆ ಕಿಟಕಿ ಸೀಟು ಬೇಕು, ದಯವಿಟ್ಟು ನನಗೆ ಒಳ್ಳೆಯ ಸೀಟು ಕೊಡಿ.',
    language: 'Kannada',
    difficulty: 'Kannada Rajyotsava Boss Level',
  },
];

export const FAKE_LEADERBOARD = [
  { rank: 1, name: 'Ramesh_Typist_1999', wpm: 142, accuracy: 100, seat: 'Driver Lap (VIP)' },
  { rank: 2, name: 'SharmajiKaBeta', wpm: 118, accuracy: 99, seat: '01 - VIP Window' },
  { rank: 3, name: 'Majestic_Conductor_Boss', wpm: 94, accuracy: 97, seat: '02 - Front Window' },
  { rank: 4, name: 'FilterKaapi_Speedrun', wpm: 63, accuracy: 95, seat: '05 - VIP Window' },
  { rank: 5, name: 'BengaluruTrafficVictim', wpm: 12, accuracy: 61, seat: '22 - Middle Engine Seat' },
];

export const TIER_ORDER: Record<SeatTier, number> = {
  middle: 1,
  regular: 2,
  window: 3,
  'front-window': 4,
  'vip-window': 5,
};

export const TIER_LABELS: Record<SeatTier, string> = {
  middle: 'Middle Seat (<15 WPM)',
  regular: 'Regular Seat (15–25 WPM)',
  window: 'Window Seat (26–40 WPM)',
  'front-window': 'Front Window Seat (41–55 WPM)',
  'vip-window': 'VIP Window Seat (55+ WPM)',
};

export function calculateEligibleTier(
  wpm: number,
  accuracy: number
): { tier: SeatTier; downgradedForAccuracy: boolean } {
  let rawTier: SeatTier = 'middle';
  if (wpm > 55) rawTier = 'vip-window';
  else if (wpm >= 41) rawTier = 'front-window';
  else if (wpm >= 26) rawTier = 'window';
  else if (wpm >= 15) rawTier = 'regular';
  else rawTier = 'middle';

  // Require at least 85% typing accuracy for premium seat eligibility (window / front-window / vip-window)
  if (accuracy < 85 && TIER_ORDER[rawTier] >= TIER_ORDER.window) {
    return { tier: 'regular', downgradedForAccuracy: true };
  }
  return { tier: rawTier, downgradedForAccuracy: false };
}

export const INITIAL_SEATS: SeatData[] = [
  // Row 1 - Front VIP & Front Window
  {
    id: 'S01',
    number: '01',
    row: 1,
    col: 0,
    positionLabel: 'VIP Window',
    tier: 'vip-window',
    status: 'available',
    basePrice: 180,
    neighbor: {
      name: 'Retd. Uncle Suryanarayana',
      age: 64,
      habit: 'Watches Good Morning WhatsApp videos at 100% speaker volume without earphones.',
      threatLevel: 'EXTREME (94 dB)',
    },
  },
  {
    id: 'S02',
    number: '02',
    row: 1,
    col: 1,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'available',
    basePrice: 130,
    neighbor: {
      name: 'Tech Bro Karthik',
      age: 26,
      habit: 'Attending Zoom standup on 2G network shouting "Am I audible? Hello? Hello?"',
      threatLevel: 'HIGH',
    },
  },
  {
    id: 'S03',
    number: '03',
    row: 1,
    col: 3,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'booked',
    basePrice: 130,
    neighbor: {
      name: 'Already Booked Ghost',
      age: 40,
      habit: 'Booked this seat in 2004 and refuses to get down.',
      threatLevel: 'MEDIUM',
    },
  },
  {
    id: 'S04',
    number: '04',
    row: 1,
    col: 4,
    positionLabel: 'Front Window',
    tier: 'front-window',
    status: 'available',
    basePrice: 165,
    neighbor: {
      name: 'Aunty Pushpa',
      age: 55,
      habit: 'Offers you homemade puliyogare, then asks your salary, marriage date & 10th marks.',
      threatLevel: 'EMOTIONAL DAMAGE',
    },
  },
  // Row 2
  {
    id: 'S05',
    number: '05',
    row: 2,
    col: 0,
    positionLabel: 'VIP Window',
    tier: 'vip-window',
    status: 'available',
    basePrice: 180,
    neighbor: {
      name: 'MBA Student Darshan',
      age: 23,
      habit: 'Asks if you want to join his crypto-chai startup for 3 hours straight.',
      threatLevel: 'HIGH',
    },
  },
  {
    id: 'S06',
    number: '06',
    row: 2,
    col: 1,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'available',
    basePrice: 125,
    neighbor: {
      name: 'Conductor’s Cousin',
      age: 34,
      habit: 'Gets free tea at every stop and never pays for tickets.',
      threatLevel: 'LOW',
    },
  },
  {
    id: 'S07',
    number: '07',
    row: 2,
    col: 3,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'available',
    basePrice: 125,
    neighbor: {
      name: 'Snoring Champion Murthy',
      age: 49,
      habit: 'Dolby Atmos 7.1 surround snoring that vibrates window glass.',
      threatLevel: 'SEISMIC',
    },
  },
  {
    id: 'S08',
    number: '08',
    row: 2,
    col: 4,
    positionLabel: 'Front Window',
    tier: 'front-window',
    status: 'available',
    basePrice: 165,
    neighbor: {
      name: 'Reel Creator Chintu',
      age: 19,
      habit: 'Films sad slow-mo window reels while elbowing your shoulder.',
      threatLevel: 'CRINGE OVERLOAD',
    },
  },
  // Row 3
  {
    id: 'S09',
    number: '09',
    row: 3,
    col: 0,
    positionLabel: 'Window',
    tier: 'window',
    status: 'available',
    basePrice: 150,
    neighbor: {
      name: 'Chikkamagaluru Coffee Uncle',
      age: 58,
      habit: 'Brings 4 steel tiffins and insists the window stays shut even at 42°C.',
      threatLevel: 'THERMAL',
    },
  },
  {
    id: 'S10',
    number: '10',
    row: 3,
    col: 1,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'booked',
    basePrice: 120,
    neighbor: {
      name: 'Mystery Bag',
      age: 9,
      habit: 'Just a giant rice sack wearing a seatbelt.',
      threatLevel: 'LOW',
    },
  },
  {
    id: 'S11',
    number: '11',
    row: 3,
    col: 3,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'available',
    basePrice: 120,
    neighbor: {
      name: 'Engineering Student Varun',
      age: 21,
      habit: 'Studying entire semester syllabus 45 minutes before exam.',
      threatLevel: 'CONTAGIOUS PANIC',
    },
  },
  {
    id: 'S12',
    number: '12',
    row: 3,
    col: 4,
    positionLabel: 'Window',
    tier: 'window',
    status: 'available',
    basePrice: 150,
    neighbor: {
      name: 'Crying Toddler + 3 Relatives',
      age: 3,
      habit: 'Kicks the seat in front at a steady 140 BPM rhythm.',
      threatLevel: 'CRITICAL',
    },
  },
  // Row 4
  {
    id: 'S13',
    number: '13',
    row: 4,
    col: 0,
    positionLabel: 'Window',
    tier: 'window',
    status: 'available',
    basePrice: 150,
    neighbor: {
      name: 'Philosopher Ajja',
      age: 72,
      habit: 'Says "In 1974 Bengaluru had zero traffic" every 11 minutes.',
      threatLevel: 'NOSTALGIC',
    },
  },
  {
    id: 'S14',
    number: '14',
    row: 4,
    col: 1,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'available',
    basePrice: 120,
    neighbor: {
      name: 'Samosa Smuggler Raju',
      age: 31,
      habit: 'Drops flaky samosa crumbs exclusively on your lap.',
      threatLevel: 'MODERATE',
    },
  },
  {
    id: 'S15',
    number: '15',
    row: 4,
    col: 3,
    positionLabel: 'Aisle',
    tier: 'regular',
    status: 'unavailable',
    basePrice: 120,
    neighbor: {
      name: 'Broken Seat Spring',
      age: 25,
      habit: 'Seat cushion officially retired in 2012.',
      threatLevel: 'ORTHOPEDIC',
    },
  },
  {
    id: 'S16',
    number: '16',
    row: 4,
    col: 4,
    positionLabel: 'Window',
    tier: 'window',
    status: 'available',
    basePrice: 150,
    neighbor: {
      name: 'Cricket Expert Mahesh',
      age: 37,
      habit: 'Explains why RCB will definitely win next year for 140 km.',
      threatLevel: 'HIGH',
    },
  },
  // Row 5 (Middle-heavy torture row)
  {
    id: 'S17',
    number: '17',
    row: 5,
    col: 0,
    positionLabel: 'Window',
    tier: 'window',
    status: 'booked',
    basePrice: 145,
    neighbor: {
      name: 'Sleeping College Senior',
      age: 22,
      habit: 'Uses your shoulder as an ergonomic memory-foam pillow.',
      threatLevel: 'AWKWARD',
    },
  },
  {
    id: 'S18',
    number: '18',
    row: 5,
    col: 1,
    positionLabel: 'Middle',
    tier: 'middle',
    status: 'available',
    basePrice: 110,
    neighbor: {
      name: 'Elbow Territory Warlord',
      age: 45,
      habit: 'Claims both armrests and 40% of your legroom by ancient decree.',
      threatLevel: 'MAXIMUM',
    },
  },
  {
    id: 'S19',
    number: '19',
    row: 5,
    col: 3,
    positionLabel: 'Middle',
    tier: 'middle',
    status: 'available',
    basePrice: 110,
    neighbor: {
      name: 'Phone Peaker Naveen',
      age: 29,
      habit: 'Reads all your WhatsApp chats faster than you do.',
      threatLevel: 'PRIVACY ZERO',
    },
  },
  {
    id: 'S20',
    number: '20',
    row: 5,
    col: 4,
    positionLabel: 'Window',
    tier: 'window',
    status: 'available',
    basePrice: 145,
    neighbor: {
      name: 'Biryani Parcel Uncle',
      age: 41,
      habit: 'Carrying aromatic Donne Biryani you are NOT invited to eat.',
      threatLevel: 'HUNGER TORTURE',
    },
  },
  // Row 6 - Back 5-Seater Bouncy Bench (includes pure Middle Seats!)
  {
    id: 'S21',
    number: '21',
    row: 6,
    col: 0,
    positionLabel: 'Back Bench',
    tier: 'regular',
    status: 'available',
    basePrice: 115,
    neighbor: {
      name: 'Backbench Gang Leader',
      age: 20,
      habit: 'Launches 2 feet into the air on every speedbreaker.',
      threatLevel: 'ZERO GRAVITY',
    },
  },
  {
    id: 'S22',
    number: '22',
    row: 6,
    col: 1,
    positionLabel: 'Middle',
    tier: 'middle',
    status: 'available',
    basePrice: 99,
    neighbor: {
      name: 'Sweaty Gym Bro',
      age: 24,
      habit: 'Just finished shoulder day and has zero personal space awareness.',
      threatLevel: 'EXTREME',
    },
  },
  {
    id: 'S23',
    number: '23',
    row: 6,
    col: 2,
    positionLabel: 'Middle',
    tier: 'middle',
    status: 'available',
    basePrice: 95,
    neighbor: {
      name: 'The Legendary Center Seat Void',
      age: 99,
      habit: 'Direct line of sight to the driver’s angry eyes in the rearview mirror.',
      threatLevel: 'PSYCHOLOGICAL',
    },
  },
  {
    id: 'S24',
    number: '24',
    row: 6,
    col: 3,
    positionLabel: 'Middle',
    tier: 'middle',
    status: 'available',
    basePrice: 99,
    neighbor: {
      name: 'Speakerphone Auntie',
      age: 52,
      habit: 'Recites entire neighborhood gossip on full speakerphone.',
      threatLevel: 'HIGH',
    },
  },
  {
    id: 'S25',
    number: '25',
    row: 6,
    col: 4,
    positionLabel: 'Back Bench',
    tier: 'regular',
    status: 'booked',
    basePrice: 115,
    neighbor: {
      name: 'Luggage Mountain',
      age: 5,
      habit: 'Three jackfruits and a leaky pickle jar.',
      threatLevel: 'AROMATIC',
    },
  },
];

export const CONDUCTOR_DIALOGUES = {
  welcome: [
    'Yen saar, ellige hogbeku?',
    'Ticket togondira? Illa timepass ah?',
    'Mummy permission ideya? First adanna torisi!',
  ],
  slowTyping: [
    'Swalpa fast maadi saar! Bus already late ide!',
    'Ayyo saar! Bus is waiting! Even snail types faster!',
    'Your typing speed has disappointed the conductor.',
  ],
  fastTyping: [
    'Wah! Keyboard mele fire ide!',
    'Super saar! Window seat ready madtini, wait maadi!',
  ],
  mistake: [
    'Ayyo! En madtiddira? Spelling sari maadi!',
    'Your window seat is crying because of that typo!',
    'Adjust maadi saar, backspace free ide!',
  ],
  windowSeat: [
    'Window seat ge competition ide! ₹999 extra kodi!',
    'Window seat bekandre patience beku saar!',
  ],
  middleSeat: [
    'Nimma future bright ide, seat matra middle!',
    'Middle seat is best for making two new best friends saar!',
  ],
  rapidClick: [
    'Ondu sala click maadi saar! Mouse muribeda!',
    'Calm down saar, this is not Tatkal at 10:00 AM!',
  ],
  cancel: [
    'Ticket cancel madidre refund illa saar!',
    'Refund department is on permanent tea break since 2003.',
  ],
  confirmed: [
    'Ticket confirm aagide. Happy journey, saar!',
    'Finally! Don’t forget exact change and Mummy’s blessings!',
  ],
  generic: [
    'Adjust maadi saar!',
    'Bus already late ide!',
    'Seat bekandre patience beku saar.',
    'Mummy permission ideya?',
    'Ticket togondira? Illa timepass ah?',
  ],
};

export const SEAL_MESSAGES = [
  'OFFICIAL PARODY SEAL: Approved by Dept. of Unnecessary Delays (Since 2001).',
  'Rubber stamp ink low. Please pay ₹49 Ink Refill Convenience Fee (just kidding).',
  'Fun Fact: This seal has more authority than your weekend Goa plan.',
  'Stamped twice because once felt too efficient for this portal.',
  'Disclaimer: 100% satirical Dumbathon parody. Not affiliated with actual KSRTC!',
];

export const PASSENGER_COMPLAINTS = [
  {
    id: 'CMP-1998',
    user: 'Suresh from Malleswaram',
    text: 'I clicked Submit and the button ran all the way to Hosur.',
    status: 'REJECTED (Skill Issue)',
  },
  {
    id: 'CMP-2001',
    user: 'Divya from Mysuru',
    text: 'Bus took a U-turn on my screen. Had to turn my laptop upside down.',
    status: 'CLOSED (Good Neck Exercise)',
  },
  {
    id: 'CMP-2026',
    user: 'Dumbathon Judge',
    text: 'Conductor asked if I brushed my teeth before giving me Seat 07.',
    status: 'ESCALATED TO MUMMY',
  },
];

export const LOST_AND_FOUND_ITEMS = [
  '1x Passenger’s Patience (Last seen on Page 2)',
  '1x Left Chappal (Platform 12, Majestic)',
  '4x Cancelled Goa Trip Plans',
  '1x Steel Tiffin Box with Mint Chutney',
  '1x Submit Button (Still running away from cursor)',
];

export const LANGUAGE_LABELS: Record<
  'EN' | 'KN' | 'HI',
  {
    portalTitle: string;
    subtitle: string;
    bookBtn: string;
    tagline: string;
  }
> = {
  EN: {
    portalTitle: 'KARNATAKA SEAT TORTURE CORPORATION',
    subtitle: 'Official Seat Torture Reservation Portal (Parody Edition)',
    bookBtn: 'BOOK YOUR SEAT NOW (IF YOU CAN)',
    tagline: 'Your Typing Speed Decides Your Seat, But Your Patience Decides Your Destiny.',
  },
  KN: {
    portalTitle: 'ಕರ್ನಾಟಕ ಸೀಟ್ ಟಾರ್ಚರ್ ಕಾರ್ಪೊರೇಷನ್ (KSRTC)',
    subtitle: 'ಅಧಿಕೃತ ಸೀಟ್ ಟಾರ್ಚರ್ ಬುಕಿಂಗ್ ಪೋರ್ಟಲ್ (Parody)',
    bookBtn: 'ನಿಮ್ಮ ಸೀಟ್ ಬುಕ್ ಮಾಡಿ (ಸಾಧ್ಯವಾದರೆ!)',
    tagline: 'ನಿಮ್ಮ ಟೈಪಿಂಗ್ ವೇಗ ನಿಮ್ಮ ಸೀಟ್ ನಿರ್ಧರಿಸುತ್ತದೆ, ತಾಳ್ಮೆ ನಿಮ್ಮ ಹಣೆಬರಹ!',
  },
  HI: {
    portalTitle: 'कर्नाटक सीट टॉर्चर कॉर्पोरेशन (KSRTC)',
    subtitle: 'आधिकारिक सीट टॉर्चर आरक्षण पोर्टल (पैरोडी)',
    bookBtn: 'अपनी सीट बुक करें (अगर बटन पकड़ा जाए!)',
    tagline: 'आपकी टाइपिंग स्पीड सीट तय करती है, और धैर्य आपकी किस्मत!',
  },
};

export interface WhatsAppMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  system?: boolean;
}

export const INITIAL_WHATSAPP_MESSAGES: WhatsAppMessage[] = [
  { id: 'w1', sender: 'Rahul', text: "I'm definitely coming! Book window seat for me bro!", time: '2:41 PM' },
  { id: 'w2', sender: 'Priya', text: 'Let me ask my parents first 😅', time: '2:42 PM' },
  { id: 'w3', sender: 'Akash', text: 'Bro, no money. Can someone sponsor my ₹120 ticket?', time: '2:43 PM' },
  { id: 'w4', sender: 'Sneha', text: "I'll confirm tomorrow pakka.", time: '2:44 PM' },
  { id: 'w5', sender: 'Kiran', text: 'Last seen 2:45 PM (Seen by Kiran, zero reply)', time: '2:45 PM', system: true },
];

export const WHATSAPP_DRAMA_EVENTS: Omit<WhatsAppMessage, 'id' | 'time'>[] = [
  { sender: 'Rahul', text: 'Guys slight problem... my dog has fever, I am out 🙏' },
  { sender: 'System', text: 'Akash left the group', system: true },
  { sender: 'Priya', text: 'Mummy said "Who all are going?" — plan cancelled.' },
  { sender: 'System', text: 'Rahul reopened the poll: "Should we go next month instead?"', system: true },
  { sender: 'Sneha', text: 'Wait guys I am still confirming tomorrow ok?' },
  { sender: 'System', text: 'Akash was added back by Rahul', system: true },
  { sender: 'Akash', text: 'Still no money bro. Bye.' },
  { sender: 'Kiran', text: '👍 (Replies after 3 weeks)' },
];
