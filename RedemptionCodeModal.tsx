import React, { useState } from 'react';
import {
  X,
  Gift,
  Tag,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Language } from '../types';

interface RedemptionCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRedeem: (
    code: string
  ) =>
    | Promise<{ success: boolean; message: string; amount?: number }>
    | { success: boolean; message: string; amount?: number };
  language: Language;
}

export const RedemptionCodeModal: React.FC<RedemptionCodeModalProps> = ({
  isOpen,
  onClose,
  onRedeem,
  language,
}) => {
  const isRw = language === 'rw';
  const [code, setCode] = useState<string>('');
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const result = await onRedeem(code.trim().toUpperCase());
    if (result.success) {
      setStatus({
        type: 'success',
        message: result.message,
      });
      setCode('');
    } else {
      setStatus({
        type: 'error',
        message: result.message,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-md bg-white border border-[#eceef2] rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#eceef2] bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#16a34a] flex items-center justify-center font-bold">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">
                {isRw ? "Cungura Kode y'Impano" : 'Redeem Gift Code'}
              </h3>
              <p className="text-xs text-white/85">
                {isRw ? 'Kode Yemewe na Lime Bike' : 'Official Lime Bike Vouchers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-2">
            <div className="flex items-center gap-2 text-[#111827] font-bold text-xs">
              <Sparkles className="w-4 h-4 text-[#16a34a]" />
              <span>{isRw ? 'Kode Zizewe za Sosiyete' : 'Official Company Vouchers'}</span>
            </div>
            <p className="text-xs text-[#4b5563] leading-relaxed">
              {isRw
                ? "Kode z'impano zitangwa na Lime Bike binyuze kuri Telegram Channel na Telegram Service."
                : 'Gift codes are officially distributed by Lime Bike through our Telegram channel and customer service.'}
            </p>
            <a
              href="https://t.me/lime_bike_channel"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16a34a] hover:underline mt-1"
            >
              <span>
                {isRw ? 'Injira muri @lime_bike_channel ubone kode nshya' : 'Join @lime_bike_channel for latest codes'}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {status.type === 'success' && (
            <div className="p-3.5 rounded-xl bg-[#16a34a] text-white text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-[#111827] block mb-1.5 uppercase tracking-wider">
                {isRw ? 'Andika Kode yawe hano:' : 'Enter Gift Code:'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    if (status.type) setStatus({ type: null, message: '' });
                  }}
                  placeholder="e.g. LIME-2026"
                  className="w-full pl-4 pr-10 py-3.5 rounded-xl bg-white border border-[#d1d5db] text-[#111827] font-mono font-bold text-base uppercase tracking-wider focus:outline-none focus:border-[#16a34a]"
                  required
                />
                <Tag className="w-4 h-4 text-[#16a34a] absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm uppercase tracking-wider shadow-md active:scale-98 transition-all cursor-pointer"
            >
              {isRw ? 'CUNGURA IYI MPANO' : 'REDEEM GIFT NOW'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
