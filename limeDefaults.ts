import {
  VIPProduct,
  RechargeRequest,
  WithdrawRequest,
  AdminSettings,
  RedemptionCode,
  UserAccount,
} from './types';
import {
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
} from './assets/images';

export const ADMIN_USER: UserAccount = {
  id: 'admin-0793002388',
  phone: '0793002388',
  balance: 150000,
  totalIncome: 750000,
  totalWithdrawn: 50000,
  totalRecharged: 150000,
  vipLevel: 3,
  referralCode: 'LIME793002',
  teamCountLevel1: 18,
  teamCountLevel2: 35,
  teamCountLevel3: 60,
  teamCommission: 245000,
  freeSpins: 3,
  checkInCount: 0,
  checkInBonusTotal: 0,
  hasClaimedWelcomeBonus: true,
  isAdmin: true,
  createdAt: '2026-01-10',
  redeemedCodes: [],
};

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  mtnNumber: '0793002388',
  airtelNumber: '0793002388',
  mtnName: 'Lime Bike (MTN MoMo Official)',
  airtelName: 'Lime Bike (Airtel Money Official)',
  minDeposit: 1000,
  minWithdrawal: 1000,
  withdrawalFeePercent: 10,
  broadcastMessage:
    'Murakaza neza muri Lime Bike · Smart Electric Mobility · Tangirira kuri VIP 1 (RWF 4,000 -> +700 RWF/munsi) kugeza kuri VIP 10 · Kubikuza 24/7 kuri MTN na Airtel',
  supportPhone: '',
  telegramGroup: 'https://t.me/lime_bikegroup',
  telegramSupport: 'https://t.me/Lime_bike_supports',
  telegramChannel: 'https://t.me/lime_bike_channel',
  whatsappSupport: 'https://t.me/Lime_bike_supports',
};

