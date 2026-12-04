import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserAccount, InvestmentRecord, TeamMemberSummary, Language } from '../types';
import {
  limeVip0CityBike,
  limeVip1Scooter,
  limeClassicEbike,
  limeVip3TwinScooters,
  limeVip4MetroRider,
  limeSeatedScooter,
  limeVip6ParkFleet,
  limeOffroadEbike,
  limeVip8TransitPack,
  limeVip9CityHub,
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';

const DAY_MS = 24 * 60 * 60 * 1000;

const INVITE_MILESTONES = [
  { target: 3, reward: 1500 },
  { target: 5, reward: 3000 },
  { target: 10, reward: 5000 },
  { target: 30, reward: 10000 },
  { target: 50, reward: 30000 },
];

interface TasksViewProps {
  user: UserAccount;
  activeInvestments: InvestmentRecord[];
  teamMembers?: TeamMemberSummary[];
  onClaimInviteMilestone?: (target: number, reward: number) => Promise<boolean>;
  onNavigateToProducts: () => void;
  onBack?: () => void;
  onOpenDeposit?: () => void;
  onOpenWithdraw?: () => void;
  onOpenAbout?: () => void;
  onOpenSupport?: () => void;
  onToggleLanguage?: () => void;
  onNavigate?: (tab: 'home' | 'products' | 'tasks' | 'team' | 'profile') => void;
  onOpenAdmin?: () => void;
  onLogout?: () => void;
  language: Language;
}

export const TasksView: React.FC<TasksViewProps> = ({
  user,
  activeInvestments,
  teamMembers = [],
  onClaimInviteMilestone,
  onNavigateToProducts,
  onBack,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbout,
  onOpenSupport,
  onToggleLanguage,
  onNavigate,
  onOpenAdmin,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const [subTab, setSubTab] = useState<'invite' | 'daily'>('invite');
  const [claimingTarget, setClaimingTarget] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getCycleAnchorMs = (inv: InvestmentRecord) => {
    if (inv.lastClaimAt && inv.lastClaimAt > 0) return inv.lastClaimAt;
    if (inv.purchasedAt && inv.purchasedAt > 0) return inv.purchasedAt;
    const match = /^inv-(\d{10,15})/.exec(inv.id || '');
    if (match) {
      const ts = Number(match[1]);
      if (Number.isFinite(ts) && ts > 0) return ts;
    }
    return now;
  };

  const getRemainingCooldownMs = (inv: InvestmentRecord) => {
    const anchor = getCycleAnchorMs(inv);
    const elapsed = now - anchor;
    return Math.max(0, DAY_MS - elapsed);
  };

  const formatDuration = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeOnly = activeInvestments.filter((inv) => inv.status === 'active');
  const completedOnly = activeInvestments.filter((inv) => inv.status === 'completed');

  const depositedDirectCount = teamMembers.filter(
    (m) => m.level === 1 && (m.hasDeposited || m.totalInvested > 0)
  ).length;
  const claimedMilestones = user.claimedInviteMilestones || [];

  const getVipImage = (vipLevel: number) => {
    switch (vipLevel) {
      case 1:
        return limeVip0CityBike;
      case 2:
        return limeVip1Scooter;
      case 3:
        return limeClassicEbike;
      case 4:
        return limeVip3TwinScooters;
      case 5:
        return limeVip4MetroRider;
      case 6:
        return limeSeatedScooter;
      case 7:
        return limeVip6ParkFleet;
      case 8:
        return limeOffroadEbike;
      case 9:
        return limeVip8TransitPack;
      case 10:
      default:
        return limeVip9CityHub;
    }
  };

  const handleClaimMilestone = async (target: number, reward: number) => {
    if (!onClaimInviteMilestone || claimingTarget !== null) return;
    if (depositedDirectCount < target || claimedMilestones.includes(target)) return;
    setClaimingTarget(target);
    try {
      const ok = await onClaimInviteMilestone(target, reward);
      if (ok) {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#16a34a', '#111827', '#ffffff'],
        });
      }
    } finally {
      setClaimingTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-28 max-w-md mx-auto animate-in fade-in duration-150">
      <MemberTopBar
        language={language}
        isAdmin={Boolean(user.isAdmin || user.phone === '0793002388')}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
      />

      {/* Editorial Header Row */}
      <div className="px-5 pt-5 pb-3 border-b border-[#e5e7eb]">
        <div className="flex items-center gap-3.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="w-10 h-10 rounded-full border border-[#e5e7eb] bg-white hover:border-[#111827] flex items-center justify-center text-[#111827] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2]" />
            </button>
          )}
          <span className="text-[11px] font-bold tracking-[0.22em] text-[#16a34a] uppercase">
            TASK CENTER
          </span>
        </div>
        <h1 className="font-display text-[30px] font-bold tracking-tight text-[#111827] mt-3 leading-tight">
          {isRw ? 'Ikigo cy’Imirimo' : 'Task Center'}
        </h1>
      </div>

      {/* Sub-Tab Switcher */}
      <div className="px-4 pt-4">
        <div className="bg-[#f9fafb] border border-[#e5e7eb] rounded-full p-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('invite')}
            className={`min-h-[42px] py-2 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              subTab === 'invite'
                ? 'bg-[#16a34a] text-white shadow-xs'
                : 'text-[#4b5563] hover:bg-white'
            }`}
          >
            {isRw ? 'Gutumira Abashora' : 'Invite Tasks'}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('daily')}
            className={`min-h-[42px] py-2 px-3 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              subTab === 'daily'
                ? 'bg-[#16a34a] text-white shadow-xs'
                : 'text-[#4b5563] hover:bg-white'
            }`}
          >
            <span>{isRw ? 'Inyungu za VIP (24h)' : 'VIP Auto (24h)'}</span>
            {activeOnly.length > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  subTab === 'daily' ? 'bg-white text-[#16a34a]' : 'bg-[#16a34a] text-white'
                }`}
              >
                {activeOnly.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Invite Milestones */}
      {subTab === 'invite' && (
        <div className="px-4 pt-4 space-y-3.5">
          {INVITE_MILESTONES.map(({ target, reward }) => {
            const currentCount = Math.min(target, depositedDirectCount);
            const pct = Math.min(100, Math.round((currentCount / target) * 100));
            const isClaimed = claimedMilestones.includes(target);
            const canClaim = !isClaimed && depositedDirectCount >= target;

            return (
              <div
                key={target}
                className="bg-white rounded-2xl border border-[#e5e7eb] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-base font-bold text-[#111827] leading-snug">
                    {isRw
                      ? `Tumira abantu ${target} babitsa`
                      : `Invite ${target} people who deposit`}
                  </h3>
                  <div className="text-right shrink-0 tabular-nums font-mono">
                    <span className="text-lg font-bold text-[#16a34a] block leading-tight">
                      RWF {reward.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#e5e7eb] overflow-hidden">
                  <div
                    className="h-full bg-[#16a34a] rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="font-mono text-xs font-bold text-[#4b5563] tabular-nums">
                  {currentCount}/{target}
                </div>

                <button
                  type="button"
                  disabled={!canClaim || claimingTarget === target}
                  onClick={() => handleClaimMilestone(target, reward)}
                  className={`min-h-[44px] w-full py-2.5 rounded-xl font-display font-bold text-sm transition-all ${
                    isClaimed
                      ? 'bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] cursor-default'
                      : canClaim
                        ? 'bg-[#16a34a] hover:bg-[#15803d] text-white shadow-xs active:scale-[0.99] cursor-pointer'
                        : 'bg-[#e5e7eb] text-[#6b7280] cursor-not-allowed'
                  }`}
                >
                  {isClaimed
                    ? isRw
                      ? `Wakiriye RWF ${reward.toLocaleString()}`
                      : `Claimed RWF ${reward.toLocaleString()}`
                    : claimingTarget === target
                      ? isRw
                        ? 'Birakorwa...'
                        : 'Claiming...'
                      : isRw
                        ? `Akira RWF ${reward.toLocaleString()}`
                        : `Claim RWF ${reward.toLocaleString()}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* VIP Automatic 24h Dividend Section */}
      {subTab === 'daily' && (
        <div className="px-4 pt-4 space-y-3.5">
          <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl p-3.5 flex items-start gap-2.5">
            <Zap className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5" />
            <p className="text-xs font-semibold text-[#15803d] leading-relaxed">
              {isRw
                ? 'Inyungu ya buri munsi yikora buri masaha 24 ikijya kuri konti yawe nta kintu usabwa gukora cyangwa gukanda.'
                : 'Daily VIP profits are credited to your balance automatically every 24 hours — no manual action required.'}
            </p>
          </div>

          {activeOnly.length === 0 && completedOnly.length === 0 ? (
            <div className="bg-white border border-[#e5e7eb] rounded-2xl p-7 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#16a34a] mx-auto flex items-center justify-center">
                <Lock className="w-7 h-7 stroke-[2]" />
              </div>
              <h3 className="font-display font-bold text-[#111827] text-lg">
                {isRw ? 'Nta gare rya VIP uragura' : 'No Active Lime Bike Unit'}
              </h3>
              <p className="text-xs font-medium text-[#6b7280] max-w-xs mx-auto leading-relaxed">
                {isRw
                  ? 'Gura VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/munsi · iminsi 40) cyangwa ikindi gikoresho winjize mu buryo bwikora buri masaha 24.'
                  : 'Purchase VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/day · 40 days) or higher to receive automatic daily returns every 24 hours.'}
              </p>
              <button
                type="button"
                onClick={onNavigateToProducts}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <span>{isRw ? 'Reba Ibicuruzwa bya VIP' : 'Browse VIP Products'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              {activeOnly.map((inv) => {
                const remainingMs = getRemainingCooldownMs(inv);
                const daysCompleted = Math.max(0, inv.cycleDays - inv.daysRemaining);

                return (
                  <div
                    key={inv.id}
                    className="bg-white rounded-2xl border border-[#e5e7eb] p-4 space-y-3"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={getVipImage(inv.vipLevel)}
                        alt={inv.productName}
                        referrerPolicy="no-referrer"
                        className="w-24 h-[72px] rounded-xl border border-[#e5e7eb] shrink-0 bg-[#f9fafb] object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#16a34a] block">
                          VIP{inv.vipLevel} · {daysCompleted}/{inv.cycleDays}{' '}
                          {isRw ? 'iminsi' : 'days'}
                        </span>
                        <h4 className="font-display font-bold text-sm text-[#111827] line-clamp-2 mt-0.5">
                          {inv.productName}
                        </h4>
                        <span className="font-mono font-bold text-[#111827] text-base block mt-1 tabular-nums">
                          +RWF {inv.dailyIncome.toLocaleString()} / 24h
                        </span>
                        <span className="text-[11px] font-semibold text-[#6b7280] block mt-0.5 tabular-nums font-mono">
                          {isRw ? 'Byinjijwe:' : 'Earned:'} RWF {(inv.totalIncomeEarned || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#e5e7eb] flex items-center justify-between gap-2">
                      <span className="text-xs text-[#6b7280] font-semibold flex items-center gap-1.5 tabular-nums font-mono">
                        <Clock className="w-4 h-4 text-[#16a34a] shrink-0" />
                        <span>
                          {remainingMs > 0
                            ? isRw
                              ? `Ubutaha: ${formatDuration(remainingMs)}`
                              : `Next auto: ${formatDuration(remainingMs)}`
                            : isRw
                              ? 'Iri koherezwa...'
                              : 'Auto-crediting...'}
                        </span>
                      </span>

                      <span className="min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] text-[#16a34a] text-xs font-bold inline-flex items-center gap-1.5 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{isRw ? 'Byikora 24h' : 'Auto 24h'}</span>
                      </span>
                    </div>
                  </div>
                );
              })}

              {completedOnly.map((inv) => (
                <div
                  key={inv.id}
                  className="bg-white rounded-2xl border border-[#e5e7eb] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#6b7280] block">
                      VIP{inv.vipLevel} · {inv.cycleDays}/{inv.cycleDays} {isRw ? 'iminsi' : 'days'}
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#111827] truncate">
                      {inv.productName}
                    </h4>
                    <span className="text-xs font-mono font-bold text-[#16a34a] block mt-0.5 tabular-nums">
                      +RWF {(inv.totalIncomeEarned || 0).toLocaleString()}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#f3f4f6] text-[#4b5563] text-xs font-bold shrink-0">
                    {isRw ? 'Byarangiye' : 'Completed'}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
