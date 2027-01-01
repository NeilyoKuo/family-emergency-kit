import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import {
  calculateRecommendedQty,
  FIRST_AID_CATEGORY_META,
  FirstAidCategory,
  FirstAidItem,
  formatQty,
  HouseholdProfile,
  SupplyItem,
} from '../types';

export type PrintLayoutMode = 'per_person_a4' | 'summary_a4' | 'first_aid_a4';

interface PrintBagsModalProps {
  isOpen: boolean;
  initialMode?: PrintLayoutMode;
  household: HouseholdProfile;
  items: SupplyItem[];
  firstAidItems: FirstAidItem[];
  onClose: () => void;
}

interface PersonBagItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  currentQty: number;
  checked: boolean;
  expiryDate: string;
  hasExpiry: boolean;
  zoneHint: string;
  estWeightKg: number;
  noteShort: string;
}

interface PersonBagSheet {
  key: 'dad' | 'mom' | 'child';
  title: string;
  subtitle: string;
  bagSpec: string;
  weightLimitLabel: string;
  weightLimitKg: number;
  badgeColor: string;
  items: PersonBagItem[];
  totalEstWeightKg: number;
}

// Determine which adult bag carries shared single-unit items so 爸爸 (30-35L) & 媽媽 (20-25L) balance weight naturally
const MOM_SHARED_IDS = new Set(['adult-summer-kit', 'adult-powerbank-mom']);

function inferZoneHint(item: SupplyItem): string {
  const loc = item.location || '';
  if (loc.includes('肩帶') || loc.includes('外側') || loc.includes('頂袋') || loc.includes('前袋')) {
    return '頂袋／外側';
  }
  if (loc.includes('內層') || loc.includes('暗袋') || loc.includes('快取')) {
    return '貼背暗袋';
  }
  if (loc.includes('底層') || loc.includes('壓縮')) {
    return '最底層';
  }
  if (item.category === 'water_food') return '中層靠背';
  if (item.category === 'medical' || item.category === 'lighting_power' || item.category === 'tools_safety') {
    return '頂袋／外側';
  }
  if (item.category === 'documents_cash') return '貼背暗袋';
  if (item.category === 'clothing_warmth') return '最底層';
  return '中層分袋';
}

