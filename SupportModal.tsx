import React from 'react';
import { ChevronLeft, ChevronRight, Send, MessageSquare } from 'lucide-react';
import { AdminSettings, Language } from '../types';
import { limeSupportDesk } from '../assets/images';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  onOpenLiveChat?: () => void;
  language: Language;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  onOpenLiveChat,
  language,
}) => {
  if (!isOpen) return null;

  const isRw = language === 'rw';
  const telegramServiceUrl = adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports';
  const telegramGroupUrl = adminSettings.telegramGroup || 'https://t.me/lime_bikegroup';
  const telegramChannelUrl = adminSettings.telegramChannel || 'https://t.me/lime_bike_channel';

  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto animate-in fade-in duration-150">
      <div className="max-w-md mx-auto min-h-screen flex flex-col">
        {/* Top White Bar */}
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#f1f5f9]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#111827] hover:bg-[#f7f8fa] cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-medium text-[#111827]">
            {isRw ? 'Ubufasha' : 'Customer Service'}
          </h2>
          <div className="w-9" />
        </div>

        {/* Body */}
        <div className="px-5 py-6 space-y-5 flex-1">
          <h3 className="text-[15px] font-medium text-[#111827]">
            {isRw
              ? 'Umukozi w’ubufasha wawe wa Lime Bike'
              : 'Your dedicated Lime Bike service representative'}
          </h3>

          {/* 3 Clean Telegram Service Rows */}
          <div className="space-y-3">
            <a
              href={telegramServiceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#f7f8fa] hover:bg-[#f0f2f5] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4 -ml-0.5" />
                </div>
                <span className="text-sm font-medium text-[#111827]">
                  @Telegram Service
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9ca3af]" />
            </a>

            <a
              href={telegramGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#f7f8fa] hover:bg-[#f0f2f5] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4 -ml-0.5" />
                </div>
                <span className="text-sm font-medium text-[#111827]">
                  @Official Telegram Group
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9ca3af]" />
            </a>

            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#f7f8fa] hover:bg-[#f0f2f5] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4 -ml-0.5" />
                </div>
                <span className="text-sm font-medium text-[#111827]">
                  @Official Telegram Channel
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9ca3af]" />
            </a>

            {onOpenLiveChat && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLiveChat();
                }}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#16a34a] text-white hover:bg-[#15803d] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold">
                    {isRw ? 'Vugana natwe ako kanya (Live Chat)' : 'Live Chat Desk (24/7)'}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/80" />
              </button>
            )}
          </div>

          {/* 3 Feature Columns */}
          <div className="grid grid-cols-3 text-center pt-1 pb-1">
            <div>
              <span className="text-xs font-medium text-[#111827] block">Private</span>
              <span className="text-xs text-[#16a34a] font-semibold block mt-0.5">1 on 1</span>
            </div>
            <div>
              <span className="text-xs font-medium text-[#111827] block">Fast</span>
              <span className="text-xs text-[#16a34a] font-semibold block mt-0.5">&lt;1 m</span>
            </div>
            <div>
              <span className="text-xs font-medium text-[#111827] block">Major</span>
              <span className="text-xs text-[#16a34a] font-semibold block mt-0.5">24/7</span>
            </div>
          </div>

          {/* Lime Bike Support Fleet Visual */}
          <div className="rounded-2xl overflow-hidden bg-[#f7f8fa]">
            <img
              src={limeSupportDesk}
              alt="Lime Bike Customer Service"
              referrerPolicy="no-referrer"
              className="w-full max-h-[300px] object-cover object-top"
            />
          </div>

          <p className="text-xs text-[#9ca3af] text-center">
            {isRw
              ? '*Ubufasha buboneka ku murongo kuva saa 9:00 AM kugeza saa 7:00 PM.'
              : '*Customer service is available online from 9:00 AM to 7:00 PM.'}
          </p>

          {/* TIPS */}
          <div className="text-xs text-[#6b7280] space-y-2 pb-6 leading-relaxed">
            <span className="font-bold text-[#111827] block uppercase">TIPS:</span>
            {isRw ? (
              <>
                <p>
                  1. Niba ugize ikibazo igihe ukoresha Lime Bike, banza uvugishe ubufasha kugira ngo bagufashe kugenzura.
                </p>
                <p>
                  2. Niba wibagiwe konti yawe cyangwa ijambo ry’ibanga, vugisha ubufasha bagufashe kubigarura.
                </p>
              </>
            ) : (
              <>
                <p>
                  1. If you have any issues during use, please contact Lime Bike customer service first to verify the problem.
                </p>
                <p>
                  2. If you forget your account or login password, please contact customer service to retrieve them.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
