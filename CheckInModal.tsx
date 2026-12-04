import React, { useState } from 'react';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserAccount, Language } from '../types';
import { limeCheckinCyclist } from '../assets/images';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onDailyCheckIn: () => Promise<boolean>;
  language: Language;
}

export const CheckInModal: React.FC<CheckInModalProps> = ({
  isOpen,
  onClose,
  user,
  onDailyCheckIn,
  language,
}) => {
  const isRw = language === 'rw';
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [justCheckedIn, setJustCheckedIn] = useState<boolean>(false);

  if (!isOpen) return null;

  const todayIso = new Date().toISOString().split('T')[0];
  const isCheckedInToday = justCheckedIn || user.lastCheckInDate === todayIso;
  const checkInDays = user.checkInCount ?? (user.lastCheckInDate ? 1 : 0);
  const cumulativeBonus = user.checkInBonusTotal ?? checkInDays * 100;

  const handleCheckIn = async () => {
    if (isCheckedInToday || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onDailyCheckIn();
      if (ok) {
        setJustCheckedIn(true);
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#16a34a', '#ffffff'],
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1610] text-white overflow-y-auto animate-in fade-in duration-150">
      <div className="max-w-md mx-auto min-h-screen flex flex-col">
        {/* Top Bar */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-medium tracking-tight">Check-in</h2>
          <div className="w-10" />
        </div>

        {/* Lime City Rider Visual */}
        <div className="relative w-full h-[270px] overflow-hidden">
          <img
            src={limeCheckinCyclist}
            alt="Lime Bike Daily Check-in"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1610] via-[#0b1610]/30 to-transparent" />
        </div>

        {/* Bonus Stats + Bright Lime Green Pill CTA */}
        <div className="px-6 -mt-8 relative z-10 text-center space-y-5 flex-1 flex flex-col">
          <div>
            <span className="font-mono text-2xl font-medium text-[#4ade80] block tabular-nums">
              RWF 100
            </span>
            <span className="text-xs text-[#9ca3af] block mt-1">
              {isRw ? 'Impano ya buri munsi' : 'Daily bonus'}
            </span>
          </div>

          <div className="grid grid-cols-2 py-2">
            <div>
              <span className="font-mono text-xl font-medium text-white block tabular-nums">
                RWF {cumulativeBonus.toLocaleString()}
              </span>
              <span className="text-xs text-[#9ca3af] block mt-1">
                {isRw ? 'Impano zose hamwe' : 'Cumulative bonus'}
              </span>
            </div>
            <div>
              <span className="font-mono text-xl font-medium text-white block tabular-nums">
                {checkInDays}
              </span>
              <span className="text-xs text-[#9ca3af] block mt-1">
                {isRw ? 'Iminsi wakoze Check-in' : 'Check-in days'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isCheckedInToday || submitting}
            onClick={handleCheckIn}
            className={`w-full py-3.5 rounded-full font-bold text-base transition-all shadow-lg flex items-center justify-center gap-2 ${
              isCheckedInToday
                ? 'bg-[#22c55e]/20 border border-[#22c55e]/60 text-[#4ade80] cursor-default'
                : 'bg-[#22c55e] hover:bg-[#16a34a] text-[#052e16] active:scale-[0.98] cursor-pointer'
            }`}
          >
            {isCheckedInToday ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>{isRw ? 'Wabikoze Uyu Munsi' : 'Checked in'}</span>
              </>
            ) : submitting ? (
              <span>{isRw ? 'Birakorwa...' : 'Checking in...'}</span>
            ) : (
              <span>{isRw ? 'Fata RWF 100 Uyu Munsi' : 'Check in'}</span>
            )}
          </button>

          {/* Numbered Rules */}
          <div className="text-left text-xs text-[#9ca3af] space-y-2.5 pt-3 pb-10 leading-relaxed">
            {isRw ? (
              <>
                <p>1. Wakira igihembo cya RWF 100 igihe ukoze Check-in ya buri munsi.</p>
                <p>
                  2. Amafaranga ya Check-in ushobora kuyabikuza igihe yageze kuri RWF 1,000.
                </p>
                <p>
                  3. Check-in ya buri munsi ivugururwa saa 00:00 buri joro. Komeza ugaruke buri munsi ubone ibindi bihembo!
                </p>
              </>
            ) : (
              <>
                <p>1. Receive a RWF 100 reward upon your daily check-in.</p>
                <p>
                  2. Check-in rewards can be withdrawn once accumulated to the RWF 1,000 minimum withdrawal amount.
                </p>
                <p>
                  3. Daily check-in refreshes at 00:00 each day. Complete daily check-ins for extra surprises!
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