function buildThreePersonBags(items: SupplyItem[], household: HouseholdProfile): PersonBagSheet[] {
  const dadItems: PersonBagItem[] = [];
  const momItems: PersonBagItem[] = [];
  const childItems: PersonBagItem[] = [];

  const adultCount = Math.max(1, household.adults);

  for (const item of items) {
    if (item.kitType === 'child_gobag') {
      const rec = calculateRecommendedQty(item, household);
      const qty = rec > 0 ? rec : item.isCustom ? Math.max(1, item.baseQty || item.currentQty || 1) : 0;
      if (qty <= 0) continue;
      childItems.push({
        id: item.id,
        name: item.name,
        qty,
        unit: item.unit,
        currentQty: item.currentQty,
        checked: item.checked,
        expiryDate: item.expiryDate,
        hasExpiry: item.hasExpiry,
        zoneHint: inferZoneHint(item),
        estWeightKg: qty * item.unitWeightKg,
        noteShort: item.location || '',
      });
      continue;
    }

    if (item.kitType === 'adult_gobag') {
      const totalRec = calculateRecommendedQty(item, household);
      if (totalRec <= 0 && !item.isCustom) continue;

      const isSharedOnly = item.perAdult === 0 && item.baseQty > 0;
      const zoneHint = inferZoneHint(item);

      if (isSharedOnly) {
        const entry: PersonBagItem = {
          id: item.id,
          name: item.name,
          qty: totalRec,
          unit: item.unit,
          currentQty: item.currentQty,
          checked: item.checked,
          expiryDate: item.expiryDate,
          hasExpiry: item.hasExpiry,
          zoneHint,
          estWeightKg: totalRec * item.unitWeightKg,
          noteShort: '全家共用配置',
        };
        if (MOM_SHARED_IDS.has(item.id)) {
          momItems.push(entry);
        } else {
          dadItems.push(entry);
        }
      } else {
        // Split per-adult items evenly between Dad and Mom
        const perPersonQty =
          item.perAdult > 0
            ? Math.ceil((totalRec / Math.min(2, adultCount)) * 10) / 10
            : totalRec;
        const dadQty = item.id === 'adult-hygiene' ? Math.max(1, Math.floor(totalRec / 2)) : perPersonQty;
        const momQty =
          item.id === 'adult-hygiene' ? Math.max(1, totalRec - dadQty) : perPersonQty;

        dadItems.push({
          id: `${item.id}-dad`,
          name:
            item.id === 'adult-hygiene'
              ? '除菌濕紙巾、面紙與醫療口罩（個人份）'
              : item.name,
          qty: dadQty,
          unit: item.unit,
          currentQty: Math.min(dadQty, Math.ceil(item.currentQty / 2)),
          checked: item.checked,
          expiryDate: item.expiryDate,
          hasExpiry: item.hasExpiry,
          zoneHint,
          estWeightKg: dadQty * item.unitWeightKg,
          noteShort: '',
        });

        momItems.push({
          id: `${item.id}-mom`,
          name:
            item.id === 'adult-hygiene'
              ? '除菌濕紙巾、面紙、口罩＋女性生理用品'
              : item.name,
          qty: momQty,
          unit: item.unit,
          currentQty: Math.min(momQty, Math.floor(item.currentQty / 2)),
          checked: item.checked,
          expiryDate: item.expiryDate,
          hasExpiry: item.hasExpiry,
          zoneHint,
          estWeightKg: momQty * item.unitWeightKg,
          noteShort: '',
        });
      }
    }
  }

  const sumWeight = (list: PersonBagItem[]) =>
    Math.round(list.reduce((s, i) => s + i.estWeightKg, 0) * 100) / 100;

  return [
    {
      key: 'dad',
      title: `① ${household.emergencyCard.parent1Name || '爸爸'}｜主負重緊急避難包`,
      subtitle: '分擔全家共用重物（急救箱、濾水器、證件防水袋）與個人 72 小時保命物資',
      bagSpec: '建議容量 30L–35L（迪卡儂 MH100 35L / NH Escape 500 32L）',
      weightLimitLabel: '安全上限 7–10 kg',
      weightLimitKg: 10,
      badgeColor: 'border-terra-500 text-terra-600 bg-terra-50',
      items: dadItems,
      totalEstWeightKg: sumWeight(dadItems),
    },
    {
      key: 'mom',
      title: `② ${household.emergencyCard.parent2Name || '媽媽'}｜副主包緊急避難包`,
      subtitle: '個人水糧、衛生與女性生理用品、季節防蚊涼感組，輕巧不卡手方便牽孩子',
      bagSpec: '建議容量 20L–25L（迪卡儂 NH Escape 500 23L / MH100 20L）',
      weightLimitLabel: '安全上限 5–7 kg',
      weightLimitKg: 7,
      badgeColor: 'border-sage-600 text-sage-700 bg-sage-50',
      items: momItems,
      totalEstWeightKg: sumWeight(momItems),
    },
    {
      key: 'child',
      title: '③ 小二女童｜專屬輕量避難包',
      subtitle: '基本飲水、熟悉點心、亮色雨衣、聯絡卡哨子與安撫小物，確保逃生靈活不超重',
      bagSpec: '建議容量 10L–15L（迪卡儂 MH300 15L 兒童款 / NH120 10L）',
      weightLimitLabel: `嚴守上限 ≤ ${household.childMaxWeightKg.toFixed(1)} kg`,
      weightLimitKg: household.childMaxWeightKg,
      badgeColor: 'border-rose-500 text-rose-700 bg-rose-50',
      items: childItems,
      totalEstWeightKg: sumWeight(childItems),
    },
  ];
}

