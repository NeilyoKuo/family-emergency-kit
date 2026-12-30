import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  CATEGORY_META,
  isValidIsoDate,
  KIT_META,
  KitType,
  SupplyCategory,
  SupplyItem,
} from '../types';

interface ItemModalProps {
  isOpen: boolean;
  editingItem: SupplyItem | null;
  defaultKitType?: KitType;
  onClose: () => void;
  onSave: (item: SupplyItem, isNew: boolean) => Promise<void>;
  onDelete?: (itemId: string) => Promise<void>;
}

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  editingItem,
  defaultKitType = 'adult_gobag',
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [kitType, setKitType] = useState<KitType>(defaultKitType);
  const [category, setCategory] = useState<SupplyCategory>('water_food');
  const [unit, setUnit] = useState('個');
  const [currentQty, setCurrentQty] = useState('0');
  const [baseQty, setBaseQty] = useState('1');
  const [perAdult, setPerAdult] = useState('0');
  const [perElementary, setPerElementary] = useState('0');
  const [scaleByDays, setScaleByDays] = useState(false);
  const [hasExpiry, setHasExpiry] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');
  const [unitWeightKg, setUnitWeightKg] = useState('0.2');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingItem) {
      setName(editingItem.name);
      setKitType(editingItem.kitType);
      setCategory(editingItem.category);
      setUnit(editingItem.unit);
      setCurrentQty(String(editingItem.currentQty));
      setBaseQty(String(editingItem.baseQty));
      setPerAdult(String(editingItem.perAdult));
      setPerElementary(String(editingItem.perElementary));
      setScaleByDays(editingItem.scaleByDays);
      setHasExpiry(editingItem.hasExpiry);
      setExpiryDate(editingItem.expiryDate);
      setUnitWeightKg(String(editingItem.unitWeightKg));
      setLocation(editingItem.location);
      setNotes(editingItem.notes);
    } else {
      setName('');
      setKitType(defaultKitType);
      setCategory(defaultKitType === 'child_gobag' ? 'child_comfort' : 'water_food');
      setUnit('個');
      setCurrentQty('0');
      setBaseQty('1');
      setPerAdult('0');
      setPerElementary('0');
      setScaleByDays(false);
      setHasExpiry(false);
      setExpiryDate('');
      setUnitWeightKg('0.15');
      setLocation(KIT_META[defaultKitType].label);
      setNotes('');
    }
  }, [isOpen, editingItem, defaultKitType]);

  if (!isOpen) return null;

  const parseNum = (val: string, fallback = 0, min = 0, max = 10000) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUnit = unit.trim() || '個';

    if (!trimmedName || trimmedName.length > 80) {
      setError('請輸入 1 至 80 字以內的物資名稱。');
      return;
    }
    if (trimmedUnit.length > 16) {
      setError('單位名稱請在 16 字以內。');
      return;
    }
    if (hasExpiry && expiryDate && !isValidIsoDate(expiryDate)) {
      setError('有效期限格式需為 YYYY-MM-DD。');
      return;
    }

    const item: SupplyItem = {
      id: editingItem ? editingItem.id : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      kitType,
      category,
      unit: trimmedUnit,
      currentQty: parseNum(currentQty, 0, 0, 10000),
      baseQty: parseNum(baseQty, 1, 0, 10000),
      perAdult: parseNum(perAdult, 0, 0, 1000),
      perElementary: parseNum(perElementary, 0, 0, 1000),
      perToddler: editingItem ? editingItem.perToddler : 0,
      perElder: editingItem ? editingItem.perElder : 0,
      perPet: editingItem ? editingItem.perPet : 0,
      scaleByDays,
      checked: editingItem ? editingItem.checked : false,
      hasExpiry,
      expiryDate: hasExpiry ? expiryDate : '',
      unitWeightKg: parseNum(unitWeightKg, 0, 0, 50),
      location: location.trim().slice(0, 80),
      notes: notes.trim().slice(0, 240),
      isCustom: editingItem ? editingItem.isCustom : true,
    };

    try {
      setSaving(true);
      await onSave(item, !editingItem);
      onClose();
    } catch {
      setError('儲存時發生錯誤，請稍後再試。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-ink">
            {editingItem ? '編輯防災物資' : '新增自訂防災物資'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-stone-100 hover:text-ink"
            aria-label="關閉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">物資名稱 *</label>
            <input
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：女童備用近視眼鏡、過敏藥、手搖手電筒"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">歸屬分袋／位置</label>
              <select
                value={kitType}
                onChange={(e) => setKitType(e.target.value as KitType)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-sage-600 focus:outline-none"
              >
                {(Object.keys(KIT_META) as KitType[]).map((k) => (
                  <option key={k} value={k}>
                    {KIT_META[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">物資分類</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupplyCategory)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-sage-600 focus:outline-none"
              >
                {(Object.keys(CATEGORY_META) as SupplyCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">目前持有量</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="10000"
                value={currentQty}
                onChange={(e) => setCurrentQty(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-sage-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">單位</label>
              <input
                type="text"
                maxLength={16}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="瓶、份、個"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">單件預估重 (kg)</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="50"
                value={unitWeightKg}
                onChange={(e) => setUnitWeightKg(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-sage-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-canvas p-4">
            <p className="mb-2.5 text-xs font-semibold text-ink">建議需求量計算公式</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs text-muted">基本固定量</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="10000"
                  value={baseQty}
                  onChange={(e) => setBaseQty(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">每位大人 +</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="1000"
                  value={perAdult}
                  onChange={(e) => setPerAdult(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">每位國小童 +</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="1000"
                  value={perElementary}
                  onChange={(e) => setPerElementary(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm tabular-nums"
                />
              </div>
            </div>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={scaleByDays}
                onChange={(e) => setScaleByDays(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 text-sage-600 focus:ring-sage-600"
              />
              依「備災天數」倍數計算（適合飲水、糧食、防災馬桶等消耗品）
            </label>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={hasExpiry}
                onChange={(e) => setHasExpiry(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 text-terra-500 focus:ring-terra-500"
              />
              追蹤保存期限（到期自動提醒滾動替換）
            </label>
            {hasExpiry && (
              <div className="mt-3">
                <label className="mb-1 block text-xs text-muted">有效期限（YYYY-MM-DD）</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">居家收納位置</label>
            <input
              type="text"
              maxLength={80}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="例如：玄關鞋櫃上層、女童床頭旁"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">備註與採購提醒</label>
            <textarea
              rows={2}
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="記錄廠牌、尺碼、過敏注意或放置細節"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between border-t border-stone-100 pt-4">
            {editingItem && onDelete ? (
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  try {
                    await onDelete(editingItem.id);
                    onClose();
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                刪除此項目
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-ink hover:bg-stone-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-sage-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sage-700 disabled:opacity-60"
              >
                {saving ? '儲存中...' : editingItem ? '儲存修改' : '加入清單'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
