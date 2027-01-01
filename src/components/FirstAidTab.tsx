import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BriefcaseMedical,
  CalendarClock,
  Car,
  CheckCircle2,
  Home,
  Minus,
  Plus,
  Printer,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  FIRST_AID_CATEGORY_META,
  FIRST_AID_TIER_META,
  FirstAidCategory,
  FirstAidItem,
  FirstAidTier,
  getExpiryInfo,
} from '../types';

interface FirstAidTabProps {
  items: FirstAidItem[];
  onUpdateQty: (id: string, loc: 'edc' | 'home' | 'car', nextQty: number) => void;
  onUpdateExpiry: (id: string, expiryDate: string) => void;
  onAddItem: (item: FirstAidItem) => void;
  onDeleteItem: (id: string) => void;
  onOpenPrintFirstAid: () => void;
}

const CAT_ORDER: FirstAidCategory[] = ['trauma_ifak', 'wound_care', 'medications'];
const getItemTier = (item: FirstAidItem): FirstAidTier =>
  item.tier === 'advanced' ? 'advanced' : 'core';

export const FirstAidTab: React.FC<FirstAidTabProps> = ({
  items,
  onUpdateQty,
  onUpdateExpiry,
  onAddItem,
  onDeleteItem,
  onOpenPrintFirstAid,
}) => {
  const [catFilter, setCatFilter] = useState<'all' | FirstAidCategory>('all');
  const [tierFilter, setTierFilter] = useState<'all' | FirstAidTier>('all');
  const [includeAdvancedInStats, setIncludeAdvancedInStats] = useState(false);
  const [locFilter, setLocFilter] = useState<'all' | 'edc' | 'home' | 'car'>('all');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom item draft
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<FirstAidCategory>('wound_care');
  const [newTier, setNewTier] = useState<FirstAidTier>('core');
  const [newUnit, setNewUnit] = useState('個');
  const [newEdc, setNewEdc] = useState('1');
  const [newHome, setNewHome] = useState('1');
  const [newCar, setNewCar] = useState('1');
  const [newHasExpiry, setNewHasExpiry] = useState(true);
  const [newExpiry, setNewExpiry] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const summary = useMemo(() => {
    const statItems = includeAdvancedInStats
      ? items
      : items.filter((i) => getItemTier(i) === 'core');
    const calcLoc = (loc: 'edc' | 'home' | 'car') => {
      const targetKey = `${loc}Target` as const;
      const qtyKey = `${loc}Qty` as const;
      const relevant = statItems.filter((i) => i[targetKey] > 0);
      const done = relevant.filter((i) => i[qtyKey] >= i[targetKey]).length;
      const pct = relevant.length > 0 ? Math.round((done / relevant.length) * 100) : 0;
      return { done, total: relevant.length, pct };
    };
    const edc = calcLoc('edc');
    const home = calcLoc('home');
    const car = calcLoc('car');
    const expiring = items.filter((i) => {
      const st = getExpiryInfo(i).status;
      return st === 'expired' || st === 'soon';
    }).length;
    const coreCount = items.filter((i) => getItemTier(i) === 'core').length;
    const advancedCount = items.length - coreCount;
    return { edc, home, car, expiring, coreCount, advancedCount };
  }, [items, includeAdvancedInStats]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (tierFilter !== 'all' && getItemTier(item) !== tierFilter) return false;
      if (locFilter === 'edc' && item.edcTarget <= 0 && item.edcQty <= 0) return false;
      if (locFilter === 'home' && item.homeTarget <= 0 && item.homeQty <= 0) return false;
      if (locFilter === 'car' && item.carTarget <= 0 && item.carQty <= 0) return false;
      if (q && !`${item.name} ${item.notes}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, catFilter, tierFilter, locFilter, search]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const parseIntSafe = (v: string) => Math.max(0, Math.min(999, Math.round(Number(v) || 0)));
    onAddItem({
      id: `fa-custom-${Date.now()}`,
      name: trimmed.slice(0, 80),
      category: newCat,
      tier: newTier,
      unit: newUnit.trim().slice(0, 12) || '個',
      edcTarget: parseIntSafe(newEdc),
      homeTarget: parseIntSafe(newHome),
      carTarget: parseIntSafe(newCar),
      edcQty: 0,
      homeQty: 0,
      carQty: 0,
      hasExpiry: newHasExpiry,
      expiryDate: newHasExpiry ? newExpiry : '',
      notes: newNotes.trim().slice(0, 200),
      isCustom: true,
    });
    setNewName('');
    setNewNotes('');
    setNewExpiry('');
    setShowAddForm(false);
  };

  const renderLocControl = (
    item: FirstAidItem,
    loc: 'edc' | 'home' | 'car',
    target: number,
    qty: number
  ) => {
    if (target === 0 && qty === 0) {
      return (
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, loc, 1)}
          className="rounded-lg px-2 py-1 text-xs text-stone-300 hover:bg-stone-100 hover:text-muted"
          title="此位置原不需配置，點此可手動加 1"
        >
          —
        </button>
      );
    }
    const done = target > 0 ? qty >= target : qty > 0;
    return (
      <div className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-canvas p-0.5">
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, loc, Math.max(0, qty - 1))}
          className="flex h-6 w-6 items-center justify-center rounded bg-white text-ink hover:bg-stone-100"
          aria-label="減少"
        >
          <Minus className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, loc, done ? 0 : Math.max(1, target))}
          title="點一下快速切換備齊／歸零"
          className={`min-w-[44px] rounded px-1 py-0.5 text-center text-xs font-bold tabular-nums transition ${
            done ? 'bg-sage-600 text-white' : 'text-ink hover:bg-stone-100'
          }`}
        >
          {qty}/{target}
        </button>
        <button
          type="button"
          onClick={() => onUpdateQty(item.id, loc, Math.min(999, qty + 1))}
          className="flex h-6 w-6 items-center justify-center rounded bg-white text-ink hover:bg-stone-100"
          aria-label="增加"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Header & 3-Location Readiness Cards */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-2.5 py-0.5 text-xs font-semibold text-sage-700">
              <BriefcaseMedical className="h-3.5 w-3.5" />
              基礎必備 {summary.coreCount} 項 ＋ 進階 IFAK 選配 {summary.advancedCount} 項
            </div>
            <h2 className="mt-2 text-lg font-bold text-ink">
              急救包三地配置明細（EDC 隨身 ／ Home 居家 ／ Car 車用）
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              點擊各欄位的「現有/目標」即可一鍵標記備齊或歸零。預設完成度<strong>僅計算基礎必備項</strong>，進階創傷裝備（需訓練）可自由選配。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-canvas px-3 py-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={includeAdvancedInStats}
                onChange={(e) => setIncludeAdvancedInStats(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-stone-300 text-sage-600 focus:ring-sage-600"
              />
              完成度納入進階項
            </label>
            <button
              type="button"
              onClick={onOpenPrintFirstAid}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-stone-50"
            >
              <Printer className="h-4 w-4 text-sage-600" />
              列印急救包明細 (A4)
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sage-700"
            >
              <Plus className="h-4 w-4" />
              新增急救項目
            </button>
          </div>
        </div>

        {/* 3 Location KPI Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              {
                key: 'edc',
                label: 'EDC 隨身包',
                sub: '日常通勤／輕量創傷應急',
                icon: UserCheck,
                stat: summary.edc,
                activeRing: 'border-sky-600 bg-sky-50/60 ring-1 ring-sky-600',
              },
              {
                key: 'home',
                label: 'Home 居家／主避難包',
                sub: '完整 IFAK＋家庭換藥與兒童藥',
                icon: Home,
                stat: summary.home,
                activeRing: 'border-sage-600 bg-sage-50/70 ring-1 ring-sage-600',
              },
              {
                key: 'car',
                label: 'Car 車用急救包',
                sub: '行車事故外傷止血（注意防高溫）',
                icon: Car,
                stat: summary.car,
                activeRing: 'border-terra-500 bg-terra-50/70 ring-1 ring-terra-500',
              },
            ] as const
          ).map((card) => {
            const Icon = card.icon;
            const active = locFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setLocFilter(active ? 'all' : card.key)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active ? card.activeRing : 'border-stone-200 bg-canvas hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Icon className="h-4 w-4 text-sage-700" />
                    {card.label}
                  </span>
                  <span className="text-sm font-bold tabular-nums text-ink">{card.stat.pct}%</span>
                </div>
                <p className="mt-1 text-[11px] text-muted">{card.sub}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200">
                    <div
                      className="h-full rounded-full bg-sage-600 transition-all"
                      style={{ width: `${card.stat.pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold tabular-nums text-muted">
                    {card.stat.done}/{card.stat.total}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Taiwan Safety Callouts */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-950 md:grid-cols-3">
          <p className="leading-relaxed">
            <strong className="inline-flex items-center gap-1 text-terra-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              台灣車內高溫避坑：
            </strong>
            夏天車內破 50–60°C，藥品、酒精棉片、3M 膠帶與 SWAT-T 橡膠易變質融膠，車用包請放<strong>前座下陰涼處＋小型保冷袋</strong>並每半年檢查。
          </p>
          <p className="leading-relaxed">
            <strong>小二女童止血配置：</strong>
            孩童四肢較細，<strong>SWAT-T 彈性止血帶</strong>比 CAT 更易貼合加壓；兒童退燒藥務必寫明體重劑量，搭配口服電解質粉（ORS）防脫水。
          </p>
          <p className="leading-relaxed">
            <strong>CAT 止血帶務必買正品並先練過：</strong>
            網購山寨絞棒一轉就斷；爸媽建議先熟悉單手操作與胸封貼片用法，切忌真正緊急時才第一次拆封。
          </p>
        </div>
      </div>

      {/* Inline Add Custom First Aid Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="space-y-3 rounded-2xl border border-sage-600/40 bg-white p-5 shadow-sm"
        >
          <h3 className="text-sm font-bold text-ink">新增自訂急救包品項</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <input
              type="text"
              required
              maxLength={80}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="品項名稱（例如：止血粉、人工皮、氣喘噴劑）"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm sm:col-span-2"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as FirstAidCategory)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {CAT_ORDER.map((c) => (
                <option key={c} value={c}>
                  {FIRST_AID_CATEGORY_META[c].label}
                </option>
              ))}
            </select>
            <select
              value={newTier}
              onChange={(e) => setNewTier(e.target.value as FirstAidTier)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="core">基礎必備</option>
              <option value="advanced">進階（需訓練）</option>
            </select>
            <input
              type="text"
              maxLength={12}
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="單位（片、支、份）"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] text-muted">EDC 目標</label>
              <input
                type="number"
                min="0"
                max="999"
                value={newEdc}
                onChange={(e) => setNewEdc(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-muted">Home 目標</label>
              <input
                type="number"
                min="0"
                max="999"
                value={newHome}
                onChange={(e) => setNewHome(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-muted">Car 目標</label>
              <input
                type="number"
                min="0"
                max="999"
                value={newCar}
                onChange={(e) => setNewCar(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm tabular-nums"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 flex items-center gap-1.5 text-[11px] text-muted">
                <input
                  type="checkbox"
                  checked={newHasExpiry}
                  onChange={(e) => setNewHasExpiry(e.target.checked)}
                />
                追蹤有效期限（選填）
              </label>
              <input
                type="date"
                disabled={!newHasExpiry}
                value={newExpiry}
                onChange={(e) => setNewExpiry(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm disabled:bg-stone-100"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              maxLength={200}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="備註（用途、劑量或購買提醒）"
              className="min-w-[220px] flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-stone-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sage-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-700"
              >
                加入急救包
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋止血帶、紗布、棉片、退燒藥..."
            className="w-full rounded-xl border border-stone-200 bg-canvas py-2 pl-9 pr-3 text-sm focus:border-sage-600 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              catFilter === 'all' ? 'bg-ink text-white' : 'bg-canvas text-muted hover:text-ink'
            }`}
          >
            全部 ({items.length})
          </button>
          {CAT_ORDER.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                catFilter === c ? 'bg-ink text-white' : 'bg-canvas text-muted hover:text-ink'
              }`}
            >
              {FIRST_AID_CATEGORY_META[c].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-stone-100 pt-2.5 sm:border-l sm:border-t-0 sm:pl-2.5 sm:pt-0">
          {(
            [
              { key: 'all', label: '全層級' },
              { key: 'core', label: `基礎必備 (${summary.coreCount})` },
              { key: 'advanced', label: `進階選配 (${summary.advancedCount})` },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTierFilter(t.key)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                tierFilter === t.key
                  ? 'bg-sage-600 text-white'
                  : 'bg-canvas text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Matrix Tables */}
      <div className="space-y-5">
        {CAT_ORDER.map((cat) => {
          const list = filtered.filter((i) => i.category === cat);
          if (list.length === 0) return null;
          const meta = FIRST_AID_CATEGORY_META[cat];

          return (
            <div
              key={cat}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 bg-canvas/80 px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-bold text-ink">{meta.label}</h3>
                  <p className="text-xs text-muted">{meta.subtitle}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}>
                  {list.length} 項
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-[11px] font-bold text-muted">
                      <th className="py-2.5 pl-5 pr-3">品項名稱與實戰備註</th>
                      <th className="w-28 py-2.5 text-center">EDC 隨身</th>
                      <th className="w-28 py-2.5 text-center">Home 居家</th>
                      <th className="w-28 py-2.5 text-center">Car 車用</th>
                      <th className="w-24 py-2.5 text-center">三地總計</th>
                      <th className="w-36 py-2.5 pr-4 text-center">有效期限</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {list.map((item) => {
                      const totalTarget = item.edcTarget + item.homeTarget + item.carTarget;
                      const totalCurrent = item.edcQty + item.homeQty + item.carQty;
                      const allDone = totalTarget > 0 && totalCurrent >= totalTarget;
                      const exp = getExpiryInfo(item);

                      return (
                        <tr
                          key={item.id}
                          className={allDone ? 'bg-sage-50/25' : 'hover:bg-stone-50/60'}
                        >
                          <td className="py-3 pl-5 pr-3 align-top">
                            <div className="flex items-start gap-2">
                              {allDone && (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" />
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm font-bold text-ink">{item.name}</span>
                                  {(() => {
                                    const tier = getItemTier(item);
                                    const tm = FIRST_AID_TIER_META[tier];
                                    return (
                                      <span
                                        className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${tm.badgeClass}`}
                                      >
                                        {tm.label}
                                      </span>
                                    );
                                  })()}
                                  {item.isCustom && (
                                    <button
                                      type="button"
                                      onClick={() => onDeleteItem(item.id)}
                                      className="rounded p-0.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                                      title="刪除此自訂項目"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                                {item.notes && (
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                                    {item.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 text-center align-middle">
                            {renderLocControl(item, 'edc', item.edcTarget, item.edcQty)}
                          </td>
                          <td className="py-3 text-center align-middle">
                            {renderLocControl(item, 'home', item.homeTarget, item.homeQty)}
                          </td>
                          <td className="py-3 text-center align-middle">
                            {renderLocControl(item, 'car', item.carTarget, item.carQty)}
                          </td>
                          <td className="py-3 text-center align-middle">
                            <span
                              className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                                allDone
                                  ? 'bg-sage-100 text-sage-700'
                                  : 'bg-stone-100 text-ink'
                              }`}
                            >
                              {totalCurrent} / {totalTarget} {item.unit}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-center align-middle">
                            {item.hasExpiry ? (
                              <div className="flex flex-col items-center gap-1">
                                <input
                                  type="date"
                                  value={item.expiryDate}
                                  onChange={(e) => onUpdateExpiry(item.id, e.target.value)}
                                  className="w-32 rounded-lg border border-stone-200 bg-white px-2 py-1 text-[11px] tabular-nums focus:border-sage-600 focus:outline-none"
                                />
                                {(exp.status === 'expired' || exp.status === 'soon') && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-600">
                                    <CalendarClock className="h-3 w-3" />
                                    {exp.label}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-muted">無效期</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
