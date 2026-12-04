import React from 'react';
import { Home, Bike, Users, User } from 'lucide-react';
import { Language } from '../types';

export type TabType = 'home' | 'products' | 'tasks' | 'team' | 'profile';

interface NavigationProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
  language: Language;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onChangeTab,
  language,
}) => {
  const isRw = language === 'rw';

  const navItems: {
    id: TabType;
    labelRw: string;
    labelEn: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', labelRw: 'Ahabanza', labelEn: 'Home', icon: Home },
    { id: 'products', labelRw: 'Ibicuruzwa', labelEn: 'Product', icon: Bike },
    { id: 'team', labelRw: 'Itsinda', labelEn: 'Team', icon: Users },
    { id: 'profile', labelRw: 'Konti', labelEn: 'Mine', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#e5e7eb] max-w-md mx-auto pb-safe">
      <div className="grid grid-cols-4 h-[62px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentTab === item.id || (item.id === 'products' && currentTab === 'tasks');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#16a34a]' : 'text-[#9ca3af] hover:text-[#111827]'
              }`}
            >
              <Icon
                className={`w-[22px] h-[22px] ${
                  isActive ? 'stroke-[2.2] fill-[#16a34a]/10' : 'stroke-[1.7]'
                }`}
              />
              <span
                className={`text-[12px] leading-none tracking-tight ${
                  isActive ? 'font-bold text-[#16a34a]' : 'font-medium text-[#6b7280]'
                }`}
              >
                {isRw ? item.labelRw : item.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
