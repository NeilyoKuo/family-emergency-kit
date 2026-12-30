import React from 'react';
import { CheckCircle2, Flame, Home, ShieldAlert, Wrench } from 'lucide-react';
import { ANTI_TIP_TOOLS, HOME_SAFETY_CHECKLIST } from '../data/handbookChecks';
import { SAFETY_GROUP_META, SafetyCheckGroup } from '../types';

interface HomeSafetyTabProps {
  checkedMap: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
}

const GROUP_ORDER: SafetyCheckGroup[] = [
  'living_kitchen',
  'bedroom_child',
  'fire_utilities',
  'outdoor_plan',
];

export const HomeSafetyTab: React.FC<HomeSafetyTabProps> = ({ checkedMap, onToggleCheck }) => {
  const total = HOME_SAFETY_CHECKLIST.length;
  const doneCount = HOME_SAFETY_CHECKLIST.filter((c) => checkedMap[c.id]).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <Home className="h-3.5 w-3.5" />
              參考《防災手冊》室內準備・防火對策・室外演練
            </div>
            <h2 className="mt-2 text-lg font-bold text-ink">居家防倒、地震防火與室外路線檢核</h2>
            <p className="mt-1 text-sm text-muted">
              地震傷者中有 <strong>30%–50%</strong> 是因為家具翻倒、掉落或滑移造成；而強震後的「通電火災」與瓦斯洩漏更是致命二次災害。逐項完成以下居家安全檢查，守護 2 大 1 小的生活空間。
            </p>
          </div>
          <div className="min-w-[180px] rounded-xl border border-stone-200 bg-canvas p-4 text-right">
            <p className="text-xs font-semibold text-muted">居家安全檢核進度</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-ink">
              {pct}%{' '}
              <span className="text-xs font-normal text-muted">
                ({doneCount}/{total})
              </span>
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-sage-600 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Interactive Checklists */}
      <div className="space-y-6">
        {GROUP_ORDER.map((groupKey) => {
          const meta = SAFETY_GROUP_META[groupKey];
          const groupItems = HOME_SAFETY_CHECKLIST.filter((c) => c.group === groupKey);
          const groupDone = groupItems.filter((c) => checkedMap[c.id]).length;

          return (
            <div
              key={groupKey}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 bg-canvas/70 px-5 py-4">
                <div>
                  <h3 className="text-base font-bold text-ink">{meta.title}</h3>
                  <p className="mt-0.5 text-xs text-muted">{meta.subtitle}</p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${meta.badgeClass}`}
                >
                  已完成 {groupDone} / {groupItems.length}
                </span>
              </div>

              <div className="divide-y divide-stone-100">
                {groupItems.map((item) => {
                  const isDone = Boolean(checkedMap[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleCheck(item.id)}
                      className={`flex w-full items-start gap-3.5 px-5 py-4 text-left transition ${
                        isDone ? 'bg-sage-50/30' : 'hover:bg-stone-50/80'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                          isDone
                            ? 'border-sage-600 bg-sage-600 text-white'
                            : 'border-stone-300 bg-white'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isDone ? 'text-muted line-through' : 'text-ink'
                            }`}
                          >
                            {item.title}
                          </span>
                          {item.toolHint && (
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-muted">
                              {item.toolHint}
                            </span>
                          )}
                          <span className="text-[11px] text-muted/80">{item.handbookRef}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Anti-tipping Hardware Quick Reference */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-8">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Wrench className="h-4 w-4 text-terra-500" />
            常用防翻倒・防飛散五金器具速查（手冊 P.098–099）
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ANTI_TIP_TOOLS.map((tool) => (
              <div key={tool.name} className="rounded-xl border border-stone-100 bg-canvas p-3">
                <p className="text-xs font-bold text-ink">{tool.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm lg:col-span-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <Flame className="h-4 w-4 text-terra-600" />
            停水停電復原預估與避難前口訣
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-amber-900">
            依手冊（P.112）大地震經驗參考，受災嚴重時維生管線搶修目標約為：
          </p>
          <ul className="mt-2 space-y-1.5 text-xs font-semibold text-amber-950">
            <li>• 電力恢復：約 7 天左右</li>
            <li>• 自來水與下水道：約 30 天左右</li>
            <li>• 城市天然氣：約 60 天左右</li>
          </ul>
          <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-ink">
            <p className="flex items-center gap-1 font-bold text-terra-600">
              <ShieldAlert className="h-3.5 w-3.5" />
              離家避難前必做三步驟
            </p>
            <p className="mt-1 text-muted">
              ① 落下電路總斷路器（防通電火災）→ ② 關閉瓦斯總閥 → ③ 關閉自來水總開關。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
