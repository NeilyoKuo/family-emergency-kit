import { FirstAidItem, HouseholdProfile, SupplyItem } from '../types';

export const SYNC_CONFIG_STORAGE_KEY = 'family_emergency_kit_sync_v1';
export const GIST_FILENAME = 'family-emergency-kit-data.json';
export const GIST_DESCRIPTION = '家安防災｜家庭避難物資雲端同步資料（私人）';

export interface SyncPayload {
  version: number;
  updatedAt: string;
  household: HouseholdProfile;
  items: SupplyItem[];
  safetyChecks?: Record<string, boolean>;
  firstAidItems?: FirstAidItem[];
}

export interface SyncConfig {
  token: string;
  gistId: string;
  autoSync: boolean;
  ownerLogin?: string;
  lastSyncedAt?: string;
  lastSyncedRemoteUpdatedAt?: string;
}

export type SyncStatus =
  | 'unconfigured'
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'conflict'
  | 'error';

export interface RemoteGistResult {
  gistId: string;
  htmlUrl: string;
  gistUpdatedAt: string;
  payload: SyncPayload;
}

interface GitHubGistFile {
  filename?: string;
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}

interface GitHubGistResponse {
  id: string;
  html_url: string;
  updated_at: string;
  public: boolean;
  description?: string;
  owner?: { login?: string };
  files?: Record<string, GitHubGistFile>;
}

function makeHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function parseGitHubError(status: number, bodyText: string): string {
  if (status === 401) {
    return 'GitHub Token 無效或已過期，請重新產生並貼上正確的 Token。';
  }
  if (status === 403) {
    return '權限不足或已達 API 速率限制，請確認 Token 已勾選「gist」權限。';
  }
  if (status === 404) {
    return '找不到指定的私人 Gist（可能已被刪除或 Token 無權限存取）。';
  }
  try {
    const parsed = JSON.parse(bodyText) as { message?: string };
    if (parsed.message) {
      return `GitHub API 錯誤（${status}）：${parsed.message}`;
    }
  } catch {
    // ignore JSON parse errors
  }
  return `GitHub 連線失敗（HTTP ${status}）`;
}

export function loadSyncConfig(): SyncConfig | null {
  try {
    const raw = window.localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncConfig>;
    if (!parsed.token || !parsed.gistId) return null;
    return {
      token: parsed.token,
      gistId: parsed.gistId,
      autoSync: parsed.autoSync !== false,
      ownerLogin: parsed.ownerLogin,
      lastSyncedAt: parsed.lastSyncedAt,
      lastSyncedRemoteUpdatedAt: parsed.lastSyncedRemoteUpdatedAt,
    };
  } catch {
    return null;
  }
}

export function saveSyncConfig(config: SyncConfig): void {
  window.localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearSyncConfig(): void {
  window.localStorage.removeItem(SYNC_CONFIG_STORAGE_KEY);
}

/**
 * 驗證 Token 並取得 GitHub 帳號名稱
 */
export async function verifyGitHubToken(token: string): Promise<{ login: string }> {
  const res = await fetch('https://api.github.com/user', {
    headers: makeHeaders(token),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(parseGitHubError(res.status, await res.text()));
  }
  const data = (await res.json()) as { login?: string };
  return { login: data.login || 'GitHub 使用者' };
}

/**
 * 自動尋找帳號中是否已存在「家安防災」私人 Gist
 */
export async function findExistingEmergencyGist(
  token: string
): Promise<{ gistId: string; htmlUrl: string; updatedAt: string } | null> {
  const res = await fetch('https://api.github.com/gists?per_page=100', {
    headers: makeHeaders(token),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(parseGitHubError(res.status, await res.text()));
  }
  const list = (await res.json()) as GitHubGistResponse[];
  const found = list.find((g) => g.files && Boolean(g.files[GIST_FILENAME]));
  if (!found) return null;
  return {
    gistId: found.id,
    htmlUrl: found.html_url,
    updatedAt: found.updated_at,
  };
}

/**
 * 建立新的私人 Gist 並寫入初始防災資料
 */
export async function createPrivateEmergencyGist(
  token: string,
  payload: SyncPayload
): Promise<{ gistId: string; htmlUrl: string; updatedAt: string }> {
  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: makeHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(payload, null, 2),
        },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(parseGitHubError(res.status, await res.text()));
  }
  const created = (await res.json()) as GitHubGistResponse;
  return {
    gistId: created.id,
    htmlUrl: created.html_url,
    updatedAt: created.updated_at,
  };
}

/**
 * 從私人 Gist 拉取最新雲端資料
 */
export async function fetchFromGist(token: string, gistId: string): Promise<RemoteGistResult> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`, {
    headers: makeHeaders(token),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(parseGitHubError(res.status, await res.text()));
  }
  const gist = (await res.json()) as GitHubGistResponse;
  const file = gist.files?.[GIST_FILENAME];
  if (!file) {
    throw new Error(`此 Gist 中找不到 ${GIST_FILENAME} 資料檔。`);
  }

  let content = file.content || '';
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, { cache: 'no-store' });
    if (!rawRes.ok) {
      throw new Error('無法讀取完整雲端資料內容。');
    }
    content = await rawRes.text();
  }

  let parsed: SyncPayload;
  try {
    parsed = JSON.parse(content) as SyncPayload;
  } catch {
    throw new Error('雲端資料格式損毀，無法解析 JSON。');
  }

  if (!parsed || !parsed.household || !Array.isArray(parsed.items)) {
    throw new Error('雲端 Gist 內的資料結構不符，請確認是否為家安防災同步檔。');
  }

  return {
    gistId: gist.id,
    htmlUrl: gist.html_url,
    gistUpdatedAt: gist.updated_at,
    payload: parsed,
  };
}

/**
 * 將本機資料推送到私人 Gist
 */
export async function pushToGist(
  token: string,
  gistId: string,
  payload: SyncPayload
): Promise<{ gistUpdatedAt: string; htmlUrl: string }> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`, {
    method: 'PATCH',
    headers: makeHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(payload, null, 2),
        },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(parseGitHubError(res.status, await res.text()));
  }
  const updated = (await res.json()) as GitHubGistResponse;
  return {
    gistUpdatedAt: updated.updated_at,
    htmlUrl: updated.html_url,
  };
}

// ==================== 家人一鍵綁定連結（URL Hash） ====================

export interface ShareInvitePayload {
  token: string;
  gistId: string;
  ownerLogin?: string;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * 產生放在 URL #hash 的家人綁定連結（hash 不會送出到 GitHub Pages 伺服器日誌）
 */
export function buildFamilyShareLink(config: SyncConfig): string {
  const compact = JSON.stringify({
    t: config.token,
    g: config.gistId,
    o: config.ownerLogin || '',
  });
  const encoded = toBase64Url(compact);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#sync=${encoded}`;
}

/**
 * 解析網址 #sync=... 中的家人綁定邀請
 */
export function parseFamilyShareHash(hash: string): ShareInvitePayload | null {
  if (!hash || !hash.startsWith('#sync=')) return null;
  try {
    const encoded = hash.slice('#sync='.length).trim();
    if (!encoded) return null;
    const decoded = fromBase64Url(encoded);
    const parsed = JSON.parse(decoded) as { t?: string; g?: string; o?: string };
    if (!parsed.t || !parsed.g) return null;
    return {
      token: parsed.t,
      gistId: parsed.g,
      ownerLogin: parsed.o || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 清除網址列上的 #sync=...，避免留在瀏覽器歷史紀錄或截圖中
 */
export function clearShareHashFromUrl(): void {
  if (window.location.hash.startsWith('#sync=')) {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }
}
