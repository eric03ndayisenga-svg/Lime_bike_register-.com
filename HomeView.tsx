import React from 'react';
import {
  Wallet,
  CreditCard,
  Headphones,
  CalendarCheck,
  Volume2,
  Bell,
} from 'lucide-react';
import { UserAccount, VIPProduct, InvestmentRecord, Language } from '../types';
import {
  limeHeroBanner,
  limeTaskBanner,
  limeHomeBalance,
  limeHomeCumulative,
  limeHomeFleetStrip,
  limeHomeEarned,
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';

interface HomeViewProps {
  user: UserAccount;
  products: VIPProduct[];
  activeInvestments: InvestmentRecord[];
  broadcastMessage: string;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenLuckyWheel: () => void;
  onOpenGiftCode: () => void;
  onOpenNotice: () => void;
  onNavigateToProducts: () => void;
  onNavigateToTasks: () => void;
  onOpenRecords: () => void;
  onDailyCheckIn: () => Promise<boolean>;
  onOpenCheckIn?: () => void;
  onOpenAbout: () => void;
  onOpenSupport: () => void;
  onOpenLiveChat: () => void;
  onOpenFaq: () => void;
  onToggleLanguage?: () => void;
  onOpenAdmin?: () => void;
  onNavigate?: (tab: 'home' | 'products' | 'tasks' | 'team' | 'profile') => void;
  onLogout?: () => void;
  language: Language;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  activeInvestments,
  broadcastMessage,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenNotice,
  onNavigateToProducts,
  onNavigateToTasks,
  onOpenRecords,
  onDailyCheckIn,
  onOpenCheckIn,
  onOpenAbout,
  onOpenSupport,
  onOpenFaq,
  onToggleLanguage,
  onOpenAdmin,
  onNavigate,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const isAdminAccount = Boolean(user.isAdmin || user.phone === '0793002388');
  const bikeEarnings = activeInvestments.reduce(
    (sum, inv) => sum + (inv.totalIncomeEarned || 0),
    0
  );
  const teamCommissionTotal = user.teamCommission || 0;
  const totalEarned = user.totalIncome || 0;

  const tickerText =
    broadcastMessage ||
    (isRw
      ? 'Lime Bike · Smart Electric Mobility · Tangirira kuri VIP 1 (RWF 4,000 -> +700 RWF/munsi) kugeza kuri VIP 10 · Kubikuza 24/7 kuri MTN na Airtel.'
      : 'Lime Bike Smart Electric Mobility · Welcome Bonus RWF 2,000 · Daily Check-in RWF 100 · VIP1–VIP10 24/7 MTN & Airtel Payouts.');

  const handleCheckInTap = () => {
    if (onOpenCheckIn) {
      onOpenCheckIn();
    } else {
      void onDailyCheckIn();
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24 max-w-md mx-auto">
      <MemberTopBar
        language={language}
        isAdmin={isAdminAccount}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onOpenRecords={onOpenRecords}
        onOpenFaq={onOpenFaq}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
      />

      {/* 1. Editorial Top Lime Bike Hero */}
      <div className="relative w-full h-[235px] bg-[#111827] overflow-hidden">
        <img
          src={limeHeroBanner}
          alt="Lime Bike Smart Electric Mobility"
          referrerPolicy="no-referrer"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/25" />

        {/* Subtle Top-Right Notice Bell */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenNotice}
            aria-label="Announcements"
            className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center cursor-pointer hover:bg-[#16a34a] transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Overlaid Hero Text & Lime Green Shop Now Button */}
        <div className="absolute inset-x-0 bottom-9 px-5 text-white">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#86efac] block mb-1">
            LIME BIKE UK · MOBILITY
          </span>
          <h1 className="font-display text-[25px] font-bold leading-[1.15] tracking-tight drop-shadow-sm">
            {isRw ? (
              <>
                Ingendo Zigezweho
                <br />
                za Lime Bike
              </>
            ) : (
              <>
                Smart Electric
                <br />
                Mobility
              </>
            )}
          </h1>
          <p className="text-[13px] font-medium text-white/95 mt-1.5">
            {isRw
              ? 'Gura igare cyangwa trotinette winjize buri munsi'
              : 'Purchase to obtain high daily returns'}
          </p>
          <button
            type="button"
            onClick={onNavigateToProducts}
            className="mt-3 px-6 py-2 rounded-full bg-[#16a34a] hover:bg-[#15803d] border border-white/25 text-white text-[13px] font-semibold tracking-wide transition-all active:scale-95 cursor-pointer shadow-sm"
          >
            {isRw ? 'Gura Ubu' : 'Shop Now'}
          </button>
        </div>
      </div>

      {/* 2. Overlapping Crisp White 4-Icon Quick Actions Card */}
      <div className="px-3.5 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-[0_2px_10px_rgba(0,0,0,0.04)] px-2 py-4 grid grid-cols-4 gap-1 text-center">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="flex flex-col items-center justify-start gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-lg bg-[#111827] hover:bg-[#16a34a] text-white flex items-center justify-center shadow-2xs transition-colors">
              <Wallet className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-[12px] font-semibold text-[#111827] leading-tight">
              {isRw ? 'Kubitsa' : 'Recharge'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWithdraw}
            className="flex flex-col items-center justify-start gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-lg bg-[#16a34a] text-white flex items-center justify-center shadow-2xs">
              <CreditCard className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-[12px] font-semibold text-[#111827] leading-tight">
              {isRw ? 'Kubikuza' : 'Withdraw'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="flex flex-col items-center justify-start gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-lg bg-[#111827] text-white flex items-center justify-center shadow-2xs">
              <Headphones className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-[12px] font-semibold text-[#111827] leading-tight">
              {isRw ? 'Ubufasha' : 'Customer Service'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCheckInTap}
            className="flex flex-col items-center justify-start gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 rounded-lg bg-[#16a34a] text-white flex items-center justify-center shadow-2xs">
              <CalendarCheck className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-[12px] font-semibold text-[#111827] leading-tight">
              Check-in
            </span>
          </button>
        </div>
      </div>

      {/* 3. Full-Width Task Center Lime Bike Rider Banner */}
      <div className="px-3.5 mt-3.5">
        <div
          onClick={onNavigateToTasks}
          className="relative rounded-2xl overflow-hidden h-[138px] bg-[#111827] shadow-xs cursor-pointer group"
        >
          <img
            src={limeTaskBanner}
            alt="Lime Bike Task Center"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent p-4 flex flex-col justify-center items-start">
            <h2 className="font-display text-[19px] font-bold text-white tracking-tight">
              {isRw ? 'Ikigo cy’Imirimo' : 'Task Center'}
            </h2>
            <p className="text-[12.5px] font-medium text-white/95 max-w-[205px] leading-snug mt-1">
              {isRw
                ? 'Kora imirimo uhite ubona ibihembo byinshi'
                : 'Complete the task and earn high rewards'}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigateToTasks();
              }}
              className="mt-3 px-9 py-1.5 rounded-full bg-[#16a34a] text-white text-[13px] font-bold shadow-xs hover:bg-[#15803d] active:scale-95 transition-all cursor-pointer"
            >
              {isRw ? 'Kora' : 'Go'}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Hairline Speaker Announcement Ticker Bar */}
      <div className="px-3.5 mt-3">
        <button
          type="button"
          onClick={onOpenNotice}
          className="w-full bg-white rounded-xl border border-[#e5e7eb] px-3 py-2.5 flex items-center gap-2.5 overflow-hidden text-left cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-[#16a34a] shrink-0" />
          <div className="flex-1 overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-lime-notice text-[13px] font-medium text-[#374151]">
              {tickerText}
            </div>
          </div>
        </button>
      </div>

      {/* 5. 2-Column Stats & Visual Grid */}
      <div className="px-3.5 mt-3 grid grid-cols-2 gap-3">
        {/* Left Tall Rider Card -> Account balance */}
        <button
          type="button"
          onClick={onOpenRecords}
          className="relative h-[242px] rounded-2xl overflow-hidden bg-[#111827] text-left shadow-xs cursor-pointer group"
        >
          <img
            src={limeHomeBalance}
            alt="Lime Bike Account Balance"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-3.5 px-3.5">
            <span className="font-mono text-[16px] font-bold text-white block tabular-nums">
              RWF {user.balance.toLocaleString()}
            </span>
            <span className="text-[12px] font-semibold text-[#86efac] block mt-0.5">
              {isRw ? 'Amafaranga ufite' : 'Account balance'}
            </span>
          </div>
        </button>

        {/* Right Stacked Column: Top Cumulative + Bottom Fleet Strip */}
        <div className="h-[242px] flex flex-col gap-3">
          <button
            type="button"
            onClick={onOpenRecords}
            className="relative flex-1 rounded-2xl overflow-hidden bg-[#1f2937] text-left shadow-xs cursor-pointer group"
          >
            <img
              src={limeHomeCumulative}
              alt="Lime Bike Cumulative Earnings"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-transparent" />
            <div className="absolute top-3 left-3.5 right-2">
              <span className="font-mono text-[16px] font-bold text-white block tabular-nums">
                RWF {user.totalIncome.toLocaleString()}
              </span>
              <span className="text-[12px] font-semibold text-[#86efac] block mt-0.5">
                {isRw ? 'Inyungu yose' : 'Cumulative'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onNavigateToProducts}
            aria-label="Browse Lime Bike Products"
            className="relative h-[54px] rounded-2xl overflow-hidden bg-[#111827] shadow-xs cursor-pointer group shrink-0"
          >
            <img
              src={limeHomeFleetStrip}
              alt="Lime Bike Fleet"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
            />
          </button>
        </div>
      </div>

      {/* 6. Full-Width "Ayo umaze kwinjiza" Earned Photo Card */}
      <div className="px-3.5 mt-3">
        <button
          type="button"
          onClick={onOpenRecords}
          className="relative w-full h-[126px] rounded-2xl overflow-hidden bg-[#111827] text-left shadow-xs cursor-pointer group"
        >
          <img
            src={limeHomeEarned}
            alt={isRw ? 'Ayo umaze kwinjiza kuri Lime Bike' : 'Total Earned on Lime Bike'}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
          <div className="absolute inset-y-0 left-4 right-4 flex flex-col justify-end pb-3.5">
            <span className="text-[13px] font-bold text-[#86efac] block">
              {isRw ? 'Ayo umaze kwinjiza' : 'Total Earned'}
            </span>
            <span className="font-mono text-[19px] font-bold text-white block tabular-nums mt-0.5">
              RWF {totalEarned.toLocaleString()}
            </span>
            <span className="text-[12px] font-medium text-white/90 block mt-0.5 tabular-nums">
              {isRw
                ? `Amagare: RWF ${bikeEarnings.toLocaleString()} · Komisiyo: RWF ${teamCommissionTotal.toLocaleString()}`
                : `Bikes: RWF ${bikeEarnings.toLocaleString()} · Team: RWF ${teamCommissionTotal.toLocaleString()}`}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
