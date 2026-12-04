import React from 'react';
import { Gift, Sparkles, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';

interface WelcomeBonusModalProps {
  isOpen: boolean;
  onClaim: () => void;
  onClose?: () => void;
  language: Language;
}

export const WelcomeBonusModal: React.FC<WelcomeBonusModalProps> = ({
  isOpen,
  onClaim,
  onClose,
  language,
}) => {
  if (!isOpen) return null;

  const isRw = language === 'rw';

  const handleClaim = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#16a34a', '#22c55e', '#ffffff'],
    });
    onClaim();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white border border-[#eceef2] rounded-3xl p-6 text-center shadow-2xl space-y-4 relative">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 p-2 rounded-full bg-[#f5f6f7] text-[#111827] hover:bg-[#16a34a] hover:text-white transition-colors cursor-pointer"
          >
            <span className="text-sm font-black leading-none">&times;</span>
          </button>
        )}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#16a34a] to-[#15803d] mx-auto flex items-center justify-center text-white shadow-lg">
          <Gift className="w-8 h-8" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white bg-[#16a34a] px-3.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isRw ? 'Impano yo Kwinjira' : 'Welcome Gift'}</span>
          </div>
          <h3 className="font-bold text-[#111827] text-2xl tracking-tight">
            {isRw ? 'Murakaza Neza muri Lime Bike!' : 'Welcome to Lime Bike!'}
          </h3>
          <p className="text-xs font-medium text-[#4b5563] leading-relaxed">
            {isRw
              ? "Konti yawe nshya yahawe impano y'ikaze ya RWF 2,000 n'amahirwe 2 yo kuzunguza Lucky Wheel!"
              : 'Your new account has received a RWF 2,000 registration bonus plus 2 free Lucky Wheel spins!'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#f0fdf4] border border-[#bbf7d0] flex items-center justify-around">
          <div>
            <span className="text-[11px] text-[#4b5563] uppercase font-bold block">
              {isRw ? 'Impano' : 'Reg Bonus'}
            </span>
            <span className="text-xl font-bold text-[#16a34a] font-mono">
              +2,000 RWF
            </span>
          </div>
          <div className="w-px h-9 bg-[#bbf7d0]" />
          <div>
            <span className="text-[11px] text-[#4b5563] uppercase font-bold block">
              {isRw ? 'Kuzunguza' : 'Free Spins'}
            </span>
            <span className="text-xl font-bold text-[#111827] font-mono">
              +2 Spins
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClaim}
          className="w-full py-3.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm uppercase tracking-wider shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle className="w-5 h-5" />
          <span>{isRw ? 'BYAKIRIWE · KOMEZA' : 'CREDITED · CONTINUE'}</span>
        </button>
      </div>
    </div>
  );
};
