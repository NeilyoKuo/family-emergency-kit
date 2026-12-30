export type KitType = 'adult_gobag' | 'child_gobag' | 'home_stock' | 'bedside';

export type SupplyCategory =
  | 'water_food'
  | 'medical'
  | 'lighting_power'
  | 'hygiene'
  | 'clothing_warmth'
  | 'documents_cash'
  | 'child_comfort'
  | 'tools_safety';

export interface EmergencyCard {
  parent1Name: string;
  parent1Phone: string;
  parent2Name: string;
  parent2Phone: string;
  schoolInfo: string;
  meetingPoint1: string;
  meetingPoint2: string;
  outOfCountyContact: string;
  medicalNotes: string;
}

export interface HouseholdProfile {
  ownerId?: string;
  familyName: string;
  adults: number;
  elementaryKids: number;
  toddlers: number;
  elders: number;
  pets: number;
  prepDays: number;
  childMaxWeightKg: number;
  emergencyCard: EmergencyCard;
}

export interface SupplyItem {
  id: string;
  ownerId?: string;
  name: string;
  category: SupplyCategory;
  kitType: KitType;
  unit: string;
  currentQty: number;
  baseQty: number;
  perAdult: number;
  perElementary: number;
  perToddler: number;
  perElder: number;
  perPet: number;
  scaleByDays: boolean;
  checked: boolean;
  hasExpiry: boolean;
  expiryDate: string; // "" or YYYY-MM-DD
  unitWeightKg: number;
  location: string;
  notes: string;
  isCustom: boolean;
}

export type ExpiryStatus = 'none' | 'unset' | 'expired' | 'soon' | 'upcoming' | 'safe';

export interface ExpiryInfo {
  status: ExpiryStatus;
  daysLeft: number | null;
  label: string;
}

export const KIT_META: Record<
  KitType,
  { label: string; shortLabel: string; subtitle: string; badgeClass: string; dotClass: string }
> = {
  adult_gobag: {
    label: '大人緊急避難包',
    shortLabel: '大人避難包',
    subtitle: '72 小時隨手撤離・雙人分擔背負',
    badgeClass: 'bg-terra-50 text-terra-600 border-terra-100',
    dotClass: 'bg-terra-500',
  },
  child_gobag: {
    label: '小二女童專屬包',
    shortLabel: '小二女童包',
    subtitle: '輕量 ≤ 2kg・安定情緒與基本防護',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  bedside: {
    label: '地震床邊保命組',
    shortLabel: '床邊必備',
    subtitle: '強震瞬間照明、防碎玻璃與呼救',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  home_stock: {
    label: '居家儲備物資',
    shortLabel: '居家儲備',
    subtitle: '停水停電 3–7 日滾動式備災',
    badgeClass: 'bg-sage-50 text-sage-700 border-sage-100',
    dotClass: 'bg-sage-600',
  },
};

export const CATEGORY_META: Record<SupplyCategory, { label: string }> = {
  water_food: { label: '飲水與糧食' },
  medical: { label: '醫療與急救' },
  lighting_power: { label: '照明與電源' },
  hygiene: { label: '衛生與生理' },
  clothing_warmth: { label: '保暖與衣物' },
  documents_cash: { label: '證件與現金' },
  child_comfort: { label: '兒童守護與安撫' },
  tools_safety: { label: '防護與工具' },
};

export function calculateRecommendedQty(
  item: Pick<
    SupplyItem,
    'baseQty' | 'perAdult' | 'perElementary' | 'perToddler' | 'perElder' | 'perPet' | 'scaleByDays'
  >,
  household: HouseholdProfile
): number {
  const memberQty =
    item.perAdult * household.adults +
    item.perElementary * household.elementaryKids +
    item.perToddler * household.toddlers +
    item.perElder * household.elders +
    item.perPet * household.pets;

  const daysMultiplier = item.scaleByDays ? household.prepDays : 1;
  const raw = item.baseQty + memberQty * daysMultiplier;
  if (raw <= 0) return 0;
  return Math.ceil(raw * 10) / 10;
}

export function formatQty(val: number): string {
  if (Number.isInteger(val)) return String(val);
  return val.toFixed(1).replace(/\.0$/, '');
}

export function getExpiryInfo(item: Pick<SupplyItem, 'hasExpiry' | 'expiryDate'>): ExpiryInfo {
  if (!item.hasExpiry) {
    return { status: 'none', daysLeft: null, label: '無效期限制' };
  }
  if (!item.expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.expiryDate)) {
    return { status: 'unset', daysLeft: null, label: '未設定效期' };
  }

  const [y, m, d] = item.expiryDate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { status: 'expired', daysLeft: diffDays, label: `已過期 ${Math.abs(diffDays)} 天` };
  }
  if (diffDays === 0) {
    return { status: 'expired', daysLeft: 0, label: '今日到期' };
  }
  if (diffDays <= 30) {
    return { status: 'soon', daysLeft: diffDays, label: `剩 ${diffDays} 天到期` };
  }
  if (diffDays <= 90) {
    return { status: 'upcoming', daysLeft: diffDays, label: `剩 ${diffDays} 天` };
  }
  return { status: 'safe', daysLeft: diffDays, label: `效期至 ${item.expiryDate}` };
}

export function addMonthsFromToday(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function isValidIsoDate(val: string): boolean {
  if (val === '') return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
