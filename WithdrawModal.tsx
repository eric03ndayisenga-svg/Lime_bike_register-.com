import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileDown,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react';
import { UserAccount, AdminSettings, WithdrawRequest, Language } from '../types';
import { limeWithdrawScooter } from '../assets/images';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitWithdraw: (
    amount: number,
    method: 'mtn' | 'airtel',
    recipientPhone: string,
    recipientName: string
  ) => Promise<WithdrawRequest | null>;
  onSavePayoutAccount?: (
    method: 'mtn' | 'airtel',
    phone: string,
    name: string
  ) => Promise<boolean>;
  onOpenRecords?: () => void;
  hasOwnedDevice?: boolean;
  user: UserAccount;
  adminSettings: AdminSettings;
  language: Language;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  onSubmitWithdraw,
  onSavePayoutAccount,
  onOpenRecords,
  hasOwnedDevice = false,
  user,
  adminSettings,
  language,
}) => {
  const isRw = language === 'rw';
  const minWithdraw = adminSettings.minWithdrawal || 1000;
  const feePercent = adminSettings.withdrawalFeePercent ?? 10;

  const [amountInput, setAmountInput] = useState<string>('');
  const [method, setMethod] = useState<'mtn' | 'airtel'>(user.payoutMethod || 'mtn');
  const [recipientPhone, setRecipientPhone] = useState<string>(user.payoutPhone || '');
  const [recipientName, setRecipientName] = useState<string>(user.payoutName || '');
  const [showBindCard, setShowBindCard] = useState<boolean>(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [savingCard, setSavingCard] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedRequest, setSubmittedRequest] = useState<WithdrawRequest | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMethod(user.payoutMethod || 'mtn');
      setRecipientPhone(user.payoutPhone || '');
      setRecipientName(user.payoutName || '');
      setError(null);
      setCardError(null);
      setSubmittedRequest(null);
    }
  }, [isOpen, user.payoutMethod, user.payoutPhone, user.payoutName]);

  if (!isOpen) return null;

  const parsedAmount = Math.floor(Number(amountInput) || 0);
  const fee = Math.round((parsedAmount * feePercent) / 100);
  const netAmount = Math.max(0, parsedAmount - fee);

  const unlockedReferralAvailable = Math.max(
    0,
    (user.teamCommission || 0) - (user.totalWithdrawn || 0)
  );
  const maxWithdrawable = hasOwnedDevice
    ? user.balance
    : Math.min(user.balance, unlockedReferralAvailable);

  const hasSavedCard = Boolean(
    (user.payoutPhone && user.payoutPhone.trim().length >= 9) ||
      (recipientPhone && recipientPhone.trim().length >= 9 && !showBindCard)
  );

  const normalizePhone = (raw: string) => {
    let clean = raw.trim().replace(/[\s\-()]+/g, '');
    if (clean.startsWith('+250')) clean = '0' + clean.slice(4);
    else if (clean.startsWith('250') && clean.length >= 12) clean = '0' + clean.slice(3);
    else if (clean.length === 9 && clean.startsWith('7')) clean = '0' + clean;
    return clean;
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardError(null);
    const cleanPhone = normalizePhone(recipientPhone);
    if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
      setCardError(
        isRw
          ? 'Shyiramo numero ya MoMo / Airtel nyayo (078XXXXXXX).'
          : 'Enter a valid 10-digit Rwanda mobile number (e.g. 078XXXXXXX).'
      );
      return;
    }
    if (recipientName.trim().length < 2) {
      setCardError(
        isRw ? "Andika amazina ya nyir'iyi numero." : 'Enter account holder name.'
      );
      return;
    }

    setSavingCard(true);
    try {
      if (onSavePayoutAccount) {
        const ok = await onSavePayoutAccount(method, cleanPhone, recipientName.trim());
        if (!ok) {
          setCardError(isRw ? 'Ntibyakunze kubika konti.' : 'Could not bind card.');
          return;
        }
      }
      setRecipientPhone(cleanPhone);
      setShowBindCard(false);
    } finally {
      setSavingCard(false);
    }
  };

  const handleConfirmWithdraw = async () => {
    setError(null);

    if (!hasOwnedDevice && parsedAmount > maxWithdrawable) {
      setError(
        isRw
          ? 'Kugira ngo ubikuze Welcome Bonus (RWF 2,000), ugomba kuba ufite byibuze igicuruzwa kimwe waguze (VIP1+).'
          : 'To withdraw your Welcome Bonus (RWF 2,000), you must first purchase at least one Lime Bike product (VIP1+).'
      );
      return;
    }

    if (parsedAmount < minWithdraw) {
      setError(
        isRw
          ? `Amafaranga make yo kubikuza ni RWF ${minWithdraw.toLocaleString()}.`
          : `Minimum withdrawal amount is RWF ${minWithdraw.toLocaleString()}.`
      );
      return;
    }

    if (parsedAmount > user.balance) {
      setError(
        isRw
          ? 'Amafaranga ufite kuri konti ntabwo ahagije.'
          : 'Insufficient account balance.'
      );
      return;
    }

    const cleanPhone = normalizePhone(recipientPhone || user.payoutPhone || '');
    if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
      setShowBindCard(true);
      setError(
        isRw
          ? 'Banza uhitemo cyangwa wandike numero ya MoMo / Airtel yo kwakiriraho.'
          : 'Please bind a valid MoMo or Airtel receiving number first.'
      );
      return;
    }

    const holder = (recipientName || user.payoutName || 'Lime Bike Member').trim();

    setIsSubmitting(true);
    try {
      const result = await onSubmitWithdraw(parsedAmount, method, cleanPhone, holder);
      if (result) {
        setSubmittedRequest(result);
        setAmountInput('');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kubikuza. Ongera ugerageze.'
            : 'Withdrawal submission failed.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f7f8fa] overflow-y-auto animate-in fade-in duration-150">
      <div className="max-w-md mx-auto min-h-screen flex flex-col">
        {/* Top White Bar */}
        <div className="bg-white px-4 py-3.5 flex items-center justify-between border-b border-[#eceef2]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#f7f8fa] cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-medium text-[#111827]">
            {isRw ? 'Kubikuza' : 'Withdraw'}
          </h2>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenRecords) onOpenRecords();
            }}
            aria-label="Withdrawal Records"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#f7f8fa] cursor-pointer"
          >
            <FileDown className="w-5 h-5" />
          </button>
        </div>

        {/* Exploded Lime Gen4 E-Scooter Banner + Overlapping White Amount Pill */}
        <div className="bg-[#dce6ee] px-4 pt-3 pb-7">
          <img
            src={limeWithdrawScooter}
            alt="Lime Gen4 E-Scooter Components"
            referrerPolicy="no-referrer"
            className="w-full h-[185px] object-contain mx-auto rounded-2xl"
          />

          <div className="bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 shadow-xs border border-[#bbf7d0] -mt-3 relative z-10">
            <span className="text-xl font-bold text-[#16a34a] shrink-0">RWF</span>
            <input
              type="number"
              inputMode="numeric"
              min={minWithdraw}
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setError(null);
              }}
              placeholder={isRw ? 'Andika umubare w’amafaranga' : 'Enter withdrawal amount'}
              className="w-full bg-transparent text-base font-medium text-[#111827] placeholder:text-[#9ca3af] focus:outline-none"
            />
          </div>
        </div>

        {submittedRequest ? (
          <div className="px-4 py-6 flex-1">
            <div className="bg-white rounded-2xl border border-[#eceef2] p-6 text-center space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-full bg-[#16a34a] text-white mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#111827]">
                {isRw ? 'Ubusabe Bwoherejwe (Pending)' : 'Withdrawal Request Submitted'}
              </h3>
              <p className="text-sm text-[#6b7280]">
                {isRw
                  ? `RWF ${submittedRequest.netAmount.toLocaleString()} izoherezwa kuri ${submittedRequest.recipientPhone} nyuma yo kwemezwa na Admin.`
                  : `Net payout RWF ${submittedRequest.netAmount.toLocaleString()} will be credited to ${submittedRequest.recipientPhone}.`}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-sm cursor-pointer"
              >
                {isRw ? 'Subira Inyuma' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 py-5 space-y-5 flex-1">
            {/* Select Bank Card Divider */}
            <div className="flex items-center gap-3 text-xs text-[#6b7280]">
              <div className="flex-1 h-px bg-[#e5e7eb]" />
              <span>{isRw ? 'Hitamo konti ya MoMo' : 'Select bank card'}</span>
              <div className="flex-1 h-px bg-[#e5e7eb]" />
            </div>

            {/* Selectable Bank Card Row */}
            <button
              type="button"
              onClick={() => setShowBindCard(true)}
              className="w-full bg-white rounded-2xl px-4 py-4 flex items-center justify-between border border-[#eceef2] hover:border-[#d1d5db] transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <CreditCard className="w-5 h-5 text-[#111827] shrink-0" />
                {hasSavedCard ? (
                  <div className="min-w-0">
                    <span className="font-mono text-sm font-bold text-[#111827] block truncate">
                      {method.toUpperCase()} · {normalizePhone(recipientPhone || user.payoutPhone || '')}
                    </span>
                    {(recipientName || user.payoutName) && (
                      <span className="text-xs text-[#6b7280] block truncate">
                        {recipientName || user.payoutName}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="font-mono text-sm text-[#6b7280] tracking-widest">
                    ------- -----------
                  </span>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-[#9ca3af] shrink-0" />
            </button>

            {/* Balance & Fee Preview */}
            <div className="flex items-center justify-between text-xs text-[#6b7280] px-1">
              <span>
                {isRw ? 'Ufite:' : 'Balance:'}{' '}
                <strong className="font-mono text-[#111827]">
                  RWF {user.balance.toLocaleString()}
                </strong>
              </span>
              {parsedAmount > 0 && (
                <span>
                  {isRw ? 'Ayakiriwe:' : 'Net:'}{' '}
                  <strong className="font-mono text-[#16a34a]">
                    RWF {netAmount.toLocaleString()}
                  </strong>
                </span>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Lime Green Confirm Pill */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmWithdraw}
              className="w-full py-3.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] active:scale-[0.99] text-white font-semibold text-base shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting
                ? isRw
                  ? 'Birakorwa...'
                  : 'Submitting...'
                : isRw
                  ? 'Emeza'
                  : 'Confirm'}
            </button>

            {/* Numbered Lime Bike Withdrawal Rules */}
            <div className="text-xs text-[#6b7280] space-y-2 leading-relaxed pt-1 pb-6">
              {isRw ? (
                <>
                  <p>1. Amafaranga make yo kubikuza ni RWF {minWithdraw.toLocaleString()}, menshi ni RWF 5,000,000.</p>
                  <p>2. Ikiguzi cyo kubikuza ni {feePercent}% ku mubare ubikuza.</p>
                  <p>3. Ushobora gusaba kubikuza amasaha 24/7. Amafaranga agera kuri MTN MoMo cyangwa Airtel Money mu minota 5–30.</p>
                  <p>4. Reba neza ko nimero yawe ya MoMo / Airtel wanditse ihuye neza n’amazina ya nyirayo.</p>
                  <p>5. Kubikuza Welcome Bonus (RWF 2,000) bisaba kuba ufite byibuze igicuruzwa kimwe waguze (VIP1+).</p>
                </>
              ) : (
                <>
                  <p>1. Minimum withdrawal is RWF {minWithdraw.toLocaleString()} and maximum is RWF 5,000,000.</p>
                  <p>2. A withdrawal fee of {feePercent}% of the withdrawal amount applies.</p>
                  <p>3. Withdrawals are available 24/7. Funds are credited via MTN MoMo or Airtel Money shortly after review.</p>
                  <p>4. Ensure your bound Mobile Money number and holder name are accurate before confirming.</p>
                  <p>5. Withdrawing the Welcome Bonus (RWF 2,000) requires owning at least one purchased Lime Bike product (VIP1+).</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Inline Bind Bank Card Drawer */}
      {showBindCard && (
        <div className="fixed inset-0 z-60 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#eceef2] pb-3">
              <h3 className="text-base font-bold text-[#111827]">
                {isRw ? 'Shyiraho Konti yo Kwakiriraho' : 'Bind Bank Card / MoMo'}
              </h3>
              <button
                type="button"
                onClick={() => setShowBindCard(false)}
                className="w-8 h-8 rounded-full bg-[#f7f8fa] flex items-center justify-center text-[#374151] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMethod('mtn')}
                  className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    method === 'mtn'
                      ? 'bg-[#16a34a] text-white border-[#16a34a]'
                      : 'bg-white text-[#374151] border-[#e5e7eb]'
                  }`}
                >
                  MTN MoMo (078/079)
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('airtel')}
                  className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    method === 'airtel'
                      ? 'bg-[#16a34a] text-white border-[#16a34a]'
                      : 'bg-white text-[#374151] border-[#e5e7eb]'
                  }`}
                >
                  Airtel Money (072/073)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  {isRw ? 'Numero ya Telefone' : 'Mobile Money Number'}
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="078XXXXXXX"
                  className="w-full px-3.5 py-3 rounded-xl border border-[#d1d5db] font-mono text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  {isRw ? 'Amazina ya nyir’iyi numero' : 'Account Holder Name'}
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder={isRw ? 'Urugero: Jean Paul' : 'e.g. Jean Paul'}
                  className="w-full px-3.5 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-none focus:border-[#16a34a]"
                  required
                />
              </div>

              {cardError && (
                <p className="text-xs font-semibold text-rose-600">{cardError}</p>
              )}

              <button
                type="submit"
                disabled={savingCard}
                className="w-full py-3.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-sm font-bold cursor-pointer"
              >
                {savingCard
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
    </div>
  );
};
