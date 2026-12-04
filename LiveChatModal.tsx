import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  CheckCheck,
  Users,
  Radio,
  Headphones,
} from 'lucide-react';
import { Language, AdminSettings } from '../types';
import { limeBrandLogo } from '../assets/images';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface LiveChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  adminSettings: AdminSettings;
  userPhone?: string;
}

export const LiveChatModal: React.FC<LiveChatModalProps> = ({
  isOpen,
  onClose,
  language,
  adminSettings,
}) => {
  const isRw = language === 'rw';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const initialGreeting: ChatMessage = {
    id: 'welcome-1',
    sender: 'agent',
    text: isRw
      ? 'Muraho neza! Murakaza neza kuri Live Chat ya Lime Bike. Niteguye kugufasha ako kanya ku bibazo byo kubitsa (RWF 1,000+), kubikuza (RWF 1,000+), amagare ya VIP1–VIP10 cyangwa komisiyo z’itsinda (38% / 2% / 1%).'
      : 'Hello! Welcome to Lime Bike Live Support. How can I assist you right now regarding deposits (RWF 1,000+), instant withdrawals (RWF 1,000+), VIP1–VIP10 electric bikes, or referral rewards?',
    timestamp: 'Just now',
    status: 'read',
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('lime_live_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [initialGreeting];
  });

  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('lime_live_chat_history', JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen, messages, isTyping]);

  if (!isOpen) return null;

  const quickQuestions = isRw
    ? [
        { label: 'Uburyo bwo Kubitsa', query: 'Ndashaka kumenya uburyo bwo kubitsa kuri MoMo cyangwa Airtel' },
        { label: 'Kubikuza', query: 'Amafaranga make yo kubikuza ni angahe kandi bifata igihe kingana iki?' },
        { label: 'VIP1 – VIP10', query: 'Nsobanurira ibyerekeye Lime Bike VIP1 na VIP2' },
        { label: 'Komisiyo (38%)', query: 'Komisiyo yo gutumira inshuti ikora ite?' },
        { label: 'Telegram', query: 'Telegram Group na Channel byanyu ni ibihe?' },
      ]
    : [
        { label: 'How to Deposit', query: 'How do I deposit using MoMo or Airtel Money?' },
        { label: 'Withdrawals', query: 'What is the minimum withdrawal and fee?' },
        { label: 'VIP1 – VIP10', query: 'Tell me about Lime Bike VIP1 and VIP2 daily income' },
        { label: 'Team Cashback', query: 'How does the 38% L1 referral reward work?' },
        { label: 'Telegram', query: 'Where can I join the official Lime Bike Telegram group?' },
      ];

  const generateAgentReply = (userQuery: string): string => {
    const q = userQuery.toLowerCase();

    if (q.includes('bitsa') || q.includes('deposit') || q.includes('momo') || q.includes('airtel')) {
      const minDep = (adminSettings.minDeposit || 1000).toLocaleString();
      return isRw
        ? `Kubitsa muri Lime Bike biroroshye! Kanda "Recharge", uhitemo MTN MoMo cyangwa Airtel Money. Byibuze ni RWF ${minDep}.`
        : `Recharging is quick 24/7! Tap "Recharge", choose MTN MoMo or Airtel Money. Minimum deposit is RWF ${minDep}.`;
    }

    if (q.includes('bikuza') || q.includes('withdraw') || q.includes('amafaranga make') || q.includes('minimum')) {
      const minWith = (adminSettings.minWithdrawal || 1000).toLocaleString();
      const feePct = adminSettings.withdrawalFeePercent ?? 10;
      return isRw
        ? `Kubikuza bitangirira kuri RWF ${minWith} (ikiguzi ${feePct}%). Amafaranga agera kuri MoMo cyangwa Airtel mu masaha 4–24.`
        : `Minimum withdrawal is RWF ${minWith} (${feePct}% fee). Funds arrive within 4–24 hours via MTN MoMo or Airtel Money.`;
    }

    if (q.includes('vip') || q.includes('lime') || q.includes('bike') || q.includes('4000') || q.includes('6000')) {
      return isRw
        ? 'VIP1 Lime Pedal City Bike igura RWF 4,000 igatanga +RWF 700 buri munsi mu minsi 40, na VIP2 Lime Gen4 E-Scooter igura RWF 6,000 igatanga +RWF 1,200 buri munsi! Ushobora kugura amagare menshi icyarimwe.'
        : 'VIP1 Lime Pedal City Bike is RWF 4,000 (+RWF 700/day for 40 days) and VIP2 Lime Gen4 E-Scooter is RWF 6,000 (+RWF 1,200/day)! You can purchase multiple electric vehicles.';
    }

    if (q.includes('itsinda') || q.includes('team') || q.includes('38') || q.includes('41') || q.includes('komisiyo')) {
      return isRw
        ? 'Tumira inshuti zishore imari ubone ako kanya 38% (Level 1), 2% (Level 2), na 1% (Level 3)!'
        : 'Invite friends to invest and earn 38% (Level 1), 2% (Level 2), and 1% (Level 3) instant referral rewards!';
    }

    if (q.includes('telegram') || q.includes('group') || q.includes('support') || q.includes('channel')) {
      return isRw
        ? `Injira muri Telegram Group (${adminSettings.telegramGroup || 'https://t.me/lime_bikegroup'}), Channel (${adminSettings.telegramChannel || 'https://t.me/lime_bike_channel'}), cyangwa uvugishe Support (${adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}).`
        : `Join our Telegram Group (${adminSettings.telegramGroup || 'https://t.me/lime_bikegroup'}), Channel (${adminSettings.telegramChannel || 'https://t.me/lime_bike_channel'}), or message Support (${adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}).`;
    }

    return isRw
      ? `Urakoze kutwandikira! Ushobora no kuvugisha abakozi bacu kuri Telegram: ${adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}.`
      : `Thank you for messaging Lime Bike! Our Telegram support desk is also ready at ${adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}.`;
  };

  const handleSendMessage = (textToSend?: string) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateAgentReply(messageContent);
      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read',
      };
      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleClearHistory = () => {
    setMessages([initialGreeting]);
    localStorage.removeItem('lime_live_chat_history');
    setConfirmClear(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border border-[#eceef2] rounded-t-3xl sm:rounded-2xl h-[620px] max-h-[95vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Chat Header */}
        <div className="p-3.5 bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={limeBrandLogo}
              alt="Lime Bike Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-white">Lime Bike Support</h3>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#16a34a] text-[10px] font-bold">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-white/85">Lime Bike UK Desk • 24/7</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {confirmClear ? (
              <div className="flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-bold text-white bg-white/20 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {isRw ? 'Oya' : 'No'}
                </button>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs text-[#16a34a] bg-white font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {isRw ? 'Siba' : 'Clear'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-bold text-white/85 hover:text-white px-2 py-1 rounded cursor-pointer"
              >
                {isRw ? 'Siba' : 'Clear'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Telegram Strip */}
        <div className="px-3 py-2 bg-white border-b border-[#eceef2] grid grid-cols-3 gap-2 shrink-0">
          <a
            href={adminSettings.telegramGroup || 'https://t.me/lime_bikegroup'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-[#f7f8fa] hover:bg-[#eceef2] text-[#111827] text-center"
          >
            <Users className="w-4 h-4 text-[#229ED9]" />
            <span className="text-[11px] font-bold leading-tight">Telegram Group</span>
          </a>
          <a
            href={adminSettings.telegramChannel || 'https://t.me/lime_bike_channel'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-[#f7f8fa] hover:bg-[#eceef2] text-[#111827] text-center"
          >
            <Radio className="w-4 h-4 text-[#229ED9]" />
            <span className="text-[11px] font-bold leading-tight">Telegram Channel</span>
          </a>
          <a
            href={adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-[#16a34a] text-white text-center"
          >
            <Headphones className="w-4 h-4 text-white" />
            <span className="text-[11px] font-bold leading-tight">Support Service</span>
          </a>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f7f8fa] text-xs font-medium">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <img
                    src={limeBrandLogo}
                    alt=""
                    className="w-8 h-8 rounded-full object-contain border border-[#eceef2] bg-white p-1 shrink-0 self-end"
                  />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-2xs leading-relaxed ${
                    isUser
                      ? 'bg-[#16a34a] text-white rounded-br-xs'
                      : 'bg-white text-[#111827] border border-[#eceef2] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                      isUser ? 'text-white/80' : 'text-[#6b7280]'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isUser && <CheckCheck className="w-3 h-3" />}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-[#4b5563] text-xs">
              <img
                src={limeBrandLogo}
                alt=""
                className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#eceef2] bg-white p-1"
              />
              <div className="px-3 py-2 bg-white rounded-full border border-[#eceef2] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div className="p-2.5 bg-white border-t border-[#eceef2] overflow-x-auto flex gap-2 no-scrollbar shrink-0">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q.query)}
              className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#f0fdf4] hover:bg-[#16a34a] text-[#15803d] hover:text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-[#eceef2] flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder={isRw ? 'Andika ubutumwa hano...' : 'Type a message...'}
            className="flex-1 px-4 py-2.5 bg-[#f7f8fa] border border-[#d1d5db] rounded-full text-sm text-[#111827] placeholder-[#9ca3af] focus:outline-none focus:border-[#16a34a]"
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-full bg-[#16a34a] text-white flex items-center justify-center disabled:opacity-40 hover:bg-[#15803d] transition-all shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
