import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  RefreshCw,
  ShieldCheck,
  Unlink,
  Users,
  X,
} from 'lucide-react';
import {
  buildFamilyShareLink,
  SyncConfig,
  SyncStatus,
} from '../services/gistSync';

interface CloudSyncModalProps {
  isOpen: boolean;
  config: SyncConfig | null;
  status: SyncStatus;
  errorMessage: string | null;
  conflictRemoteTime: string | null;
  localUpdatedAt: string | null;
  onClose: () => void;
  onConnect: (token: string, manualGistId?: string) => Promise<void>;
  onDisconnect: () => void;
  onToggleAutoSync: (enabled: boolean) => void;
  onSmartSync: () => Promise<void>;
  onForcePull: () => Promise<void>;
  onForcePush: () => Promise<void>;
}

const TOKEN_CREATE_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=%E5%AE%B6%E5%AE%89%E9%98%B2%E7%81%BD%E9%9B%B2%E7%AB%AF%E5%90%8C%E6%AD%A5';

function formatDateTime(iso?: string | null): string {
  if (!iso) return '尚未紀錄';
  try {
    return new Date(iso).toLocaleString('zh-TW', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function CloudSyncModal({
  isOpen,
  config,
  status,
  errorMessage,
  conflictRemoteTime,
  localUpdatedAt,
  onClose,
  onConnect,
  onDisconnect,
  onToggleAutoSync,
  onSmartSync,
  onForcePull,
  onForcePush,
}: CloudSyncModalProps) {
  const [tokenInput, setTokenInput] = useState('');
  const [manualGistInput, setManualGistInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const isBusy = submitting || status === 'syncing';

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedToken = tokenInput.trim();
    if (!cleanedToken) {
      setLocalError('請先貼上 GitHub Personal Access Token。');
      return;
    }
    setLocalError(null);
    setSubmitting(true);
    try {
      await onConnect(cleanedToken, manualGistInput.trim() || undefined);
      setTokenInput('');
      setManualGistInput('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : '連線失敗，請檢查 Token 是否正確。');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!config) return;
    const url = buildFamilyShareLink(config);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      window.prompt('請複製以下家人綁定連結（傳給家人點開即可自動綁定）：', url);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-sync-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-50 text-sage-700">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 id="cloud-sync-modal-title" className="text-base font-bold text-ink">
                跨裝置與家人雲端同步（GitHub 私人 Gist）
              </h2>
              <p className="text-xs text-muted">
                免架伺服器・資料僅存於你的 GitHub 私人空間・斷網仍可離線使用
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted transition hover:bg-stone-100 hover:text-ink"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Conflict Alert */}
          {status === 'conflict' && config && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div className="space-y-2">
                  <p className="font-bold">偵測到同步衝突：另一台裝置剛剛也有修改</p>
                  <p className="text-xs leading-relaxed text-amber-900">
                    雲端最新更新時間：<strong>{formatDateTime(conflictRemoteTime)}</strong>
                    <br />
                    本機最新修改時間：<strong>{formatDateTime(localUpdatedAt)}</strong>
                    <br />
                    為避免不小心覆蓋家人的修改，請選擇要保留哪一份版本：
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onForcePull()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sage-700 disabled:opacity-50"
                    >
                      <CloudDownload className="h-3.5 w-3.5" />
                      套用雲端最新版（保留家人修改）
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onForcePush()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
                    >
                      <CloudUpload className="h-3.5 w-3.5" />
                      以這台裝置覆蓋雲端
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {(localError || errorMessage) && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {localError || errorMessage}
            </div>
          )}

          {/* Not Connected View */}
          {!config ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-sage-100 bg-sage-50/70 p-4 text-xs leading-relaxed text-ink">
                <p className="font-bold text-sage-800">只要 2 步驟即可啟用（之後老婆點連結就能直接用）：</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-stone-700">
                  <li>
                    點擊下方按鈕前往 GitHub 產生一組<strong>僅限 Gist 權限</strong>的 Token（建議將
                    Expiration 設為 <strong>No expiration</strong>，之後不用定期重設）：
                    <div className="mt-1.5">
                      <a
                        href={TOKEN_CREATE_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink/90"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        前往 GitHub 產生 Gist 專用 Token
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </li>
                  <li>
                    捲到最下方點 <strong>Generate token</strong>，複製產生的 <code>ghp_...</code>{' '}
                    貼在下方欄位並按下「啟用雲端同步」即可。系統會自動尋找或建立專屬的私人 Gist。
                  </li>
                </ol>
              </div>

              <form onSubmit={handleConnectSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    GitHub Personal Access Token（僅需 gist 權限）
                  </label>
                  <input
                    type="password"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="貼上 ghp_xxxxxxxxxxxxxxxxxxxx"
                    autoComplete="off"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-600/20"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((v) => !v)}
                    className="text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
                  >
                    {showAdvanced ? '隱藏進階選項' : '進階：手動指定現有 Gist ID（通常免填）'}
                  </button>
                  {showAdvanced && (
                    <input
                      type="text"
                      value={manualGistInput}
                      onChange={(e) => setManualGistInput(e.target.value)}
                      placeholder="留空會自動尋找現有同步檔或建立新的私人 Gist"
                      className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs text-ink placeholder:text-stone-400 focus:border-sage-600 focus:outline-none"
                    />
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-muted hover:bg-stone-50"
                  >
                    稍後再說
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sage-700 disabled:opacity-50"
                  >
                    {isBusy ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Cloud className="h-3.5 w-3.5" />
                    )}
                    {isBusy ? '連線設定中...' : '啟用雲端同步'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Connected View */
            <div className="space-y-4">
              {/* Connection Summary Card */}
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-sage-600" />
                    <span className="text-sm font-bold text-ink">
                      已連線：{config.ownerLogin || 'GitHub 私人空間'}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      status === 'offline'
                        ? 'bg-stone-200 text-stone-700'
                        : status === 'conflict'
                          ? 'bg-amber-100 text-amber-800'
                          : status === 'error'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-sage-100 text-sage-800'
                    }`}
                  >
                    {status === 'offline' ? (
                      <>
                        <CloudOff className="h-3 w-3" /> 離線中（本機已儲存）
                      </>
                    ) : status === 'syncing' ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin" /> 同步中...
                      </>
                    ) : status === 'conflict' ? (
                      '需要處理衝突'
                    ) : status === 'error' ? (
                      '同步發生錯誤'
                    ) : (
                      '雲端同步運作中'
                    )}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-muted sm:grid-cols-2">
                  <div>
                    上次同步時間：
                    <span className="font-semibold text-ink">
                      {formatDateTime(config.lastSyncedAt)}
                    </span>
                  </div>
                  <div className="truncate">
                    私人 Gist：
                    <a
                      href={`https://gist.github.com/${config.gistId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-sage-700 underline-offset-2 hover:underline"
                    >
                      {config.gistId.slice(0, 12)}...
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* Auto Sync Toggle */}
                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2.5">
                  <div>
                    <div className="text-xs font-semibold text-ink">自動雲端同步</div>
                    <div className="text-[11px] text-muted">
                      開啟網頁自動抓最新版；每次勾選或修改後自動上傳
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.autoSync}
                    onChange={(e) => onToggleAutoSync(e.target.checked)}
                    className="h-4 w-4 accent-sage-600"
                  />
                </label>
              </div>

              {/* Family Sharing Card (Wife / Other Devices) */}
              <div className="rounded-xl border border-sage-200 bg-sage-50/60 p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-sage-700" />
                  <h3 className="text-sm font-bold text-ink">分享給家人／綁定其他手機與電腦</h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                  點下方按鈕複製專屬綁定連結，透過 LINE 傳給老婆（或自己的另一支手機／電腦）。對方點開連結並按「立即綁定」，就會自動同步所有防災清單與效期，<strong>完全不需要手動輸入 Token</strong>。
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sage-700"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        已複製家人綁定連結！
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        複製家人一鍵綁定連結
                      </>
                    )}
                  </button>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                    <Copy className="h-3 w-3" />
                    小提醒：家人綁定完成後，可將 LINE 該則連結訊息收回更安心
                  </span>
                </div>
              </div>

              {/* Manual Sync Controls */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-muted">手動同步操作</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void onSmartSync()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-ink/90 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                    立即智慧同步
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void onForcePull()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-stone-50 disabled:opacity-50"
                    title="放棄本機未上傳修改，直接載入雲端版本"
                  >
                    <CloudDownload className="h-3.5 w-3.5 text-sage-600" />
                    以雲端覆蓋本機
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void onForcePush()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-stone-50 disabled:opacity-50"
                    title="直接將這台裝置目前的資料上傳並覆蓋雲端"
                  >
                    <CloudUpload className="h-3.5 w-3.5 text-terra-500" />
                    以本機覆蓋雲端
                  </button>
                </div>
              </div>

              {/* Disconnect */}
              <div className="flex items-center justify-between border-t border-stone-200 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        '確定要解除這台裝置的雲端同步嗎？（不會刪除本機資料，也不會刪除 GitHub 上的私人 Gist）'
                      )
                    ) {
                      onDisconnect();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Unlink className="h-3.5 w-3.5" />
                  解除此裝置同步
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-stone-50"
                >
                  完成
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
