import React, { useState, useMemo, useEffect } from 'react';
import {
  Info,
  Headphones,
  ClipboardCheck,
  FileCheck2,
  Download,
  CreditCard,
  Lock,
  Gift,
  Wallet,
  Banknote,
  ReceiptText,
  ChevronRight,
  Globe,
  Shield,
  X,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import {
  UserAccount,
  Transaction,
  RechargeRequest,
  WithdrawRequest,
  Language,
} from '../types';
import { limeMineTaskBanner } from '../assets/images';
import { MemberTopBar } from './MemberTopBar';

interface ProfileViewProps {
  user: UserAccount;
  userToken?: string;
  transactions: Transaction[];
  rechargeRequests?: RechargeRequest[];
  withdrawRequests?: WithdrawRequest[];
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenSupport: () => void;
  onOpenLiveChat?: () => void;
  onOpenAdmin: () => void;
  onOpenAbout: () => void;
  onOpenFaq?: () => void;
  onOpenGiftCode?: () => void;
  onToggleLanguage?: () => void;
  onNavigateToProducts?: () => void;
  onNavigateToTasks?: () => void;
  onNavigate?: (tab: 'home' | 'products' | 'tasks' | 'team' | 'profile') => void;
  onDailyCheckIn?: () => Promise<boolean>;
  onSavePayoutAccount?: (method: 'mtn' | 'airtel', phone: string, name: string) => Promise<boolean>;
  onLogout: () => void;
  openRecordsSignal?: number;
  language: Language;
}

type RecordStatusFilter = 'all' | 'pending' | 'approved' | 'rejected';
type RecordTypeFilter = 'all' | 'deposit' | 'withdraw' | 'other';

interface UnifiedRecordItem {
  id: string;
  kind: 'deposit' | 'withdraw' | 'other';
  title: string;
  subtitle: string;
  amount: number;
  netAmount?: number;
  fee?: number;
  method?: string;
  reference?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  timestamp: string;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  userToken,
  transactions,
  rechargeRequests = [],
  withdrawRequests = [],
  onOpenDeposit,
  onOpenWithdraw,
  onOpenSupport,
  onOpenAdmin,
  onOpenAbout,
  onOpenGiftCode,
  onToggleLanguage,
  onNavigateToTasks,
  onNavigate,
  onSavePayoutAccount,
  onLogout,
  openRecordsSignal = 0,
  language,
}) => {
  const isRw = language === 'rw';
  const isAdminAccount = Boolean(user.isAdmin || user.phone === '0793002388');

  const [activeModal, setActiveModal] = useState<
    'account_records' | 'bank_mgmt' | 'rules' | 'change_pwd' | 'download_app' | null
  >(null);
  const [recordFilter, setRecordFilter] = useState<RecordStatusFilter>('all');
  const [recordTypeFilter, setRecordTypeFilter] = useState<RecordTypeFilter>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (openRecordsSignal > 0) {
      setRecordTypeFilter('all');
      setRecordFilter('all');
      setActiveModal('account_records');
    }
  }, [openRecordsSignal]);

  // Bank Card state
  const [payoutMethod, setPayoutMethod] = useState<'mtn' | 'airtel'>(user.payoutMethod || 'mtn');
  const [payoutPhone, setPayoutPhone] = useState<string>(user.payoutPhone || user.phone || '');
  const [payoutName, setPayoutName] = useState<string>(user.payoutName || '');
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [payoutSaving, setPayoutSaving] = useState<boolean>(false);

  // Change Password state
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSaving, setPwdSaving] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const mapTxStatus = (s: Transaction['status']): 'pending' | 'approved' | 'rejected' => {
    if (s === 'completed') return 'approved';
    if (s === 'rejected') return 'rejected';
    return 'pending';
  };

  const depositRecords = useMemo<UnifiedRecordItem[]>(() => {
    const list: UnifiedRecordItem[] = rechargeRequests.map((r) => ({
      id: r.id,
      kind: 'deposit',
      title: isRw
        ? `Kubitsa (${r.paymentMethod.toUpperCase()}: ${r.senderPhone})`
        : `Deposit (${r.paymentMethod.toUpperCase()}: ${r.senderPhone})`,
      subtitle: `${r.paymentMethod.toUpperCase()} · ${r.senderPhone}`,
      amount: r.amount,
      method: r.paymentMethod,
      reference: r.transactionId,
      status: r.status,
      reviewedBy: r.reviewedBy,
      reviewedAt: r.reviewedAt,
      timestamp: r.timestamp,
    }));

    const reqIds = new Set(list.map((r) => r.id));
    for (const tx of transactions) {
      if (tx.type !== 'deposit') continue;
      if (tx.requestId && reqIds.has(tx.requestId)) continue;
      list.push({
        id: tx.id,
        kind: 'deposit',
        title: tx.description,
        subtitle: 'Deposit',
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      });
    }
    return list;
  }, [rechargeRequests, transactions, isRw]);

  const withdrawRecords = useMemo<UnifiedRecordItem[]>(() => {
    const list: UnifiedRecordItem[] = withdrawRequests.map((w) => ({
      id: w.id,
      kind: 'withdraw',
      title: isRw
        ? `Kubikuza (${w.paymentMethod.toUpperCase()}: ${w.recipientPhone})`
        : `Withdraw (${w.paymentMethod.toUpperCase()}: ${w.recipientPhone})`,
      subtitle: `${w.paymentMethod.toUpperCase()} · ${w.recipientPhone}${w.recipientName ? ` · ${w.recipientName}` : ''}`,
      amount: w.amount,
      netAmount: w.netAmount,
      fee: w.fee,
      method: w.paymentMethod,
      reference: w.id,
      status: w.status,
      reviewedBy: w.reviewedBy,
      reviewedAt: w.reviewedAt,
      timestamp: w.timestamp,
    }));

    const reqIds = new Set(list.map((w) => w.id));
    for (const tx of transactions) {
      if (tx.type !== 'withdraw') continue;
      if (tx.requestId && reqIds.has(tx.requestId)) continue;
      list.push({
        id: tx.id,
        kind: 'withdraw',
        title: tx.description,
        subtitle: 'Withdraw',
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      });
    }
    return list;
  }, [withdrawRequests, transactions, isRw]);

  const allAccountRecords = useMemo<UnifiedRecordItem[]>(() => {
    const otherTxs: UnifiedRecordItem[] = transactions
      .filter((tx) => tx.type !== 'deposit' && tx.type !== 'withdraw')
      .map((tx) => ({
        id: tx.id,
        kind: 'other',
        title: tx.description,
        subtitle: tx.type.replace(/_/g, ' '),
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      }));

    return [...depositRecords, ...withdrawRecords, ...otherTxs];
  }, [depositRecords, withdrawRecords, transactions]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    if (!oldPassword.trim() || newPassword.trim().length < 4) {
      setPwdError(
        isRw
          ? 'Ijambo ry’ibanga rishya rigomba kugira byibuze inyuguti 4.'
          : 'New password must be at least 4 characters.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError(
        isRw ? 'Amagambo y’ibanga mashya ntabwo ahura.' : 'New passwords do not match.'
      );
      return;
    }

    setPwdSaving(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
        headers['x-user-token'] = userToken;
      }
      const res = await fetch('/api/user/change-password', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          userId: user.id,
          currentPassword: oldPassword,
          oldPassword,
          newPassword,
        }),
      });
      const isJson = (res.headers.get('content-type') || '').toLowerCase().includes('application/json');
      if (isJson) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setPwdError(
            data?.error || (isRw ? 'Ntibyakunze guhindura ijambo ry’ibanga.' : 'Password update failed.')
          );
          return;
        }
        setActiveModal(null);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast(
          isRw ? 'Ijambo ry’ibanga ryahinduwe neza!' : 'Password updated successfully!'
        );
        return;
      }
      throw new Error('STATIC_HOST_FALLBACK');
    } catch {
      try {
        const currentStored = JSON.parse(localStorage.getItem('tv_user') || 'null');
        const expectedPwd = currentStored?.password || user.password;
        if (expectedPwd && expectedPwd !== oldPassword.trim()) {
          setPwdError(
            isRw ? 'Ijambo ry’ibanga rya kera ntabwo ari ryo.' : 'Current password is incorrect.'
          );
          return;
        }
        const nextPwd = newPassword.trim();
        if (currentStored && currentStored.id === user.id) {
          localStorage.setItem('tv_user', JSON.stringify({ ...currentStored, password: nextPwd }));
        }
        const allStored = JSON.parse(localStorage.getItem('tv_all_users') || '[]');
        if (Array.isArray(allStored)) {
          localStorage.setItem(
            'tv_all_users',
            JSON.stringify(
              allStored.map((u: UserAccount) =>
                u.id === user.id || u.phone === user.phone ? { ...u, password: nextPwd } : u
              )
            )
          );
        }
        const savedRaw = JSON.parse(localStorage.getItem('lime_saved_accounts_v1') || '[]');
        if (Array.isArray(savedRaw)) {
          localStorage.setItem(
            'lime_saved_accounts_v1',
            JSON.stringify(
              savedRaw.map((acc: { phone?: string; password?: string; userSnapshot?: UserAccount }) =>
                acc.phone === user.phone
                  ? {
                      ...acc,
                      password: nextPwd,
                      userSnapshot: acc.userSnapshot
                        ? { ...acc.userSnapshot, password: nextPwd }
                        : acc.userSnapshot,
                    }
                  : acc
              )
            )
          );
        }
        setActiveModal(null);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast(
          isRw ? 'Ijambo ry’ibanga ryahinduwe neza!' : 'Password updated successfully!'
        );
      } catch {
        setPwdError(isRw ? 'Ikibazo cya interineti.' : 'Network error. Please retry.');
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const renderStatusMeta = (status: 'pending' | 'approved' | 'rejected') => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111827] text-white text-[11px] font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#4ade80]" />
          <span>Approved</span>
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
          <XCircle className="w-3.5 h-3.5" />
          <span>Rejected</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
        <Clock className="w-3.5 h-3.5" />
        <span>Pending</span>
      </span>
    );
  };

  const gridItems = [
    {
      label: isRw ? 'Ibyerekeye' : 'About us',
      icon: Info,
      onClick: onOpenAbout,
    },
    {
      label: isRw ? 'Ubufasha' : 'Customer Service',
      icon: Headphones,
      onClick: onOpenSupport,
    },
    {
      label: isRw ? 'Ibyakozwe' : 'Record',
      icon: ClipboardCheck,
      onClick: () => {
        setRecordTypeFilter('all');
        setRecordFilter('all');
        setActiveModal('account_records');
      },
    },
    {
      label: isRw ? 'Amategeko' : 'Regulation',
      icon: FileCheck2,
      onClick: () => setActiveModal('rules'),
    },
    {
      label: isRw ? 'Kuramo APP' : 'Download APP',
      icon: Download,
      onClick: () => setActiveModal('download_app'),
    },
    {
      label: isRw ? 'Konti MoMo' : 'Bind bank card',
      icon: CreditCard,
      onClick: () => {
        setPayoutMethod(user.payoutMethod || 'mtn');
        setPayoutPhone(user.payoutPhone || user.phone || '');
        setPayoutName(user.payoutName || '');
        setPayoutError(null);
        setActiveModal('bank_mgmt');
      },
    },
    {
      label: isRw ? 'Hindura Pwd' : 'Change Pwd',
      icon: Lock,
      onClick: () => {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwdError(null);
        setActiveModal('change_pwd');
      },
    },
    {
      label: isRw ? 'Akira Impano' : 'Redeem Gift',
      icon: Gift,
      onClick: () => onOpenGiftCode && onOpenGiftCode(),
    },
  ];

  return (
    <div className="min-h-screen bg-white pb-28 max-w-md mx-auto">
      <MemberTopBar
        language={language}
        isAdmin={isAdminAccount}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onOpenRecords={() => {
          setRecordTypeFilter('all');
          setRecordFilter('all');
          setActiveModal('account_records');
        }}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
      />

      {toastMsg && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 bg-[#111827] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Subtle Top Utility Strip */}
      <div className="px-5 pt-4 flex items-center justify-between text-xs text-[#6b7280] border-b border-[#f3f4f6] pb-3">
        <span className="font-mono font-semibold text-[#111827]">
          {user.phone} · VIP{user.vipLevel}
        </span>
        <div className="flex items-center gap-2">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              className="px-2.5 py-1 rounded-full bg-[#f9fafb] border border-[#e5e7eb] text-[#111827] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3 h-3" />
              <span>{isRw ? 'RW → EN' : 'EN → RW'}</span>
            </button>
          )}
          {isAdminAccount && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Clean 2-Column Account Balance & Cumulative Income */}
      <div className="px-5 pt-5 pb-6 grid grid-cols-2 gap-4">
        <div>
          <span className="font-mono text-2xl font-medium text-[#16a34a] block tabular-nums">
            RWF {user.balance.toLocaleString()}
          </span>
          <span className="text-sm text-[#6b7280] block mt-1">
            {isRw ? 'Amafaranga ufite' : 'Account Balance'}
          </span>
        </div>
        <div>
          <span className="font-mono text-2xl font-medium text-[#111827] block tabular-nums">
            RWF {user.totalIncome.toLocaleString()}
          </span>
          <span className="text-sm text-[#6b7280] block mt-1">
            {isRw ? 'Inyungu yose' : 'Cumulative income'}
          </span>
        </div>
      </div>

      {/* 2. Light 3-Icon Quick Action Card (Recharge | Withdraw | Record) */}
      <div className="px-4">
        <div className="rounded-2xl bg-[#f9fafb] border border-[#e5e7eb] py-4 px-2 grid grid-cols-3 text-center">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-[#f0fdf4] text-[#16a34a] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-semibold text-[#111827]">
              {isRw ? 'Kubitsa' : 'Recharge'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWithdraw}
            className="flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-[#f0fdf4] text-[#16a34a] flex items-center justify-center">
              <Banknote className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-semibold text-[#111827]">
              {isRw ? 'Kubikuza' : 'Withdraw'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRecordTypeFilter('all');
              setRecordFilter('all');
              setActiveModal('account_records');
            }}
            className="flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-[#f0fdf4] text-[#16a34a] flex items-center justify-center">
              <ReceiptText className="w-5 h-5" />
            </div>
            <span className="text-[13px] font-semibold text-[#111827]">
              {isRw ? 'Ibyakozwe' : 'Record'}
            </span>
          </button>
        </div>
      </div>

      {/* 3. Lime Bike Rider Task Center Banner */}
      <div className="px-4 mt-4">
        <div
          onClick={onNavigateToTasks}
          className="relative rounded-2xl overflow-hidden h-[138px] bg-[#111827] shadow-xs cursor-pointer group"
        >
          <img
            src={limeMineTaskBanner}
            alt="Lime Bike Task Center"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right group-hover:scale-[1.02] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/90 via-[#111827]/70 to-transparent p-4 flex flex-col justify-center items-start">
            <h2 className="font-display text-lg font-semibold text-white tracking-tight">
              {isRw ? 'Ikigo cy’Imirimo' : 'Task Center'}
            </h2>
            <p className="text-xs text-white/90 mt-1 max-w-[205px] leading-snug">
              {isRw
                ? 'Kora imirimo uhite ubona ibihembo byinshi'
                : 'Complete the task and earn high rewards'}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onNavigateToTasks) onNavigateToTasks();
              }}
              className="mt-3 px-9 py-1.5 rounded-full bg-[#16a34a] text-white text-xs font-bold shadow-xs hover:bg-[#15803d] active:scale-95 transition-all cursor-pointer"
            >
              {isRw ? 'Kora' : 'Go'}
            </button>
          </div>
        </div>
      </div>

      {/* 4. 4x2 Clean Minimalist Icon Grid */}
      <div className="px-4 mt-7 grid grid-cols-4 gap-y-6 gap-x-2 text-center">
        {gridItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="flex flex-col items-center justify-start gap-2 cursor-pointer active:scale-95 transition-transform"
            >
              <Icon className="w-6 h-6 text-[#111827] stroke-[1.7]" />
              <span className="text-[13px] font-medium text-[#374151] leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5. Bottom Log out Row */}
      <div className="px-5 mt-9">
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-3.5 border-t border-[#f1f5f9] flex items-center justify-between text-[#111827] hover:text-[#374151] cursor-pointer"
        >
          <span className="text-[15px] font-medium">
            {isRw ? 'Sohoka muri konti' : 'Log out of account'}
          </span>
          <ChevronRight className="w-5 h-5 text-[#9ca3af]" />
        </button>
      </div>

      {/* MODAL: Account Records */}
      {activeModal === 'account_records' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#e5e7eb] flex items-center justify-between bg-[#111827] text-white">
              <h3 className="font-display font-bold text-base">
                {isRw ? 'Ibyakozwe (Record)' : 'Account Record'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 pt-3 space-y-2">
              <div className="flex items-center gap-1 p-1 bg-[#f9fafb] border border-[#e5e7eb] rounded-xl">
                {(
                  [
                    { key: 'all', label: isRw ? 'Byose' : 'All' },
                    { key: 'deposit', label: `Deposit (${depositRecords.length})` },
                    { key: 'withdraw', label: `Withdraw (${withdrawRecords.length})` },
                    { key: 'other', label: isRw ? 'Ibindi' : 'Other' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRecordTypeFilter(tab.key)}
                    className={`flex-1 py-1.5 px-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      recordTypeFilter === tab.key
                        ? 'bg-[#16a34a] text-white'
                        : 'text-[#4b5563]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#f9fafb] border border-[#e5e7eb] rounded-xl">
                {(
                  [
                    { key: 'all', label: isRw ? 'Byose' : 'All' },
                    { key: 'pending', label: 'Pending' },
                    { key: 'approved', label: 'Approved' },
                    { key: 'rejected', label: 'Rejected' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRecordFilter(tab.key)}
                    className={`flex-1 py-1.5 px-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      recordFilter === tab.key
                        ? 'bg-white text-[#16a34a] shadow-2xs'
                        : 'text-[#6b7280]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {(() => {
                const visibleItems = allAccountRecords.filter(
                  (item) =>
                    (recordTypeFilter === 'all' || item.kind === recordTypeFilter) &&
                    (recordFilter === 'all' || item.status === recordFilter)
                );
                if (visibleItems.length === 0) {
                  return (
                    <div className="py-12 text-center text-[#6b7280] text-sm">
                      {isRw ? 'Nta byakozwe biri muri iki cyiciro.' : 'No records found.'}
                    </div>
                  );
                }
                return visibleItems.map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="p-3.5 rounded-2xl border border-[#e5e7eb] bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111827] truncate">
                        {item.title}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#16a34a] shrink-0 tabular-nums">
                        {item.kind === 'withdraw'
                          ? `-${Math.abs(item.amount).toLocaleString()}`
                          : `+${item.amount.toLocaleString()}`}{' '}
                        RWF
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {renderStatusMeta(item.status)}
                      <span className="text-[11px] font-mono text-[#6b7280]">
                        {item.reviewedAt || item.timestamp}
                      </span>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Regulation */}
      {activeModal === 'rules' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#e5e7eb] flex items-center justify-between bg-[#111827] text-white">
              <h3 className="font-display font-bold text-base">
                {isRw ? 'Amategeko ya Lime Bike' : 'Lime Bike Regulation'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-sm text-[#374151] leading-relaxed">
              <p>
                <strong>1. {isRw ? 'Gutangira & Kubitsa:' : 'Starter & Recharge:'}</strong>{' '}
                {isRw
                  ? 'Kubitsa bitangira kuri RWF 1,000. Ushobora gutangirira kuri VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/munsi · iminsi 40) kugeza kuri VIP10.'
                  : 'Minimum deposit is RWF 1,000. Start from VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/day · 40 days) up to VIP10.'}
              </p>
              <p>
                <strong>2. {isRw ? 'Impano:' : 'Bonuses:'}</strong>{' '}
                {isRw
                  ? 'Impano yo kwiyandikisha ni RWF 2,000; Daily Check-in ni RWF 100 buri munsi.'
                  : 'Welcome bonus is RWF 2,000 and daily check-in bonus is RWF 100.'}
              </p>
              <p>
                <strong>3. {isRw ? 'Inyungu ya buri munsi:' : 'Daily Return:'}</strong>{' '}
                {isRw
                  ? 'Inyungu ya buri munsi yinjira buri masaha 24 kandi ushobora kugura ibikoresho byinshi bya Lime Bike icyarimwe.'
                  : 'Daily returns credit automatically every 24 hours. Multiple Lime Bike units can be owned simultaneously.'}
              </p>
              <p>
                <strong>4. {isRw ? 'Kubikuza & Itsinda:' : 'Withdrawals & Team:'}</strong>{' '}
                {isRw
                  ? 'Kubikuza bitangira kuri RWF 1,000 kugeza kuri 5,000,000 (ikiguzi 10%) 24/7. Komisiyo y’itsinda ni 38% (L1), 2% (L2), 1% (L3).'
                  : 'Minimum withdrawal RWF 1,000 up to RWF 5,000,000 (10% fee) 24/7. Team commission: 38% L1, 2% L2, 1% L3.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Bind Bank Card */}
      {activeModal === 'bank_mgmt' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#e5e7eb] flex items-center justify-between bg-[#111827] text-white">
              <h3 className="font-display font-bold text-base">
                {isRw ? 'Konti ya MoMo (Bind bank card)' : 'Bind bank card'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPayoutError(null);
                let cleanPhone = payoutPhone.trim().replace(/[\s\-()]+/g, '');
                if (cleanPhone.startsWith('+250')) cleanPhone = '0' + cleanPhone.slice(4);
                else if (cleanPhone.startsWith('250') && cleanPhone.length >= 12)
                  cleanPhone = '0' + cleanPhone.slice(3);
                else if (cleanPhone.length === 9 && cleanPhone.startsWith('7'))
                  cleanPhone = '0' + cleanPhone;

                if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
                  setPayoutError(
                    isRw
                      ? 'Shyiramo numero ya MoMo / Airtel nyayo (078XXXXXXX).'
                      : 'Please enter a valid 10-digit Mobile Money number.'
                  );
                  return;
                }
                if (payoutName.trim().length < 2) {
                  setPayoutError(
                    isRw ? 'Shyiramo amazina ya nyir’iyi numero.' : 'Please enter holder name.'
                  );
                  return;
                }
                setPayoutSaving(true);
                const ok = onSavePayoutAccount
                  ? await onSavePayoutAccount(payoutMethod, cleanPhone, payoutName.trim())
                  : true;
                setPayoutSaving(false);
                if (ok) {
                  setActiveModal(null);
                  showToast(
                    isRw
                      ? `Konti yawe (${cleanPhone}) yabitswe neza!`
                      : `Bank card (${cleanPhone}) bound successfully!`
                  );
                } else {
                  setPayoutError(isRw ? 'Ntibyakunze kubika konti.' : 'Failed to save card.');
                }
              }}
              className="p-5 overflow-y-auto space-y-4"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPayoutMethod('mtn')}
                  className={`py-3 rounded-xl border text-xs font-bold cursor-pointer ${
                    payoutMethod === 'mtn'
                      ? 'border-[#16a34a] bg-[#16a34a] text-white'
                      : 'border-[#d1d5db] bg-white text-[#374151]'
                  }`}
                >
                  MTN MoMo (078/079)
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMethod('airtel')}
                  className={`py-3 rounded-xl border text-xs font-bold cursor-pointer ${
                    payoutMethod === 'airtel'
                      ? 'border-[#16a34a] bg-[#16a34a] text-white'
                      : 'border-[#d1d5db] bg-white text-[#374151]'
                  }`}
                >
                  Airtel Money (072/073)
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {isRw ? 'Numero yakiriraho amafaranga' : 'Receiving phone number'}
                </label>
                <input
                  type="tel"
                  value={payoutPhone}
                  onChange={(e) => setPayoutPhone(e.target.value)}
                  placeholder="078XXXXXXX"
                  className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm font-mono text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {isRw ? "Amazina ya nyir'iyi numero" : 'Account holder name'}
                </label>
                <input
                  type="text"
                  value={payoutName}
                  onChange={(e) => setPayoutName(e.target.value)}
                  placeholder={isRw ? 'Urugero: Jean Claude Mugabo' : 'e.g. Jean Claude Mugabo'}
                  className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              {payoutError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                  {payoutError}
                </div>
              )}

              <button
                type="submit"
                disabled={payoutSaving}
                className="w-full py-3.5 rounded-xl bg-[#16a34a] text-white font-bold text-sm hover:bg-[#15803d] cursor-pointer disabled:opacity-60"
              >
                {payoutSaving
                  ? isRw
                    ? 'Birabikwa...'
                    : 'Saving...'
                  : isRw
                    ? 'Bika Konti'
                    : 'Save Card'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Change Password */}
      {activeModal === 'change_pwd' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#e5e7eb] flex items-center justify-between bg-[#111827] text-white">
              <h3 className="font-display font-bold text-base">
                {isRw ? 'Hindura Ijambo ry’Ibanga' : 'Change Password'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {isRw ? 'Ijambo ry’ibanga risanzwe' : 'Current Password'}
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {isRw ? 'Ijambo ry’ibanga rishya' : 'New Password'}
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827] mb-1">
                  {isRw ? 'Ongera wandike iryo jambo' : 'Confirm New Password'}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              {pwdError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                  {pwdError}
                </div>
              )}

              <button
                type="submit"
                disabled={pwdSaving}
                className="w-full py-3.5 rounded-xl bg-[#16a34a] text-white font-bold text-sm hover:bg-[#15803d] cursor-pointer disabled:opacity-60"
              >
                {pwdSaving
                  ? isRw
                    ? 'Birabikwa...'
                    : 'Updating...'
                  : isRw
                    ? 'Emeza Guhindura'
                    : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Download APP */}
      {activeModal === 'download_app' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#111827]">
                {isRw ? 'Kuramo Lime Bike APP' : 'Download Lime Bike APP'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-center text-[#111827] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4b5563] leading-relaxed">
              {isRw
                ? 'Kanda akamenyetso ka browser (Menu ⋮ cyangwa Share) maze uhitemo "Add to Home screen" cyangwa "Install App" kugira ngo Lime Bike ijye muri telefone yawe nk’ikoranabuhanga ryihuse.'
                : 'Tap your browser menu (⋮ or Share) and choose "Add to Home screen" or "Install App" to install the official Lime Bike web app directly on your phone.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-3 rounded-xl bg-[#16a34a] text-white font-bold text-sm cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
