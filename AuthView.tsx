import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Globe,
} from 'lucide-react';
import {
  Language,
  UserAccount,
  AdminSettings,
  InvestmentRecord,
  Transaction,
  RechargeRequest,
  WithdrawRequest,
  TeamMemberSummary,
} from '../types';
import { limeLoginBg, limeRegisterBg } from '../assets/images';
import { ADMIN_USER } from '../limeDefaults';
import {
  SavedAccountRecord,
  getSavedAccounts,
  saveAccountCredential,
  purgeSavedAccountsOlderThan,
  normalizeRwandaPhone,
} from '../utils/savedAccounts';

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

function getLocalRegisteredUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem('tv_all_users');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface AuthViewProps {
  onLoginSuccess: (
    user: UserAccount,
    meta?: {
      userToken?: string;
      adminToken?: string;
      investments?: InvestmentRecord[];
      transactions?: Transaction[];
      recharges?: RechargeRequest[];
      withdrawals?: WithdrawRequest[];
      teamMembers?: TeamMemberSummary[];
    }
  ) => void;
  onRegisterSuccess: (
    user: UserAccount,
    meta?: {
      userToken?: string;
      investments?: InvestmentRecord[];
      transactions?: Transaction[];
      teamMembers?: TeamMemberSummary[];
    }
  ) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenAbout: () => void;
  adminSettings: AdminSettings;
  allUsers?: UserAccount[];
  initialInviteCode?: string;
  hasExplicitInvite?: boolean;
  initialPhone?: string;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onLoginSuccess,
  onRegisterSuccess,
  language,
  onToggleLanguage,
  allUsers = [],
  initialInviteCode = 'LIME',
  hasExplicitInvite = false,
  initialPhone = '',
}) => {
  const isRw = language === 'rw';
  const [savedAccounts, setSavedAccounts] = useState<SavedAccountRecord[]>(() =>
    getSavedAccounts()
  );
  const [isRegister, setIsRegister] = useState<boolean>(hasExplicitInvite);

  const [phone, setPhone] = useState<string>(() => {
    if (initialPhone) return initialPhone;
    if (hasExplicitInvite) return '';
    const list = getSavedAccounts();
    return list[0]?.phone || '';
  });

  const [password, setPassword] = useState<string>(() => {
    if (initialPhone || hasExplicitInvite) return '';
    const list = getSavedAccounts();
    return list[0]?.password || '';
  });

  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [inviteCode, setInviteCode] = useState<string>(initialInviteCode || 'LIME');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    setSavedAccounts(getSavedAccounts());
  }, []);

  const switchMode = (toRegister: boolean) => {
    setIsRegister(toRegister);
    setError(null);
    if (toRegister) {
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      if (!inviteCode.trim()) setInviteCode(initialInviteCode || 'LIME');
    } else {
      const list = getSavedAccounts();
      setSavedAccounts(list);
      if (list.length > 0) {
        setPhone(list[0].phone);
        setPassword(list[0].password);
      } else {
        setPhone('');
        setPassword('');
      }
    }
  };

  const performLogin = async (rawPhone: string, rawPassword: string) => {
    setError(null);
    const cleanPhone = normalizeRwandaPhone(rawPhone);

    if (!cleanPhone || cleanPhone.length < 9) {
      setError(
        isRw
          ? 'Shyiramo numero ya telefone nyayo (urugero: 078XXXXXXX)'
          : 'Please enter a valid phone number (e.g. 078XXXXXXX)'
      );
      return;
    }

    const cleanPassword = rawPassword.trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      setError(
        isRw
          ? 'Ijambobanga rigomba kugira byibuze inyuguti cyangwa imibare 4'
          : 'Please enter your password (minimum 4 characters)'
      );
      return;
    }

    const isAdminAccount = cleanPhone === '0793002388';
    if (isAdminAccount && cleanPassword !== 'eric123') {
      setError(
        isRw
          ? 'Ijambobanga rya Admin ntabwo ari ryo! Shyiramo: eric123'
          : 'Invalid Admin password! Please enter: eric123'
      );
      return;
    }

    const savedMatch = savedAccounts.find(
      (a) => a.phone === cleanPhone && a.password === cleanPassword
    );

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          password: cleanPassword,
          inviteCode: inviteCode.trim(),
          savedAt: savedMatch?.savedAt,
          savedSnapshot: savedMatch?.userSnapshot,
        }),
      });

      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }

      if (res.ok) {
        const data = await res.json();
        if (!isAdminAccount) {
          setSavedAccounts(
            saveAccountCredential({
              phone: cleanPhone,
              password: cleanPassword,
              userSnapshot: data.user,
            })
          );
        }
        onLoginSuccess(data.user, {
          userToken: data.userToken,
          adminToken: data.adminToken,
          investments: data.investments,
          transactions: data.transactions,
          recharges: data.recharges,
          withdrawals: data.withdrawals,
          teamMembers: data.teamMembers,
        });
        return;
      }

      if (res.status === 401) {
        setError(
          isRw
            ? 'Ijambobanga ryanditswe ntabwo ari ryo. Reba neza.'
            : 'Incorrect password for this account. Please try again.'
        );
        return;
      }

      if (res.status === 403) {
        setError(
          isRw
            ? 'Iyi konti yahagaritswe by’agateganyo n’ubuyobozi.'
            : 'This account has been suspended by administration.'
        );
        return;
      }

      if (res.status === 404) {
        const errPayload = await res.json().catch(() => ({}));
        const resetAt = Number(errPayload?.resetAt || 0);
        if (resetAt > 0) {
          purgeSavedAccountsOlderThan(resetAt);
          setSavedAccounts(getSavedAccounts());
        }
        setError(
          isRw
            ? 'Iyi numero ntabwo iriyandikisha. Kanda kuri Iyandikishe ukore konti.'
            : "Account not found. Tap 'Go to register >' below to create an account."
        );
        return;
      }

      const fallbackErr = await res.json().catch(() => ({}));
      throw new Error(fallbackErr.error || 'Server login fallback');
    } catch {
      const localPool = allUsers.length > 0 ? allUsers : getLocalRegisteredUsers();

      if (isAdminAccount) {
        const storedAdmin = localPool.find((u) => u.phone === '0793002388');
        onLoginSuccess({
          ...ADMIN_USER,
          ...(storedAdmin || {}),
          phone: '0793002388',
          password: 'eric123',
          isAdmin: true,
        });
        return;
      }

      const matchedLocal =
        localPool.find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        getLocalRegisteredUsers().find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        (savedMatch?.userSnapshot
          ? { ...savedMatch.userSnapshot, password: savedMatch.password }
          : undefined);

      if (matchedLocal) {
        if (matchedLocal.isBanned) {
          setError(
            isRw
              ? 'Iyi konti yahagaritswe by’agateganyo n’ubuyobozi.'
              : 'This account has been suspended by administration.'
          );
          return;
        }
        if (matchedLocal.password && matchedLocal.password !== cleanPassword) {
          setError(
            isRw
              ? 'Ijambobanga ryanditswe ntabwo ari ryo. Reba neza.'
              : 'Incorrect password for this account. Please try again.'
          );
          return;
        }
        setSavedAccounts(
          saveAccountCredential({
            phone: cleanPhone,
            password: cleanPassword,
            userSnapshot: matchedLocal,
          })
        );
        onLoginSuccess(matchedLocal);
        return;
      }

      setError(
        isRw
          ? 'Iyi numero ntabwo iriyandikisha. Kanda kuri Iyandikishe ukore konti.'
          : "Account not found. Tap 'Go to register >' below to create an account."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isRegister) {
      await performLogin(phone, password);
      return;
    }

    const cleanPhone = normalizeRwandaPhone(phone);
    if (!cleanPhone || cleanPhone.length < 9) {
      setError(
        isRw
          ? 'Shyiramo numero ya telefone nyayo (urugero: 078XXXXXXX)'
          : 'Please enter a valid phone number (e.g. 078XXXXXXX)'
      );
      return;
    }

    const cleanPassword = password.trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      setError(
        isRw
          ? 'Ijambobanga rigomba kugira byibuze inyuguti cyangwa imibare 4'
          : 'Please enter your password (minimum 4 characters)'
      );
      return;
    }

    const isAdminAccount = cleanPhone === '0793002388';
    if (isAdminAccount) {
      setError(
        isRw
          ? 'Iyi numero ya Admin isanzwe ikora. Kanda kuri Injira.'
          : 'This Admin account already exists. Please use Log in.'
      );
      return;
    }

    if (cleanPassword !== confirmPassword.trim()) {
      setError(
        isRw
          ? "Amagambo y'ibanga yombi ntabwo ahuje. Subiramo neza."
          : 'Passwords do not match. Please confirm carefully.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          password: cleanPassword,
          inviteCode: inviteCode.trim(),
        }),
      });

      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }

      if (res.ok) {
        const data = await res.json();
        setSavedAccounts(
          saveAccountCredential({
            phone: cleanPhone,
            password: cleanPassword,
            userSnapshot: data.user,
          })
        );
        onRegisterSuccess(data.user, {
          userToken: data.userToken,
          investments: data.investments || [],
          transactions: data.transactions || [],
        });
        return;
      }

      if (res.status === 409) {
        setError(
          isRw
            ? 'Iyi numero ifite konti isanzwe irimo. Kanda kuri Injira.'
            : 'An account with this phone already exists. Please log in.'
        );
        return;
      }

      const errData = await res.json().catch(() => ({}));
      setError(errData.error || (isRw ? 'Ntibyakunze kwiyandikisha.' : 'Registration failed.'));
      return;
    } catch {
      const localPool = allUsers.length > 0 ? allUsers : getLocalRegisteredUsers();
      const existing =
        localPool.find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        getLocalRegisteredUsers().find((u) => normalizeRwandaPhone(u.phone) === cleanPhone);
      if (existing) {
        setError(
          isRw
            ? 'Iyi numero ifite konti isanzwe irimo. Kanda kuri Injira.'
            : 'An account with this phone already exists. Please log in.'
        );
        return;
      }

      const cleanInv = inviteCode.trim().toUpperCase();
      const validRef =
        cleanInv &&
        cleanInv !== 'SHOKZ' &&
        cleanInv !== 'LIME' &&
        cleanInv !== 'CCTV' &&
        cleanInv !== 'PIC' &&
        cleanInv !== '8019JCP2'
          ? cleanInv
          : undefined;
      const newUser: UserAccount = {
        id: `user-${cleanPhone}`,
        phone: cleanPhone,
        password: cleanPassword,
        balance: 2000,
        totalIncome: 2000,
        totalWithdrawn: 0,
        totalRecharged: 0,
        vipLevel: 0,
        referralCode: `LIME${cleanPhone.slice(-6)}`,
        referredBy: validRef,
        teamCountLevel1: 0,
        teamCountLevel2: 0,
        teamCountLevel3: 0,
        teamCommission: 0,
        teamCommissionLevel1: 0,
        teamCommissionLevel2: 0,
        teamCommissionLevel3: 0,
        freeSpins: 2,
        hasClaimedWelcomeBonus: true,
        isAdmin: false,
        createdAt: new Date().toISOString().split('T')[0],
        redeemedCodes: [],
      };
      setSavedAccounts(
        saveAccountCredential({
          phone: cleanPhone,
          password: cleanPassword,
          userSnapshot: newUser,
        })
      );
      onRegisterSuccess(newUser, {
        transactions: [
          {
            id: `tx-welcome-${Date.now()}`,
            userId: newUser.id,
            type: 'welcome_bonus',
            amount: 2000,
            status: 'completed',
            timestamp: new Date().toLocaleString('en-GB'),
            description: 'Impano yo Kwinjira (Welcome Bonus - 2,000 RWF)',
          },
        ],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className="min-h-screen bg-[#111827] flex justify-center font-sans">
      <div className="relative w-full max-w-md min-h-screen flex flex-col justify-between overflow-hidden">
        {/* Full-bleed Lime Bike Background Image */}
        <img
          src={isRegister ? limeRegisterBg : limeLoginBg}
          alt={isRegister ? 'Lime Bike Register' : 'Lime Bike Login'}
          referrerPolicy="no-referrer"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Subtle Atmospheric Scrim Keeping Photos Crisp & Natural */}
        <div
          className={`absolute inset-0 pointer-events-none ${
            isRegister
              ? 'bg-gradient-to-b from-black/25 via-[#111827]/45 to-[#111827]/80'
              : 'bg-gradient-to-b from-black/20 via-black/30 to-black/50'
          }`}
        />

        {/* Top Corner Subtle Language Toggle */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-4">
          <span className="font-display text-sm font-bold tracking-[0.22em] text-white uppercase drop-shadow-sm">
            LIME BIKE
          </span>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-3 py-1 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-md border border-white/35 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Globe className="w-3 h-3" />
            <span>{isRw ? 'RW' : 'EN'}</span>
          </button>
        </div>

        {/* Centered Glassmorphic Form Area */}
        <div className="relative z-10 px-8 w-full flex flex-col items-center my-auto py-8">
          <h1 className="font-display text-[32px] font-bold tracking-tight text-white text-center mb-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            {isRegister
              ? isRw
                ? 'Iyandikishe'
                : 'Register'
              : isRw
                ? 'Kwinjira muri Konti'
                : 'Start logging in'}
          </h1>

          {error && (
            <div className="w-full mb-4 px-4 py-3 rounded-2xl bg-rose-950/90 backdrop-blur-md border border-rose-400/60 text-rose-100 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            {/* +250 Phone Pill */}
            <div className="flex items-center rounded-[22px] h-[54px] px-5 bg-black/45 backdrop-blur-md border border-white/45 focus-within:border-white transition-colors shadow-sm">
              <span className="text-base font-bold text-white tracking-wide w-16 shrink-0 select-none">
                +250
              </span>
              <input
                id="lime-phone"
                name="username"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={isRw ? 'Andika numero ya telefone' : 'Enter phone number'}
                className="w-full bg-transparent text-[15px] font-semibold text-white placeholder-white/85 focus:outline-none"
                required
              />
            </div>

            {/* Password Pill */}
            <div className="flex items-center rounded-[22px] h-[54px] pl-5 pr-3 bg-black/45 backdrop-blur-md border border-white/45 focus-within:border-white transition-colors shadow-sm">
              <input
                id="lime-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={isRw ? 'Andika ijambobanga' : 'Enter password'}
                className="w-full bg-transparent text-[15px] font-semibold text-white placeholder-white/85 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="w-9 h-9 flex items-center justify-center text-white/80 hover:text-white cursor-pointer shrink-0"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Re-enter Password + Invite Code (Register only) */}
            {isRegister && (
              <>
                <div className="flex items-center rounded-[22px] h-[54px] pl-5 pr-3 bg-black/45 backdrop-blur-md border border-white/45 focus-within:border-white transition-colors shadow-sm">
                  <input
                    id="lime-confirm-password"
                    name="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={isRw ? 'Subiramo ijambobanga' : 'Re-enter password'}
                    className="w-full bg-transparent text-[15px] font-semibold text-white placeholder-white/85 focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="w-9 h-9 flex items-center justify-center text-white/80 hover:text-white cursor-pointer shrink-0"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center rounded-[22px] h-[54px] px-5 bg-black/45 backdrop-blur-md border border-white/45 focus-within:border-white transition-colors shadow-sm">
                  <input
                    id="lime-invite-code"
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="LIME"
                    className="w-full bg-transparent text-[15px] font-semibold text-white placeholder-white/85 focus:outline-none"
                  />
                </div>
              </>
            )}

            {/* Centered Clean White CTA Pill */}
            <div className="pt-3 flex justify-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-[56%] h-[46px] rounded-full bg-white hover:bg-white/95 active:scale-[0.98] text-[#16a34a] font-bold text-[17px] shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {isRegister
                    ? isRw
                      ? 'Iyandikishe'
                      : 'Register'
                    : isRw
                      ? 'Injira'
                      : 'Log in'}
                </span>
              </button>
            </div>
          </form>

          {/* Right-Aligned Mode Switch Link */}
          <div className="w-full flex justify-end mt-5">
            <button
              type="button"
              onClick={() => switchMode(!isRegister)}
              className="text-[14px] font-bold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)] underline underline-offset-4 hover:text-white cursor-pointer"
            >
              {isRegister
                ? isRw
                  ? 'Injira muri konti >'
                  : 'Go to log in >'
                : isRw
                  ? 'Iyandikishe >'
                  : 'Go to register >'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
