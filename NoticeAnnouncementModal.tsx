import React from 'react';
import { Send } from 'lucide-react';
import { Language, AdminSettings } from '../types';
import { limeBrandLogo, limeNoticeFleet } from '../assets/images';

interface NoticeAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  channelUrl?: string;
  groupUrl?: string;
  adminSettings?: AdminSettings;
  language: Language;
}

export const NoticeAnnouncementModal: React.FC<NoticeAnnouncementModalProps> = ({
  isOpen,
  onClose,
  channelUrl = 'https://t.me/lime_bike_channel',
  groupUrl,
  adminSettings,
  language,
}) => {
  if (!isOpen) return null;

  const isRw = language === 'rw';
  const minDeposit = adminSettings?.minDeposit ?? 1000;
  const minWithdrawal = adminSettings?.minWithdrawal ?? 1000;
  const withdrawFee = adminSettings?.withdrawalFeePercent ?? 10;
  const momoNumber = adminSettings?.mtnNumber || '0793002388';
  const telegramGroup = groupUrl || adminSettings?.telegramGroup || 'https://t.me/lime_bikegroup';

  const items = isRw
    ? [
        `Impano yo kwiyandikisha ni RWF 2,000; Daily Check-in ni RWF 100 buri munsi.`,
        `Tangirira kuri VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/munsi) kugeza kuri VIP10 Lime Smart City Dock Hub.`,
        `Kubitsa bitangira kuri RWF ${minDeposit.toLocaleString()} (24/7) kuri MTN MoMo cyangwa Airtel Money: ${momoNumber}.`,
        `Tumira inshuti ukoresheje link yawe wakire komisiyo ya 38% (L1), 2% (L2), na 1% (L3) y'ibyo bashoye.`,
        `Kubikuza bitangira kuri RWF ${minWithdrawal.toLocaleString()} kugeza kuri RWF 5,000,000 (ikiguzi ${withdrawFee}%) amasaha 24/7.`,
        `Ushobora kugura amagare na trotinette byinshi bya Lime Bike icyarimwe kugira ngo wongere inyungu yawe.`,
      ]
    : [
        `Welcome bonus on registration: RWF 2,000. Daily check-in bonus: RWF 100.`,
        `Start from VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/day) up to VIP10 Lime Smart City Dock Hub.`,
        `Minimum deposit starts at RWF ${minDeposit.toLocaleString()} (24/7) via MTN MoMo or Airtel Money: ${momoNumber}.`,
        `Invite friends to invest and earn 38% (Lv1), 2% (Lv2), and 1% (Lv3) instant team referral rewards.`,
        `Withdrawals start at RWF ${minWithdrawal.toLocaleString()} up to RWF 5,000,000 (${withdrawFee}% fee) available 24/7.`,
        `Purchase multiple Lime Bike smart electric vehicles simultaneously to multiply your daily earnings.`,
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="absolute inset-x-0 top-0 h-56 overflow-hidden opacity-40 pointer-events-none">
        <img
          src={limeNoticeFleet}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Centered White Card with Overlapping Lime Bike Emblem */}
      <div className="relative w-full max-w-sm mt-12 bg-white border border-[#eceef2] rounded-3xl shadow-2xl px-6 pt-14 pb-6 text-[#111827]">
        <div className="absolute -top-11 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full bg-white border border-[#dcfce7] shadow-lg flex items-center justify-center p-1.5">
          <img
            src={limeBrandLogo}
            alt="Lime Bike"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>

        <h3 className="text-center font-display text-lg font-bold text-[#111827] mb-3">
          {isRw ? 'Amabwiriza ya Lime Bike' : 'Lime Bike Official Notice'}
        </h3>

        <div className="space-y-2.5 text-[13px] font-semibold text-[#374151] leading-relaxed max-h-[50vh] overflow-y-auto pr-1">
          {items.map((text, idx) => (
            <p key={idx}>
              <span className="font-bold text-[#16a34a] mr-1">{idx + 1}.</span>
              {text}
            </p>
          ))}
        </div>

        <div className="mt-5 space-y-2.5">
          <a
            href={telegramGroup}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 px-4 rounded-full bg-[#f5f6f7] border border-[#e5e7eb] hover:bg-[#e5e7eb] text-[#111827] font-bold text-[13px] flex items-center justify-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4 text-[#229ED9]" />
            <span>
              {isRw ? 'Injira muri Telegram Group' : 'Join Official Telegram Group'}
            </span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 px-4 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm tracking-wide shadow-sm active:scale-[0.99] transition-all cursor-pointer"
          >
            OK
          </button>

          <div className="text-center pt-0.5">
            <a
              href={channelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[13px] font-semibold text-[#6b7280] hover:text-[#111827] underline"
            >
              {isRw ? 'Channel: @lime_bike_channel' : 'Official Channel: @lime_bike_channel'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
