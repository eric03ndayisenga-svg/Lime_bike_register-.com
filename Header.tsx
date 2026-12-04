import React from 'react';
import { Globe, Headphones, Bell, Shield } from 'lucide-react';
import { UserAccount, Language } from '../types';
import { limeBrandLogo } from '../assets/images';

interface HeaderProps {
  user: UserAccount;
  language: Language;
  onToggleLanguage: () => void;
  onOpenSupport: () => void;
  onOpenNoticeModal: () => void;
  onOpenAdmin: () => void;
  onOpenAbout: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  language,
  onToggleLanguage,
  onOpenSupport,
  onOpenNoticeModal,
  onOpenAdmin,
  onOpenAbout,
}) => {
  const isRw = language === 'rw';
  const isAdminAccount = user.isAdmin || user.phone === '0793002388';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#e5e7eb] max-w-md mx-auto w-full">
      <div className="px-4 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenAbout}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
          title="Lime Bike Info"
        >
          <img
            src={limeBrandLogo}
            alt="Lime Bike"
            className="w-9 h-9 rounded-full object-contain border border-[#dcfce7] bg-white p-0.5"
          />
          <div className="leading-none">
            <span className="font-display text-base font-black tracking-[0.14em] text-[#111827] uppercase whitespace-nowrap block">
              LIME BIKE
            </span>
            <span className="text-[10px] font-semibold text-[#16a34a] block mt-0.5">
              {isRw ? 'Amagare y’Amashanyarazi' : 'Smart Electric Mobility'}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[34px] px-2.5 py-1 rounded-full bg-[#f9fafb] border border-[#e5e7eb] text-xs font-bold text-[#111827] flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#16a34a]" />
            <span>{isRw ? 'RW' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNoticeModal}
            aria-label="Announcements"
            className="w-[34px] h-[34px] rounded-full bg-[#f9fafb] border border-[#e5e7eb] text-[#374151] flex items-center justify-center cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            aria-label="Customer Support"
            className="w-[34px] h-[34px] rounded-full bg-[#111827] text-white flex items-center justify-center cursor-pointer"
          >
            <Headphones className="w-4 h-4" />
          </button>

          {isAdminAccount && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin Console"
              className="min-h-[34px] px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
