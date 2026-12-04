import React, { useState } from 'react';
import {
  CreditCard,
  Menu,
  X,
  Home,
  Bike,
  Wallet,
  Banknote,
  Users,
  Info,
  Headphones,
  ClipboardList,
  HelpCircle,
  Globe,
  Shield,
  LogOut,
  CheckSquare,
} from 'lucide-react';
import { Language } from '../types';

interface MemberTopBarProps {
  language: Language;
  isAdmin?: boolean;
  onCardAction?: () => void;
  onBrandClick?: () => void;
  onNavigate?: (tab: 'home' | 'products' | 'tasks' | 'team' | 'profile') => void;
  onOpenDeposit?: () => void;
  onOpenWithdraw?: () => void;
  onOpenAbout?: () => void;
  onOpenSupport?: () => void;
  onOpenRecords?: () => void;
  onOpenFaq?: () => void;
  onToggleLanguage?: () => void;
  onOpenAdmin?: () => void;
  onLogout?: () => void;
}

export const MemberTopBar: React.FC<MemberTopBarProps> = ({
  language,
  isAdmin = false,
  onCardAction,
  onBrandClick,
  onNavigate,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbout,
  onOpenSupport,
  onOpenRecords,
  onOpenFaq,
  onToggleLanguage,
  onOpenAdmin,
  onLogout,
}) => {
  const isRw = language === 'rw';
  const [menuOpen, setMenuOpen] = useState(false);

  const runAction = (fn?: () => void) => {
    setMenuOpen(false);
    if (fn) fn();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-[#e5e7eb] px-4 py-3 flex items-center justify-between w-full max-w-md mx-auto">
        <button
          type="button"
          onClick={() => runAction(onBrandClick || (() => onNavigate?.('home')))}
          className="text-left cursor-pointer group flex flex-col"
        >
          <span className="font-display text-[17px] font-bold tracking-[0.24em] text-[#111827] uppercase leading-none">
            MEMBER
          </span>
          <span className="text-[10px] font-bold tracking-[0.16em] text-[#16a34a] uppercase mt-1 leading-none">
            LIME BIKE
          </span>
        </button>

        <div className="flex items-start gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => runAction(onCardAction || onOpenDeposit || onOpenWithdraw)}
            aria-label={isRw ? 'Konti & Kubitsa' : 'Wallet & Recharge'}
            className="w-10 h-10 rounded-full border border-[#e5e7eb] bg-white hover:border-[#111827] text-[#374151] flex items-center justify-center transition-colors cursor-pointer mt-0.5"
          >
            <CreditCard className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Member Menu"
            className="flex flex-col items-center cursor-pointer group"
          >
            <span className="w-10 h-10 rounded-full bg-[#111827] group-hover:bg-[#16a34a] text-white flex items-center justify-center transition-colors shadow-xs">
              {menuOpen ? (
                <X className="w-[18px] h-[18px] stroke-[2]" />
              ) : (
                <Menu className="w-[18px] h-[18px] stroke-[2]" />
              )}
            </span>
            <span className="text-[8.5px] font-bold tracking-[0.18em] text-[#6b7280] uppercase mt-1 leading-none">
              MENU
            </span>
          </button>
        </div>
      </header>

      {/* Clean Slide-down Lime Bike MEMBER Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-center items-start animate-in fade-in duration-150"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border-b border-[#e5e7eb] shadow-2xl overflow-hidden animate-in slide-in-from-top duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-[#e5e7eb] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-[0.22em] text-[#16a34a] uppercase block">
                  LIME BIKE MEMBER
                </span>
                <span className="text-base font-bold text-[#111827]">
                  {isRw ? 'Ibikubiyemo' : 'Navigation Menu'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close Menu"
                className="w-10 h-10 rounded-full bg-[#111827] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 gap-2.5 max-h-[75vh] overflow-y-auto">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('home'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                  >
                    <Home className="w-4 h-4 text-[#16a34a] shrink-0" />
                    <span className="text-sm font-semibold text-[#111827]">
                      {isRw ? 'Ahabanza' : 'Home'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('products'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                  >
                    <Bike className="w-4 h-4 text-[#16a34a] shrink-0" />
                    <span className="text-sm font-semibold text-[#111827]">
                      {isRw ? 'Ibicuruzwa VIP' : 'Products'}
                    </span>
                  </button>
                </>
              )}

              {onOpenDeposit && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenDeposit)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <Wallet className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Kubitsa' : 'Deposit'}
                  </span>
                </button>
              )}

              {onOpenWithdraw && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenWithdraw)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <Banknote className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Kubikuza' : 'Withdraw'}
                  </span>
                </button>
              )}

              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('tasks'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                  >
                    <CheckSquare className="w-4 h-4 text-[#16a34a] shrink-0" />
                    <span className="text-sm font-semibold text-[#111827]">
                      {isRw ? 'Imirimo' : 'Task Center'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('team'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#16a34a] shrink-0" />
                    <span className="text-sm font-semibold text-[#111827]">
                      {isRw ? 'Itsinda' : 'Team'}
                    </span>
                  </button>
                </>
              )}

              {onOpenAbout && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenAbout)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <Info className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Ibyerekeye' : 'About Us'}
                  </span>
                </button>
              )}

              {onOpenSupport && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenSupport)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <Headphones className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Ubufasha' : 'Support'}
                  </span>
                </button>
              )}

              {onOpenRecords && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenRecords)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Ibyakozwe' : 'Records'}
                  </span>
                </button>
              )}

              {onOpenFaq && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenFaq)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#16a34a] hover:bg-[#f0fdf4] text-left cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-[#16a34a] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">FAQ</span>
                </button>
              )}

              {onToggleLanguage && (
                <button
                  type="button"
                  onClick={() => runAction(onToggleLanguage)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#e5e7eb] hover:border-[#111827] text-left cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-[#111827] shrink-0" />
                  <span className="text-sm font-semibold text-[#111827]">
                    {isRw ? 'Language: RW → EN' : 'Ururimi: EN → RW'}
                  </span>
                </button>
              )}

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenAdmin)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-[#16a34a] text-white text-left cursor-pointer"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-bold">Admin Console</span>
                </button>
              )}
            </div>

            {onLogout && (
              <div className="px-4 py-3 border-t border-[#e5e7eb] bg-[#f9fafb]">
                <button
                  type="button"
                  onClick={() => runAction(onLogout)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#e5e7eb] bg-white hover:bg-[#f0fdf4] hover:border-[#16a34a] text-[#111827] hover:text-[#16a34a] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isRw ? 'Sohoka muri konti' : 'Log out'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
