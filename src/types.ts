export type KitType = 'adult_gobag' | 'child_gobag' | 'bedside' | 'home_stock' | 'work_edc';

export type SupplyCategory =
  | 'water_food'
  | 'medical'
  | 'lighting_power'
  | 'hygiene'
  | 'clothing_warmth'
  | 'documents_cash'
  | 'child_comfort'
  | 'tools_safety';

export type StockMode = 'rolling' | 'emergency';

export interface EmergencyCard {
  parent1Name: string;
  parent1Phone: string;
  parent2Name: string;
  parent2Phone: string;
  schoolInfo: string;
  meetingPoint1: string;
  meetingPoint2: string;
  outOfCountyContact: string;
  utilityShutoffNotes: string;
  medicalNotes: string;
}

export interface HouseholdProfile {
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
  name: string;
  category: SupplyCategory;
  kitType: KitType;
  stockMode?: StockMode; // 'rolling' 日常滾動儲備 | 'emergency' 災害專用儲備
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

export type SafetyCheckGroup = 'living_kitchen' | 'bedroom_child' | 'fire_utilities' | 'outdoor_plan';

export interface SafetyCheckItem {
  id: string;
  group: SafetyCheckGroup;
  title: string;
  detail: string;
  toolHint?: string;
  handbookRef: string;
}

export type FirstAidCategory = 'trauma_ifak' | 'wound_care' | 'medications';
export type FirstAidTier = 'core' | 'advanced';

export interface FirstAidItem {
  id: string;
  name: string;
  category: FirstAidCategory;
  tier?: FirstAidTier; // 'core' 基礎必備 | 'advanced' 進階（需訓練）
  unit: string;
  edcTarget: number;
  homeTarget: number;
  carTarget: number;
  edcQty: number;
  homeQty: number;
  carQty: number;
  hasExpiry: boolean;
  expiryDate: string; // "" or YYYY-MM-DD
  notes: string;
  isCustom?: boolean;
}

export const FIRST_AID_TIER_META: Record<
  FirstAidTier,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  core: {
    label: '基礎必備',
    shortLabel: '基礎',
    badgeClass: 'bg-sage-50 text-sage-700 border-sage-100',
  },
  advanced: {
    label: '進階（需訓練）',
    shortLabel: '進階',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export const FIRST_AID_CATEGORY_META: Record<
  FirstAidCategory,
  { label: string; subtitle: string; badgeClass: string }
> = {
  trauma_ifak: {
    label: '創傷止血（含進階 IFAK）',
    subtitle: '基礎防護與剪刀手套；進階止血帶與胸封建議受訓後再補',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
  wound_care: {
    label: '外傷換藥與敷料',
    subtitle: '傷口沖洗消毒、多尺寸滅菌紗布與防水透氣繃',
    badgeClass: 'bg-sage-50 text-sage-700 border-sage-100',
  },
  medications: {
    label: '常備藥品與量測',
    subtitle: '成人／小二女童分齡劑量、過敏脫水處置與體溫量測',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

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
    subtitle: '家庭外避難・步行至避難所最低限度保命組',
    badgeClass: 'bg-terra-50 text-terra-600 border-terra-100',
    dotClass: 'bg-terra-500',
  },
  child_gobag: {
    label: '小二女童專屬包',
    shortLabel: '小二女童包',
    subtitle: '輕量 ≤ 2kg・基本防護與情緒安撫',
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
    subtitle: '家庭內避難・停水停電 3–7 日日常滾動儲備',
    badgeClass: 'bg-sage-50 text-sage-700 border-sage-100',
    dotClass: 'bg-sage-600',
  },
  work_edc: {
    label: '職場與外出隨身包',
    shortLabel: '職場／外出',
    subtitle: '上班難以返家（72h 留宿）與日常通勤應急',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-600',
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
  tools_safety: { label: '防火防倒與工具' },
};

export const SAFETY_GROUP_META: Record<
  SafetyCheckGroup,
  { title: string; subtitle: string; badgeClass: string }
> = {
  living_kitchen: {
    title: '客廳與廚房｜家具防倒防滑',
    subtitle: '地震傷者約 30%–50% 來自家具翻倒、掉落與移動（手冊 P.094–101）',
    badgeClass: 'bg-terra-50 text-terra-600 border-terra-100',
  },
  bedroom_child: {
    title: '臥室與小二女童房｜睡眠空間守護',
    subtitle: '確保夜間強震時不被掉落物砸傷、衣櫃倒下不堵住逃生門（手冊 P.102–103）',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  fire_utilities: {
    title: '地震防火與電・氣・水總開關',
    subtitle: '預防漏電、復電「通電火災」與瓦斯洩漏二次災害（手冊 P.109–112）',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  outdoor_plan: {
    title: '室外避難路線與家庭會議演練',
    subtitle: '區分臨時集合場所與避難收容所、實際步行確認危險路段（手冊 P.114–124）',
    badgeClass: 'bg-sage-50 text-sage-700 border-sage-100',
  },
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
