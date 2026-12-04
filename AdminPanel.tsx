import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
  Users,
  Layers,
  Settings,
  Tag,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Search,
  PlusCircle,
  Copy,
  Check,
  Trash2,
  Sparkles,
  Save,
  LogOut,
  Gift,
  RefreshCw,
  Database,
  Upload,
  AlertTriangle,
  Download,
} from 'lucide-react';
import {
  UserAccount,
  RechargeRequest,
  WithdrawRequest,
  VIPProduct,
  AdminSettings,
  RedemptionCode,
  InvestmentRecord,
  Transaction,
  DatabaseBackupPayload,
  Language,
} from '../types';

interface AdminPanelProps {
  adminUser: UserAccount;
  adminToken?: string | null;
  userToken?: string | null;
  allUsers: UserAccount[];
  investments?: InvestmentRecord[];
  transactions?: Transaction[];
  rechargeRequests: RechargeRequest[];
  withdrawRequests: WithdrawRequest[];
  products: VIPProduct[];
  adminSettings: AdminSettings;
  redemptionCodes: RedemptionCode[];
  onAddRedemptionCode: (newCode: RedemptionCode) => void;
  onToggleRedemptionCode: (codeId: string) => void;
  onDeleteRedemptionCode: (codeId: string) => void;
  onApproveRecharge: (requestId: string) => void;
  onRejectRecharge: (requestId: string) => void;
  onApproveWithdraw: (requestId: string) => void;
  onRejectWithdraw: (requestId: string) => void;
  onManualCreditUser: (userId: string, amount: number) => void;
  onUpdateUserVip: (userId: string, newVip: number) => void;
  onToggleUserBan: (userId: string) => void;
  onUpdateSettings: (newSettings: Partial<AdminSettings>) => void;
  onUpdateProductDailyIncome: (productId: string, newDaily: number) => void;
  onRefreshAdmin?: () => Promise<void> | void;
  onImportBackupState?: (backup: DatabaseBackupPayload) => Promise<{ importedUsers: number } | void>;
  onClearAllRecords?: () => Promise<void> | void;
  onResetAllAccounts?: () => Promise<void> | void;
  onExitAdmin: () => void;
  onLogout: () => void;
  language: Language;
}

