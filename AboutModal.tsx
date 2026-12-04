import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  MapPin,
  Clock,
  Send,
  Bike,
} from 'lucide-react';
import { Language, AdminSettings } from '../types';
import { limeBrandLogo, limeAboutShowroom } from '../assets/images';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  language: Language;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  language,
}) => {
  const isRw = language === 'rw';
  const [activeSection, setActiveSection] = useState<'company' | 'products' | 'license' | 'contact'>('company');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border border-[#eceef2] rounded-t-3xl sm:rounded-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Header */}
        <div className="p-4 border-b border-[#eceef2] flex items-center justify-between bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white">
          <div className="flex items-center gap-3">
            <img
              src={limeBrandLogo}
              alt="Lime Bike Logo"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white tracking-tight">
                  Lime Bike UK
                </h3>
                <span className="text-[10px] font-bold text-[#16a34a] bg-white px-2 py-0.5 rounded-full">
                  Official
                </span>
              </div>
              <p className="text-xs text-white/85">
                {isRw
                  ? 'Amagare & Trotinette z’Amashanyarazi'
                  : 'Smart Electric Mobility & Daily Returns'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-4 p-1.5 bg-[#f5f6f7] border-b border-[#eceef2] text-xs font-bold gap-1">
          {(
            [
              { key: 'company', label: isRw ? 'Sosiyete' : 'Overview' },
              { key: 'products', label: isRw ? 'Amagare' : 'Fleet' },
              { key: 'license', label: isRw ? 'Ibyemezo' : 'License' },
              { key: 'contact', label: isRw ? 'Twandikire' : 'Contact' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSection(tab.key)}
              className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer ${
                activeSection === tab.key
                  ? 'bg-[#16a34a] text-white shadow-xs'
                  : 'text-[#4b5563] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto space-y-4 text-sm text-[#374151] leading-relaxed flex-1">
          {activeSection === 'company' && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden aspect-[16/9] border border-[#eceef2] bg-[#0d1f14]">
                <img
                  src={limeAboutShowroom}
                  alt="Lime Bike Smart Mobility Showroom"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div>
                <h4 className="font-bold text-base text-[#111827] mb-1">
                  {isRw ? 'Ibyerekeye Lime Bike (UK)' : 'About Lime Bike (UK)'}
                </h4>
                <p className="text-xs text-[#4b5563] leading-relaxed">
                  {isRw
                    ? 'Lime Bike ni sosiyete mpuzamahanga y’ingendo z’amashanyarazi ikomoka mu Bwongereza (London, UK), itanga amagare n’ama trotinette y’amashanyarazi guhera kuri VIP1 kugeza kuri VIP10. Buri munyamuryango abona inyungu buri masaha 24 kandi akabikuza amafaranga ye kuri MTN MoMo na Airtel Money (guhera kuri RWF 1,000).'
                    : 'Headquartered in London, United Kingdom (UK), Lime Bike operates shared electric bicycles, Gen4 e-scooters, and urban mobility hubs from VIP1 to VIP10. Earn daily returns credited every 24 hours with fast MTN MoMo & Airtel Money withdrawals from RWF 1,000.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="p-3.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0]">
                  <span className="text-[11px] uppercase font-bold text-[#4b5563] block">
                    Welcome Bonus
                  </span>
                  <span className="font-bold text-sm text-[#15803d]">+2,000 RWF</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0]">
                  <span className="text-[11px] uppercase font-bold text-[#4b5563] block">
                    Min Withdraw
                  </span>
                  <span className="font-bold text-sm text-[#16a34a]">RWF 1,000 · 10% Fee</span>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'products' && (
            <div className="space-y-3">
              <h4 className="font-bold text-base text-[#111827]">
                {isRw ? 'Ibyiciro bya VIP1 – VIP10' : 'Lime Bike VIP1 – VIP10 Fleet'}
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa]">
                  <h5 className="font-bold text-[#111827]">VIP1 – VIP4 City Cruisers</h5>
                  <p className="text-[#4b5563] mt-0.5">
                    {isRw
                      ? 'Lime Pedal City Bike (RWF 4,000 -> +700/munsi · iminsi 40), Lime Gen4 E-Scooter (RWF 6,000 -> +1,200/munsi · iminsi 50), Classic E-Bike (RWF 12,500 -> +3,300/munsi · iminsi 50) & Pro Twin Scooter Pack (RWF 25,000 · iminsi 50).'
                      : 'Lime Pedal City Bike (RWF 4,000 -> +700/day · 40 days), Lime Gen4 E-Scooter (RWF 6,000 -> +1,200/day · 50 days), Classic E-Bike (RWF 12,500 -> +3,300/day · 50 days) & Pro Twin Scooter Pack (RWF 25,000 · 50 days).'}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa]">
                  <h5 className="font-bold text-[#111827]">VIP5 – VIP7 Commercial Fleet</h5>
                  <p className="text-[#4b5563] mt-0.5">
                    {isRw
                      ? 'Metro Rider Fleet (RWF 45,000 -> +10,000/munsi), Seated Moped Cruiser (RWF 95,000 -> +21,500/munsi) na Park Fleet (RWF 600,000 -> +150,000/munsi) — byose mu minsi 50.'
                      : 'Commuter metro fleets and seated cruisers generating RWF 10,000 to RWF 150,000 daily across 50-day cycles.'}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa]">
                  <h5 className="font-bold text-[#111827]">VIP8 – VIP10 Smart City Hubs</h5>
                  <p className="text-[#4b5563] mt-0.5">
                    {isRw
                      ? 'All-Terrain Fat E-MTB, Regional Transit Pack na Smart City Dock Hub bitanga kugera kuri RWF 2,600,000 ku munsi (iminsi 50).'
                      : 'High-capacity regional fleets and solar smart-city hubs returning up to RWF 2,600,000 every 24 hours for 50 days.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'license' && (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] text-[#111827] space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#16a34a] shrink-0" />
                  <span className="font-bold text-sm">Lime Bike UK Smart Electric Mobility</span>
                </div>
                <p className="text-[#4b5563]">
                  {isRw
                    ? 'Sosiyete ikomoka mu Bwongereza (London, United Kingdom) ikora ibijyanye n’amagare n’ama trotinette y’amashanyarazi atangiza ibidukikije ku rwego mpuzamahanga, igatanga na serivisi zihuse za MTN MoMo na Airtel Money.'
                    : 'Originated and headquartered in London, United Kingdom (UK), operating green shared micro-mobility fleets across major cities worldwide with instant MTN MoMo and Airtel Money payout settlement.'}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-[#eceef2] space-y-2 bg-white">
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">{isRw ? 'Inkomoko:' : 'Origin / HQ:'}</span>
                  <span className="font-bold text-[#111827]">London, United Kingdom (UK)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">Registry Code:</span>
                  <span className="font-mono font-bold text-[#111827]">UK-LIME-2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b7280]">Referral Cashback:</span>
                  <span className="font-bold text-[#16a34a]">38% L1 · 2% L2 · 1% L3</span>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'contact' && (
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa] flex items-center gap-3">
                <MapPin className="w-4 h-4 text-[#16a34a] shrink-0" />
                <div>
                  <span className="font-bold text-[#111827] block">Lime Bike UK Headquarters</span>
                  <span className="text-[#4b5563]">London, United Kingdom · Smart Electric Mobility Hub</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa] flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#16a34a] shrink-0" />
                <div>
                  <span className="font-bold text-[#111827] block">Service Hours</span>
                  <span className="text-[#4b5563]">Customer Support 9:00 AM – 7:00 PM · Automated 24/7</span>
                </div>
              </div>

              <a
                href={adminSettings.telegramSupport || 'https://t.me/Lime_bike_supports'}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl bg-[#16a34a] text-white flex items-center justify-between font-bold"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-white" />
                  <span>@Telegram Service</span>
                </div>
                <span className="text-white/90">Open</span>
              </a>

              <a
                href={adminSettings.telegramGroup || 'https://t.me/lime_bikegroup'}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] flex items-center justify-between font-bold text-[#111827]"
              >
                <div className="flex items-center gap-2">
                  <Bike className="w-4 h-4 text-[#16a34a]" />
                  <span>@Official Telegram Group</span>
                </div>
                <span className="text-[#16a34a]">Join</span>
              </a>

              <a
                href={adminSettings.telegramChannel || 'https://t.me/lime_bike_channel'}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl border border-[#eceef2] bg-[#f7f8fa] flex items-center justify-between font-bold text-[#111827]"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#16a34a]" />
                  <span>@Official Telegram Channel</span>
                </div>
                <span className="text-[#16a34a]">Join</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
