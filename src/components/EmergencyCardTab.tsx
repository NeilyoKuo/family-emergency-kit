import React, { useEffect, useState } from 'react';
import { PhoneCall, Printer, Save, ShieldAlert } from 'lucide-react';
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

  useEffect(() => {
    setDraft(card);
  }, [card]);

  const updateField = (field: keyof EmergencyCard, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-ink">家庭防災緊急聯絡卡</h2>
          <p className="mt-0.5 text-sm text-muted">
            填寫後可儲存並直接列印護貝，放進大人錢包與小二女童避難包肩帶，停電斷網時也能快速會合。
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
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted">編輯聯絡資訊</h3>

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
            <label className="mb-1 block text-xs font-medium text-muted">第一緊急集合點（徒步可達）</label>
            <input
              type="text"
              maxLength={120}
              value={draft.meetingPoint1}
              onChange={(e) => updateField('meetingPoint1', e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-sage-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">第二集合點／防災收容所</label>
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
              外縣市報平安親友（災區通話塞車時撥打）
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
              血型、藥物過敏與重要醫療備註
            </label>
            <textarea
              rows={3}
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
                  <span className="text-xs font-semibold text-muted">第一集合點：</span>
                  <p className="font-medium text-ink">{draft.meetingPoint1 || '—'}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted">第二收容所：</span>
                  <p className="font-medium text-ink">{draft.meetingPoint2 || '—'}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted">外縣市報平安窗口：</span>
                  <p className="text-ink">{draft.outOfCountyContact || '—'}</p>
                </div>
                <div className="rounded-lg bg-rose-50/70 p-2.5 text-xs text-rose-900">
                  <span className="font-bold">醫療與過敏備註：</span>
                  {draft.medicalNotes || '無'}
                </div>
              </div>

              <div className="border-t border-dashed border-stone-200 pt-2.5 text-xs text-muted">
                台灣急難報平安專線：<strong className="text-ink">1991</strong>（約定使用家裡市話或主要手機號碼作為留言信箱）
              </div>
            </div>
          </div>

          <div className="no-print rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <PhoneCall className="h-4 w-4 text-terra-500" />
              台灣防災常用專線與演練提醒
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li>
                <strong className="text-ink">119 / 110 / 112</strong>：消防救護、報案、無訊號急難救助專線。
              </li>
              <li>
                <strong className="text-ink">1991 報平安留言平台</strong>：大地震通訊壅塞時，全家約定同一組電話號碼留言報平安。
              </li>
              <li>
                <strong className="text-ink">帶小二女童一起演練</strong>：讓她實際試背自己的避難包走 5 分鐘，確認重量合適、知道哨子與聯絡卡放在哪裡。
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
