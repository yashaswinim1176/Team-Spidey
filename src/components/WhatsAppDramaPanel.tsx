import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, Users, BarChart2 } from 'lucide-react';
import {
  INITIAL_WHATSAPP_MESSAGES,
  WHATSAPP_DRAMA_EVENTS,
  WhatsAppMessage,
} from '../data/ksrtcData';

interface WhatsAppDramaPanelProps {
  onDramaEvent?: (text: string) => void;
}

export const WhatsAppDramaPanel: React.FC<WhatsAppDramaPanelProps> = ({ onDramaEvent }) => {
  const [messages, setMessages] = useState<WhatsAppMessage[]>(INITIAL_WHATSAPP_MESSAGES);
  const [eventIdx, setEventIdx] = useState(0);
  const [typingUser, setTypingUser] = useState('Priya is typing...');
  const [pollVotes, setPollVotes] = useState({ yes: 1, maybe: 4, mummySaidNo: 6 });

  // Automatic trip group drama every 7.5 seconds + forever typing
  useEffect(() => {
    const typers = [
      'Priya is typing...',
      'Sneha is typing...',
      'Rahul is typing...',
      'Akash is typing (to say no money)...',
      'Kiran was last seen 2:45 PM',
    ];
    let tIdx = 0;

    const timer = window.setInterval(() => {
      tIdx = (tIdx + 1) % typers.length;
      setTypingUser(typers[tIdx]);

      setEventIdx((prev) => {
        if (prev >= WHATSAPP_DRAMA_EVENTS.length) return prev;
        const ev = WHATSAPP_DRAMA_EVENTS[prev];
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMessages((old) => [
          ...old.slice(-8),
          {
            id: `ev-${Date.now()}-${prev}`,
            sender: ev.sender,
            text: ev.text,
            time: nowStr,
            system: ev.system,
          },
        ]);
        onDramaEvent?.(`${ev.sender}: ${ev.text}`);
        return prev + 1;
      });
    }, 7500);

    return () => window.clearInterval(timer);
  }, [onDramaEvent]);

  const sendBeggingMessage = () => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((old) => [
      ...old.slice(-7),
      {
        id: `me-${Date.now()}`,
        sender: 'You',
        text: 'Guys pls confirm!! I already passed KSRTC typing test for this trip!!',
        time: nowStr,
      },
      {
        id: `sys-${Date.now() + 1}`,
        sender: 'System',
        text: 'Read by 5 people. 0 replies.',
        time: nowStr,
        system: true,
      },
    ]);
  };

  const reopenPoll = () => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPollVotes((v) => ({ ...v, maybe: v.maybe + 1, mummySaidNo: v.mummySaidNo + 1 }));
    setMessages((old) => [
      ...old.slice(-8),
      {
        id: `poll-${Date.now()}`,
        sender: 'System',
        text: 'Trip Poll reopened for the 14th time: "Mysuru vs Goa vs Sleep at home"',
        time: nowStr,
        system: true,
      },
    ]);
  };

  return (
    <div className="bg-[#ece6d6] bevel-out overflow-hidden">
      <div className="bg-[#075e54] text-white px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold font-sans-gov flex items-center gap-1.5 truncate">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>MYSURU / GOA TRIP PAKKA 🚌</span>
          </div>
          <div className="text-[10px] text-[#d9fdd3] font-mono-gov truncate">{typingUser}</div>
        </div>
        <MessageCircle className="w-4 h-4 shrink-0 text-[#25d366]" />
      </div>

      {/* Chat Log */}
      <div className="bg-[#efeae2] p-2.5 h-56 overflow-y-auto space-y-2 border-b-2 border-[#999]">
        {messages.map((m) =>
          m.system ? (
            <div
              key={m.id}
              className="text-center text-[10px] font-mono-gov bg-[#fff3b0] border border-[#b59d4a] px-2 py-0.5 text-[#333]"
            >
              {m.text}
            </div>
          ) : (
            <div
              key={m.id}
              className={`p-2 text-xs border border-[#b5b0a4] max-w-[92%] ${
                m.sender === 'You' ? 'ml-auto bg-[#d9fdd3]' : 'bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="font-bold text-[11px] text-[#075e54] font-sans-gov">
                  {m.sender}
                </span>
                <span className="text-[9px] text-[#666] font-mono-gov">{m.time}</span>
              </div>
              <p className="font-comic text-[#141414] leading-snug">{m.text}</p>
            </div>
          )
        )}
      </div>

      {/* Mini Fake Poll + Drama Buttons */}
      <div className="p-2.5 bg-[#f7f3e8] space-y-2 text-[11px]">
        <div className="bg-white border border-[#999] p-2 font-mono-gov space-y-1">
          <div className="font-bold text-[#002855] flex items-center gap-1">
            <BarChart2 className="w-3.5 h-3.5" /> LIVE TRIP POLL: Who is actually coming?
          </div>
          <div className="flex justify-between">
            <span>Definitely coming:</span>
            <span className="font-bold text-[#1f7a3d]">{pollVotes.yes} (just you)</span>
          </div>
          <div className="flex justify-between">
            <span>Will confirm tomorrow:</span>
            <span className="font-bold text-[#b56b00]">{pollVotes.maybe}</span>
          </div>
          <div className="flex justify-between">
            <span>Mummy said no:</span>
            <span className="font-bold text-[#b81d13]">{pollVotes.mummySaidNo}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={sendBeggingMessage}
            className="gov-button-blue flex-1 px-2 py-1 text-[11px] font-bold inline-flex items-center justify-center gap-1"
          >
            <Send className="w-3 h-3" /> Beg Friends to Confirm
          </button>
          <button
            type="button"
            onClick={reopenPoll}
            className="gov-button px-2 py-1 text-[11px] font-bold"
          >
            Reopen Poll
          </button>
        </div>
      </div>
    </div>
  );
};
