import React, { useState } from 'react';
import {
  X,
  HelpCircle,
  ChevronDown,
  TrendingUp,
  Crown,
  Wallet,
  CheckCircle2,
  ArrowRight,
  Headphones,
} from 'lucide-react';
import { Language, AdminSettings, VIPProduct } from '../types';
import { limeBrandLogo } from '../assets/images';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  products: VIPProduct[];
  language: Language;
  onOpenDeposit?: () => void;
  onNavigateToProducts?: () => void;
  onOpenSupport?: () => void;
}

type FaqCategory = 'all' | 'investing' | 'vip' | 'withdrawal';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  questionRw: string;
  questionEn: string;
  answerRw: string;
  answerEn: string;
  stepsRw?: string[];
  stepsEn?: string[];
}

export const FaqModal: React.FC<FaqModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  products,
  language,
  onOpenDeposit,
  onNavigateToProducts,
  onOpenSupport,
}) => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [expandedId, setExpandedId] = useState<string>('start-1');

  if (!isOpen) return null;

  const isRw = language === 'rw';
  const minDeposit = adminSettings.minDeposit || 1000;
  const minWithdrawal = adminSettings.minWithdrawal || 1000;
  const feePercent = adminSettings.withdrawalFeePercent ?? 10;

  const faqItems: FaqItem[] = [
    {
      id: 'start-1',
      category: 'investing',
      questionRw: 'Natangira nte gushora imari muri Lime Bike?',
      questionEn: 'How do I start investing on Lime Bike?',
      answerRw:
        'Gutangira muri Lime Bike biroroshye: tangirira kuri VIP1 (RWF 4,000 -> +700 RWF/munsi · iminsi 40) cyangwa VIP2 Lime Gen4 E-Scooter (RWF 6,000 -> +1,200 RWF/munsi)!',
      answerEn:
        'Starting on Lime Bike is fast using MTN MoMo or Airtel Money: start at VIP1 (RWF 4,000 -> +700 RWF/day · 40 days) or VIP2 Lime Gen4 E-Scooter (RWF 6,000 -> +1,200 RWF/day)!',
      stepsRw: [
        'Fungura konti yawe maze uhite ubona impano yo kwiyandikisha ya RWF 2,000.',
        `Kanda kuri "Kubitsa" (Recharge), wohereze nibura RWF ${minDeposit.toLocaleString()} kuri MTN (${adminSettings.mtnNumber}) cyangwa Airtel (${adminSettings.airtelNumber}).`,
        'Jya kuri "Product" ugure VIP1, VIP2 cyangwa ikindi cyiciro wifuza (ushobora kugura ibikoresho byinshi).',
        'Inyungu yikora buri masaha 24 kandi ushobora kubikuza igihe cyose kuri MoMo na Airtel.',
      ],
      stepsEn: [
        'Register your account and receive RWF 2,000 Registration Bonus immediately.',
        `Tap "Recharge", deposit from RWF ${minDeposit.toLocaleString()} via MTN (${adminSettings.mtnNumber}) or Airtel (${adminSettings.airtelNumber}).`,
        'Purchase VIP1, VIP2 Lime Gen4 E-Scooter, or higher in "Product" (multiple bikes allowed).',
        'Daily income credits every 24 hours and can be withdrawn anytime via MoMo or Airtel.',
      ],
    },
    {
      id: 'vip-1',
      category: 'vip',
      questionRw: 'Ibyiciro bya VIP1 – VIP10 bikora bite?',
      questionEn: 'How do VIP1 – VIP10 Lime Bike tiers work?',
      answerRw:
        'Buri cyiciro kuva kuri VIP1 (RWF 4,000 -> +700 RWF/munsi · iminsi 40) kugeza kuri VIP10 (RWF 5,000,000 -> +2,600,000 RWF/munsi) cyinjiza inyungu buri masaha 24. Komisiyo z’itsinda ni 38% (L1), 2% (L2), 1% (L3).',
      answerEn:
        'Every VIP tier from VIP1 (RWF 4,000 -> +700 RWF/day · 40 days) up to VIP10 (RWF 5,000,000 -> +2,600,000 RWF/day) earns automated 24h returns. Team cashback: 38% L1, 2% L2, 1% L3.',
    },
    {
      id: 'withdraw-1',
      category: 'withdrawal',
      questionRw: 'Amabwiriza yo kubikuza amafaranga ni ayahe?',
      questionEn: 'What are the withdrawal rules?',
      answerRw: `Kubikuza bitangira kuri RWF ${minWithdrawal.toLocaleString()} n’ikiguzi cya ${feePercent}% mu masaha 4–24 kuri MTN MoMo cyangwa Airtel Money.`,
      answerEn: `Minimum withdrawal is RWF ${minWithdrawal.toLocaleString()} with a ${feePercent}% processing fee, credited within 4–24 hours via MTN MoMo or Airtel Money.`,
    },
  ];

  const filteredItems =
    activeCategory === 'all'
      ? faqItems
      : faqItems.filter((item) => item.category === activeCategory);

  const getCategoryMeta = (cat: Exclude<FaqCategory, 'all'>) => {
    if (cat === 'investing') return { label: isRw ? 'Gushora' : 'Investing', icon: TrendingUp };
    if (cat === 'vip') return { label: 'VIP', icon: Crown };
    return { label: isRw ? 'Kubikuza' : 'Withdraw', icon: Wallet };
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border border-[#eceef2] rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Header */}
        <div className="p-4 border-b border-[#eceef2] flex items-center justify-between bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white">
          <div className="flex items-center gap-3">
            <img
              src={limeBrandLogo}
              alt="Lime Bike"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">Lime Bike</h3>
                <span className="text-[10px] font-bold text-[#16a34a] bg-white px-2 py-0.5 rounded-full uppercase">
                  FAQ
                </span>
              </div>
              <p className="text-xs text-white/85">
                {isRw ? 'Ibibazo Bikunze Kubazwa · Lime Bike UK' : 'Lime Bike UK Guide'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 p-1.5 bg-[#f5f6f7] border-b border-[#eceef2] text-xs font-bold gap-1">
          {(
            [
              { key: 'all', label: isRw ? 'Byose' : 'All' },
              { key: 'investing', label: isRw ? 'Gushora' : 'Investing' },
              { key: 'vip', label: 'VIP' },
              { key: 'withdrawal', label: isRw ? 'Kubikuza' : 'Withdraw' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveCategory(t.key)}
              className={`py-2 px-1 rounded-lg text-center cursor-pointer ${
                activeCategory === t.key ? 'bg-[#16a34a] text-white' : 'text-[#4b5563]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-white">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#16a34a] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold">Lime Bike — Quick Guide</p>
              <p className="text-xs text-white/85">
                {isRw
                  ? 'VIP1–VIP10 · Kubitsa RWF 1,000+ · Kubikuza RWF 1,000+'
                  : 'VIP1–VIP10 · Min Deposit 1,000 · Min Withdraw 1,000'}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const meta = getCategoryMeta(item.category);
              const CatIcon = meta.icon;
              const steps = isRw ? item.stepsRw : item.stepsEn;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#eceef2] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? '' : item.id)}
                    className="w-full p-4 flex items-start justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#16a34a] text-white">
                        <CatIcon className="w-3 h-3" />
                        <span>{meta.label}</span>
                      </span>
                      <h4 className="text-sm font-bold text-[#111827]">
                        {isRw ? item.questionRw : item.questionEn}
                      </h4>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#111827] shrink-0 mt-1 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-2 text-xs text-[#374151] leading-relaxed border-t border-[#f1f5f9]">
                      <p className="pt-2.5">{isRw ? item.answerRw : item.answerEn}</p>
                      {steps &&
                        steps.map((s, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 bg-[#f0fdf4] p-2.5 rounded-xl"
                          >
                            <span className="w-5 h-5 rounded-full bg-[#16a34a] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span>{s}</span>
                          </div>
                        ))}
                      {item.id === 'vip-1' && products.length > 0 && (
                        <div className="bg-[#f7f8fa] rounded-xl border border-[#eceef2] overflow-hidden mt-2">
                          <div className="divide-y divide-[#eceef2]">
                            {products.slice(0, 6).map((prod) => (
                              <div
                                key={prod.id}
                                className="px-3 py-2 flex items-center justify-between text-xs"
                              >
                                <span className="font-bold text-[#111827]">
                                  VIP{prod.vipLevel}
                                </span>
                                <span className="font-mono text-[#4b5563]">
                                  RWF {prod.price.toLocaleString()}
                                </span>
                                <span className="font-mono font-bold text-[#16a34a]">
                                  +{prod.dailyIncome.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-[#eceef2] bg-[#f7f8fa] flex items-center gap-2">
          {onNavigateToProducts && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToProducts();
              }}
              className="flex-1 py-2.5 px-3 rounded-full bg-white border border-[#16a34a] text-[#16a34a] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{isRw ? 'Reba VIP' : 'View VIP'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenDeposit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="flex-1 py-2.5 px-3 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isRw ? 'Kubitsa' : 'Recharge'}</span>
            </button>
          )}
          {onOpenSupport && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSupport();
              }}
              className="p-2.5 rounded-full border border-[#d1d5db] bg-white text-[#111827] cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