export const INITIAL_VIP_PRODUCTS: VIPProduct[] = [
  {
    id: 'vip-1',
    vipLevel: 1,
    nameRw: 'Lime Pedal City Bike',
    nameEn: 'Lime Pedal City Bike',
    price: 4000,
    dailyIncome: 700,
    cycleDays: 40,
    totalIncome: 28000,
    tasksPerDay: 1,
    popular: true,
    image: limeVip0CityBike,
    descriptionRw:
      'Igare rya kijyambere rya Lime Bike rifasha buri wese gutangira umushinga w’ingendo zitangiza ibidukikije no kunguka buri munsi.',
    descriptionEn:
      'Starter Lime Bike urban city cruiser designed as an accessible entry into daily smart mobility rewards.',
  },
  {
    id: 'vip-2',
    vipLevel: 2,
    nameRw: 'Lime Gen4 E-Scooter',
    nameEn: 'Lime Gen4 E-Scooter',
    price: 6000,
    dailyIncome: 1200,
    cycleDays: 50,
    totalIncome: 60000,
    tasksPerDay: 1,
    popular: true,
    image: limeVip1Scooter,
    descriptionRw:
      'Trotinette y’amashanyarazi ya Lime Gen4 ikora imihanda yo mu mugi ikinjiza inyungu buri munsi mu minsi 50.',
    descriptionEn:
      'Flagship swappable-battery urban electric kick scooter engineered for continuous daily city commuter rides.',
  },
  {
    id: 'vip-3',
    vipLevel: 3,
    nameRw: 'Lime Classic Basket E-Bike',
    nameEn: 'Lime Classic Basket E-Bike',
    price: 12500,
    dailyIncome: 3300,
    cycleDays: 50,
    totalIncome: 165000,
    tasksPerDay: 1,
    popular: true,
    image: limeClassicEbike,
    descriptionRw:
      'Igare ry’amashanyarazi rya Lime Bike rifite agaseke k’imbere na bateri iramba rifasha mu ngendo z’akazi buri munsi.',
    descriptionEn:
      'Pedal-assist electric city bicycle featuring front cargo basket, GPS tracking, and regenerative braking.',
  },
  {
    id: 'vip-4',
    vipLevel: 4,
    nameRw: 'Lime Pro Twin Scooter Pack',
    nameEn: 'Lime Pro Twin Scooter Pack',
    price: 25000,
    dailyIncome: 5500,
    cycleDays: 50,
    totalIncome: 275000,
    tasksPerDay: 1,
    popular: true,
    image: limeVip3TwinScooters,
    descriptionRw:
      'Paki ya Lime Pro irimo trotinette z’amashanyarazi ebyiri zishyirwa mu mihanda ikomeye yo mu mijyi minini.',
    descriptionEn:
      'High-utilization Lime Pro urban commuter scooter bundle operating across busy downtown transit corridors.',
  },
  {
    id: 'vip-5',
    vipLevel: 5,
    nameRw: 'Lime Metro Rider Fleet',
    nameEn: 'Lime Metro Rider Fleet',
    price: 45000,
    dailyIncome: 10000,
    cycleDays: 50,
    totalIncome: 500000,
    tasksPerDay: 1,
    popular: false,
    image: limeVip4MetroRider,
    descriptionRw:
      'Ihuriro ry’amagare ya Lime Metro rikorera ku byambu n’ibigo binini by’abagenzi rikaninjiza RWF 10,000 ku munsi.',
    descriptionEn:
      'Metro station micro-mobility e-bike pack serving high-traffic commuter hubs with stable daily yield.',
  },
  {
    id: 'vip-6',
    vipLevel: 6,
    nameRw: 'Lime Seated Moped Cruiser',
    nameEn: 'Lime Seated Moped Cruiser',
    price: 95000,
    dailyIncome: 21500,
    cycleDays: 50,
    totalIncome: 1075000,
    tasksPerDay: 1,
    popular: false,
    image: limeSeatedScooter,
    descriptionRw:
      'Moto nto y’amashanyarazi ya Lime ifite intebe itanga ituze ku rugendo rurerure n’inyungu nyinshi buri munsi.',
    descriptionEn:
      'Long-range seated Lime electric moped cruiser with dual suspension, wide tires, and rapid charge dock.',
  },
  {
    id: 'vip-7',
    vipLevel: 7,
    nameRw: 'Lime Park & Boulevard Fleet',
    nameEn: 'Lime Park & Boulevard Fleet',
    price: 600000,
    dailyIncome: 150000,
    cycleDays: 50,
    totalIncome: 7500000,
    tasksPerDay: 1,
    popular: false,
    image: limeVip6ParkFleet,
    descriptionRw:
      'Amagare y’amashanyarazi ya Lime akorera mu busitani, ku nyubako z’amahoteli n’ibibuga by’imikino ku nyungu yo ku rwego rwo hejuru.',
    descriptionEn:
      'Commercial park & boulevard e-bike station pack serving resorts, leisure trails, and business districts.',
  },
  {
    id: 'vip-8',
    vipLevel: 8,
    nameRw: 'Lime All-Terrain Fat E-MTB',
    nameEn: 'Lime All-Terrain Fat E-MTB',
    price: 1600000,
    dailyIncome: 700000,
    cycleDays: 50,
    totalIncome: 35000000,
    tasksPerDay: 1,
    popular: false,
    image: limeOffroadEbike,
    descriptionRw:
      'Igare ry’imisozi rya Lime rifite amapine manini n’imbaraga zikomeye z’amashanyarazi ku mihanda yose.',
    descriptionEn:
      'Heavy-duty all-terrain fat-tire Lime e-MTB fleet built for steep city hills, campuses, and rough avenues.',
  },
  {
    id: 'vip-9',
    vipLevel: 9,
    nameRw: 'Lime Regional Transit Pack',
    nameEn: 'Lime Regional Transit Pack',
    price: 3000000,
    dailyIncome: 1500000,
    cycleDays: 50,
    totalIncome: 75000000,
    tasksPerDay: 1,
    popular: false,
    image: limeVip8TransitPack,
    descriptionRw:
      'Urusobe rw’amagare na trotinette bya Lime bikorera mu turere dutandukanye tw’umujyi bitanga umusaruro uhoraho.',
    descriptionEn:
      'Multi-district regional transit fleet integrating electric bikes and scooters with automated battery swap logistics.',
  },
  {
    id: 'vip-10',
    vipLevel: 10,
    nameRw: 'Lime Smart City Dock Hub',
    nameEn: 'Lime Smart City Dock Hub',
    price: 5000000,
    dailyIncome: 2600000,
    cycleDays: 50,
    totalIncome: 130000000,
    tasksPerDay: 1,
    popular: false,
    image: limeVip9CityHub,
    descriptionRw:
      'Sitasiyo nkuru ya Lime yo gusharija amagare y’amashanyarazi mu mijyi irindwi ikora amasaha 24 kuri 24.',
    descriptionEn:
      'Autonomous smart-city solar docking hub charging dozens of electric Lime vehicles around the clock.',
  },
];

export const INITIAL_RECHARGES: RechargeRequest[] = [];
export const INITIAL_WITHDRAWALS: WithdrawRequest[] = [];

export const INITIAL_REDEMPTION_CODES: RedemptionCode[] = [
  {
    id: 'code-official-1',
    code: 'LIME-2026',
    amount: 2000,
    maxUses: 200,
    usedCount: 0,
    isActive: true,
    descriptionRw: "Kode y'impano yemewe ya sosiyete Lime Bike ku banyamuryango ba mbere.",
    descriptionEn: 'Official welcome bonus voucher issued directly by Lime Bike management.',
    createdAt: '2026-10-10',
  },
  {
    id: 'code-official-2',
    code: 'LIME-PRO',
    amount: 4000,
    maxUses: 100,
    usedCount: 0,
    isActive: true,
    descriptionRw: 'Kode ya sosiyete y’abashora mu magare n’imodoka nto z’amashanyarazi za Lime Bike.',
    descriptionEn: 'Official Lime Bike Smart Electric Mobility adoption voucher.',
    createdAt: '2026-10-10',
  },
];