export const PrintBagsModal: React.FC<PrintBagsModalProps> = ({
  isOpen,
  initialMode = 'per_person_a4',
  household,
  items,
  firstAidItems,
  onClose,
}) => {
  const [layoutMode, setLayoutMode] = useState<PrintLayoutMode>(initialMode);
  const [blankCheckboxes, setBlankCheckboxes] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLayoutMode(initialMode);
    }
  }, [isOpen, initialMode]);

  const sheets = useMemo(() => buildThreePersonBags(items, household), [items, household]);
  const printDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  if (!isOpen) return null;

  const triggerA4Print = () => {
    document.body.setAttribute('data-print-mode', 'bags');
    const cleanup = () => {
      document.body.removeAttribute('data-print-mode');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      // Fallback cleanup in case browser does not fire afterprint
      window.setTimeout(cleanup, 1500);
    }, 60);
  };

  const renderPrintableSheets = (isPreview: boolean) => {
    if (layoutMode === 'first_aid_a4') {
      const catOrder: FirstAidCategory[] = ['trauma_ifak', 'wound_care', 'medications'];
      return (
        <div
          className={`a4-sheet bg-white text-ink ${
            isPreview ? 'mx-auto max-w-[210mm] rounded-xl border border-stone-300 p-6 shadow-md' : ''
          }`}
        >
          <div className="flex items-end justify-between border-b-2 border-ink pb-2">
            <div>
              <h2 className="text-base font-bold text-ink">
                {household.familyName} — 急救包三地配置明細（EDC／居家／車用・A4）
              </h2>
              <p className="text-[10px] text-muted">
                列印日期：{printDate} ｜ 含 IFAK 創傷止血、外傷換藥與分齡常備藥（車用包請放陰涼隔熱處防高溫變質）
              </p>
            </div>
            <span className="text-[10px] font-semibold text-ink">
              建議每逢 3 月／9 月檢查效期與背膠
            </span>
          </div>

          <div className="mt-3 space-y-3">
            {catOrder.map((cat) => {
              const list = firstAidItems.filter((i) => i.category === cat);
              if (list.length === 0) return null;
              return (
                <div key={cat}>
                  <h3 className="mb-1 text-xs font-bold text-ink">
                    ■ {FIRST_AID_CATEGORY_META[cat].label}
                    <span className="ml-2 font-normal text-[10px] text-muted">
                      {FIRST_AID_CATEGORY_META[cat].subtitle}
                    </span>
                  </h3>
                  <table className="w-full border-collapse text-[10px]">
                    <thead>
                      <tr className="border-y border-stone-300 bg-stone-100 text-left text-[9.5px] font-bold text-ink">
                        <th className="py-1 pl-1.5">品項名稱</th>
                        <th className="w-16 py-1 text-center">EDC 隨身</th>
                        <th className="w-16 py-1 text-center">Home 居家</th>
                        <th className="w-16 py-1 text-center">Car 車用</th>
                        <th className="w-16 py-1 text-center">總計</th>
                        <th className="w-20 py-1 text-center">有效期限</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {list.map((item) => {
                        const totalTarget = item.edcTarget + item.homeTarget + item.carTarget;
                        const cellText = (target: number, qty: number) => {
                          if (target === 0 && qty === 0) return '—';
                          if (blankCheckboxes) return `☐ ${target}`;
                          return `${qty >= target ? '☑' : '☐'} ${qty}/${target}`;
                        };
                        return (
                          <tr key={item.id} className="a4-row">
                            <td className="py-1 pl-1.5 pr-2 font-medium text-ink">
                              {item.name}
                              {item.tier === 'advanced' && (
                                <span className="ml-1.5 rounded border border-amber-300 bg-amber-50 px-1 py-0.5 text-[8.5px] font-bold text-amber-800">
                                  進階
                                </span>
                              )}
                            </td>
                            <td className="py-1 text-center tabular-nums">
                              {cellText(item.edcTarget, item.edcQty)}
                            </td>
                            <td className="py-1 text-center tabular-nums">
                              {cellText(item.homeTarget, item.homeQty)}
                            </td>
                            <td className="py-1 text-center tabular-nums">
                              {cellText(item.carTarget, item.carQty)}
                            </td>
                            <td className="py-1 text-center font-bold tabular-nums">
                              {totalTarget} {item.unit}
                            </td>
                            <td className="py-1 text-center tabular-nums text-[9.5px] text-muted">
                              {item.hasExpiry ? item.expiryDate || '____/__/__' : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>

          <div className="mt-3 rounded-lg border border-dashed border-stone-400 bg-stone-50/50 px-3 py-2 text-[9.5px] text-muted">
            <strong className="text-ink">重要提醒：</strong>
            ① 標註「進階」之項目建議先熟悉操作或受訓後再補；② 一般家庭初期先備齊基礎必備（直接加壓紗布彈繃＋換藥＋分齡常備藥）；③ 藥品勿長期悶放高溫車內。
          </div>
        </div>
      );
    }

    if (layoutMode === 'summary_a4') {
      return (
        <div
          className={`a4-sheet bg-white text-ink ${
            isPreview ? 'mx-auto max-w-[210mm] rounded-xl border border-stone-300 p-6 shadow-md' : ''
          }`}
        >
          {/* Compact Single-A4 Header */}
          <div className="flex items-end justify-between border-b-2 border-ink pb-2">
            <div>
              <h2 className="text-base font-bold text-ink">
                {household.familyName} — 三人緊急避難包總檢表（A4）
              </h2>
              <p className="text-[10px] text-muted">
                列印日期：{printDate} ｜ 建議每逢 3 月春防 ＆ 9 月（921 防災日／開學）開包檢查效期與乾電池防漏液
              </p>
            </div>
            <div className="text-right text-[10px] font-semibold text-ink">
              <p>集合點 1：{household.emergencyCard.meetingPoint1.slice(0, 26)}</p>
              <p>報平安專線：1991 ／ 火警救護：119</p>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {sheets.map((sheet) => (
              <div key={sheet.key} className="rounded-lg border border-stone-300 p-2.5">
                <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-stone-200 pb-1">
                  <div>
                    <h3 className="text-xs font-bold text-ink">{sheet.title}</h3>
                    <p className="text-[9.5px] text-muted">{sheet.bagSpec}</p>
                  </div>
                  <span className="rounded border border-stone-300 px-2 py-0.5 text-[10px] font-bold tabular-nums text-ink">
                    預估 {sheet.totalEstWeightKg.toFixed(2)} kg（{sheet.weightLimitLabel}）
                  </span>
                </div>

                <table className="w-full border-collapse text-[10px]">
                  <thead>
                    <tr className="border-b border-stone-300 bg-stone-50 text-left text-[9.5px] text-muted">
                      <th className="w-6 py-1 pl-1">備妥</th>
                      <th className="py-1">物資項目</th>
                      <th className="w-16 py-1 text-center">建議量</th>
                      <th className="w-16 py-1 text-center">打包位置</th>
                      <th className="w-20 py-1 text-center">有效期限</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {sheet.items.map((item) => (
                      <tr key={item.id} className="a4-row">
                        <td className="py-1 pl-1 text-center font-bold">
                          {!blankCheckboxes && item.checked ? '☑' : '☐'}
                        </td>
                        <td className="py-1 pr-2 font-medium text-ink">{item.name}</td>
                        <td className="py-1 text-center tabular-nums">
                          {formatQty(item.qty)} {item.unit}
                        </td>
                        <td className="py-1 text-center text-[9.5px] text-muted">{item.zoneHint}</td>
                        <td className="py-1 text-center tabular-nums text-[9.5px] text-muted">
                          {item.hasExpiry ? item.expiryDate || '____/__/__' : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-stone-400 pt-2 text-[9.5px] text-muted">
            <span>半年盤點打勾：☐ 3月春防（日期：____/____）　☐ 9月921防災日（日期：____/____）</span>
            <span>實秤重量：爸 ____kg ／ 媽 ____kg ／ 女童 ____kg</span>
          </div>
        </div>
      );
    }

    // Default: 1 A4 Sheet Per Person (3 Pages Total)
    return (
      <div className={isPreview ? 'space-y-6' : ''}>
        {sheets.map((sheet, idx) => (
          <div
            key={sheet.key}
            className={`a4-sheet a4-page-break bg-white text-ink ${
              isPreview ? 'mx-auto max-w-[210mm] rounded-xl border border-stone-300 p-7 shadow-md' : ''
            }`}
          >
            {/* A4 Sheet Header */}
            <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${sheet.badgeColor}`}
                  >
                    第 {idx + 1} / 3 頁・個人背包清單
                  </span>
                  <span className="text-xs text-muted">{household.familyName}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-ink">{sheet.title}</h2>
                <p className="mt-0.5 text-xs text-muted">{sheet.subtitle}</p>
              </div>
              <div className="shrink-0 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-right">
                <p className="text-[10px] font-semibold text-muted">清單預估總重</p>
                <p className="text-lg font-bold tabular-nums text-ink">
                  {sheet.totalEstWeightKg.toFixed(2)} kg
                </p>
                <p className="text-[10px] font-semibold text-muted">{sheet.weightLimitLabel}</p>
              </div>
            </div>

            {/* Bag Spec & Location Bar */}
            <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-xs">
              <div>
                <span className="font-bold text-ink">背包規格：</span>
                <span className="text-muted">{sheet.bagSpec}</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-ink">固定擺放位置：</span>
                <span className="text-muted">玄關離地通風處 ／ 逃生動線旁</span>
              </div>
            </div>

            {/* Main Checklist Table */}
            <table className="mt-4 w-full border-collapse text-xs">
              <thead>
                <tr className="border-y-2 border-stone-300 bg-stone-100 text-left text-[11px] font-bold text-ink">
                  <th className="w-10 py-2 pl-2 text-center">確認</th>
                  <th className="py-2">物資名稱與內容</th>
                  <th className="w-20 py-2 text-center">建議數量</th>
                  <th className="w-16 py-2 text-center">實裝量</th>
                  <th className="w-20 py-2 text-center">打包分層</th>
                  <th className="w-24 py-2 text-center">有效期限</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {sheet.items.map((item) => (
                  <tr key={item.id} className="a4-row">
                    <td className="py-2 pl-2 text-center text-base leading-none">
                      {!blankCheckboxes && item.checked ? '☑' : '☐'}
                    </td>
                    <td className="py-2 pr-2">
                      <span className="font-semibold text-ink">{item.name}</span>
                      {item.noteShort && (
                        <span className="ml-1.5 text-[10px] text-muted">（{item.noteShort}）</span>
                      )}
                    </td>
                    <td className="py-2 text-center font-semibold tabular-nums text-ink">
                      {formatQty(item.qty)} {item.unit}
                    </td>
                    <td className="py-2 text-center tabular-nums text-muted">
                      {!blankCheckboxes && item.currentQty > 0 ? formatQty(item.currentQty) : '____'}
                    </td>
                    <td className="py-2 text-center text-[11px] text-muted">{item.zoneHint}</td>
                    <td className="py-2 text-center tabular-nums text-[11px] text-muted">
                      {item.hasExpiry ? item.expiryDate || '____/__/__' : '無效期'}
                    </td>
                  </tr>
                ))}
                {/* 2 Blank Rows for Handwritten Personal Additions */}
                {[1, 2].map((n) => (
                  <tr key={`blank-${n}`} className="a4-row">
                    <td className="py-2.5 pl-2 text-center text-base leading-none">☐</td>
                    <td className="py-2.5 text-stone-400">（手寫補充個人藥品或專屬物品）</td>
                    <td className="py-2.5 text-center text-stone-400">____</td>
                    <td className="py-2.5 text-center text-stone-400">____</td>
                    <td className="py-2.5 text-center text-stone-400">____</td>
                    <td className="py-2.5 text-center text-stone-400">____/__/__</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Packing Principles & Emergency Info Footer */}
            <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="font-bold text-ink">🎒 四層打包＆防潮口訣</p>
                <ul className="mt-1 space-y-0.5 text-muted">
                  <li>• 頂袋／肩帶（3秒可取）：哨子、手電筒、手套、急救藥</li>
                  <li>• 中層靠背（穩重心）：500ml 小瓶水、乾糧</li>
                  <li>• 貼背暗袋／最底層：防水證件現金 ／ 捲裝衣物雨衣</li>
                  <li>• 乾電池務必拆下另裝夾鏈袋防漏液；絕不放明火蠟燭</li>
                </ul>
              </div>
              <div className="rounded-lg border border-stone-200 p-3">
                <p className="font-bold text-ink">🪪 家庭集合與緊急聯絡摘要</p>
                <ul className="mt-1 space-y-0.5 text-muted">
                  <li>
                    • {household.emergencyCard.parent1Name || '爸爸'}：
                    {household.emergencyCard.parent1Phone || '____________'} ／{' '}
                    {household.emergencyCard.parent2Name || '媽媽'}：
                    {household.emergencyCard.parent2Phone || '____________'}
                  </li>
                  <li>• 第一集合點：{household.emergencyCard.meetingPoint1}</li>
                  <li>• 第二收容所：{household.emergencyCard.meetingPoint2}</li>
                  <li>• 急難報平安：1991 ／ 消防救護：119 ／ 無訊號：112</li>
                </ul>
              </div>
            </div>

            {/* Semi-annual Inspection Sign-off Box */}
            <div className="mt-4 rounded-lg border border-dashed border-stone-400 bg-stone-50/50 px-3.5 py-2.5 text-[11px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-ink">
                  半年開包總檢紀錄（水糧輪替・行動電源補電・電池無漏液・{sheet.key === 'child' ? '女童衣鞋尺碼' : '換季防蚊／保暖'}）
                </span>
                <span className="text-muted">列印日：{printDate}</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-muted">
                <span>☐ 3 月春防：____ / ____ 實秤 ____ kg</span>
                <span>☐ 9 月 921 防災日：____ / ____ 實秤 ____ kg</span>
                <span>☐ 備用鞋已放玄關／床邊確認</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Screen Preview Modal */}
      <div
        className="no-print fixed inset-0 z-50 flex flex-col bg-ink/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="A4 三人背包清單列印預覽"
      >
        {/* Modal Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3 shadow-sm sm:px-6">
          <div>
            <h2 className="text-base font-bold text-ink">三人緊急避難包清單｜A4 列印預覽</h2>
            <p className="text-xs text-muted">
              專為 A4 直式紙張最佳化（210×297mm），可直接列印或於列印視窗選擇「另存為 PDF」。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex rounded-xl border border-stone-200 bg-canvas p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLayoutMode('per_person_a4')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  layoutMode === 'per_person_a4'
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                一人一頁 A4（共 3 頁）
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('summary_a4')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  layoutMode === 'summary_a4'
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                三人總覽（濃縮 A4）
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('first_aid_a4')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  layoutMode === 'first_aid_a4'
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                急救包三地配置（A4）
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={blankCheckboxes}
                onChange={(e) => setBlankCheckboxes(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-stone-300 text-sage-600 focus:ring-sage-600"
              />
              印成空白勾選格（手寫盤點）
            </label>

            <button
              type="button"
              onClick={triggerA4Print}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sage-700 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              列印 A4 ／ 存 PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-muted hover:bg-stone-100 hover:text-ink"
              aria-label="關閉預覽"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable A4 Preview Canvas */}
        <div className="flex-1 overflow-y-auto bg-stone-200/90 p-4 sm:p-8">
          {renderPrintableSheets(true)}
        </div>
      </div>

      {/* Dedicated Print-Only Portal mounted directly under document.body */}
      {createPortal(
        <div className="print-bags-only">{renderPrintableSheets(false)}</div>,
        document.body
      )}
    </>
  );
};
