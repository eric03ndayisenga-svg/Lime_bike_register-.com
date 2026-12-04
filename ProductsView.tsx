import React, { useState } from 'react';
import { ChevronRight, CheckCircle2, X, Zap } from 'lucide-react';
import { UserAccount, VIPProduct, InvestmentRecord, Language } from '../types';
import {
  limeBrandLogo,
  limeProductBanner,
  limeVip0CityBike,
  limeVip1Scooter,
  limeClassicEbike,
  limeVip3TwinScooters,
  limeVip4MetroRider,
  limeSeatedScooter,
  limeVip6ParkFleet,
  limeOffroadEbike,
  limeVip8TransitPack,
  limeVip9CityHub,
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';

interface ProductsViewProps {
  user: UserAccount;
  products: VIPProduct[];
  activeInvestments: InvestmentRecord[];
  onInvest: (product: VIPProduct) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw?: () => void;
  onOpenAbout?: () => void;
  onOpenSupport?: () => void;
  onToggleLanguage?: () => void;
  onNavigate?: (tab: 'home' | 'products' | 'tasks' | 'team' | 'profile') => void;
  onOpenAdmin?: () => void;
  onLogout?: () => void;
  language: Language;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  user,
  products,
  activeInvestments,
  onInvest,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbout,
  onOpenSupport,
  onToggleLanguage,
  onNavigate,
  onOpenAdmin,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const [selectedProduct, setSelectedProduct] = useState<VIPProduct | null>(null);
  const [showMyProducts, setShowMyProducts] = useState<boolean>(false);

  const getProductImage = (product: VIPProduct) => {
    if (product.image) return product.image;
    switch (product.vipLevel) {
      case 1:
        return limeVip0CityBike;
      case 2:
        return limeVip1Scooter;
      case 3:
        return limeClassicEbike;
      case 4:
        return limeVip3TwinScooters;
      case 5:
        return limeVip4MetroRider;
      case 6:
        return limeSeatedScooter;
      case 7:
        return limeVip6ParkFleet;
      case 8:
        return limeOffroadEbike;
      case 9:
        return limeVip8TransitPack;
      case 10:
      default:
        return limeVip9CityHub;
    }
  };

  const activeOnly = activeInvestments.filter((inv) => inv.status === 'active');
  const totalProductRevenue = activeInvestments.reduce(
    (sum, inv) => sum + (inv.totalIncomeEarned || 0),
    0
  );

  const countOwnedForProduct = (productId: string) =>
    activeInvestments.filter((inv) => inv.productId === productId).length;

  const sortedProducts = [...products].sort((a, b) => a.vipLevel - b.vipLevel);

  const handleConfirmPurchase = () => {
    if (!selectedProduct) return;
    if (user.balance < selectedProduct.price) {
      setSelectedProduct(null);
      onOpenDeposit();
      return;
    }
    onInvest(selectedProduct);
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-white pb-28 max-w-md mx-auto">
      <MemberTopBar
        language={language}
        isAdmin={Boolean(user.isAdmin || user.phone === '0793002388')}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
      />

      {/* 1. Editorial Header Row */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-[0.18em] text-[#16a34a] uppercase block">
            LIME BIKE FLEET
          </span>
          <h1 className="font-display text-[30px] font-bold tracking-tight text-[#111827] leading-tight">
            {isRw ? 'Ibicuruzwa' : 'Products'}
          </h1>
        </div>
        <div className="w-11 h-11 rounded-full bg-white border border-[#dcfce7] flex items-center justify-center p-1">
          <img
            src={limeBrandLogo}
            alt="Lime Bike"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 2. Dark Charcoal-Emerald Fleet Revenue Banner */}
      <div className="px-4 mb-5">
        <div className="relative rounded-2xl overflow-hidden h-[112px] shadow-xs bg-[#111827]">
          <img
            src={limeProductBanner}
            alt="Lime Bike Revenue Banner"
            referrerPolicy="no-referrer"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/90 via-[#111827]/70 to-black/35 px-6 flex items-center justify-between text-white">
            <button
              type="button"
              onClick={() => setShowMyProducts((prev) => !prev)}
              className="text-left cursor-pointer group"
            >
              <span className="font-mono text-2xl font-semibold block leading-none tabular-nums">
                {activeOnly.length}
              </span>
              <span className="text-xs font-medium text-[#86efac] flex items-center gap-0.5 mt-2.5 group-hover:underline">
                <span>{isRw ? 'Ibyanjye' : 'My Product'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <div className="text-left pr-2">
              <span className="font-mono text-2xl font-semibold block leading-none tabular-nums">
                RWF {totalProductRevenue.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-white/90 flex items-center gap-0.5 mt-2.5">
                <span>{isRw ? 'Inyungu zose' : 'Total revenue'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>

        {/* Expandable Active Bikes Panel */}
        {showMyProducts && (
          <div className="mt-3 bg-white rounded-2xl border border-[#e5e7eb] p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#16a34a]">
                {isRw ? 'Amagare yawe akora' : 'Active Lime Bike Units'} ({activeOnly.length})
              </span>
              <button
                type="button"
                onClick={() => setShowMyProducts(false)}
                className="text-xs font-semibold text-[#6b7280] hover:text-[#111827] cursor-pointer"
              >
                {isRw ? 'Funga' : 'Close'}
              </button>
            </div>
            {activeOnly.length === 0 ? (
              <p className="text-xs text-[#6b7280] py-2">
                {isRw
                  ? 'Nta gare uragura. Gura VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/munsi) utangire kwinjiza buri munsi!'
                  : 'No active Lime Bike vehicles yet. Purchase VIP1 Lime Pedal City Bike (RWF 4,000 -> +700 RWF/day) below to earn daily.'}
              </p>
            ) : (
              <div className="space-y-2">
                {activeOnly.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#fafafa] border border-[#e5e7eb]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        VIP{inv.vipLevel} · {inv.productName}
                      </p>
                      <p className="text-[11px] text-[#6b7280] font-mono">
                        +RWF {inv.dailyIncome.toLocaleString()}/day · {inv.daysRemaining}/{inv.cycleDays}d
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#16a34a] text-white text-[10px] font-bold shrink-0">
                      ACTIVE
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Stacked Crisp White VIP1–VIP10 Cards */}
      <div className="px-4 space-y-4">
        {sortedProducts.map((product) => {
          const title = isRw ? product.nameRw : product.nameEn;
          const ownedQty = countOwnedForProduct(product.id);
          const imgSrc = getProductImage(product);

          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl p-5 border border-[#e5e7eb]"
            >
              <h2 className="text-center text-base font-bold text-[#111827]">
                VIP{product.vipLevel} {title}
              </h2>

              <div className="w-full max-w-[276px] aspect-[4/3] mx-auto my-3.5 flex items-center justify-center bg-[#f9fafb] rounded-2xl overflow-hidden border border-[#e5e7eb]">
                <img
                  src={imgSrc}
                  alt={title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between py-2 gap-3">
                <div>
                  <span className="font-mono text-[22px] font-semibold text-[#16a34a] tabular-nums block leading-tight">
                    RWF {product.price.toLocaleString()}
                  </span>
                  {ownedQty > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-[#16a34a]" />
                      {isRw ? `Ufite ${ownedQty}` : `Owned: ${ownedQty}`}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="px-6 py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] active:scale-95 text-white text-xs font-bold tracking-wider uppercase shadow-xs transition-all cursor-pointer shrink-0"
                >
                  {isRw ? 'GURA UBU' : 'BUY NOW'}
                </button>
              </div>

              <div className="border-t border-[#e5e7eb] my-3" />

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#6b7280] font-normal">
                    {isRw ? 'Igihe:' : 'Term:'}
                  </span>
                  <span className="font-mono font-medium text-[#111827] tabular-nums">
                    {product.cycleDays}-day
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6b7280] font-normal">
                    {isRw ? 'Inyungu ku munsi:' : 'Daily income:'}
                  </span>
                  <span className="font-mono font-medium text-[#111827] tabular-nums">
                    RWF {product.dailyIncome.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6b7280] font-normal">
                    {isRw ? 'Inyungu yose hamwe:' : 'Total income:'}
                  </span>
                  <span className="font-mono font-medium text-[#16a34a] tabular-nums">
                    RWF {product.totalIncome.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Confirmation Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                {isRw ? 'Emeza Kugura Lime Bike' : 'Confirm Lime Bike Purchase'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="w-9 h-9 rounded-full bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-center text-[#111827] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-[#fafafa] rounded-2xl p-3.5 border border-[#e5e7eb]">
              <img
                src={getProductImage(selectedProduct)}
                alt={selectedProduct.nameEn}
                className="w-20 h-16 rounded-xl bg-white border border-[#e5e7eb] object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#16a34a] block">
                  VIP{selectedProduct.vipLevel}
                </span>
                <p className="font-bold text-sm text-[#111827] truncate">
                  {isRw ? selectedProduct.nameRw : selectedProduct.nameEn}
                </p>
                <p className="font-mono text-base font-bold text-[#111827] mt-0.5">
                  RWF {selectedProduct.price.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm bg-white border border-[#e5e7eb] rounded-2xl p-3.5">
              <div className="flex justify-between">
                <span className="text-[#6b7280]">
                  {isRw ? 'Amafaranga ufite:' : 'Account balance:'}
                </span>
                <span className="font-mono font-bold text-[#111827]">
                  RWF {user.balance.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6b7280]">
                  {isRw ? 'Inyungu ku munsi:' : 'Daily income:'}
                </span>
                <span className="font-mono font-bold text-[#16a34a]">
                  +RWF {selectedProduct.dailyIncome.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6b7280]">
                  {isRw ? 'Igihe:' : 'Duration:'}
                </span>
                <span className="font-mono font-bold text-[#111827]">
                  {selectedProduct.cycleDays} {isRw ? 'iminsi' : 'days'}
                </span>
              </div>
            </div>

            {user.balance < selectedProduct.price && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-2">
                <Zap className="w-4 h-4 shrink-0" />
                <span>
                  {isRw
                    ? `Ukeneye kongeraho RWF ${(selectedProduct.price - user.balance).toLocaleString()} kugira ngo ugure.`
                    : `Deposit RWF ${(selectedProduct.price - user.balance).toLocaleString()} more to activate this unit.`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirmPurchase}
              className="w-full py-3.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm uppercase tracking-wider cursor-pointer transition-all active:scale-[0.99]"
            >
              {user.balance < selectedProduct.price
                ? isRw
                  ? 'Banza Ubitse (Recharge)'
                  : 'Go to Recharge'
                : isRw
                  ? 'Emeza Kugura Ubu'
                  : 'Confirm Purchase'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
