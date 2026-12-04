import React, { useState } from 'react';
import { ChevronRight, Check, Users } from 'lucide-react';
import { UserAccount, TeamMemberSummary, Language } from '../types';
import { limeTeamHero } from '../assets/images';
import { buildInviteUrl } from '../utils/inviteLink';
import { MemberTopBar } from './MemberTopBar';

interface TeamViewProps {
  user: UserAccount;
  teamMembers?: TeamMemberSummary[];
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

export const TeamView: React.FC<TeamViewProps> = ({
  user,
  teamMembers = [],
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
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [showMembers, setShowMembers] = useState<boolean>(false);

  const displayReferralCode = (user.referralCode || 'LIME').trim().toUpperCase();
  const inviteLink = buildInviteUrl(displayReferralCode);

  const level1Members = teamMembers.filter((m) => m.level === 1);
  const level2Members = teamMembers.filter((m) => m.level === 2);
  const level3Members = teamMembers.filter((m) => m.level === 3);

  const l1Count = level1Members.length;
  const l2Count = level2Members.length;
  const l3Count = level3Members.length;
  const totalUsers = teamMembers.length;

  const l1Rewards = user.teamCommissionLevel1 ?? 0;
  const l2Rewards = user.teamCommissionLevel2 ?? 0;
  const l3Rewards = user.teamCommissionLevel3 ?? 0;
  const totalRewards = user.teamCommission || l1Rewards + l2Rewards + l3Rewards;

  const copyText = (text: string, kind: 'code' | 'link') => {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white pb-28 max-w-md mx-auto">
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

      <div className="px-4 pt-5 space-y-4">
        {/* Editorial Page Title */}
        <div>
          <span className="text-[11px] font-bold tracking-[0.18em] text-[#16a34a] uppercase block">
            LIME BIKE TEAM
          </span>
          <h1 className="font-display text-[30px] font-bold tracking-tight text-[#111827] leading-tight">
            {isRw ? 'Itsinda' : 'Team'}
          </h1>
        </div>

        {/* Main Lime Bike Rider Hero Card */}
        <div className="relative rounded-2xl overflow-hidden shadow-sm h-[450px] bg-[#111827]">
          <img
            src={limeTeamHero}
            alt="Lime Bike Rider Team"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/85" />

          {/* Top Stats Row */}
          <div className="absolute inset-x-0 top-6 px-6 grid grid-cols-2 text-white">
            <button
              type="button"
              onClick={() => setShowMembers((v) => !v)}
              className="text-left cursor-pointer group"
            >
              <span className="font-mono text-xl font-semibold block leading-none tabular-nums">
                RWF {totalRewards.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-[#86efac] flex items-center gap-0.5 mt-2 group-hover:underline">
                <span>{isRw ? 'Ibihembo byose' : 'Total rewards'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowMembers((v) => !v)}
              className="text-left pl-6 cursor-pointer group"
            >
              <span className="font-mono text-xl font-semibold block leading-none tabular-nums">
                {totalUsers}
              </span>
              <span className="text-xs font-medium text-white/90 flex items-center gap-0.5 mt-2 group-hover:underline">
                <span>{isRw ? 'Abantu bose' : 'Total users'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          {/* Bottom Invite Code & Invite Link Controls */}
          <div className="absolute inset-x-0 bottom-5 px-5 grid grid-cols-2 gap-3.5 items-end">
            <div className="text-center">
              <span className="text-sm font-medium text-white/95 block">
                {isRw ? 'Kode yo Gutumira' : 'Invite Code'}
              </span>
              <span className="font-mono text-2xl font-bold text-white tracking-wider block mt-1 mb-3">
                {displayReferralCode}
              </span>
              <button
                type="button"
                onClick={() => copyText(displayReferralCode, 'code')}
                className="w-full py-2.5 rounded-full border border-white/80 bg-black/30 hover:bg-white/15 backdrop-blur-xs text-white text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
              >
                {copiedType === 'code' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{isRw ? 'BYAKOPIWE' : 'COPIED'}</span>
                  </>
                ) : (
                  <span>{isRw ? 'KOPIYA' : 'COPY'}</span>
                )}
              </button>
            </div>

            <div className="text-center">
              <span className="text-sm font-medium text-white/95 block">
                {isRw ? 'Link yo Gutumira' : 'Invite Link'}
              </span>
              <span className="text-[12px] font-medium text-white/95 leading-snug break-all block mt-1 mb-3 px-1">
                {inviteLink}
              </span>
              <button
                type="button"
                onClick={() => copyText(inviteLink, 'link')}
                className="w-full py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1 cursor-pointer shadow-sm transition-all active:scale-95"
              >
                {copiedType === 'link' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{isRw ? 'BYAKOPIWE' : 'COPIED'}</span>
                  </>
                ) : (
                  <span>{isRw ? 'KOPIYA' : 'COPY'}</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Commission Tier Cards (Lv1 38%, Lv2 2%, Lv3 1%) */}
        <div className="space-y-2.5">
          {/* Lv1: 38% */}
          <div className="rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] px-4 py-4 grid grid-cols-4 items-center text-center">
            <div className="flex justify-center">
              <div className="w-11 h-11 rounded-full bg-[#16a34a] text-white text-sm font-semibold flex items-center justify-center">
                Lv1
              </div>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#16a34a] block tabular-nums">
                38%
              </span>
              <span className="text-[12px] text-[#14532d] block mt-0.5">
                {isRw ? 'Komisiyo' : 'Commission'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#111827] block tabular-nums">
                {l1Count}
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Abantu' : 'Users'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#16a34a] block tabular-nums">
                {l1Rewards.toLocaleString()}
              </span>
              <span className="text-[12px] text-[#14532d] block mt-0.5">
                {isRw ? 'Ibihembo' : 'Rewards'}
              </span>
            </div>
          </div>

          {/* Lv2: 2% */}
          <div className="rounded-2xl bg-[#f9fafb] border border-[#e5e7eb] px-4 py-4 grid grid-cols-4 items-center text-center">
            <div className="flex justify-center">
              <div className="w-11 h-11 rounded-full bg-[#111827] text-white text-sm font-semibold flex items-center justify-center">
                Lv2
              </div>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#111827] block tabular-nums">
                2%
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Komisiyo' : 'Commission'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#111827] block tabular-nums">
                {l2Count}
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Abantu' : 'Users'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#111827] block tabular-nums">
                {l2Rewards.toLocaleString()}
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Ibihembo' : 'Rewards'}
              </span>
            </div>
          </div>

          {/* Lv3: 1% */}
          <div className="rounded-2xl bg-[#fafafa] border border-[#e5e7eb] px-4 py-4 grid grid-cols-4 items-center text-center">
            <div className="flex justify-center">
              <div className="w-11 h-11 rounded-full bg-[#374151] text-white text-sm font-semibold flex items-center justify-center">
                Lv3
              </div>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#374151] block tabular-nums">
                1%
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Komisiyo' : 'Commission'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#374151] block tabular-nums">
                {l3Count}
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Abantu' : 'Users'}
              </span>
            </div>
            <div>
              <span className="text-[18px] font-medium text-[#374151] block tabular-nums">
                {l3Rewards.toLocaleString()}
              </span>
              <span className="text-[12px] text-[#6b7280] block mt-0.5">
                {isRw ? 'Ibihembo' : 'Rewards'}
              </span>
            </div>
          </div>
        </div>

        {/* Team Referral Explanation Block */}
        <div className="px-1 pt-2 text-[14.5px] font-normal leading-[1.6] text-[#374151] space-y-2 border-t border-[#e5e7eb]">
          {isRw ? (
            <>
              <p>
                Iyo inshuti watumiye yiyandikishije igashora imari, uhita wakira igihembo cy’amafaranga kingana na{' '}
                <span className="font-bold text-[#16a34a]">38%</span> by’ayo yashoye ako kanya.
              </p>
              <p>
                Iyo umunyamuryango wo ku rwego rwa 2 (Level 2) mu itsinda ryawe ashora imari, wakira igihembo cya{' '}
                <span className="font-bold text-[#16a34a]">2%</span>.
              </p>
              <p>
                Iyo umunyamuryango wo ku rwego rwa 3 (Level 3) mu itsinda ryawe ashora imari, wakira igihembo cya{' '}
                <span className="font-bold text-[#16a34a]">1%</span>.
              </p>
              <p>
                Ako kanya umunyamuryango w’itsinda ryawe ashora imari, igihembo gishyirwa kuri konti yawe ako kanya kandi ushobora guhita ugikuramo igihe icyo ari cyo cyose.
              </p>
            </>
          ) : (
            <>
              <p>
                When a friend you invite registers and makes an investment, you will immediately receive a cash reward equal to{' '}
                <span className="font-bold text-[#16a34a]">38%</span> of their investment amount.
              </p>
              <p>
                When a member of your Level 2 team makes an investment, you will receive a{' '}
                <span className="font-bold text-[#16a34a]">2%</span> cash reward.
              </p>
              <p>
                When a member of your Level 3 team makes an investment, you will receive a{' '}
                <span className="font-bold text-[#16a34a]">1%</span> cash reward.
              </p>
              <p>
                As soon as a team member makes an investment, the cash reward is instantly credited to your account balance, and you can withdraw it immediately.
              </p>
            </>
          )}
        </div>

        {/* Expandable Team Members List */}
        {showMembers && (
          <div className="bg-white rounded-2xl border border-[#e5e7eb] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                <Users className="w-4 h-4 text-[#16a34a]" />
                <span>
                  {isRw ? 'Abanyamuryango watumiye' : 'Invited Members'} ({teamMembers.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMembers(false)}
                className="text-xs font-semibold text-[#6b7280] cursor-pointer"
              >
                {isRw ? 'Funga' : 'Hide'}
              </button>
            </div>
            {teamMembers.length === 0 ? (
              <p className="text-xs text-[#6b7280]">
                {isRw
                  ? 'Nta munyamuryango uriyandikisha akoresheje kode yawe.'
                  : 'No members have joined using your invite link yet.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#111827] block">
                        {member.maskedPhone} · Lv{member.level}
                      </span>
                      <span className="text-[11px] text-[#6b7280]">
                        VIP{member.vipLevel} · {member.createdAt}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-xs font-bold text-[#16a34a] block">
                        RWF {member.totalInvested.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-semibold text-[#6b7280]">
                        {member.hasDeposited
                          ? isRw
                            ? 'Yarabitse'
                            : 'Active'
                          : isRw
                            ? 'Yiyandikishije'
                            : 'Joined'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
