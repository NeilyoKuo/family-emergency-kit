import React, { useEffect, useState } from 'react';
import { BookOpenCheck, ChevronDown, ChevronUp, PhoneCall, Printer, Save, ShieldAlert } from 'lucide-react';
import { FAMILY_QUIZ_ITEMS } from '../data/handbookChecks';
import { EmergencyCard } from '../types';

interface EmergencyCardTabProps {
  card: EmergencyCard;
  familyName: string;
  isSaving: boolean;
  onSaveCard: (card: EmergencyCard) => Promise<void>;
}

export const EmergencyCardTab: React.FC<EmergencyCardTabProps> = ({
  card,
  familyName,
  isSaving,
  onSaveCard,
}) => {
  const [draft, setDraft] = useState<EmergencyCard>(card);
  const [revealedQuiz, setRevealedQuiz] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setDraft(card);
  }, [card]);

  const updateField = (field: keyof EmergencyCard, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const toggleQuiz = (qNum: string) => {
    setRevealedQuiz((prev) => ({ ...prev, [qNum]: !prev[qNum] }));
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-ink">家庭防災緊急聯絡卡＆親子防災問答</h2>
          <p className="mt-0.5 text-sm text-muted">
            填寫後可儲存並直接列印護貝，放進大人錢包與小二女童避難包肩帶，並搭配下方 10 題親子快問快答一起開家庭會議。
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-stone-50"
          >
            <Printer className="h-4 w-4" />
            列印隨身小卡
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSaveCard(draft)}
            className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sage-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isSaving ? '儲存中...' : '儲存聯絡卡'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Form */}
        <div className="no-print space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted">編輯家庭防災資訊</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">聯絡人一稱謂／姓名</label>
              <input
                type="text"
                maxLength={40}
                value={draft.parent1Name}
                onChange={(e) => updateField('parent1Name', e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">聯絡人一手機</label>
              <input
                type="text"
                maxLength={30}
                value={draft.parent1Phone}
                onChange={(e) => updateField('parent1Phone', e.target.value)}
                placeholder="09xx-xxx-xxx"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-sage-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">聯絡人二稱謂／姓名</label>
              <input
                type="text"
                maxLength={40}
                value={draft.parent2Name}
                onChange={(e) => updateField('parent2Name', e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">聯絡人二手機</label>
              <input
                type="text"
                maxLength={30}
                value={draft.parent2Phone}
                onChange={(e) => updateField('parent2Phone', e.target.value)}
                placeholder="09xx-xxx-xxx"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums focus:border-sage-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              國小學校／安親班聯絡資訊（小二女童）
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.schoolInfo}
              onChange={(e) => updateField('schoolInfo', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              臨時集合場所（第一集合點・公園或國小操場）
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.meetingPoint1}
              onChange={(e) => updateField('meetingPoint1', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              避難收容所（第二集合點・房屋受損留宿用）
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.meetingPoint2}
              onChange={(e) => updateField('meetingPoint2', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              外縣市報平安親友（災區通話壅塞時統一窗口）
            </label>
            <input
              type="text"
              maxLength={120}
              value={draft.outOfCountyContact}
              onChange={(e) => updateField('outOfCountyContact', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              家中電源／瓦斯／自來水總開關位置（手冊 P.112）
            </label>
            <input
              type="text"
              maxLength={160}
              value={draft.utilityShutoffNotes}
              onChange={(e) => updateField('utilityShutoffNotes', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              血型、藥物過敏與重要醫療備註
            </label>
            <textarea
              rows={2}
              maxLength={240}
              value={draft.medicalNotes}
              onChange={(e) => updateField('medicalNotes', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Printable Card Preview & Taiwan Emergency Numbers */}
        <div className="space-y-5 lg:col-span-5">
          <div className="print-card overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-md">
            <div className="bg-ink px-5 py-3.5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-terra-100">
                  EMERGENCY CONTACT CARD
                </span>
                <ShieldAlert className="h-4 w-4 text-terra-500" />
              </div>
              <h3 className="mt-1 text-base font-bold">{familyName}</h3>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-canvas p-3">
                <div>
                  <p className="text-[11px] font-semibold text-muted">{draft.parent1Name || '聯絡人一'}</p>
                  <p className="mt-0.5 font-bold tabular-nums text-ink">
                    {draft.parent1Phone || '（尚未填寫電話）'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-muted">{draft.parent2Name || '聯絡人二'}</p>
                  <p className="mt-0.5 font-bold tabular-nums text-ink">
                    {draft.parent2Phone || '（尚未填寫電話）'}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-stone-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-muted">學校／安親班：</span>
                  <p className="text-ink">{draft.schoolInfo || '—'}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted">臨時集合場所：</span>
                  <p className="font-medium text-ink">{draft.meetingPoint1 || '—'}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted">避難收容所：</span>
                  <p className="font-medium text-ink">{draft.meetingPoint2 || '—'}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted">外縣市報平安窗口：</span>
                  <p className="text-ink">{draft.outOfCountyContact || '—'}</p>
                </div>
                <div className="rounded-lg bg-amber-50/80 p-2.5 text-xs text-amber-950">
                  <span className="font-bold">電／氣／水總開關：</span>
                  {draft.utilityShutoffNotes || '—'}
                </div>
                <div className="rounded-lg bg-rose-50/70 p-2.5 text-xs text-rose-900">
                  <span className="font-bold">醫療與過敏備註：</span>
                  {draft.medicalNotes || '無'}
                </div>
              </div>

              <div className="border-t border-dashed border-stone-200 pt-2.5 text-xs text-muted">
                台灣急難報平安：<strong className="text-ink">1991</strong>・火警救護：<strong className="text-ink">119</strong>・報案：<strong className="text-ink">110</strong>・無訊號急難：<strong className="text-ink">112</strong>
              </div>
            </div>
          </div>

          <div className="no-print rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <PhoneCall className="h-4 w-4 text-terra-500" />
              災時通訊小訣竅（手冊 P.128–129）
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li>
                <strong className="text-ink">公共電話較容易接通</strong>：大地震基地台塞車時，手機常撥不通，優先找路邊公共電話（避難包記得備十元硬幣）。
              </li>
              <li>
                <strong className="text-ink">1991 報平安留言平台</strong>：全家約定同一組市話或手機號碼作為語音留言信箱，互相查詢平安狀態。
              </li>
              <li>
                <strong className="text-ink">全家合照放防水袋</strong>：手冊 P.091 特別建議隨身帶紙本全家合照，萬一與小二女兒走散時方便現場協尋。
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Family Quiz (Tokyo Bousai P.141) */}
      <div className="no-print rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-ink">
              <BookOpenCheck className="h-5 w-5 text-sage-600" />
              親子防災知識複習 10 問（改編自《防災手冊》P.141）
            </h3>
            <p className="mt-1 text-xs text-muted">
              開家庭會議時可以和小二女兒輪流念題目、猜答案，點選卡片即可揭曉解答！
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const allOpen = FAMILY_QUIZ_ITEMS.every((q) => revealedQuiz[q.qNum]);
              if (allOpen) {
                setRevealedQuiz({});
              } else {
                const next: Record<string, boolean> = {};
                for (const q of FAMILY_QUIZ_ITEMS) next[q.qNum] = true;
                setRevealedQuiz(next);
              }
            }}
            className="rounded-xl border border-stone-200 bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:bg-stone-100"
          >
            {FAMILY_QUIZ_ITEMS.every((q) => revealedQuiz[q.qNum]) ? '全部收合解答' : '展開全部解答'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {FAMILY_QUIZ_ITEMS.map((item) => {
            const open = Boolean(revealedQuiz[item.qNum]);
            return (
              <button
                key={item.qNum}
                type="button"
                onClick={() => toggleQuiz(item.qNum)}
                className="flex flex-col rounded-xl border border-stone-200 bg-canvas/70 p-4 text-left transition hover:border-sage-600/50 hover:bg-white"
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold text-white">
                      {item.qNum}
                    </span>
                    <span className="text-sm font-bold leading-snug text-ink">{item.question}</span>
                  </div>
                  {open ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
                  )}
                </div>
                {open ? (
                  <div className="mt-3 border-t border-stone-200/80 pt-2.5 text-xs leading-relaxed text-sage-700">
                    <p className="font-medium">{item.answer}</p>
                    <span className="mt-1 inline-block text-[11px] text-muted">{item.ref}</span>
                  </div>
                ) : (
                  <span className="mt-2 pl-9 text-[11px] text-muted">點此揭曉解答 →</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
