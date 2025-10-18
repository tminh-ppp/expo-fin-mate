// Constants for category groups. Avoid JSX here to keep this as a .ts file.
// Use `imageKey` to reference entries in `src/constants/images.ts` and render
// Image components at usage sites.
// MCP icons
import IcCart3 from '@/components/icons/IcCart3';
import IcDonut from '@/components/icons/IcDonut';
import IcScooter from '@/components/icons/IcScooter';
import IcWallet2 from '@/components/icons/IcWallet2';
import IcCartLarge from '@/components/icons/IcCartLarge';
import IcVideoFramePlayVertical from '@/components/icons/IcVideoFramePlayVertical';
import IcCosmetic from '@/components/icons/IcCosmetic';
import IcHealth from '@/components/icons/IcHealth';
import IcHandMoney from '@/components/icons/IcHandMoney';
import IcBillList from '@/components/icons/IcBillList';
import IcHome from '@/components/icons/IcHome';
import IcPeopleNearby from '@/components/icons/IcPeopleNearby';
import IcMoneyBag from '@/components/icons/IcMoneyBag';
import IcSquareAcademicCap from '@/components/icons/IcSquareAcademicCap';
import IcBanknote2 from '@/components/icons/IcBanknote2';
import IcBillCheck from '@/components/icons/IcBillCheck';
import IcCashOut from '@/components/icons/IcCashOut';

export type CategoryItem = {
  key: string;
  label: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  imageKey?: string; // key in images.ts
};

export type CategoryGroup = {
  key: string;
  title: string;
  tintBg?: string;
  textColor?: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  imageKey?: string; // key in images.ts
  items: CategoryItem[];
};

export const groupsExpense: CategoryGroup[] = [
  {
    key: 'living',
    title: 'Chi phí sinh hoạt',
    tintBg: '#FF980014',
    textColor: '#FF9800',
    icon: IcBanknote2,
    items: [
      { key: 'market', label: 'Chợ, siêu thị', icon: IcCart3 },
      { key: 'food', label: 'Ăn uống', icon: IcDonut },
      { key: 'move', label: 'Di chuyển', icon: IcScooter },
    ],
  },
  {
    key: 'arising',
    title: 'Chi phí phát sinh',
    tintBg: '#F4433614',
    textColor: '#F44336',
    icon: IcBillCheck,
    items: [
      { key: 'shopping', label: 'Mua sắm', icon: IcCartLarge },
      { key: 'entertain', label: 'Giải trí', icon: IcVideoFramePlayVertical },
      { key: 'beauty', label: 'Làm đẹp', icon: IcCosmetic },
      { key: 'health', label: 'Sức khỏe', icon: IcHealth },
      { key: 'charity', label: 'Từ thiện', icon: IcHandMoney },
    ],
  },
  {
    key: 'fixed',
    title: 'Chi phí cố định',
    tintBg: '#00BCD414',
    textColor: '#00BCD4',
    icon: IcCashOut,
    items: [
      { key: 'bills', label: 'Hóa đơn', icon: IcBillList },
      { key: 'home', label: 'Nhà cửa', icon: IcHome },
      { key: 'family', label: 'Người thân', icon: IcPeopleNearby },
    ],
  },
  {
    key: 'invest',
    title: 'Đầu tư - Tiết kiệm',
    tintBg: '#4CAF5014',
    textColor: '#4CAF50',
    icon: IcMoneyBag,
    items: [
      { key: 'invest', label: 'Đầu tư', icon: IcMoneyBag },
      { key: 'study', label: 'Học tập', icon: IcSquareAcademicCap },
    ],
  },
];

export const groupsIncome: CategoryGroup[] = [
  {
    key: 'income_main',
    title: 'Thu nhập chính',
    tintBg: '#F59E0B14',
    textColor: '#F59E0B',
    imageKey: 'inboxIn',
    items: [
      { key: 'salary', label: 'Lương', imageKey: 'suitcase' },
      { key: 'bonus', label: 'Thưởng', imageKey: 'medalRibbonsStar' },
    ],
  },
  {
    key: 'income_side',
    title: 'Thu nhập phụ',
    tintBg: '#EF444414',
    textColor: '#EF4444',
    imageKey: 'penNewSquare',
    items: [
      { key: 'freelance', label: 'Làm thêm', imageKey: 'dollar' },
      { key: 'teaching', label: 'Dạy học', imageKey: 'bookBookmark' },
    ],
  },
  {
    key: 'income_invest',
    title: 'Thu nhập đầu tư',
    tintBg: '#10B98114',
    textColor: '#10B981',
    imageKey: 'diagramUp',
    items: [
      { key: 'business', label: 'Kinh doanh', imageKey: 'wadOfMoney' },
      { key: 'dividend', label: 'Cổ tức', imageKey: 'presentationGraph' },
      { key: 'stock', label: 'Chứng khoán', imageKey: 'graphNewUp' },
    ],
  },
  {
    key: 'income_other',
    title: 'Khác',
    tintBg: '#60A5FA14',
    textColor: '#60A5FA',
    imageKey: 'roundGraph',
    items: [
      { key: 'gift', label: 'Quà tặng', imageKey: 'gift' },
      { key: 'winning', label: 'Trúng thưởng', imageKey: 'confetti' },
    ],
  },
];