type AdminTab =
  | 'overview'
  | 'recharges'
  | 'withdrawals'
  | 'users'
  | 'vips'
  | 'giftcodes'
  | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminToken,
  userToken,
  allUsers,
  investments = [],
  transactions = [],
  rechargeRequests,
  withdrawRequests,
  products,
  adminSettings,
  redemptionCodes,
  onAddRedemptionCode,
  onToggleRedemptionCode,
  onDeleteRedemptionCode,
  onApproveRecharge,
  onRejectRecharge,
  onApproveWithdraw,
  onRejectWithdraw,
  onManualCreditUser,
  onUpdateUserVip,
  onToggleUserBan,
  onUpdateSettings,
  onUpdateProductDailyIncome,
  onRefreshAdmin,
  onImportBackupState,
  onClearAllRecords,
  onResetAllAccounts,
  onExitAdmin,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [rechargeFilter, setRechargeFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [withdrawFilter, setWithdrawFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [isBackupBusy, setIsBackupBusy] = useState<boolean>(false);
  const [confirmClearRecords, setConfirmClearRecords] = useState<boolean>(false);
  const [isClearingRecords, setIsClearingRecords] = useState<boolean>(false);
  const [clearRecordsMsg, setClearRecordsMsg] = useState<string | null>(null);
  const [confirmResetStep, setConfirmResetStep] = useState<boolean>(false);
  const [isResettingAccounts, setIsResettingAccounts] = useState<boolean>(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);

  // Gift Codes state
  const [newCodeName, setNewCodeName] = useState<string>('');
  const [newCodeAmount, setNewCodeAmount] = useState<string>('2000');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState<string>('100');
  const [newCodeDescRw, setNewCodeDescRw] = useState<string>('');
  const [codeSuccessMsg, setCodeSuccessMsg] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Settings state (MTN & Airtel payment numbers)
  const [mtnNumberInput, setMtnNumberInput] = useState<string>(adminSettings.mtnNumber);
  const [airtelNumberInput, setAirtelNumberInput] = useState<string>(adminSettings.airtelNumber);
  const [broadcastInput, setBroadcastInput] = useState<string>(adminSettings.broadcastMessage);
  const [minDepositInput, setMinDepositInput] = useState<string>(adminSettings.minDeposit.toString());
  const [minWithdrawInput, setMinWithdrawInput] = useState<string>(adminSettings.minWithdrawal.toString());
  const [withdrawFeeInput, setWithdrawFeeInput] = useState<string>(
    String(adminSettings.withdrawalFeePercent ?? 10)
  );
  const [telegramGroupInput, setTelegramGroupInput] = useState<string>(
    adminSettings.telegramGroup || 'https://t.me/lime_bikegroup'
  );
  const [telegramChannelInput, setTelegramChannelInput] = useState<string>(
    adminSettings.telegramChannel || 'https://t.me/lime_bike_channel'
  );
  const [telegramSupportInput, setTelegramSupportInput] = useState<string>(
    adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'
  );
  const [settingsSaved, setSettingsSaved] = useState<boolean>(false);

  const [confirmClearTabRecords, setConfirmClearTabRecords] = useState<'recharges' | 'withdrawals' | null>(null);
  const [deleteCodeConfirmId, setDeleteCodeConfirmId] = useState<string | null>(null);
  const [vipDailyInputs, setVipDailyInputs] = useState<Record<string, string>>({});
  const [savedVipId, setSavedVipId] = useState<string | null>(null);

  // User search
  const [searchUser, setSearchUser] = useState<string>('');
  const [creditAmountInput, setCreditAmountInput] = useState<Record<string, string>>({});
  const [copiedZipLink, setCopiedZipLink] = useState<boolean>(false);

  const handleManualRefresh = async () => {
    if (!onRefreshAdmin) return;
    setIsRefreshing(true);
    try {
      await onRefreshAdmin();
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  const handleDownloadBackupJson = async () => {
    setIsBackupBusy(true);
    setBackupStatus(null);
    try {
      let backupObj: DatabaseBackupPayload = {
        exportedAt: new Date().toISOString(),
        users: allUsers,
        investments,
        transactions,
        recharges: rechargeRequests,
        withdrawals: withdrawRequests,
        redemptionCodes,
        settings: adminSettings,
      };
      const headers: Record<string, string> = {};
      if (adminToken) headers['x-admin-token'] = adminToken;
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
        headers['x-user-token'] = userToken;
      }
      if (adminToken || userToken) {
        const res = await fetch('/api/admin/backup-json', { headers }).catch(() => null);
        if (res && res.ok) {
          backupObj = (await res.json()) as DatabaseBackupPayload;
        }
      }
      const blob = new Blob([JSON.stringify(backupObj, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lime-bike-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupStatus(
        isRw
          ? `Backup yabitswe neza (${backupObj.users.length} abakoresha, ${(backupObj.investments || []).length} VIPs)!`
          : `Downloaded backup (${backupObj.users.length} users, ${(backupObj.investments || []).length} VIPs)!`
      );
    } catch (err) {
      setBackupStatus(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kubika backup.'
            : 'Failed to download backup.'
      );
    } finally {
      setIsBackupBusy(false);
    }
  };

  const handleRestoreBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportBackupState) return;
    setIsBackupBusy(true);
    setBackupStatus(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DatabaseBackupPayload;
      if (!parsed || !Array.isArray(parsed.users)) {
        throw new Error(
          isRw ? 'Dosiye ya backup ntabwo yuzuye.' : 'Invalid backup JSON file format.'
        );
      }
      const imported = await onImportBackupState(parsed);
      setBackupStatus(
        isRw
          ? `Amakuru yagaruwe neza (${parsed.users.length} abakoresha, ${imported?.importedUsers ?? 0} bashya bongeweho)!`
          : `Restored from backup (${parsed.users.length} users, ${imported?.importedUsers ?? 0} added)!`
      );
    } catch (err) {
      setBackupStatus(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kugarura dosiye ya backup.'
            : 'Backup restore failed.'
      );
    } finally {
      setIsBackupBusy(false);
    }
  };

  const pendingRecharges = rechargeRequests.filter((r) => r.status === 'pending');
  const approvedRecharges = rechargeRequests.filter((r) => r.status === 'approved');
  const rejectedRecharges = rechargeRequests.filter((r) => r.status === 'rejected');
  const visibleRecharges = (
    rechargeFilter === 'all'
      ? [...pendingRecharges, ...approvedRecharges, ...rejectedRecharges]
      : rechargeRequests.filter((r) => r.status === rechargeFilter)
  );

  const pendingWithdrawals = withdrawRequests.filter((w) => w.status === 'pending');
  const approvedWithdrawals = withdrawRequests.filter((w) => w.status === 'approved');
  const rejectedWithdrawals = withdrawRequests.filter((w) => w.status === 'rejected');
  const visibleWithdrawals = (
    withdrawFilter === 'all'
      ? [...pendingWithdrawals, ...approvedWithdrawals, ...rejectedWithdrawals]
      : withdrawRequests.filter((w) => w.status === withdrawFilter)
  );

  const totalRechargeVol = approvedRecharges.reduce((a, b) => a + b.amount, 0);
  const totalWithdrawVol = approvedWithdrawals.reduce((a, b) => a + b.amount, 0);

  const handleCreateCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newCodeName.trim().toUpperCase();
    const parsedAmount = parseInt(newCodeAmount, 10);
    const parsedMaxUses = parseInt(newCodeMaxUses, 10);

    if (!cleanCode || isNaN(parsedAmount) || parsedAmount <= 0) return;

    const newCode: RedemptionCode = {
      id: `code-${Date.now()}`,
      code: cleanCode,
      amount: parsedAmount,
      maxUses: parsedMaxUses > 0 ? parsedMaxUses : undefined,
      usedCount: 0,
      isActive: true,
      descriptionRw: newCodeDescRw.trim() || "Kode y'impano y'ubuyobozi bwa Lime Bike",
      descriptionEn: 'Official Lime Bike gift code',
      createdAt: new Date().toISOString().split('T')[0],
    };

    onAddRedemptionCode(newCode);
    setCodeSuccessMsg(
      isRw ? `Kode "${cleanCode}" yashyizweho neza!` : `Code "${cleanCode}" created successfully!`
    );
    setNewCodeName('');
    setTimeout(() => setCodeSuccessMsg(null), 4000);
  };

  const handleGenerateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = 'LIME-';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewCodeName(result);
  };

  const handleCopyCode = async (codeStr: string, id: string) => {
    try {
      await navigator.clipboard.writeText(codeStr);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = codeStr;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(textarea);
    }
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedFee = Number(withdrawFeeInput);
    onUpdateSettings({
      mtnNumber: mtnNumberInput.trim(),
      airtelNumber: airtelNumberInput.trim(),
      broadcastMessage: broadcastInput.trim(),
      minDeposit: parseInt(minDepositInput, 10) || 1000,
      minWithdrawal: parseInt(minWithdrawInput, 10) || 1000,
      withdrawalFeePercent: !Number.isNaN(parsedFee) ? Math.min(100, Math.max(0, parsedFee)) : 10,
      telegramGroup: telegramGroupInput.trim() || 'https://t.me/lime_bikegroup',
      telegramChannel: telegramChannelInput.trim() || 'https://t.me/lime_bike_channel',
      telegramSupport: telegramSupportInput.trim() || 'https://t.me/Lime_bike_supports',
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  const buildExportUrl = (type: 'full' | 'dist' | 'netlify') => {
    const params = new URLSearchParams({ type });
    if (adminToken) params.set('adminToken', adminToken);
    if (userToken) params.set('token', userToken);
    return `/api/admin/export-zip?${params.toString()}`;
  };

  const handleDownloadExportZip = async (type: 'full' | 'dist' | 'netlify', filename: string) => {
    const url = buildExportUrl(type);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleCopyExportLink = async (type: 'full' | 'dist' | 'netlify') => {
    const fullUrl = `${window.location.origin}${buildExportUrl(type)}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(textarea);
    }
    setCopiedZipLink(true);
    setTimeout(() => setCopiedZipLink(false), 2500);
  };

  const filteredUsers = allUsers.filter((u) => {
    const q = searchUser.trim().toLowerCase();
    if (!q) return true;
    return (
      u.phone.toLowerCase().includes(q) ||
      (u.referralCode || '').toLowerCase().includes(q) ||
      (u.referredBy || '').toLowerCase().includes(q) ||
      (u.payoutPhone || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#111827] pb-20 font-['Plus_Jakarta_Sans',sans-serif] font-bold">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5e7eb] px-4 py-3.5 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#15803d] to-[#22c55e] text-white flex items-center justify-center font-black shadow-lg shadow-emerald-700/20 border border-[#bbf7d0]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-['Outfit'] font-black text-[#111827] text-lg sm:text-xl leading-tight">
                Lime Bike Admin Console
              </h1>
              <p className="text-xs font-extrabold text-[#4b5563]">
                {isRw ? "Ibiro Bikuru by'Ubuyobozi bwa Lime Bike" : 'Lime Bike Official Management Console'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefreshAdmin && (
              <button
                type="button"
                onClick={handleManualRefresh}
                className="px-3 py-2 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] text-[#15803d] border border-[#bbf7d0] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                title={isRw ? 'Vugurura amakuru' : 'Refresh Live Data'}
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isRw ? 'Vugurura' : 'Refresh'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-3.5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-black uppercase tracking-wider shadow-md transition-colors cursor-pointer"
            >
              {isRw ? 'Subira muri App' : 'Exit to App'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'overview' as AdminTab, label: isRw ? 'Inshamake' : 'Overview', icon: TrendingUp, badge: null as number | null },
            {
              id: 'recharges' as AdminTab,
              label: isRw ? 'Kubitsa (Deposits)' : 'Deposits',
              icon: ArrowDownToLine,
              badge: pendingRecharges.length > 0 ? pendingRecharges.length : null,
            },
            {
              id: 'withdrawals' as AdminTab,
              label: isRw ? 'Kubikuza (Withdrawals)' : 'Withdrawals',
              icon: ArrowUpFromLine,
              badge: pendingWithdrawals.length > 0 ? pendingWithdrawals.length : null,
            },
            {
              id: 'users' as AdminTab,
              label: isRw ? 'Abakoresha' : 'Users',
              icon: Users,
              badge: allUsers.length,
            },
            { id: 'vips' as AdminTab, label: isRw ? 'VIPs Tasks' : 'VIP Tasks', icon: Layers, badge: null as number | null },
            {
              id: 'giftcodes' as AdminTab,
              label: isRw ? "Kode z'Impano" : 'Gift Codes',
              icon: Tag,
              badge: redemptionCodes.filter((c) => c.isActive).length > 0 ? redemptionCodes.filter((c) => c.isActive).length : null,
            },
            { id: 'settings' as AdminTab, label: isRw ? 'Ibyicaro & Numero' : 'Settings', icon: Settings, badge: null as number | null },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = adminTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAdminTab(tab.id);
                  if (onRefreshAdmin && (tab.id === 'overview' || tab.id === 'users' || tab.id === 'recharges' || tab.id === 'withdrawals')) {
                    void onRefreshAdmin();
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-black whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#16a34a] text-white border-[#15803d] shadow-md shadow-emerald-700/20'
                    : 'bg-white text-[#374151] hover:bg-[#f0fdf4] border-[#e5e7eb]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== null && (
                  <span
                    className={`ml-1 px-2 py-0.5 rounded-full text-xs font-black ${
                      isActive ? 'bg-white text-[#16a34a]' : 'bg-[#16a34a] text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {adminTab === 'overview' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-1">
                <span className="text-xs text-[#4b5563] uppercase font-black block">
                  {isRw ? 'Amafaranga Yinjiye (Deposits)' : 'Total Deposits'}
                </span>
                <span className="font-mono font-black text-xl text-[#16a34a] tabular-nums">
                  RWF {totalRechargeVol.toLocaleString()}
                </span>
              </div>
              <div className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-1">
                <span className="text-xs text-[#4b5563] uppercase font-black block">
                  {isRw ? 'Ayasohotse (Withdrawals)' : 'Total Withdrawals'}
                </span>
                <span className="font-mono font-black text-xl text-[#111827] tabular-nums">
                  RWF {totalWithdrawVol.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdminTab('users')}
                className="p-4 rounded-3xl bg-white border border-[#e5e7eb] hover:border-[#16a34a] shadow-sm space-y-1 text-left cursor-pointer transition-colors"
              >
                <span className="text-xs text-[#4b5563] uppercase font-black block">
                  {isRw ? 'Abanyamuryango Bose' : 'Total Registered'}
                </span>
                <span className="font-mono font-black text-xl text-[#111827] tabular-nums">
                  {allUsers.length} {isRw ? 'abantu' : 'users'}
                </span>
              </button>
              <div className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-1">
                <span className="text-xs text-[#4b5563] uppercase font-black block">
                  {isRw ? 'Kode Zikora Ubu' : 'Active Gift Codes'}
                </span>
                <span className="font-mono font-black text-xl text-[#16a34a] tabular-nums">
                  {redemptionCodes.filter((c) => c.isActive).length} {isRw ? 'kode' : 'codes'}
                </span>
              </div>
            </div>

            {/* Active Payment Gateway Display Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-[#15803d] to-[#22c55e] text-white border border-[#bbf7d0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div>
                <span className="text-xs font-black uppercase text-[#16a34a] bg-white px-3 py-1 rounded-full">
                  {isRw ? 'Numero za MoMo & Airtel Zikora Ubu' : 'Live Deposit Gateway Accounts'}
                </span>
                <div className="flex flex-wrap items-center gap-5 mt-3">
                  <div>
                    <span className="text-xs text-white/90 block font-extrabold">MTN MoMo:</span>
                    <span className="font-mono font-black text-lg text-white tabular-nums">
                      {adminSettings.mtnNumber}
                    </span>
                  </div>
                  <div className="w-px h-9 bg-white/30 hidden sm:block" />
                  <div>
                    <span className="text-xs text-white/90 block font-extrabold">Airtel Money:</span>
                    <span className="font-mono font-black text-lg text-white tabular-nums">
                      {adminSettings.airtelNumber}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdminTab('settings')}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#f0fdf4] text-[#16a34a] text-xs font-black self-start sm:self-center transition-colors cursor-pointer"
              >
                {isRw ? 'Hindura Numero' : 'Edit Numbers'}
              </button>
            </div>

            {/* Latest Registered Members Preview */}
            <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#16a34a]" />
                  <span className="text-sm font-black uppercase text-[#111827] tracking-wider">
                    {isRw ? 'Abiyandikishije Vuba' : 'Latest Registered Members'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminTab('users')}
                  className="text-xs font-black text-[#16a34a] hover:underline cursor-pointer"
                >
                  {isRw ? `Reba Bose (${allUsers.length})` : `View All (${allUsers.length})`}
                </button>
              </div>
              <div className="space-y-2">
                {allUsers.slice(0, 5).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#f8fafc] border border-[#e5e7eb]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-sm text-[#111827]">{u.phone}</span>
                        <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-[#16a34a] text-white">
                          VIP {u.vipLevel}
                        </span>
                        {u.isAdmin && (
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-[#111827] text-white">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-[#4b5563] mt-0.5 truncate">
                        Ref: {u.referralCode}
                        {u.referredBy ? ` · Invited by: ${u.referredBy}` : ''}
                        {u.createdAt ? ` · ${u.createdAt}` : ''}
                      </p>
                    </div>
                    <span className="font-mono font-black text-sm text-[#16a34a] shrink-0 tabular-nums">
                      RWF {u.balance.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Server Persistent Database & JSON Backup Banner (No Firebase) */}
            <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Database className="w-5 h-5 text-[#16a34a]" />
                  <span className="text-sm font-black uppercase text-[#111827] tracking-wider">
                    {isRw ? 'Server Database & Backup (JSON)' : 'Server Database & JSON Backup'}
                  </span>
                  <span className="text-xs font-black bg-[#f0fdf4] text-[#15803d] px-2.5 py-0.5 rounded-full border border-[#bbf7d0]">
                    {allUsers.length} {isRw ? 'Abakoresha babitswe' : 'Registered Users'}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#4b5563] leading-relaxed">
                  {isRw
                    ? 'Abantu bose biyandikishije, amafaranga yabo, kubitsa no kubikuza bibikwa ako kanya kuri server ya Lime Bike. Ushobora no kubika cyangwa kugarura backup ya JSON.'
                    : 'All registered members, balances, deposits, withdrawals, and VIPs are saved automatically on the Lime Bike server. Download or restore a JSON backup anytime.'}
                </p>
                {backupStatus && (
                  <p className="text-xs font-black text-[#16a34a] pt-1 break-words">{backupStatus}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onImportBackupState && (
                  <label className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#f0fdf4] border-2 border-[#16a34a] text-[#16a34a] font-black text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-4 h-4" />
                    <span>{isRw ? 'Garura JSON' : 'Restore JSON'}</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      disabled={isBackupBusy}
                      onChange={handleRestoreBackupFile}
                      className="hidden"
                    />
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => void handleDownloadBackupJson()}
                  disabled={isBackupBusy}
                  className="px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs uppercase tracking-wider transition-colors shrink-0 disabled:opacity-60 cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isBackupBusy
                      ? isRw
                        ? 'Birakorwa...'
                        : 'Working...'
                      : isRw
                        ? 'Bika Backup (.json)'
                        : 'Backup (.json)'}
                  </span>
                </button>
              </div>
            </div>

            {/* Clear All Deposit / Withdraw / Transaction Records */}
            {onClearAllRecords && (
              <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-[#16a34a]" />
                    <span className="text-sm font-black uppercase text-[#111827] tracking-wider">
                      {isRw ? 'Siba Records Zose (Deposit & Withdraw)' : 'Clear All Transaction Records'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#4b5563] leading-relaxed">
                    {isRw
                      ? 'Siba records zose zo kubitsa (Deposits), kubikuza (Withdrawals) n’ibyakozwe muri Mine kugira ngo habe isuku (Abakoresha baraguma).'
                      : 'Clear all deposit, withdrawal, and account history records cleanly while preserving member accounts.'}
                  </p>
                  {clearRecordsMsg && (
                    <p className="text-xs font-black text-[#16a34a] pt-1">{clearRecordsMsg}</p>
                  )}
                </div>

                {!confirmClearRecords ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearRecords(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] border border-[#16a34a] text-[#15803d] font-black text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                  >
                    {isRw ? 'Siba Records' : 'Clear Records'}
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmClearRecords(false)}
                      disabled={isClearingRecords}
                      className="px-3 py-2 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#374151] font-black text-xs cursor-pointer"
                    >
                      {isRw ? 'Hagarika' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      disabled={isClearingRecords}
                      onClick={async () => {
                        setIsClearingRecords(true);
                        try {
                          await onClearAllRecords();
                          setConfirmClearRecords(false);
                          setClearRecordsMsg(
                            isRw
                              ? 'Records zose zasibwe! Ubu harimo isuku.'
                              : 'All deposit & withdrawal records cleared cleanly.'
                          );
                          setTimeout(() => setClearRecordsMsg(null), 5000);
                        } finally {
                          setIsClearingRecords(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs uppercase tracking-wider transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {isClearingRecords
                        ? isRw
                          ? 'Biri gusibwa...'
                          : 'Clearing...'
                        : isRw
                          ? 'Emeza Gusiba'
                          : 'Confirm Clear'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Fresh Reset / Siba Konti Zose */}
            {onResetAllAccounts && (
              <div className="p-5 rounded-3xl bg-rose-50 border border-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    <span className="text-sm font-black uppercase text-rose-800 tracking-wider">
                      {isRw ? 'Tangiza Website Bundi Bushya (Fresh Reset)' : 'Wipe All Member Accounts'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-rose-700 leading-relaxed">
                    {isRw
                      ? 'Siba konti zose zabiyandikishije, ubusabe bwo kubitsa/kubikuza n’ibikorwa byose kugira ngo website itangire bundi bushya (Konti ya Admin yo irasigara).'
                      : 'Delete all registered member accounts, deposits, withdrawals, and investments to start fresh (Admin account is preserved).'}
                  </p>
                  {resetSuccessMsg && (
                    <p className="text-xs font-black text-rose-700 pt-1">{resetSuccessMsg}</p>
                  )}
                </div>

                {!confirmResetStep ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetStep(true)}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                  >
                    {isRw ? 'Siba Konti Zose' : 'Reset All Accounts'}
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(false)}
                      disabled={isResettingAccounts}
                      className="px-3 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 font-black text-xs cursor-pointer"
                    >
                      {isRw ? 'Hagarika' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      disabled={isResettingAccounts}
                      onClick={async () => {
                        setIsResettingAccounts(true);
                        try {
                          await onResetAllAccounts();
                          setConfirmResetStep(false);
                          setResetSuccessMsg(
                            isRw
                              ? 'Konti zose zasibwe! Website yatangiye bundi bushya.'
                              : 'All member accounts wiped! Website is now fresh.'
                          );
                          setTimeout(() => setResetSuccessMsg(null), 5000);
                        } finally {
                          setIsResettingAccounts(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-black text-xs uppercase tracking-wider transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {isResettingAccounts
                        ? isRw
                          ? 'Biri gusibwa...'
                          : 'Wiping...'
                        : isRw
                          ? 'Emeza Gusiba'
                          : 'Confirm Wipe'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Export / Download Publish-Ready ZIP */}
            <div className="p-5 rounded-3xl bg-white border-2 border-[#16a34a] space-y-3 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#111827]">
                  <Download className="w-5 h-5 text-[#16a34a]" />
                  <h4 className="font-['Outfit'] font-black text-base uppercase">
                    {isRw ? 'Kuramo ZIP yo Gukora Publish Ahandi' : 'Download Publish-Ready Business ZIP'}
                  </h4>
                </div>
                <p className="text-xs font-bold text-[#4b5563]">
                  {isRw
                    ? 'Kuramo code yose yiteguye gukora nta kosa (Server + Frontend + dist) cyangwa Static Build gusa.'
                    : 'Download the complete zero-error full-stack business package or the compiled static dist build.'}
                </p>
              </div>

              {!adminToken && !userToken && (
                <div className="p-3 rounded-2xl bg-[#f0fdf4] border border-[#16a34a] text-xs font-black text-[#15803d]">
                  {isRw
                    ? 'Sohoka wongere winjire nka Admin (0793002388) kugira ngo ubone uburenganzira bwo gukuramo ZIP.'
                    : 'Please log out and sign in again as Admin (0793002388) to activate ZIP download.'}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => void handleDownloadExportZip('dist', 'dist.zip')}
                  className="py-3.5 px-4 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition-colors text-center cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{isRw ? 'Netlify Drop (dist.zip)' : 'Netlify Drop (dist.zip)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadExportZip('netlify', 'lime-netlify.zip')}
                  className="py-3.5 px-4 rounded-2xl bg-[#f0fdf4] hover:bg-[#dcfce7] border-2 border-[#16a34a] text-[#15803d] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors text-center cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{isRw ? 'Netlify Git (lime-netlify.zip)' : 'Netlify Git ZIP'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadExportZip('full', 'lime-business-publish.zip')}
                  className="py-3.5 px-4 rounded-2xl bg-[#f4f6f8] hover:bg-[#e5e7eb] border border-[#d1d5db] text-[#111827] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors text-center cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{isRw ? 'Render Full ZIP' : 'Render Full ZIP'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyExportLink('dist')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#f4f6f8] hover:bg-[#f0fdf4] border border-[#d1d5db] text-[#374151] font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedZipLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#16a34a]" />
                    <span>{isRw ? 'Link ya dist.zip yakopewe!' : 'dist.zip Link Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#16a34a]" />
                    <span>{isRw ? 'Koporora Link ya dist.zip (uyifungure muri Chrome)' : 'Copy dist.zip Direct Link'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: RECHARGES / KUBITSA QUEUE & RECORDS */}
        {adminTab === 'recharges' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-['Outfit'] font-black text-base uppercase text-[#111827]">
                {isRw ? 'Kubitsa (Deposits · Pending / Approved / Rejected)' : 'Deposit Requests & Records'}
              </h3>
              {onClearAllRecords && rechargeRequests.length > 0 && (
                confirmClearTabRecords === 'recharges' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmClearTabRecords(null)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#d1d5db] text-[#374151] text-xs font-black cursor-pointer"
                    >
                      {isRw ? 'Hagarika' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmClearTabRecords(null);
                        void onClearAllRecords();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                    >
                      {isRw ? 'Emeza Gusiba' : 'Confirm Clear'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearTabRecords('recharges')}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isRw ? 'Siba Records' : 'Clear Records'}</span>
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#e5e7eb] rounded-2xl">
              {(
                [
                  { key: 'all', label: `${isRw ? 'Byose' : 'All'} (${rechargeRequests.length})` },
                  { key: 'pending', label: `Pending (${pendingRecharges.length})` },
                  { key: 'approved', label: `Approved (${approvedRecharges.length})` },
                  { key: 'rejected', label: `Rejected (${rejectedRecharges.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRechargeFilter(tab.key)}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-black transition-colors whitespace-nowrap truncate cursor-pointer tabular-nums ${
                    rechargeFilter === tab.key
                      ? 'bg-[#16a34a] text-white'
                      : 'text-[#4b5563] hover:bg-[#f0fdf4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {visibleRecharges.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#e5e7eb] text-center text-sm font-black text-[#4b5563]">
                {isRw ? 'Nta busabe bwo kubitsa buri muri iki cyiciro.' : 'No deposit records in this filter.'}
              </div>
            ) : (
              <div className="space-y-3">
                {visibleRecharges.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]">
                            {req.paymentMethod.toUpperCase()}
                          </span>
                          <span className="font-mono font-black text-base text-[#111827]">
                            {req.senderPhone}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#4b5563] block mt-1.5">
                          Konti: <span className="font-mono font-black">{req.userPhone}</span> • Kode ya MoMo:{' '}
                          <span className="font-mono text-[#16a34a] font-black">{req.transactionId}</span>
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-black text-lg text-[#16a34a] block tabular-nums">
                          +RWF {req.amount.toLocaleString()}
                        </span>
                        <span className="text-xs text-[#6b7280] font-mono font-bold">
                          {req.timestamp}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#f3f4f6] flex flex-wrap items-center justify-between gap-2">
                      {req.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isRw ? 'Byemejwe na Admin (Approved)' : 'Approved by Admin'}
                            {req.reviewedAt ? ` · ${req.reviewedAt}` : ''}
                          </span>
                        </span>
                      ) : req.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-300 text-xs font-black">
                          <XCircle className="w-4 h-4" />
                          <span>
                            {isRw ? 'Byanzwe na Admin (Rejected)' : 'Rejected by Admin'}
                            {req.reviewedAt ? ` · ${req.reviewedAt}` : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] text-xs font-black">
                          <Clock className="w-4 h-4" />
                          <span>{isRw ? 'Bitegereje (Pending)' : 'Pending'}</span>
                        </span>
                      )}

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onRejectRecharge(req.id)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-black transition-colors cursor-pointer"
                          >
                            {isRw ? 'Hakana (Reject)' : 'Reject'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onApproveRecharge(req.id)}
                            className="px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-black uppercase tracking-wider shadow-md transition-colors cursor-pointer"
                          >
                            {isRw ? 'Emeza & Ongeraho (Approve)' : 'Approve & Credit'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WITHDRAWALS / KUBIKUZA QUEUE & RECORDS */}
        {adminTab === 'withdrawals' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-['Outfit'] font-black text-base uppercase text-[#111827]">
                {isRw ? 'Kubikuza (Withdrawals · Pending / Approved / Rejected)' : 'Withdrawal Requests & Records'}
              </h3>
              {onClearAllRecords && withdrawRequests.length > 0 && (
                confirmClearTabRecords === 'withdrawals' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmClearTabRecords(null)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#d1d5db] text-[#374151] text-xs font-black cursor-pointer"
                    >
                      {isRw ? 'Hagarika' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmClearTabRecords(null);
                        void onClearAllRecords();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer"
                    >
                      {isRw ? 'Emeza Gusiba' : 'Confirm Clear'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearTabRecords('withdrawals')}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isRw ? 'Siba Records' : 'Clear Records'}</span>
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#e5e7eb] rounded-2xl">
              {(
                [
                  { key: 'all', label: `${isRw ? 'Byose' : 'All'} (${withdrawRequests.length})` },
                  { key: 'pending', label: `Pending (${pendingWithdrawals.length})` },
                  { key: 'approved', label: `Approved (${approvedWithdrawals.length})` },
                  { key: 'rejected', label: `Rejected (${rejectedWithdrawals.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setWithdrawFilter(tab.key)}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-black transition-colors whitespace-nowrap truncate cursor-pointer tabular-nums ${
                    withdrawFilter === tab.key
                      ? 'bg-[#16a34a] text-white'
                      : 'text-[#4b5563] hover:bg-[#f0fdf4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {visibleWithdrawals.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#e5e7eb] text-center text-sm font-black text-[#4b5563]">
                {isRw ? 'Nta busabe bwo kubikuza buri muri iki cyiciro.' : 'No withdrawal records in this filter.'}
              </div>
            ) : (
              <div className="space-y-3">
                {visibleWithdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]">
                            {w.paymentMethod.toUpperCase()}
                          </span>
                          <span className="font-mono font-black text-base text-[#111827]">
                            {w.recipientPhone}
                          </span>
                        </div>
                        <span className="text-sm text-[#111827] font-black block mt-1">
                          {w.recipientName}
                        </span>
                        <span className="text-xs font-bold text-[#4b5563]">
                          Konti: <span className="font-mono font-black">{w.userPhone}</span>
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-[#4b5563] block tabular-nums">
                          Watse: RWF {w.amount.toLocaleString()} (-{w.fee.toLocaleString()})
                        </span>
                        <span className="font-mono font-black text-lg text-[#16a34a] block tabular-nums">
                          Ayoherezwa: RWF {w.netAmount.toLocaleString()}
                        </span>
                        <span className="text-xs text-[#6b7280] font-mono font-bold">
                          {w.timestamp}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#f3f4f6] flex flex-wrap items-center justify-between gap-2">
                      {w.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {isRw ? 'Byemejwe na Admin (Approved)' : 'Approved by Admin'}
                            {w.reviewedAt ? ` · ${w.reviewedAt}` : ''}
                          </span>
                        </span>
                      ) : w.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-300 text-xs font-black">
                          <XCircle className="w-4 h-4" />
                          <span>
                            {isRw ? 'Byanzwe na Admin (Rejected)' : 'Rejected by Admin'}
                            {w.reviewedAt ? ` · ${w.reviewedAt}` : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] text-xs font-black">
                          <Clock className="w-4 h-4" />
                          <span>{isRw ? 'Bitegereje (Pending)' : 'Pending'}</span>
                        </span>
                      )}

                      {w.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onRejectWithdraw(w.id)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-black transition-colors cursor-pointer"
                          >
                            {isRw ? 'Hakana & Subiza (Reject)' : 'Reject & Refund'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onApproveWithdraw(w.id)}
                            className="px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-black uppercase tracking-wider shadow-md transition-colors cursor-pointer"
                          >
                            {isRw ? 'Emeza ko Wishyuye (Approve)' : 'Mark Paid & Approve'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: USERS MANAGEMENT */}
        {adminTab === 'users' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-['Outfit'] font-black text-base uppercase text-[#111827]">
                  {isRw ? 'Gucunga Abanyamuryango' : 'Member Directory'} ({filteredUsers.length})
                </h3>
                <p className="text-xs font-bold text-[#4b5563]">
                  {isRw
                    ? 'Buri wese wiyandikishije ahita agaragara hano hamwe n’amakuru ye yose.'
                    : 'Every newly registered user appears here automatically with full account details.'}
                </p>
              </div>
              <div className="relative w-56 sm:w-64">
                <input
                  type="text"
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  placeholder={isRw ? 'Shakisha numero cyangwa ref...' : 'Search phone or ref...'}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#d1d5db] text-sm font-bold text-[#111827] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#16a34a]"
                />
                <Search className="w-4 h-4 text-[#16a34a] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const creditVal = creditAmountInput[u.id] || '';
                const userActiveVips = investments.filter(
                  (inv) => inv.userId === u.id && inv.status === 'active'
                ).length;
                const totalTeam =
                  (u.teamCountLevel1 || 0) + (u.teamCountLevel2 || 0) + (u.teamCountLevel3 || 0);
                return (
                  <div
                    key={u.id}
                    className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] flex items-center justify-center font-black shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-base text-[#111827]">
                              {u.phone}
                            </span>
                            <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-[#16a34a] text-white">
                              VIP {u.vipLevel}
                            </span>
                            {u.isAdmin && (
                              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-[#111827] text-white">
                                Admin
                              </span>
                            )}
                            {u.isBanned && (
                              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                                Banned
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-[#4b5563] font-mono flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5">
                            <span>Ref: {u.referralCode}</span>
                            {u.referredBy && (
                              <span className="text-[#15803d]">Invited by: {u.referredBy}</span>
                            )}
                            <span>Team: {totalTeam} (L1:{u.teamCountLevel1 || 0})</span>
                            {u.createdAt && <span>Joined: {u.createdAt}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-left sm:text-right">
                        <div>
                          <span className="text-xs text-[#4b5563] block uppercase font-black">
                            {isRw ? 'Amafaranga Ariho' : 'Balance'}
                          </span>
                          <span className="font-mono font-black text-[#16a34a] text-lg tabular-nums">
                            RWF {u.balance.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Member Metrics Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#f3f4f6]">
                      <div className="p-2 rounded-xl bg-[#f8fafc] border border-[#e5e7eb]">
                        <span className="text-[11px] font-bold text-[#4b5563] block">
                          {isRw ? 'Yabikije (Deposits)' : 'Total Deposited'}
                        </span>
                        <span className="font-mono font-black text-xs text-[#111827] tabular-nums">
                          RWF {(u.totalRecharged || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#f8fafc] border border-[#e5e7eb]">
                        <span className="text-[11px] font-bold text-[#4b5563] block">
                          {isRw ? 'Inyungu Yose' : 'Total Income'}
                        </span>
                        <span className="font-mono font-black text-xs text-[#16a34a] tabular-nums">
                          RWF {(u.totalIncome || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#f8fafc] border border-[#e5e7eb]">
                        <span className="text-[11px] font-bold text-[#4b5563] block">
                          {isRw ? 'Yabikuje (Withdrawn)' : 'Total Withdrawn'}
                        </span>
                        <span className="font-mono font-black text-xs text-[#111827] tabular-nums">
                          RWF {(u.totalWithdrawn || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#f8fafc] border border-[#e5e7eb]">
                        <span className="text-[11px] font-bold text-[#4b5563] block">
                          {isRw ? 'VIPs Zikora / Payout' : 'Active VIPs / Payout'}
                        </span>
                        <span className="font-mono font-black text-xs text-[#111827] truncate block">
                          {userActiveVips} VIP{u.payoutPhone ? ` · ${u.payoutMethod?.toUpperCase()} ${u.payoutPhone}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Quick Admin Actions on User */}
                    <div className="pt-2.5 border-t border-[#f3f4f6] flex flex-wrap items-center justify-between gap-2">
                      {/* Manual Balance Credit */}
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          placeholder="RWF amount"
                          value={creditVal}
                          onChange={(e) =>
                            setCreditAmountInput({ ...creditAmountInput, [u.id]: e.target.value })
                          }
                          className="w-28 px-2.5 py-1.5 rounded-lg bg-[#f4f6f8] border border-[#d1d5db] text-xs font-mono font-black text-[#111827] focus:outline-none focus:border-[#16a34a]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const amt = parseInt(creditVal, 10);
                            if (!isNaN(amt) && amt !== 0) {
                              onManualCreditUser(u.id, amt);
                              setCreditAmountInput({ ...creditAmountInput, [u.id]: '' });
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs uppercase cursor-pointer"
                        >
                          + Credit
                        </button>
                      </div>

                      {/* VIP changer */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-[#4b5563] font-black text-xs">VIP:</span>
                        <select
                          value={u.vipLevel}
                          onChange={(e) => onUpdateUserVip(u.id, parseInt(e.target.value, 10))}
                          className="px-2.5 py-1.5 rounded-lg bg-[#f4f6f8] border border-[#d1d5db] text-[#16a34a] text-xs font-black"
                        >
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                            <option key={lvl} value={lvl}>
                              VIP {lvl}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Ban toggle */}
                      <button
                        type="button"
                        onClick={() => onToggleUserBan(u.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-colors cursor-pointer ${
                          u.isBanned
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-rose-50 text-rose-700 border-rose-300'
                        }`}
                      >
                        {u.isBanned ? 'Unban' : 'Freeze/Ban'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: VIP TASKS & PACKAGES */}
        {adminTab === 'vips' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-['Outfit'] font-black text-base uppercase text-[#111827]">
              {isRw ? 'Guhindura Inyungu za VIP 1 kugeza kuri 10' : 'Configure VIP 1–10 Return Rates'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-3xl bg-white border border-[#e5e7eb] shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#111827] uppercase">
                      VIP {p.vipLevel} - {p.nameRw}
                    </span>
                    <span className="font-mono font-black text-xs text-[#16a34a] bg-[#f0fdf4] px-2.5 py-0.5 rounded-full border border-[#bbf7d0] tabular-nums">
                      RWF {p.price.toLocaleString()}
                    </span>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-[#4b5563] block mb-1">
                      {isRw ? 'Inyungu ya buri munsi (RWF):' : 'Daily return (RWF):'}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={vipDailyInputs[p.id] ?? String(p.dailyIncome)}
                        onChange={(e) =>
                          setVipDailyInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] font-mono font-black text-[#16a34a] text-sm focus:outline-none focus:border-[#16a34a]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const raw = vipDailyInputs[p.id] ?? String(p.dailyIncome);
                          const val = parseInt(raw, 10);
                          if (!isNaN(val) && val > 0) {
                            onUpdateProductDailyIncome(p.id, val);
                            setSavedVipId(p.id);
                            setTimeout(() => setSavedVipId((cur) => (cur === p.id ? null : cur)), 2000);
                          }
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-xs uppercase cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        {savedVipId === p.id ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>{isRw ? 'Byabitswe' : 'Saved'}</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>{isRw ? 'Bika' : 'Save'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: GIFT CODES (COMPANY REDEMPTION CODES) */}
        {adminTab === 'giftcodes' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Header Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-[#15803d] to-[#22c55e] text-white border border-[#bbf7d0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-md text-[#16a34a] font-black">
                  <Gift className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-black text-base sm:text-lg text-white font-['Outfit'] uppercase">
                      {isRw ? "Kode z'Impano za Lime Bike" : 'Lime Bike Official Gift Codes'}
                    </h3>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-white text-[#16a34a] uppercase">
                      Company Direct
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white/90 mt-1 max-w-xl leading-relaxed">
                    {isRw
                      ? "Izi nizo kode zonyine zemewe kandi zikora kuri system. Buri kode mukoze hano niyo izajya icungurwa n'abanyamuryango ba Lime Bike."
                      : 'These are the official company-issued gift codes. Only codes created here are valid and redeemable by members.'}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-white/20 gap-1 text-xs">
                <span className="text-white/90 text-xs font-extrabold">{isRw ? 'Kode Zikora:' : 'Active Codes:'}</span>
                <span className="text-lg font-black text-white font-mono">
                  {redemptionCodes.filter((c) => c.isActive).length} / {redemptionCodes.length}
                </span>
              </div>
            </div>

            {/* Creation Form Card */}
            <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-[#16a34a]" />
                  <h4 className="font-black text-base text-[#111827] font-['Outfit'] uppercase tracking-wider">
                    {isRw ? 'Kora Kode Nshya ya Company' : 'Generate New Company Gift Code'}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateRandomCode}
                  className="px-3 py-1.5 rounded-xl bg-[#f0fdf4] hover:bg-[#dcfce7] text-[#15803d] border border-[#16a34a] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#16a34a]" />
                  <span>{isRw ? 'Kora Yikora (Random)' : 'Generate Random'}</span>
                </button>
              </div>

              {codeSuccessMsg && (
                <div className="p-3.5 rounded-2xl bg-[#f0fdf4] border border-[#16a34a] text-[#15803d] text-xs font-black flex items-center gap-2 animate-in zoom-in-95">
                  <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span>{codeSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateCode} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1 uppercase tracking-wider">
                      {isRw ? 'Izina rya Kode:' : 'Code String:'}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={newCodeName}
                        onChange={(e) => setNewCodeName(e.target.value.toUpperCase())}
                        placeholder="LIME-2026"
                        className="w-full pl-3 pr-8 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#111827] font-mono font-black text-sm uppercase tracking-wider focus:outline-none focus:border-[#16a34a]"
                        required
                      />
                      <Tag className="w-4 h-4 text-[#16a34a] absolute right-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1 uppercase tracking-wider">
                      {isRw ? 'Amafaranga (RWF):' : 'Amount (RWF):'}
                    </label>
                    <input
                      type="number"
                      value={newCodeAmount}
                      onChange={(e) => setNewCodeAmount(e.target.value)}
                      placeholder="2000"
                      min="100"
                      step="100"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#16a34a] font-mono font-black text-sm focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1 uppercase tracking-wider">
                      {isRw ? "Umubare w'abayikoresha:" : 'Max Redemptions:'}
                    </label>
                    <input
                      type="number"
                      value={newCodeMaxUses}
                      onChange={(e) => setNewCodeMaxUses(e.target.value)}
                      placeholder="100"
                      min="1"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#111827] font-mono font-black text-sm focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="text-[#4b5563] font-black uppercase mr-1">{isRw ? 'Amahitamo:' : 'Presets:'}</span>
                  {[500, 1000, 2000, 4000, 5000, 10000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewCodeAmount(preset.toString())}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-black transition-colors cursor-pointer ${
                        newCodeAmount === preset.toString()
                          ? 'bg-[#16a34a] text-white border-[#15803d]'
                          : 'bg-[#f4f6f8] text-[#374151] border-[#d1d5db]'
                      }`}
                    >
                      {preset.toLocaleString()} RWF
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-black text-[#4b5563] block mb-1 uppercase tracking-wider">
                    {isRw ? "Ubusobanuro bw'Iki gikorwa (Description):" : 'Campaign Description:'}
                  </label>
                  <input
                    type="text"
                    value={newCodeDescRw}
                    onChange={(e) => setNewCodeDescRw(e.target.value)}
                    placeholder={isRw ? "urugero: Impano y'abanyamuryango ba Telegram" : 'e.g. Weekend VIP Community Gift'}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#111827] font-bold text-sm focus:outline-none focus:border-[#16a34a]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>{isRw ? 'EMEZA & TANGIZA IYI KODE YA COMPANY' : 'CREATE & LAUNCH COMPANY CODE'}</span>
                </button>
              </form>
            </div>

            {/* List */}
            <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-[#16a34a]" />
                  <h4 className="font-black text-base text-[#111827] font-['Outfit'] uppercase">
                    {isRw ? 'Urutonde rwa Kode za Company Ziriho' : 'Company Gift Codes Directory'}
                  </h4>
                </div>
                <span className="text-xs text-[#4b5563] font-mono font-black">
                  {redemptionCodes.length} {isRw ? 'zose' : 'total'}
                </span>
              </div>

              {redemptionCodes.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#f4f6f8] border border-[#e5e7eb] text-center space-y-2">
                  <Gift className="w-9 h-9 text-[#16a34a] mx-auto" />
                  <p className="text-sm font-black text-[#111827]">
                    {isRw ? 'Nta kode ya company irashyirwaho ubu.' : 'No company gift codes currently exist.'}
                  </p>
                  <p className="text-xs font-bold text-[#4b5563] max-w-sm mx-auto">
                    {isRw
                      ? 'Uzuza imbonerahamwe iri hejuru maze ukore kode nshya abanyamuryango bazajya bahabwa.'
                      : 'Use the form above to generate fresh official vouchers.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {redemptionCodes.map((item) => {
                    const percentUsed = item.maxUses ? Math.min(100, Math.round((item.usedCount / item.maxUses) * 100)) : 0;
                    const isCopied = copiedCodeId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                          item.isActive
                            ? 'bg-[#f0fdf4] border-[#bbf7d0] shadow-sm'
                            : 'bg-white border-[#e5e7eb] opacity-70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-base text-[#111827] tracking-wider">
                                {item.code}
                              </span>
                              <span
                                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                  item.isActive
                                    ? 'bg-[#16a34a] text-white'
                                    : 'bg-[#e5e7eb] text-[#4b5563]'
                                }`}
                              >
                                {item.isActive ? (isRw ? 'Iremewe' : 'Active') : (isRw ? 'Yahagaritswe' : 'Paused')}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-[#4b5563] block mt-0.5">
                              {item.createdAt ? `Yatangiye: ${item.createdAt}` : 'Company Code'}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="font-mono font-black text-base text-[#16a34a] block tabular-nums">
                              RWF {item.amount.toLocaleString()}
                            </span>
                            <span className="text-xs text-[#4b5563] font-mono font-bold tabular-nums">
                              {item.usedCount} / {item.maxUses || '∞'} {isRw ? 'yakoreshejwe' : 'claimed'}
                            </span>
                          </div>
                        </div>

                        {item.maxUses && (
                          <div className="w-full bg-[#dcfce7] rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-[#16a34a] h-full rounded-full transition-all"
                              style={{ width: `${percentUsed}%` }}
                            />
                          </div>
                        )}

                        <p className="text-xs font-bold text-[#374151] line-clamp-1">
                          {isRw ? item.descriptionRw : item.descriptionEn}
                        </p>

                        <div className="pt-2 border-t border-[#bbf7d0] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.code, item.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                              isCopied
                                ? 'bg-[#16a34a] text-white'
                                : 'bg-white hover:bg-[#dcfce7] text-[#15803d] border border-[#bbf7d0]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{isRw ? 'Yanakopewe!' : 'Copied!'}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#16a34a]" />
                                <span>{isRw ? 'Koporora Kode' : 'Copy Code'}</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleRedemptionCode(item.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#dcfce7] border border-[#bbf7d0] text-xs font-black text-[#15803d] transition-colors cursor-pointer"
                            >
                              {item.isActive ? (isRw ? 'Hagarika' : 'Pause') : (isRw ? 'Kora' : 'Activate')}
                            </button>

                            {deleteCodeConfirmId === item.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDeleteCodeConfirmId(null)}
                                  className="px-2 py-1 rounded-lg bg-white border border-[#d1d5db] text-[#374151] text-xs font-black cursor-pointer"
                                >
                                  {isRw ? 'Oya' : 'No'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteRedemptionCode(item.id);
                                    setDeleteCodeConfirmId(null);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs font-black cursor-pointer"
                                >
                                  {isRw ? 'Siba' : 'Delete'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeleteCodeConfirmId(item.id)}
                                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-300 transition-colors cursor-pointer"
                                title="Siba"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: SETTINGS & PAYMENT NUMBERS */}
        {adminTab === 'settings' && (
          <div className="p-5 rounded-3xl bg-white border border-[#e5e7eb] space-y-4 shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#16a34a]" />
              <h3 className="font-['Outfit'] font-black text-base uppercase text-[#111827]">
                {isRw ? "Numero zo Kubitsaho n'Imikorere ya Sisitemu" : 'Gateway Payment Numbers & System Settings'}
              </h3>
            </div>

            {settingsSaved && (
              <div className="p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-black flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>{isRw ? 'Ibyahinduwe byabitswe neza!' : 'Settings updated successfully!'}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              {/* Payment Numbers */}
              <div className="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-3">
                <span className="text-xs font-black text-[#15803d] uppercase tracking-wider block">
                  {isRw ? 'Numero zikoreshwa mu kubitsa (MTN & Airtel)' : 'Official Deposit Numbers'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1">
                      MTN Mobile Money Number:
                    </label>
                    <input
                      type="text"
                      value={mtnNumberInput}
                      onChange={(e) => setMtnNumberInput(e.target.value)}
                      placeholder="0793002388"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#d1d5db] font-mono font-black text-[#16a34a] text-base focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1">
                      Airtel Money Number:
                    </label>
                    <input
                      type="text"
                      value={airtelNumberInput}
                      onChange={(e) => setAirtelNumberInput(e.target.value)}
                      placeholder="0793002388"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#d1d5db] font-mono font-black text-[#16a34a] text-base focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Thresholds */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-black text-[#4b5563] block mb-1">
                    {isRw ? 'Amafaranga make yo kubitsa (Min Deposit):' : 'Min Deposit (RWF):'}
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={minDepositInput}
                    onChange={(e) => setMinDepositInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] font-mono font-black text-[#111827] text-sm focus:outline-none focus:border-[#16a34a]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-[#4b5563] block mb-1">
                    {isRw ? 'Amafaranga make yo kubikuza (Min Withdrawal):' : 'Min Withdrawal (RWF):'}
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={minWithdrawInput}
                    onChange={(e) => setMinWithdrawInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] font-mono font-black text-[#111827] text-sm focus:outline-none focus:border-[#16a34a]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-[#4b5563] block mb-1">
                    {isRw ? 'Ikiguzi cyo kubikuza (Withdraw Fee %):' : 'Withdrawal Fee (%):'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={withdrawFeeInput}
                    onChange={(e) => setWithdrawFeeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] font-mono font-black text-[#16a34a] text-sm focus:outline-none focus:border-[#16a34a]"
                    required
                  />
                </div>
              </div>

              {/* Telegram Group, Channel & Support Team URLs */}
              <div className="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-3">
                <span className="text-xs font-black text-[#15803d] uppercase tracking-wider block">
                  {isRw
                    ? 'Aho bashakira Ubufasha (Telegram Group, Channel & Support Team)'
                    : 'Help Links (Telegram Group, Channel & Support Team)'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1">
                      Telegram Group Link:
                    </label>
                    <input
                      type="url"
                      value={telegramGroupInput}
                      onChange={(e) => setTelegramGroupInput(e.target.value)}
                      placeholder="https://t.me/lime_bikegroup"
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#d1d5db] font-mono font-bold text-[#111827] text-xs focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1">
                      Telegram Channel Link:
                    </label>
                    <input
                      type="url"
                      value={telegramChannelInput}
                      onChange={(e) => setTelegramChannelInput(e.target.value)}
                      placeholder="https://t.me/lime_bike_channel"
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#d1d5db] font-mono font-bold text-[#111827] text-xs focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-[#4b5563] block mb-1">
                      Support Team Link:
                    </label>
                    <input
                      type="url"
                      value={telegramSupportInput}
                      onChange={(e) => setTelegramSupportInput(e.target.value)}
                      placeholder="https://t.me/Lime_bike_supports"
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#d1d5db] font-mono font-bold text-[#111827] text-xs focus:outline-none focus:border-[#16a34a]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Broadcast announcement */}
              <div>
                <label className="text-xs font-black text-[#4b5563] block mb-1">
                  {isRw ? "Itangazo ry'Ubuyobozi (Broadcast Banner):" : 'Official Broadcast Message:'}
                </label>
                <textarea
                  value={broadcastInput}
                  onChange={(e) => setBroadcastInput(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f6f8] border border-[#d1d5db] text-[#111827] font-bold text-sm focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-700/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-5 h-5" />
                <span>{isRw ? 'BIKA IMPINDUKA ZA SISTEMU' : 'SAVE SYSTEM CONFIGURATION'}</span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
