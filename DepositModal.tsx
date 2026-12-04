import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Copy,
  Check,
  CreditCard,
  Smartphone,
  Loader2,
  ShieldCheck,
  RefreshCw,
  User as UserIcon,
  ArrowLeft,
  ClipboardList,
} from 'lucide-react';
import { Language, AdminSettings, RechargeRequest } from '../types';
import { limeDepositBanner } from '../assets/images';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRecharge: (
    amount: number,
    method: 'mtn' | 'airtel',
    senderPhone: string,
    txId: string
  ) => Promise<RechargeRequest | null | void> | void;
  onRefreshStatus?: () => Promise<void> | void;
  adminSettings: AdminSettings;
  language: Language;
  userBalance?: number;
  userPhone?: string;
  rechargeRequests?: RechargeRequest[];
}

function normalizeRwandaPhone(raw: string): string {
  let clean = raw.trim().replace(/[\s\-()]+/g, '');
  if (clean.startsWith('+250')) {
    clean = '0' + clean.slice(4);
  } else if (clean.startsWith('250') && clean.length >= 12) {
    clean = '0' + clean.slice(3);
  } else if (clean.length === 9 && clean.startsWith('7')) {
    clean = '0' + clean;
  }
  return clean;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onSubmitRecharge,
  onRefreshStatus,
  adminSettings,
  language,
  userBalance = 0,
  userPhone = '',
  rechargeRequests = [],
}) => {
  const isRw = language === 'rw';
  const minDeposit = adminSettings.minDeposit || 1000;
  const [selectedAmount, setSelectedAmount] = useState<number>(minDeposit);
  const [customAmount, setCustomAmount] = useState<string>(minDeposit.toString());
  const [paymentNumber, setPaymentNumber] = useState<string>(
    userPhone ? userPhone.replace(/^(\+250|250)/, '') : ''
  );
  const [txReference, setTxReference] = useState<string>('');
  const [method, setMethod] = useState<'mtn' | 'airtel'>('mtn');
  const [copiedField, setCopiedField] = useState<'number' | 'ussd' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [modalView, setModalView] = useState<'form' | 'checkout'>('form');
  const [activeCheckoutReq, setActiveCheckoutReq] = useState<RechargeRequest | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(600);
  const wasOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setSelectedAmount(minDeposit);
      setCustomAmount(minDeposit.toString());
      setPaymentNumber(userPhone ? userPhone.replace(/^(\+250|250)/, '') : '');
      setTxReference('');
      setError(null);
      setIsSubmitting(false);
      setIsRefreshing(false);
      setCopiedField(null);
      setModalView('form');
      setActiveCheckoutReq(null);
      setSecondsLeft(600);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, minDeposit, userPhone]);

  useEffect(() => {
    if (!isOpen || modalView !== 'checkout') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, modalView]);

  const liveCheckoutReq = useMemo(() => {
    if (!activeCheckoutReq) return null;
    return rechargeRequests.find((r) => r.id === activeCheckoutReq.id) || activeCheckoutReq;
  }, [activeCheckoutReq, rechargeRequests]);

  if (!isOpen) return null;

  const presetAmounts = [1000, 4000, 6000, 12500, 25000, 45000, 95000, 600000];

  const handleSelectPreset = (val: number) => {
    setSelectedAmount(val);
    setCustomAmount(val.toString());
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomAmount(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed)) {
      setSelectedAmount(parsed);
    }
  };

  const activeOfficialNumber =
    method === 'mtn' ? adminSettings.mtnNumber : adminSettings.airtelNumber;

  const handleCopyText = async (text: string, field: 'number' | 'ussd') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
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
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseInt(customAmount, 10);

    if (isNaN(amt) || amt < minDeposit) {
      setError(
        isRw
          ? `Amafaranga make yo kubitsa ni RWF ${minDeposit.toLocaleString()}`
          : `Minimum deposit is RWF ${minDeposit.toLocaleString()}`
      );
      return;
    }

    const cleanSender = normalizeRwandaPhone(paymentNumber);
    if (!/^07[2389]\d{7}$/.test(cleanSender)) {
      setError(
        isRw
          ? 'Shyiramo numero ya telefone ya MoMo / Airtel nyayo (imibare 10)'
          : 'Please enter a valid 10-digit Mobile Money phone number'
      );
      return;
    }

    const cleanTxId = txReference.trim();
    if (!cleanTxId || cleanTxId.length < 5 || !/^[a-zA-Z0-9._\-]{5,64}$/.test(cleanTxId)) {
      setError(
        isRw
          ? "Shyiramo nimero y'igikorwa cya MoMo / Airtel (Transaction ID) nyayo iri muri SMS yo kwishyura (byibuze imibare/inyuguti 5)."
          : 'Please enter the real MoMo / Airtel Transaction ID from your payment SMS (minimum 5 characters).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await onSubmitRecharge(amt, method, cleanSender, cleanTxId);
      const reqObj: RechargeRequest = created || {
        id: `req-${Date.now()}`,
        userId: '',
        userPhone: cleanSender,
        amount: amt,
        paymentMethod: method,
        transactionId: cleanTxId,
        senderPhone: cleanSender,
        status: 'pending',
        timestamp: new Date().toLocaleString('en-GB'),
      };
      setActiveCheckoutReq(reqObj);
      setSecondsLeft(600);
      setTxReference('');
      setModalView('checkout');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kohereza ubusabe bwo kubitsa.'
            : 'Failed to submit deposit request.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshCheckout = async () => {
    setIsRefreshing(true);
    try {
      if (onRefreshStatus) {
        await onRefreshStatus();
      }
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  const formatCountdown = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(hrs)} : ${pad(mins)} : ${pad(secs)}`;
  };

  if (modalView === 'checkout' && liveCheckoutReq) {
    const payMethod = liveCheckoutReq.paymentMethod;
    const payNumber =
      payMethod === 'mtn' ? adminSettings.mtnNumber : adminSettings.airtelNumber;
    const payAmount = liveCheckoutReq.amount;
    const ussdDisplay =
      payMethod === 'mtn'
        ? `*182*1*1*${payNumber}*${payAmount}#`
        : `*500*1*1*${payNumber}*${payAmount}#`;
    const ussdHref = `tel:${ussdDisplay.replace('#', '%23')}`;
    const paidAmount = liveCheckoutReq.status === 'approved' ? payAmount : 0;

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
        <div className="w-full max-w-md bg-white border border-[#eceef2] rounded-t-3xl sm:rounded-2xl max-h-[95vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom font-sans">
          {/* Top Lime Green Bar */}
          <div className="bg-[#16a34a] text-white px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setModalView('form')}
                aria-label="Back"
                className="p-1.5 rounded-lg bg-white/15 text-white hover:bg-white/25 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-[#15803d] shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
                <span className="text-xs font-black tracking-wide uppercase">
                  {liveCheckoutReq.status === 'approved'
                    ? isRw
                      ? 'BYEMEJWE'
                      : 'APPROVED'
                    : liveCheckoutReq.status === 'rejected'
                      ? isRw
                        ? 'BYANZWE'
                        : 'REJECTED'
                      : isRw
                        ? 'BIRAGENZURWA'
                        : 'PENDING VERIFICATION'}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-white/90 block leading-none">
                {isRw ? 'Igihe gisigaye' : 'Expires in'}
              </span>
              <span className="text-base font-black font-mono text-white tabular-nums tracking-wider">
                {formatCountdown(secondsLeft)}
              </span>
            </div>
          </div>

          {/* Scrollable Copy & Pay Body */}
          <div className="overflow-y-auto flex-1 p-4 space-y-5 bg-white">
            {/* Step 1 */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center shrink-0 pt-0.5">
                <div className="w-8 h-8 rounded-full border-2 border-[#16a34a] bg-[#f0fdf4] flex items-center justify-center text-[#16a34a]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="w-px flex-1 border-l-2 border-dashed border-[#bbf7d0] my-1.5" />
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <div>
                  <h3 className="text-base font-black text-[#111827] uppercase tracking-wide">
                    COPY &amp; PAY
                  </h3>
                  <p className="text-sm font-bold text-[#4b5563] mt-0.5 leading-relaxed">
                    {payMethod === 'mtn' ? (
                      <>
                        {isRw ? 'Konti ya ' : 'Official '}
                        <span className="font-black text-[#16a34a]">MTN MoMo</span>
                        {isRw ? ' yakiriye ubwishyu bwawe' : ' receiving account'}
                      </>
                    ) : (
                      <>
                        {isRw ? 'Konti ya ' : 'Official '}
                        <span className="font-black text-[#16a34a]">Airtel Money</span>
                        {isRw ? ' yakiriye ubwishyu bwawe' : ' receiving account'}
                      </>
                    )}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f7f8fa] border border-[#e5e7eb] p-4 space-y-3.5">
                  <div>
                    <span className="text-sm font-extrabold text-[#374151] block">
                      {isRw ? 'Amafaranga yose:' : 'Total Amount:'}
                    </span>
                    <span className="text-3xl font-black text-[#16a34a] tabular-nums tracking-tight block mt-0.5">
                      RWF {payAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e5e7eb]">
                    <div className="min-w-0">
                      <span className="text-xs font-extrabold text-[#4b5563] block">
                        {payMethod === 'mtn'
                          ? 'MTN MoMo Account:'
                          : 'Airtel Money Account:'}
                      </span>
                      <span className="text-2xl font-black font-mono text-[#111827] tracking-wide tabular-nums block mt-0.5">
                        {payNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(payNumber, 'number')}
                      aria-label="Copy payment number"
                      className="min-h-[42px] px-3 rounded-xl bg-[#16a34a] text-white hover:bg-[#15803d] flex items-center justify-center gap-1.5 text-sm font-black shrink-0 cursor-pointer"
                    >
                      {copiedField === 'number' ? (
                        <Check className="w-4 h-4 text-white" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>
                        {copiedField === 'number'
                          ? isRw
                            ? 'Byakoporowe'
                            : 'Copied'
                          : isRw
                            ? 'Koporora'
                            : 'Copy'}
                      </span>
                    </button>
                  </div>
                </div>

                <a
                  href={ussdHref}
                  className="w-full py-4 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-lg shadow-md active:scale-[0.99] transition-all flex items-center justify-center text-center"
                >
                  {isRw ? 'Kanda wishyure (Click to pay)' : 'Click to pay'}
                </a>

                <div className="flex items-center justify-center gap-2 text-center">
                  <span className="font-mono font-black text-base text-[#111827] tabular-nums select-all">
                    {ussdDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(ussdDisplay, 'ussd')}
                    aria-label="Copy USSD code"
                    className="p-2 rounded-lg text-[#16a34a] hover:bg-[#f0fdf4] cursor-pointer"
                  >
                    {copiedField === 'ussd' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center shrink-0 pt-0.5">
                <div className="w-8 h-8 rounded-full border-2 border-[#16a34a] bg-[#f0fdf4] flex items-center justify-center text-[#16a34a]">
                  <Check className="w-4 h-4" />
                </div>
                <div className="w-px flex-1 border-l-2 border-dashed border-[#bbf7d0] my-1.5" />
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div>
                  <h4 className="text-base font-black text-[#111827]">
                    {isRw ? 'Warangije kwishyura?' : 'Payment completed?'}
                  </h4>
                  <p className="text-sm font-bold text-[#4b5563] mt-0.5">
                    {isRw ? 'Kanda "' : 'Click "'}
                    <span className="font-black text-[#16a34a]">Refresh</span>
                    {isRw ? '" urebe niba byemejwe' : '" to check if it is successful'}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f9fafb] border border-[#e5e7eb] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-[#4b5563] block">
                        {isRw ? 'Ayamaze kwemezwa:' : 'Amount paid:'}
                      </span>
                      <span className="text-2xl font-black text-[#111827] tabular-nums">
                        RWF {paidAmount.toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRefreshCheckout}
                      disabled={isRefreshing}
                      className="px-4 py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-sm shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-70 shrink-0"
                    >
                      <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {liveCheckoutReq.status === 'approved' ? (
                    <div className="p-3 rounded-xl bg-[#16a34a] text-white text-sm font-black">
                      {isRw
                        ? 'Byemejwe na Admin! Amafaranga yageze kuri konti yawe.'
                        : 'Approved by Admin & credited to your account!'}
                    </div>
                  ) : liveCheckoutReq.status === 'rejected' ? (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-sm font-black">
                      {isRw
                        ? 'Ubu busabe bwanzwe na Admin. Ongera ugerageze cyangwa uvugane na Support.'
                        : 'Rejected by Admin — verify payment or contact support.'}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-[#4b5563] leading-relaxed">
                      {isRw
                        ? 'Ubwishyu bwemezwa mu minota 2-10. Kanda Refresh urebe impinduka.'
                        : 'The payment is expected to be successful in 2-10 minutes. Click Refresh to update results.'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-3 pt-1">
              <div className="w-8 h-8 rounded-full border-2 border-[#16a34a] bg-[#f0fdf4] flex items-center justify-center text-[#16a34a] shrink-0 mt-0.5">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="space-y-1 min-w-0">
                <div>
                  <span className="text-xs font-extrabold text-[#4b5563] block">
                    {isRw ? 'Numero yawe wishyuyeho:' : 'Your payment account:'}
                  </span>
                  <span className="text-base font-black font-mono text-[#111827] tabular-nums">
                    {liveCheckoutReq.senderPhone}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-extrabold text-[#4b5563] block">
                    {isRw ? 'Transaction ID yoherejwe:' : 'Submitted Transaction ID:'}
                  </span>
                  <span className="text-sm font-black font-mono text-[#16a34a] break-all">
                    {liveCheckoutReq.transactionId}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="px-4 py-3.5 border-t border-[#e5e7eb] bg-[#f9fafb] flex items-center justify-between gap-2 text-sm">
            <span className="text-[#4b5563] font-black">
              {isRw ? 'Kubitsa birakora 24/7.' : 'Recharges are available 24/7.'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-black cursor-pointer"
            >
              {isRw ? 'Funga' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
      <div className="w-full max-w-md bg-[#f4f6f8] border border-[#e5e7eb] rounded-t-3xl sm:rounded-2xl max-h-[95vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom font-sans">
        {/* Top Photo Hero Header */}
        <div className="relative h-44 shrink-0 overflow-hidden bg-[#14532d]">
          <img
            src={limeDepositBanner}
            alt="Lime Bike Recharge"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#111827] flex items-center justify-center shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#111827] flex items-center justify-center shadow-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
            <div>
              <span className="font-display text-2xl font-black tracking-tight text-white uppercase drop-shadow-sm block leading-none">
                {isRw ? 'Kubitsa' : 'Recharge'}
              </span>
              <span className="text-xs font-semibold text-[#86efac] block mt-1">
                LIME BIKE · 24/7 MoMo
              </span>
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/95 shadow-sm flex items-center gap-2 shrink-0">
              <ClipboardList className="w-4 h-4 text-[#16a34a]" />
              <span className="text-xs font-bold text-[#111827] tabular-nums">
                {isRw ? 'Kuri konti:' : 'Balance:'} RWF {userBalance.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-4 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Select recharge amount */}
            <div>
              <label className="block text-sm font-bold text-[#111827] mb-2">
                {isRw ? 'Hitamo amafaranga yo kubitsa' : 'Select recharge amount'}{' '}
                <span className="text-[#6b7280] font-semibold text-xs">
                  (Min RWF {minDeposit.toLocaleString()})
                </span>
              </label>

              <div className="grid grid-cols-4 gap-2">
                {presetAmounts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`py-2.5 px-1 text-center rounded-xl border text-xs font-bold tabular-nums transition-all cursor-pointer ${
                      selectedAmount === p
                        ? 'border-[#16a34a] bg-[#16a34a] text-white'
                        : 'border-[#e5e7eb] bg-white text-[#111827] hover:bg-[#f0fdf4]'
                    }`}
                  >
                    {p.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Enter other amount */}
            <div>
              <label className="block text-sm font-bold text-[#111827] mb-1.5">
                {isRw ? 'Andika andi mafaranga' : 'Enter other amount'}
              </label>
              <div className="flex rounded-xl border border-[#d1d5db] overflow-hidden focus-within:border-[#16a34a] bg-white">
                <span className="bg-[#f7f8fa] border-r border-[#d1d5db] px-4 py-3 text-sm font-bold text-[#111827] flex items-center">
                  RWF
                </span>
                <input
                  type="number"
                  value={customAmount}
                  onChange={handleCustomChange}
                  placeholder={isRw ? 'Andika amafaranga' : 'Enter amount'}
                  className="w-full px-3.5 py-3 text-base font-bold text-[#111827] focus:outline-none tabular-nums"
                  required
                />
              </div>
            </div>

            {/* Recharge method */}
            <div>
              <label className="block text-sm font-bold text-[#111827] mb-2">
                {isRw ? 'Uburyo bwo kwishyura' : 'Recharge method'}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMethod('mtn')}
                  className={`py-3 px-3 rounded-xl border text-sm font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    method === 'mtn'
                      ? 'bg-[#16a34a] text-white border-[#16a34a] shadow-xs'
                      : 'bg-white text-[#374151] border-[#d1d5db] hover:bg-[#f7f8fa]'
                  }`}
                >
                  <span>MTN MoMo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('airtel')}
                  className={`py-3 px-3 rounded-xl border text-sm font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    method === 'airtel'
                      ? 'bg-[#16a34a] text-white border-[#16a34a] shadow-xs'
                      : 'bg-white text-[#374151] border-[#d1d5db] hover:bg-[#f7f8fa]'
                  }`}
                >
                  <span>Airtel Money</span>
                </button>
              </div>
            </div>

            {/* Official Lime Bike Receiving Number & Direct USSD Dial */}
            <div className="p-4 rounded-2xl bg-[#f7f8fa] border border-[#e5e7eb] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#4b5563] block">
                    {method === 'mtn'
                      ? isRw
                        ? 'Numero ya MTN MoMo:'
                        : 'MTN MoMo Account:'
                      : isRw
                        ? 'Numero ya Airtel Money:'
                        : 'Airtel Money Account:'}
                  </span>
                  <span className="text-2xl font-black font-mono text-[#111827] block mt-0.5 tabular-nums">
                    {activeOfficialNumber}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(activeOfficialNumber, 'number')}
                  className="px-3.5 py-2.5 rounded-xl bg-[#16a34a] text-white text-xs font-bold hover:bg-[#15803d] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedField === 'number' ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>
                    {copiedField === 'number'
                      ? isRw
                        ? 'Yakoporowe'
                        : 'Copied'
                      : isRw
                        ? 'Koporora'
                        : 'Copy'}
                  </span>
                </button>
              </div>
              {(() => {
                const dialAmount = Math.max(minDeposit, Number(selectedAmount) || minDeposit);
                const ussdCode =
                  method === 'mtn'
                    ? `*182*1*1*${activeOfficialNumber}*${dialAmount}#`
                    : `*500*1*1*${activeOfficialNumber}*${dialAmount}#`;
                return (
                  <a
                    href={`tel:${ussdCode.replace('#', '%23')}`}
                    className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#d1d5db] text-[#111827] hover:bg-[#16a34a] hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 text-center"
                  >
                    <span>
                      {isRw ? 'Kanda hano wohereze ako kanya:' : 'Tap to dial & pay:'}{' '}
                      <span className="font-mono">{ussdCode}</span>
                    </span>
                  </a>
                );
              })()}
            </div>

            {/* Sender Phone Number */}
            <div>
              <label className="block text-sm font-bold text-[#111827] mb-1.5">
                {isRw ? 'Numero yawe wishyuriraho (MoMo / Airtel)' : 'Your payment account (MoMo / Airtel)'}
              </label>
              <div className="flex rounded-xl border border-[#d1d5db] overflow-hidden focus-within:border-[#16a34a] bg-white">
                <span className="bg-[#16a34a] text-white px-4 py-3 text-sm font-bold flex items-center gap-1.5 shrink-0">
                  <Smartphone className="w-4 h-4" />
                  +250
                </span>
                <input
                  type="tel"
                  value={paymentNumber}
                  onChange={(e) => setPaymentNumber(e.target.value)}
                  placeholder="078XXXXXXX"
                  className="w-full px-3.5 py-3 text-base font-bold font-mono text-[#111827] focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Required Real MoMo / Airtel Transaction Reference */}
            <div>
              <label className="block text-xs font-bold text-[#111827] mb-1">
                {isRw
                  ? "Nimero y'igikorwa muri SMS ya MoMo / Airtel (Transaction ID - Itegeko)"
                  : 'MoMo / Airtel Transaction ID from SMS (Required)'}
              </label>
              <input
                type="text"
                value={txReference}
                onChange={(e) => setTxReference(e.target.value)}
                minLength={5}
                maxLength={64}
                placeholder={isRw ? 'Urugero: 49281940212 cyangwa MP2605...' : 'e.g. 49281940212 or MP2605...'}
                className="w-full px-3.5 py-3 rounded-xl border border-[#d1d5db] text-sm font-mono font-bold text-[#111827] focus:outline-none focus:border-[#16a34a]"
                required
              />
              <p className="text-xs text-[#6b7280] mt-1">
                {isRw
                  ? 'Banza wishyure kuri numero iri hejuru, maze wandike Transaction ID iri mu butumwa (SMS) bwa MTN cyangwa Airtel.'
                  : 'Complete the transfer first, then enter the Transaction ID shown in your MTN MoMo / Airtel Money confirmation SMS.'}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
                {error}
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-base active:scale-[0.99] transition-all shadow-md cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
                <span>
                  {isSubmitting
                    ? isRw
                      ? 'Birakorwa...'
                      : 'Submitting...'
                    : isRw
                      ? 'Emeza Kubitsa'
                      : 'Submit Recharge'}
                </span>
              </button>
            </div>
          </form>

          {/* Recharge Instructions */}
          <div className="pt-4 border-t border-[#e5e7eb] space-y-2">
            <h4 className="text-base font-black text-[#111827]">
              {isRw ? 'Amabwiriza yo kubitsa' : 'Deposit Instructions'}
            </h4>
            <div className="space-y-1.5 text-sm font-bold text-[#4b5563] leading-relaxed">
              <p>
                1. {isRw ? `Amafaranga make yo kubitsa ni RWF ${minDeposit.toLocaleString()}. Kubitsa bikorwa igihe cyose (24/7).` : `Minimum deposit is RWF ${minDeposit.toLocaleString()}. Available 24/7.`}
              </p>
              <p>
                2. {isRw ? 'Nyuma yo kubitsa, ushobora kureba amakuru arambuye y’ubusabe bwawe muri Mine -> Records.' : 'After submitting, you can track your deposit details inside Mine -> Records.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
