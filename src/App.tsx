import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BriefcaseMedical,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Download,
  Droplets,
  Edit3,
  HardDrive,
  Home,
  Layers,
  Lightbulb,
  Minus,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  Users,
} from 'lucide-react';
import { createDefaultTaiwanCatalog, DEFAULT_HOUSEHOLD } from './data/taiwanCatalog';
import { createDefaultFirstAidCatalog } from './data/firstAidCatalog';
import {
  BACKPACK_BUYING_TIPS,
  BACKPACK_RECOMMENDATIONS,
  HOME_SAFETY_CHECKLIST,
  NH_VS_MH_COMPARISON,
  PACKING_ZONES,
  STORAGE_FIVE_TIPS,
  TW_STORAGE_PITFALLS,
} from './data/handbookChecks';
import {
  addMonthsFromToday,
  calculateRecommendedQty,
  CATEGORY_META,
  EmergencyCard,
  ExpiryStatus,
  FirstAidItem,
  formatQty,
  getExpiryInfo,
  HouseholdProfile,
  KIT_META,
  KitType,
  SupplyCategory,
  SupplyItem,
} from './types';
import { ItemModal } from './components/ItemModal';
import { EmergencyCardTab } from './components/EmergencyCardTab';
import { HomeSafetyTab } from './components/HomeSafetyTab';
import { FirstAidTab } from './components/FirstAidTab';
import { PrintBagsModal, PrintLayoutMode } from './components/PrintBagsModal';
import { CloudSyncModal } from './components/CloudSyncModal';
import {
  clearShareHashFromUrl,
  clearSyncConfig,
  createPrivateEmergencyGist,
  fetchFromGist,
  findExistingEmergencyGist,
  loadSyncConfig,
  parseFamilyShareHash,
  pushToGist,
  saveSyncConfig,
  ShareInvitePayload,
  SyncConfig,
  SyncPayload,
  SyncStatus,
  verifyGitHubToken,
} from './services/gistSync';

type ActiveTab = 'checklist' | 'first_aid' | 'expiry' | 'safety' | 'calculator' | 'card';

const STORAGE_KEY = 'family_emergency_kit_v1';
const CURRENT_DATA_VERSION = 6;

const V6_REFRESH_IDS = new Set([
  'adult-cash-docs',
  'adult-first-aid',
  'adult-powerbank',
  'adult-gloves-tools',
  'adult-cord-notebook',
  'home-portable-stove',
  'home-batteries',
]);

interface StoredState {
  version: number;
  updatedAt: string;
  household: HouseholdProfile;
  items: SupplyItem[];
  safetyChecks?: Record<string, boolean>;
  firstAidItems?: FirstAidItem[];
}

function mergeCatalogWithDefaults(savedItems: SupplyItem[], savedVersion: number): SupplyItem[] {
  const defaults = createDefaultTaiwanCatalog();
  if (savedVersion >= CURRENT_DATA_VERSION) {
    return savedItems;
  }
  // Preserve every user-edited/checked item, refresh v6 slim-down specs, and append newly introduced items
  const existingIds = new Set(savedItems.map((i) => i.id));
  const defaultMap = new Map(defaults.map((i) => [i.id, i]));
  const enrichedExisting = savedItems.map((item) => {
    const def = defaultMap.get(item.id);
    if (savedVersion < 6 && def && V6_REFRESH_IDS.has(item.id)) {
      return {
        ...item,
        name: def.name,
        baseQty: def.baseQty,
        perAdult: def.perAdult,
        unitWeightKg: def.unitWeightKg,
        location: def.location,
        notes: def.notes,
        stockMode: item.stockMode || def.stockMode || 'emergency',
      };
    }
    return {
      ...item,
      stockMode: item.stockMode || def?.stockMode || 'emergency',
    };
  });
  const newHandbookItems = defaults.filter((d) => !existingIds.has(d.id));
  return [...enrichedExisting, ...newHandbookItems];
}

function mergeFirstAidWithDefaults(
  savedItems: FirstAidItem[],
  savedVersion: number
): FirstAidItem[] {
  const defaults = createDefaultFirstAidCatalog();
  if (savedVersion >= CURRENT_DATA_VERSION) {
    return savedItems;
  }
  const defaultMap = new Map(defaults.map((i) => [i.id, i]));
  return savedItems.map((item) => {
    const def = defaultMap.get(item.id);
    if (!def) return item;
    if (savedVersion < 6 && item.id === 'fa-scissors-14') {
      return {
        ...item,
        name: def.name,
        homeTarget: def.homeTarget,
        carTarget: def.carTarget,
        notes: def.notes,
        tier: def.tier,
      };
    }
    return {
      ...item,
      tier: def.tier,
      notes: savedVersion < 5 ? def.notes : item.notes,
    };
  });
}

function loadInitialState(): {
  household: HouseholdProfile;
  items: SupplyItem[];
  safetyChecks: Record<string, boolean>;
  firstAidItems: FirstAidItem[];
  lastSaved: string | null;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        household: DEFAULT_HOUSEHOLD,
        items: createDefaultTaiwanCatalog(),
        safetyChecks: {},
        firstAidItems: createDefaultFirstAidCatalog(),
        lastSaved: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const household: HouseholdProfile = {
      ...DEFAULT_HOUSEHOLD,
      ...(parsed.household || {}),
      emergencyCard: {
        ...DEFAULT_HOUSEHOLD.emergencyCard,
        ...(parsed.household?.emergencyCard || {}),
      },
    };
    const savedVer = typeof parsed.version === 'number' ? parsed.version : 1;
    const items =
      Array.isArray(parsed.items) && parsed.items.length > 0
        ? mergeCatalogWithDefaults(parsed.items, savedVer)
        : createDefaultTaiwanCatalog();
    const safetyChecks =
      parsed.safetyChecks && typeof parsed.safetyChecks === 'object' ? parsed.safetyChecks : {};
    const firstAidItems =
      Array.isArray(parsed.firstAidItems) && parsed.firstAidItems.length > 0
        ? mergeFirstAidWithDefaults(parsed.firstAidItems, savedVer)
        : createDefaultFirstAidCatalog();
    return {
      household,
      items,
      safetyChecks,
      firstAidItems,
      lastSaved: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return {
      household: DEFAULT_HOUSEHOLD,
      items: createDefaultTaiwanCatalog(),
      safetyChecks: {},
      firstAidItems: createDefaultFirstAidCatalog(),
      lastSaved: null,
    };
  }
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [household, setHousehold] = useState<HouseholdProfile>(initial.household);
  const [calcDraft, setCalcDraft] = useState<HouseholdProfile>(initial.household);
  const [items, setItems] = useState<SupplyItem[]>(initial.items);
  const [safetyChecks, setSafetyChecks] = useState<Record<string, boolean>>(initial.safetyChecks);
  const [firstAidItems, setFirstAidItems] = useState<FirstAidItem[]>(initial.firstAidItems);
  const [lastSaved, setLastSaved] = useState<string | null>(initial.lastSaved);

  const [activeTab, setActiveTab] = useState<ActiveTab>('checklist');
  const [kitFilter, setKitFilter] = useState<'all' | KitType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SupplyCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'expiring'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SupplyItem | null>(null);
  const [showPackingGuide, setShowPackingGuide] = useState(false);
  const [printBagsOpen, setPrintBagsOpen] = useState(false);
  const [printInitialMode, setPrintInitialMode] = useState<PrintLayoutMode>('per_person_a4');
  const [toast, setToast] = useState<string | null>(null);

  // Cloud Sync (GitHub Private Gist) state
  const [syncConfig, setSyncConfig] = useState<SyncConfig | null>(() => loadSyncConfig());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    const cfg = loadSyncConfig();
    if (!cfg) return 'unconfigured';
    return typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle';
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [conflictRemoteTime, setConflictRemoteTime] = useState<string | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [pendingInvite, setPendingInvite] = useState<ShareInvitePayload | null>(null);
  const [acceptingInvite, setAcceptingInvite] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isFirstRenderRef = useRef(true);
  const suppressNextAutoPushRef = useRef(false);
  const isSyncingRef = useRef(false);
  const pushDebounceRef = useRef<number | null>(null);
  const lastBgSyncCheckRef = useRef<number>(0);

  const latestDataRef = useRef({
    household,
    items,
    safetyChecks,
    firstAidItems,
    lastSaved,
  });
  latestDataRef.current = {
    household,
    items,
    safetyChecks,
    firstAidItems,
    lastSaved,
  };

  const syncConfigRef = useRef<SyncConfig | null>(syncConfig);
  syncConfigRef.current = syncConfig;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const updateSyncConfig = useCallback((next: SyncConfig | null) => {
    syncConfigRef.current = next;
    setSyncConfig(next);
    if (next) {
      saveSyncConfig(next);
    } else {
      clearSyncConfig();
    }
  }, []);

  const buildCurrentPayload = useCallback((overrideUpdatedAt?: string): SyncPayload => {
    const cur = latestDataRef.current;
    return {
      version: CURRENT_DATA_VERSION,
      updatedAt: overrideUpdatedAt || cur.lastSaved || new Date().toISOString(),
      household: cur.household,
      items: cur.items,
      safetyChecks: cur.safetyChecks,
      firstAidItems: cur.firstAidItems,
    };
  }, []);

  const applyRemotePayload = useCallback((parsed: SyncPayload) => {
    const mergedHousehold: HouseholdProfile = {
      ...DEFAULT_HOUSEHOLD,
      ...parsed.household,
      emergencyCard: {
        ...DEFAULT_HOUSEHOLD.emergencyCard,
        ...(parsed.household.emergencyCard || {}),
      },
    };
    const ver = typeof parsed.version === 'number' ? parsed.version : 1;
    const mergedItems = mergeCatalogWithDefaults(parsed.items, ver);
    const mergedSafety =
      parsed.safetyChecks && typeof parsed.safetyChecks === 'object' ? parsed.safetyChecks : {};
    const mergedFirstAid =
      Array.isArray(parsed.firstAidItems) && parsed.firstAidItems.length > 0
        ? mergeFirstAidWithDefaults(parsed.firstAidItems, ver)
        : createDefaultFirstAidCatalog();
    const remoteUpdatedAt = parsed.updatedAt || new Date().toISOString();

    suppressNextAutoPushRef.current = true;
    setHousehold(mergedHousehold);
    setCalcDraft(mergedHousehold);
    setItems(mergedItems);
    setSafetyChecks(mergedSafety);
    setFirstAidItems(mergedFirstAid);
    setLastSaved(remoteUpdatedAt);

    try {
      const payloadToStore: StoredState = {
        version: CURRENT_DATA_VERSION,
        updatedAt: remoteUpdatedAt,
        household: mergedHousehold,
        items: mergedItems,
        safetyChecks: mergedSafety,
        firstAidItems: mergedFirstAid,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payloadToStore));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  const pushLocalToCloud = useCallback(
    async (opts?: { force?: boolean; silent?: boolean }) => {
      const cfg = syncConfigRef.current;
      if (!cfg) return;
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      if (isSyncingRef.current) return;

      isSyncingRef.current = true;
      setSyncStatus('syncing');
      setSyncError(null);

      try {
        // 先檢查遠端是否有其他裝置更新過，避免不小心覆蓋家人修改
        if (!opts?.force && cfg.lastSyncedRemoteUpdatedAt) {
          const remote = await fetchFromGist(cfg.token, cfg.gistId);
          const remoteVerTime = remote.payload.updatedAt || remote.gistUpdatedAt;
          if (
            remoteVerTime &&
            remoteVerTime !== cfg.lastSyncedRemoteUpdatedAt &&
            new Date(remoteVerTime).getTime() > new Date(cfg.lastSyncedRemoteUpdatedAt).getTime()
          ) {
            setConflictRemoteTime(remoteVerTime);
            setSyncStatus('conflict');
            showToast('偵測到另一台裝置也有更新，請點「雲端同步」選擇保留版本');
            return;
          }
        }

        const nowIso = latestDataRef.current.lastSaved || new Date().toISOString();
        const payload = buildCurrentPayload(nowIso);
        await pushToGist(cfg.token, cfg.gistId, payload);

        const nextCfg: SyncConfig = {
          ...cfg,
          lastSyncedAt: new Date().toISOString(),
          lastSyncedRemoteUpdatedAt: payload.updatedAt,
        };
        updateSyncConfig(nextCfg);
        setConflictRemoteTime(null);
        setSyncStatus('synced');
        if (!opts?.silent) {
          showToast('已將本機最新資料同步至雲端');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '上傳雲端失敗';
        setSyncError(msg);
        setSyncStatus('error');
        if (!opts?.silent) {
          showToast(`雲端同步失敗：${msg}`);
        }
      } finally {
        isSyncingRef.current = false;
      }
    },
    [buildCurrentPayload, showToast, updateSyncConfig]
  );

  const runSmartSync = useCallback(
    async (opts?: { silent?: boolean }) => {
      const cfg = syncConfigRef.current;
      if (!cfg) return;
      if (!navigator.onLine) {
        setSyncStatus('offline');
        if (!opts?.silent) showToast('目前離線中，連網後將自動同步');
        return;
      }
      if (isSyncingRef.current) return;

      isSyncingRef.current = true;
      setSyncStatus('syncing');
      setSyncError(null);
      lastBgSyncCheckRef.current = Date.now();

      try {
        const remote = await fetchFromGist(cfg.token, cfg.gistId);
        const remoteUpdatedAt = remote.payload.updatedAt || remote.gistUpdatedAt;
        const localUpdatedAt = latestDataRef.current.lastSaved;

        const remoteMs = remoteUpdatedAt ? new Date(remoteUpdatedAt).getTime() : 0;
        const localMs = localUpdatedAt ? new Date(localUpdatedAt).getTime() : 0;
        const lastSyncedRemoteMs = cfg.lastSyncedRemoteUpdatedAt
          ? new Date(cfg.lastSyncedRemoteUpdatedAt).getTime()
          : 0;

        if (remoteMs > localMs) {
          // 雲端較新 → 套用雲端資料
          applyRemotePayload(remote.payload);
          const nextCfg: SyncConfig = {
            ...cfg,
            lastSyncedAt: new Date().toISOString(),
            lastSyncedRemoteUpdatedAt: remoteUpdatedAt,
          };
          updateSyncConfig(nextCfg);
          setConflictRemoteTime(null);
          setSyncStatus('synced');
          showToast('已從雲端同步家人最新更新');
        } else if (localMs > remoteMs) {
          // 本機較新，但若雲端在我們上次同步後也曾被別人改過 → 提示衝突
          if (lastSyncedRemoteMs > 0 && remoteMs > lastSyncedRemoteMs) {
            setConflictRemoteTime(remoteUpdatedAt);
            setSyncStatus('conflict');
            showToast('偵測到同步衝突，請點「雲端同步」選擇要保留的版本');
          } else {
            const payload = buildCurrentPayload(localUpdatedAt || new Date().toISOString());
            await pushToGist(cfg.token, cfg.gistId, payload);
            const nextCfg: SyncConfig = {
              ...cfg,
              lastSyncedAt: new Date().toISOString(),
              lastSyncedRemoteUpdatedAt: payload.updatedAt,
            };
            updateSyncConfig(nextCfg);
            setConflictRemoteTime(null);
            setSyncStatus('synced');
            if (!opts?.silent) {
              showToast('已將本機更新同步至雲端');
            }
          }
        } else {
          // 兩邊一致
          const nextCfg: SyncConfig = {
            ...cfg,
            lastSyncedAt: new Date().toISOString(),
            lastSyncedRemoteUpdatedAt: remoteUpdatedAt || cfg.lastSyncedRemoteUpdatedAt,
          };
          updateSyncConfig(nextCfg);
          setConflictRemoteTime(null);
          setSyncStatus('synced');
          if (!opts?.silent) {
            showToast('雲端與本機資料已是最新狀態');
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '雲端同步失敗';
        setSyncError(msg);
        setSyncStatus('error');
        if (!opts?.silent) {
          showToast(`雲端同步失敗：${msg}`);
        }
      } finally {
        isSyncingRef.current = false;
      }
    },
    [applyRemotePayload, buildCurrentPayload, showToast, updateSyncConfig]
  );

  const handleForcePullFromCloud = useCallback(async () => {
    const cfg = syncConfigRef.current;
    if (!cfg) return;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      showToast('目前離線中，無法從雲端下載');
      return;
    }
    if (isSyncingRef.current) return;

    isSyncingRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const remote = await fetchFromGist(cfg.token, cfg.gistId);
      const remoteUpdatedAt = remote.payload.updatedAt || remote.gistUpdatedAt;
      applyRemotePayload(remote.payload);
      const nextCfg: SyncConfig = {
        ...cfg,
        lastSyncedAt: new Date().toISOString(),
        lastSyncedRemoteUpdatedAt: remoteUpdatedAt,
      };
      updateSyncConfig(nextCfg);
      setConflictRemoteTime(null);
      setSyncStatus('synced');
      showToast('已從雲端還原最新版本');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '下載雲端資料失敗';
      setSyncError(msg);
      setSyncStatus('error');
      showToast(msg);
    } finally {
      isSyncingRef.current = false;
    }
  }, [applyRemotePayload, showToast, updateSyncConfig]);

  const handleConnectGist = useCallback(
    async (token: string, manualGistId?: string) => {
      const { login } = await verifyGitHubToken(token);
      let targetGistId = manualGistId?.trim() || '';

      if (!targetGistId) {
        const existing = await findExistingEmergencyGist(token);
        if (existing) {
          targetGistId = existing.gistId;
        }
      }

      if (targetGistId) {
        // 連線現有私人 Gist：立即拉取或比對同步
        const remote = await fetchFromGist(token, targetGistId);
        const remoteUpdatedAt = remote.payload.updatedAt || remote.gistUpdatedAt;
        const localUpdatedAt = latestDataRef.current.lastSaved;
        const remoteMs = remoteUpdatedAt ? new Date(remoteUpdatedAt).getTime() : 0;
        const localMs = localUpdatedAt ? new Date(localUpdatedAt).getTime() : 0;

        let syncedRemoteStamp = remoteUpdatedAt;
        if (remoteMs >= localMs || !localUpdatedAt) {
          applyRemotePayload(remote.payload);
        } else {
          const payload = buildCurrentPayload(localUpdatedAt);
          await pushToGist(token, targetGistId, payload);
          syncedRemoteStamp = payload.updatedAt;
        }

        const nextCfg: SyncConfig = {
          token,
          gistId: targetGistId,
          autoSync: true,
          ownerLogin: login,
          lastSyncedAt: new Date().toISOString(),
          lastSyncedRemoteUpdatedAt: syncedRemoteStamp,
        };
        updateSyncConfig(nextCfg);
        setSyncError(null);
        setConflictRemoteTime(null);
        setSyncStatus('synced');
        showToast(`已連線既有雲端空間（${login}）並完成同步！`);
      } else {
        // 自動建立新的私人 Gist
        const nowIso = latestDataRef.current.lastSaved || new Date().toISOString();
        const payload = buildCurrentPayload(nowIso);
        const created = await createPrivateEmergencyGist(token, payload);
        const nextCfg: SyncConfig = {
          token,
          gistId: created.gistId,
          autoSync: true,
          ownerLogin: login,
          lastSyncedAt: new Date().toISOString(),
          lastSyncedRemoteUpdatedAt: payload.updatedAt,
        };
        updateSyncConfig(nextCfg);
        setSyncError(null);
        setConflictRemoteTime(null);
        setSyncStatus('synced');
        showToast(`已建立私人雲端同步空間（${login}），現在可複製連結給家人！`);
      }
    },
    [applyRemotePayload, buildCurrentPayload, showToast, updateSyncConfig]
  );

  const handleDisconnectGist = useCallback(() => {
    if (pushDebounceRef.current) {
      window.clearTimeout(pushDebounceRef.current);
      pushDebounceRef.current = null;
    }
    updateSyncConfig(null);
    setSyncStatus('unconfigured');
    setSyncError(null);
    setConflictRemoteTime(null);
    showToast('已解除此裝置的雲端同步（本機與雲端資料皆保留）');
  }, [showToast, updateSyncConfig]);

  const handleToggleAutoSync = useCallback(
    (enabled: boolean) => {
      const cfg = syncConfigRef.current;
      if (!cfg) return;
      updateSyncConfig({ ...cfg, autoSync: enabled });
      showToast(enabled ? '已開啟自動雲端同步' : '已切換為手動同步模式');
    },
    [showToast, updateSyncConfig]
  );

  const handleAcceptInvite = useCallback(async () => {
    if (!pendingInvite) return;
    setAcceptingInvite(true);
    try {
      const remote = await fetchFromGist(pendingInvite.token, pendingInvite.gistId);
      const remoteUpdatedAt = remote.payload.updatedAt || remote.gistUpdatedAt;
      applyRemotePayload(remote.payload);
      const nextCfg: SyncConfig = {
        token: pendingInvite.token,
        gistId: pendingInvite.gistId,
        autoSync: true,
        ownerLogin: pendingInvite.ownerLogin || '家人共享空間',
        lastSyncedAt: new Date().toISOString(),
        lastSyncedRemoteUpdatedAt: remoteUpdatedAt,
      };
      updateSyncConfig(nextCfg);
      setSyncError(null);
      setConflictRemoteTime(null);
      setSyncStatus('synced');
      setPendingInvite(null);
      showToast('已成功綁定家人雲端同步，並載入最新防災資料！');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '無法連線至家人共享空間';
      showToast(`綁定失敗：${msg}`);
    } finally {
      setAcceptingInvite(false);
    }
  }, [applyRemotePayload, pendingInvite, showToast, updateSyncConfig]);

  // 檢查網址是否帶有家人一鍵綁定連結 (#sync=...)
  useEffect(() => {
    const invite = parseFamilyShareHash(window.location.hash);
    if (invite) {
      clearShareHashFromUrl();
      setPendingInvite(invite);
    }
  }, []);

  // 啟動時、切回分頁時、重新連網時自動智慧同步
  useEffect(() => {
    if (!syncConfig) return;

    if (syncConfig.autoSync && navigator.onLine) {
      void runSmartSync({ silent: true });
    }

    const handleVisibilityOrFocus = () => {
      const cfg = syncConfigRef.current;
      if (!cfg || !cfg.autoSync) return;
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastBgSyncCheckRef.current < 15000) return;
      void runSmartSync({ silent: true });
    };

    const handleOnline = () => {
      const cfg = syncConfigRef.current;
      if (!cfg) return;
      if (cfg.autoSync) {
        void runSmartSync({ silent: true });
      } else {
        setSyncStatus('idle');
      }
    };

    const handleOffline = () => {
      if (syncConfigRef.current) {
        setSyncStatus('offline');
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncConfig?.gistId, syncConfig?.autoSync, runSmartSync]);

  // Auto-save to browser localStorage on every change + debounced auto-push to GitHub Gist
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (suppressNextAutoPushRef.current) {
      suppressNextAutoPushRef.current = false;
      return;
    }
    try {
      const nowIso = new Date().toISOString();
      const payload: StoredState = {
        version: CURRENT_DATA_VERSION,
        updatedAt: nowIso,
        household,
        items,
        safetyChecks,
        firstAidItems,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSaved(nowIso);
      latestDataRef.current.lastSaved = nowIso;

      const cfg = syncConfigRef.current;
      if (cfg && cfg.autoSync) {
        if (!navigator.onLine) {
          setSyncStatus('offline');
        } else {
          if (pushDebounceRef.current) window.clearTimeout(pushDebounceRef.current);
          pushDebounceRef.current = window.setTimeout(() => {
            void pushLocalToCloud({ silent: true });
          }, 1500);
        }
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [household, items, safetyChecks, firstAidItems, pushLocalToCloud]);

  // Actions
  const handleToggleChecked = (item: SupplyItem) => {
    const recommended = calculateRecommendedQty(item, household);
    const nextChecked = !item.checked;
    const nextQty =
      nextChecked && item.currentQty === 0 && recommended > 0 ? recommended : item.currentQty;

    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, checked: nextChecked, currentQty: nextQty } : i))
    );
  };

  const handleAdjustQty = (item: SupplyItem, delta: number) => {
    const nextQty = Math.max(0, Math.min(10000, Math.round((item.currentQty + delta) * 10) / 10));
    const recommended = calculateRecommendedQty(item, household);
    const nextChecked = recommended > 0 ? nextQty >= recommended : nextQty > 0;

    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, currentQty: nextQty, checked: nextChecked } : i))
    );
  };

  const handleRenewExpiry = (item: SupplyItem, months: number) => {
    const newDate = addMonthsFromToday(months);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, hasExpiry: true, expiryDate: newDate } : i))
    );
    showToast(`已更新「${item.name}」效期至 ${newDate}`);
  };

  const handleSaveItem = async (item: SupplyItem, isNew: boolean) => {
    setItems((prev) => {
      if (isNew) {
        return [item, ...prev];
      }
      return prev.map((i) => (i.id === item.id ? item : i));
    });
    showToast(isNew ? `已新增「${item.name}」` : `已更新「${item.name}」`);
  };

  const handleDeleteItem = async (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    showToast('已刪除該物資項目');
  };

  const handleToggleSafetyCheck = (id: string) => {
    setSafetyChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdateFirstAidQty = (id: string, loc: 'edc' | 'home' | 'car', nextQty: number) => {
    const qtyKey = `${loc}Qty` as const;
    setFirstAidItems((prev) => prev.map((i) => (i.id === id ? { ...i, [qtyKey]: nextQty } : i)));
  };

  const handleUpdateFirstAidExpiry = (id: string, expiryDate: string) => {
    setFirstAidItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, hasExpiry: true, expiryDate } : i))
    );
  };

  const handleAddFirstAidItem = (item: FirstAidItem) => {
    setFirstAidItems((prev) => [item, ...prev]);
    showToast(`已新增急救包品項「${item.name}」`);
  };

  const handleDeleteFirstAidItem = (id: string) => {
    setFirstAidItems((prev) => prev.filter((i) => i.id !== id));
    showToast('已刪除該自訂急救品項');
  };

  const openPrintModal = (mode: PrintLayoutMode) => {
    setPrintInitialMode(mode);
    setPrintBagsOpen(true);
  };

  const handleSaveHousehold = (nextProfile: HouseholdProfile) => {
    setHousehold(nextProfile);
    setCalcDraft(nextProfile);
    showToast('已儲存家庭成員配置並更新建議物資量');
  };

  const handleSaveEmergencyCard = async (nextCard: EmergencyCard) => {
    const nextProfile: HouseholdProfile = { ...household, emergencyCard: nextCard };
    setHousehold(nextProfile);
    setCalcDraft(nextProfile);
    showToast('已儲存家庭防災緊急聯絡卡');
  };

  // Export JSON backup
  const handleExportJson = () => {
    const payload: StoredState = {
      version: CURRENT_DATA_VERSION,
      updatedAt: new Date().toISOString(),
      household,
      items,
      safetyChecks,
      firstAidItems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `family-emergency-kit-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 備份檔，可傳給家人匯入同步');
  };

  // Import JSON backup
  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<StoredState>;
        if (!parsed.household || !Array.isArray(parsed.items)) {
          showToast('檔案格式不符，請選擇由本系統匯出的 JSON 備份檔');
          return;
        }
        const mergedHousehold: HouseholdProfile = {
          ...DEFAULT_HOUSEHOLD,
          ...parsed.household,
          emergencyCard: {
            ...DEFAULT_HOUSEHOLD.emergencyCard,
            ...(parsed.household.emergencyCard || {}),
          },
        };
        const ver = typeof parsed.version === 'number' ? parsed.version : 1;
        const mergedItems = mergeCatalogWithDefaults(parsed.items, ver);
        setHousehold(mergedHousehold);
        setCalcDraft(mergedHousehold);
        setItems(mergedItems);
        setSafetyChecks(
          parsed.safetyChecks && typeof parsed.safetyChecks === 'object' ? parsed.safetyChecks : {}
        );
        setFirstAidItems(
          Array.isArray(parsed.firstAidItems) && parsed.firstAidItems.length > 0
            ? parsed.firstAidItems
            : createDefaultFirstAidCatalog()
        );
        showToast(`已成功匯入備份（共 ${mergedItems.length} 項物資與急救包紀錄）`);
      } catch {
        showToast('無法解析 JSON 檔案，請確認檔案未損毀');
      }
    };
    reader.readAsText(file);
  };

  // Reset to default 2-adult + 1-2nd-grade-girl template
  const handleResetDefault = () => {
    if (
      !window.confirm(
        '確定要重設為預設的「2 大 1 小二女童」防災清單、急救包明細與室內安全檢核嗎？您目前的勾選與自訂項目將被清除。'
      )
    ) {
      return;
    }
    const freshCatalog = createDefaultTaiwanCatalog();
    setHousehold(DEFAULT_HOUSEHOLD);
    setCalcDraft(DEFAULT_HOUSEHOLD);
    setItems(freshCatalog);
    setSafetyChecks({});
    setFirstAidItems(createDefaultFirstAidCatalog());
    showToast('已重設為預設清單');
  };

  const activeProfile = activeTab === 'calculator' ? calcDraft : household;

  // Derived metrics
  const relevantItems = useMemo(() => {
    return items.filter((item) => {
      const rec = calculateRecommendedQty(item, activeProfile);
      return item.isCustom || rec > 0 || item.currentQty > 0;
    });
  }, [items, activeProfile]);

  const stats = useMemo(() => {
    const total = relevantItems.length;
    const completed = relevantItems.filter((i) => i.checked).length;
    const readinessPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    let expiredCount = 0;
    let soonCount = 0;
    let childCheckedWeight = 0;
    let childRecommendedWeight = 0;
    let totalWaterTarget = 0;
    let totalWaterCurrent = 0;

    for (const item of relevantItems) {
      const exp = getExpiryInfo(item);
      if (exp.status === 'expired') expiredCount += 1;
      else if (exp.status === 'soon') soonCount += 1;

      const rec = calculateRecommendedQty(item, activeProfile);
      if (item.kitType === 'child_gobag') {
        childRecommendedWeight += rec * item.unitWeightKg;
        const effectiveQty = item.currentQty > 0 ? item.currentQty : item.checked ? rec : 0;
        childCheckedWeight += effectiveQty * item.unitWeightKg;
      }

      if (item.id.endsWith('home-drinking-water')) {
        totalWaterTarget += rec;
        totalWaterCurrent += item.currentQty;
      }
    }

    const perKit = (Object.keys(KIT_META) as KitType[]).reduce(
      (acc, k) => {
        const list = relevantItems.filter((i) => i.kitType === k);
        acc[k] = {
          total: list.length,
          done: list.filter((i) => i.checked).length,
        };
        return acc;
      },
      {} as Record<KitType, { total: number; done: number }>
    );

    const safetyDone = HOME_SAFETY_CHECKLIST.filter((c) => safetyChecks[c.id]).length;
    const safetyTotal = HOME_SAFETY_CHECKLIST.length;

    return {
      total,
      completed,
      readinessPct,
      expiredCount,
      soonCount,
      childCheckedWeight,
      childRecommendedWeight,
      totalWaterTarget,
      totalWaterCurrent,
      perKit,
      safetyDone,
      safetyTotal,
    };
  }, [relevantItems, activeProfile, safetyChecks]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return relevantItems.filter((item) => {
      if (kitFilter !== 'all' && item.kitType !== kitFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter === 'pending' && item.checked) return false;
      if (statusFilter === 'expiring') {
        const exp = getExpiryInfo(item);
        if (exp.status !== 'expired' && exp.status !== 'soon' && exp.status !== 'upcoming') {
          return false;
        }
      }
      if (q) {
        const haystack = `${item.name} ${item.notes} ${item.location}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [relevantItems, kitFilter, categoryFilter, statusFilter, searchQuery]);

  const expiryBuckets = useMemo(() => {
    const buckets: Record<Exclude<ExpiryStatus, 'none'>, SupplyItem[]> = {
      expired: [],
      soon: [],
      upcoming: [],
      safe: [],
      unset: [],
    };
    for (const item of relevantItems) {
      if (!item.hasExpiry) continue;
      const info = getExpiryInfo(item);
      if (info.status !== 'none') {
        buckets[info.status].push(item);
      }
    }
    for (const key of Object.keys(buckets) as Array<keyof typeof buckets>) {
      buckets[key].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
    }
    return buckets;
  }, [relevantItems]);

  const childWeightToDisplay =
    stats.childCheckedWeight > 0 ? stats.childCheckedWeight : stats.childRecommendedWeight;
  const childOverweight = childWeightToDisplay > activeProfile.childMaxWeightKg;
  const childWeightPct = Math.min(
    100,
    Math.round((childWeightToDisplay / Math.max(0.5, activeProfile.childMaxWeightKg)) * 100)
  );

  const memberSummary = [
    activeProfile.adults > 0 ? `${activeProfile.adults} 大` : null,
    activeProfile.elementaryKids > 0 ? `${activeProfile.elementaryKids} 國小童` : null,
    activeProfile.toddlers > 0 ? `${activeProfile.toddlers} 嬰幼兒` : null,
    activeProfile.elders > 0 ? `${activeProfile.elders} 長輩` : null,
    activeProfile.pets > 0 ? `${activeProfile.pets} 毛孩` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const savedTimeText = lastSaved
    ? new Date(lastSaved).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="app-shell min-h-screen bg-canvas pb-16 text-ink">
      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-ink sm:text-lg">
                家安防災｜家庭避難物資管家
              </h1>
              <p className="text-xs text-muted">
                {memberSummary || '自訂家庭'} · {activeProfile.prepDays} 日備災模式
                {savedTimeText && (
                  <span className="ml-2 inline-flex items-center gap-1 text-sage-600">
                    <HardDrive className="h-3 w-3" />
                    已自動儲存 {savedTimeText}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-sm transition ${
                syncStatus === 'conflict'
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : syncStatus === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                    : syncConfig
                      ? 'border-sage-200 bg-sage-50 text-sage-800 hover:bg-sage-100'
                      : 'border-stone-200 bg-white text-ink hover:bg-stone-50'
              }`}
              title="跨手機、電腦與家人雲端同步設定（GitHub 私人 Gist）"
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-sage-600" />
              ) : syncStatus === 'offline' ? (
                <CloudOff className="h-3.5 w-3.5 text-stone-500" />
              ) : syncStatus === 'conflict' ? (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              ) : (
                <Cloud className={`h-3.5 w-3.5 ${syncConfig ? 'text-sage-600' : 'text-muted'}`} />
              )}
              <span>
                {!syncConfig
                  ? '雲端同步'
                  : syncStatus === 'syncing'
                    ? '同步中...'
                    : syncStatus === 'offline'
                      ? '離線待同步'
                      : syncStatus === 'conflict'
                        ? '同步衝突'
                        : syncStatus === 'error'
                          ? '同步失敗'
                          : syncConfig.lastSyncedAt
                            ? `已同步 ${new Date(syncConfig.lastSyncedAt).toLocaleTimeString('zh-TW', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}`
                            : '雲端同步中'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => openPrintModal('per_person_a4')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-ink/90"
              title="預覽並列印爸媽與小二女童三人 A4 背包清單"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>列印三人清單 (A4)</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-ink shadow-sm transition hover:bg-stone-50"
              title="匯出 JSON 備份（可傳給家人同步）"
            >
              <Download className="h-3.5 w-3.5 text-sage-600" />
              <span>匯出備份</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-ink shadow-sm transition hover:bg-stone-50"
              title="從 JSON 備份還原"
            >
              <Upload className="h-3.5 w-3.5 text-terra-500" />
              <span>匯入還原</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-2 text-muted shadow-sm transition hover:bg-stone-50 hover:text-ink"
              title="重設為預設清單"
              aria-label="重設為預設清單"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Hero KPI Dashboard Strip */}
        <section className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Overall Readiness */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">整體物資整備率</span>
              <ClipboardCheck className="h-4 w-4 text-sage-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-ink">{stats.readinessPct}%</span>
              <span className="text-xs tabular-nums text-muted">
                {stats.completed} / {stats.total} 項已備妥
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-sage-600 transition-all duration-300"
                style={{ width: `${stats.readinessPct}%` }}
              />
            </div>
          </div>

          {/* Card 2: Expiry Alert Radar */}
          <button
            type="button"
            onClick={() => setActiveTab('expiry')}
            className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-terra-500/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">效期警示雷達</span>
              <CalendarClock className="h-4 w-4 text-terra-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <div>
                <span className="text-3xl font-bold tabular-nums text-terra-600">
                  {stats.expiredCount + stats.soonCount}
                </span>
                <span className="ml-1 text-xs text-muted">項需注意</span>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-muted">
              {stats.expiredCount > 0 && (
                <span className="mr-2 font-semibold text-red-600">已過期 {stats.expiredCount}</span>
              )}
              <span>30 天內到期 {stats.soonCount} 項 → 點此滾動替換</span>
            </p>
          </button>

          {/* Card 3: 2nd-grade Girl Backpack Weight Monitor */}
          <div className="rounded-2xl border border-rose-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700">小二女童避難包負重</span>
              <Scale className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`text-3xl font-bold tabular-nums ${
                  childOverweight ? 'text-red-600' : 'text-ink'
                }`}
              >
                {childWeightToDisplay.toFixed(2)}
              </span>
              <span className="text-xs tabular-nums text-muted">
                / {activeProfile.childMaxWeightKg.toFixed(1)} kg 安全上限
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-rose-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  childOverweight ? 'bg-red-500' : 'bg-rose-500'
                }`}
                style={{ width: `${childWeightPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              {stats.childCheckedWeight > 0 ? '依已放入數量試算' : '依目前建議清單試算'}
              {childOverweight ? ' · 建議將重物移至大人包' : ' · 符合小二孩童安全背負範圍'}
            </p>
          </div>

          {/* Card 4: Drinking Water & Indoor Safety */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted">
                居家飲水（{activeProfile.prepDays}日）＆ 室內安全
              </span>
              <Droplets className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tabular-nums text-ink">
                {formatQty(stats.totalWaterCurrent)}
              </span>
              <span className="text-xs tabular-nums text-muted">
                / {formatQty(stats.totalWaterTarget)} 公升
              </span>
            </div>
            <p className="mt-3 text-xs text-muted">
              居家防倒防火檢核：
              <button
                type="button"
                onClick={() => setActiveTab('safety')}
                className="ml-1 font-semibold tabular-nums text-sage-600 hover:underline"
              >
                {stats.safetyDone} / {stats.safetyTotal} 項
              </button>
            </p>
          </div>
        </section>

        {/* Primary Navigation Tabs */}
        <nav className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'checklist', label: '物資盤點清單', icon: Backpack },
                { id: 'first_aid', label: '急救包明細', icon: BriefcaseMedical },
                { id: 'expiry', label: '效期與滾動替換', icon: CalendarClock },
                { id: 'safety', label: '室內防倒與防火', icon: Home },
                { id: 'calculator', label: '成員配置與試算', icon: Users },
                { id: 'card', label: '聯絡卡＆親子問答', icon: ShieldCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-ink text-white shadow-sm'
                      : 'bg-white text-muted hover:bg-stone-100 hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {tab.id === 'expiry' && stats.expiredCount + stats.soonCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-terra-500 px-1.5 py-0.5 text-[11px] leading-none text-white">
                      {stats.expiredCount + stats.soonCount}
                    </span>
                  )}
                  {tab.id === 'safety' && (
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-stone-100 text-muted'
                      }`}
                    >
                      {stats.safetyDone}/{stats.safetyTotal}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'checklist' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openPrintModal('per_person_a4')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:bg-stone-50"
              >
                <Printer className="h-4 w-4 text-sage-600" />
                列印三人背包 (A4)
              </button>
              <button
                type="button"
                onClick={() => setShowPackingGuide((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                  showPackingGuide
                    ? 'border-terra-500 bg-terra-50 text-terra-600'
                    : 'border-stone-200 bg-white text-ink hover:bg-stone-50'
                }`}
              >
                <Layers className="h-4 w-4" />
                背包選購與打包指南
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sage-700"
              >
                <Plus className="h-4 w-4" />
                新增自訂物資
              </button>
            </div>
          )}
        </nav>

        {/* ==================== TAB 1: CHECKLIST ==================== */}
        {activeTab === 'checklist' && (
          <section className="space-y-4">
            {/* Collapsible Backpack Sizing, Modular Packing & Taiwan Climate Pitfalls Guide */}
            {showPackingGuide && (
              <div className="space-y-5 rounded-2xl border border-terra-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-ink">
                      迪卡儂避難背包容量建議・四層模組化打包＆台灣防潮避坑
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      2 大 1 小二女童黃金分袋：爸爸 30–35L、媽媽 20–25L、小二女童 10–15L（嚴守 ≤ 2 kg），所有小物以透明夾鏈袋防水分裝。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPackingGuide(false)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-muted hover:bg-stone-100 hover:text-ink"
                  >
                    收合指南
                  </button>
                </div>

                {/* Section A: Decathlon Backpack Sizing Recommendations */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {BACKPACK_RECOMMENDATIONS.map((bag) => (
                      <div key={bag.role} className={`rounded-xl border p-4 ${bag.accentClass}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-ink">{bag.role}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${bag.badgeClass}`}>
                            {bag.liters}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-muted">{bag.weightLimit}</p>
                        <div className="mt-2.5 space-y-1 rounded-lg bg-white/85 p-2.5 text-xs">
                          <p className="font-bold text-ink">★ {bag.topPick}</p>
                          <p className="font-medium text-ink/90">• {bag.nhPick}</p>
                          <p className="text-muted">• {bag.budgetPick}</p>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-muted">{bag.reason}</p>
                      </div>
                    ))}
                  </div>

                  {/* NH vs MH Series Quick Comparison */}
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                    {NH_VS_MH_COMPARISON.map((item) => (
                      <div key={item.series} className="rounded-xl border border-stone-200 bg-white p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-ink">{item.series}</span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.tagClass}`}>
                            {item.tag}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{item.summary}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-stone-200 bg-canvas p-3.5 text-xs sm:grid-cols-2">
                    {BACKPACK_BUYING_TIPS.map((tip) => (
                      <p key={tip} className="leading-relaxed text-muted">
                        <span className="mr-1 font-bold text-sage-700">✓</span>
                        {tip}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Section B: 4-Zone Modular Packing */}
                <div className="space-y-2 border-t border-stone-100 pt-4">
                  <p className="text-xs font-bold text-ink">「3 秒拿得到」背包四層模組化打包位置</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {PACKING_ZONES.map((z) => (
                      <div key={z.zone} className="rounded-xl border border-stone-200 bg-canvas p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-ink">{z.zone}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${z.badgeClass}`}>
                            {z.badge}
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-medium leading-relaxed text-ink">{z.items}</p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{z.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section C: Taiwan Climate Pitfalls */}
                <div className="grid grid-cols-1 gap-2.5 border-t border-stone-100 pt-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {TW_STORAGE_PITFALLS.map((p) => (
                    <div key={p.title} className="rounded-xl bg-amber-50/70 p-3 text-xs">
                      <p className="font-bold text-amber-950">⚠️ {p.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-amber-900">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Kit-tier Filter Cards (All + 5 Kit Tiers) */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <button
                type="button"
                onClick={() => setKitFilter('all')}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  kitFilter === 'all'
                    ? 'border-ink bg-ink text-white shadow-sm'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <p className="text-xs font-semibold opacity-80">全部物資</p>
                <p className="mt-1 text-lg font-bold tabular-nums">
                  {stats.completed} / {stats.total}
                </p>
              </button>

              {(Object.keys(KIT_META) as KitType[]).map((k) => {
                const meta = KIT_META[k];
                const info = stats.perKit[k];
                const selected = kitFilter === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKitFilter(k)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-sage-600 bg-sage-50 ring-1 ring-sage-600'
                        : 'border-stone-200 bg-white hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                      <p className="truncate text-xs font-bold text-ink">{meta.shortLabel}</p>
                    </div>
                    <p className="mt-1 text-lg font-bold tabular-nums text-ink">
                      {info.done} <span className="text-xs font-normal text-muted">/ {info.total}</span>
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Search & Secondary Filters */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋物資名稱、放置位置或備註..."
                  className="w-full rounded-xl border border-stone-200 bg-canvas py-2 pl-9 pr-3 text-sm focus:border-sage-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-muted" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | SupplyCategory)}
                  className="rounded-xl border border-stone-200 bg-canvas px-3 py-2 text-xs font-medium text-ink focus:border-sage-600 focus:outline-none"
                >
                  <option value="all">所有分類</option>
                  {(Object.keys(CATEGORY_META) as SupplyCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_META[c].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex rounded-xl border border-stone-200 bg-canvas p-1 text-xs font-medium">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'pending', label: '尚未備齊' },
                    { id: 'expiring', label: '效期需注意' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      statusFilter === opt.id
                        ? 'bg-white font-semibold text-ink shadow-sm'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Supply List */}
            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
                <p className="text-sm font-medium text-ink">目前篩選條件下沒有符合的物資項目</p>
                <button
                  type="button"
                  onClick={() => {
                    setKitFilter('all');
                    setCategoryFilter('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-semibold text-sage-600 hover:underline"
                >
                  重設篩選條件
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredItems.map((item) => {
                  const rec = calculateRecommendedQty(item, household);
                  const exp = getExpiryInfo(item);
                  const kit = KIT_META[item.kitType];
                  const shortfall = Math.max(0, Math.round((rec - item.currentQty) * 10) / 10);

                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl border bg-white p-4 transition ${
                        item.checked
                          ? 'border-sage-100 bg-sage-50/25'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* Left: Checkbox + Name + Badges */}
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => handleToggleChecked(item)}
                            aria-label={item.checked ? '取消已備妥' : '標記已備妥'}
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                              item.checked
                                ? 'border-sage-600 bg-sage-600 text-white'
                                : 'border-stone-300 bg-white hover:border-sage-600'
                            }`}
                          >
                            {item.checked && <CheckCircle2 className="h-4 w-4" />}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className={`text-sm font-bold sm:text-base ${
                                  item.checked ? 'text-muted line-through' : 'text-ink'
                                }`}
                              >
                                {item.name}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${kit.badgeClass}`}
                              >
                                {kit.shortLabel}
                              </span>
                              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-muted">
                                {CATEGORY_META[item.category].label}
                              </span>
                              {item.stockMode === 'rolling' && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                  日常滾動
                                </span>
                              )}
                              {item.kitType === 'child_gobag' && item.unitWeightKg > 0 && (
                                <span className="text-[11px] tabular-nums text-rose-700">
                                  約 {(rec * item.unitWeightKg).toFixed(2)} kg
                                </span>
                              )}
                            </div>

                            {item.notes && (
                              <p className="mt-1 text-xs leading-relaxed text-muted">{item.notes}</p>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                              {item.location && (
                                <span className="text-muted">📍 {item.location}</span>
                              )}
                              {item.hasExpiry && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingItem(item);
                                    setModalOpen(true);
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                    exp.status === 'expired'
                                      ? 'bg-red-100 text-red-700'
                                      : exp.status === 'soon'
                                      ? 'bg-terra-100 text-terra-600'
                                      : exp.status === 'upcoming'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-stone-100 text-muted'
                                  }`}
                                >
                                  <CalendarClock className="h-3 w-3" />
                                  {exp.label}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Quantity Stepper + Edit */}
                        <div className="flex items-center justify-between gap-3 pl-9 sm:justify-end sm:pl-0">
                          <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-canvas p-1">
                            <button
                              type="button"
                              onClick={() => handleAdjustQty(item, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-ink shadow-sm hover:bg-stone-100"
                              aria-label="減少數量"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <div className="min-w-[78px] px-1.5 text-center">
                              <span className="text-sm font-bold tabular-nums text-ink">
                                {formatQty(item.currentQty)}
                              </span>
                              <span className="text-xs tabular-nums text-muted">
                                {' '}
                                / {formatQty(rec)} {item.unit}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAdjustQty(item, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-ink shadow-sm hover:bg-stone-100"
                              aria-label="增加數量"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {shortfall > 0 && !item.checked ? (
                            <span className="hidden min-w-[60px] text-right text-xs font-semibold tabular-nums text-terra-600 md:inline">
                              缺 {formatQty(shortfall)}
                            </span>
                          ) : (
                            <span className="hidden min-w-[60px] text-right text-xs font-semibold text-sage-600 md:inline">
                              已足夠
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-2 text-muted hover:bg-stone-100 hover:text-ink"
                            title="編輯細項與效期"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 2: EXPIRY & ROLLING STOCK ==================== */}
        {activeTab === 'expiry' && (
          <section className="space-y-6">
            {/* Handbook 5 Storage Tips */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-600" />
                  <h2 className="text-lg font-bold text-ink">
                    日常儲備 5 要點與滾動替換雷達（手冊 P.085, P.093）
                  </h2>
                </div>
                <span className="rounded-full bg-sage-50 px-3 py-1 text-xs font-semibold text-sage-700">
                  建議每年 3 月春防 ＆ 9 月（921 防災日／開學）開包總檢
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                不需囤積平常不吃的乾糧——把家裡愛吃的食物多備一點、在到期前 30 天吃掉補新，並一併定期檢查電池、藥品、暖暖包與滅火器效期。
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {STORAGE_FIVE_TIPS.map((tip) => (
                  <div key={tip.num} className="rounded-xl border border-stone-100 bg-canvas p-3">
                    <span className="text-[11px] font-bold tracking-wider text-terra-600">
                      POINT {tip.num}
                    </span>
                    <p className="mt-0.5 text-xs font-bold text-ink">{tip.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{tip.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {(
              [
                {
                  key: 'expired',
                  title: '已過期（請立即汰換）',
                  badge: 'bg-red-100 text-red-700',
                  border: 'border-red-200',
                },
                {
                  key: 'soon',
                  title: '30 天內即將到期（建議本週消耗補新）',
                  badge: 'bg-terra-100 text-terra-600',
                  border: 'border-terra-100',
                },
                {
                  key: 'upcoming',
                  title: '90 天內需留意',
                  badge: 'bg-amber-100 text-amber-800',
                  border: 'border-amber-200',
                },
                {
                  key: 'safe',
                  title: '效期安全（90 天以上）',
                  badge: 'bg-sage-50 text-sage-700',
                  border: 'border-stone-200',
                },
                {
                  key: 'unset',
                  title: '尚未設定有效期限',
                  badge: 'bg-stone-100 text-muted',
                  border: 'border-stone-200',
                },
              ] as const
            ).map((group) => {
              const list = expiryBuckets[group.key];
              if (list.length === 0) return null;
              return (
                <div key={group.key} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${group.badge}`}>
                      {group.title}（{list.length}）
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {list.map((item) => {
                      const exp = getExpiryInfo(item);
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm ${group.border}`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-bold text-ink">{item.name}</h3>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${group.badge}`}
                              >
                                {exp.label}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-muted">
                              {KIT_META[item.kitType].shortLabel} · 📍 {item.location || '未標註位置'}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                            <span className="text-xs tabular-nums text-muted">
                              到期日：{item.expiryDate || '未設定'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRenewExpiry(item, 6)}
                                className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2.5 py-1.5 text-xs font-semibold text-sage-700 hover:bg-sage-100"
                              >
                                <RefreshCw className="h-3 w-3" />
                                換新 +6 個月
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRenewExpiry(item, 12)}
                                className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-stone-200"
                              >
                                +1 年
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingItem(item);
                                  setModalOpen(true);
                                }}
                                className="rounded-lg p-1.5 text-muted hover:bg-stone-100 hover:text-ink"
                                title="自訂日期"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* ==================== TAB 3: HOME SAFETY & FIRE PREVENTION ==================== */}
        {activeTab === 'safety' && (
          <HomeSafetyTab checkedMap={safetyChecks} onToggleCheck={handleToggleSafetyCheck} />
        )}

        {/* ==================== TAB 4: HOUSEHOLD CALCULATOR ==================== */}
        {activeTab === 'calculator' && (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div>
                <h2 className="text-lg font-bold text-ink">家庭成員配置與備災天數</h2>
                <p className="mt-1 text-sm text-muted">
                  預設為「2 位大人＋1 位小二女童、3 日備災」（手冊建議若行有餘力可逐步提升至 7 日份），調整後所有建議飲水量、餐食、防災馬桶與背包建議量都會自動換算。
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">家庭計畫名稱</label>
                <input
                  type="text"
                  maxLength={60}
                  value={calcDraft.familyName}
                  onChange={(e) => setCalcDraft((p) => ({ ...p, familyName: e.target.value }))}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-sage-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    { key: 'adults', label: '大人（13 歲以上）', desc: '分擔主避難包與職場留宿包' },
                    { key: 'elementaryKids', label: '國小學童（如小二女童）', desc: '獨立輕量專屬包與安撫物資' },
                    { key: 'toddlers', label: '嬰幼兒（0–5 歲）', desc: '自動計入尿布、奶類與副食品' },
                    { key: 'elders', label: '高齡長輩', desc: '自動計入慢性病用藥、軟質食物與輔具' },
                    { key: 'pets', label: '毛小孩（貓狗）', desc: '自動計入寵物飲水、飼料與外出包' },
                  ] as const
                ).map((m) => (
                  <div
                    key={m.key}
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-canvas p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-ink">{m.label}</p>
                      <p className="text-[11px] text-muted">{m.desc}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCalcDraft((p) => ({ ...p, [m.key]: Math.max(0, p[m.key] - 1) }))
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white hover:bg-stone-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-base font-bold tabular-nums">
                        {calcDraft[m.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCalcDraft((p) => ({ ...p, [m.key]: Math.min(20, p[m.key] + 1) }))
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white hover:bg-stone-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-canvas p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    居家備災天數：{calcDraft.prepDays} 天
                  </label>
                  <div className="flex gap-2">
                    {[3, 5, 7].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setCalcDraft((p) => ({ ...p, prepDays: d }))}
                        className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                          calcDraft.prepDays === d
                            ? 'bg-ink text-white'
                            : 'border border-stone-300 bg-white text-ink hover:bg-stone-100'
                        }`}
                      >
                        {d} 天份
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    小二女童避難包上限（kg）
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="10"
                    value={calcDraft.childMaxWeightKg}
                    onChange={(e) =>
                      setCalcDraft((p) => ({
                        ...p,
                        childMaxWeightKg: Math.max(0.5, Math.min(10, Number(e.target.value) || 2.0)),
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums"
                  />
                  <p className="mt-1 text-[11px] text-muted">建議控制在孩童體重 10% 以內（小二約 1.5–2.2 kg）</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveHousehold(calcDraft)}
                  className="rounded-xl bg-sage-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sage-700"
                >
                  儲存家庭配置並套用
                </button>
              </div>
            </div>

            {/* Live Calculation Summary */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-bold text-ink">即時需求量試算總覽</h3>
                <p className="mt-1 text-xs text-muted">
                  依據台灣消防署與《防災手冊》標準，為您換算的居家＋避難包目標：
                </p>

                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
                    <dt className="text-muted">居家飲用水總需求</dt>
                    <dd className="font-bold tabular-nums text-ink">
                      {formatQty(stats.totalWaterTarget)} 公升
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
                    <dt className="text-muted">常溫即食主食總餐數</dt>
                    <dd className="font-bold tabular-nums text-ink">
                      {Math.ceil(
                        (calcDraft.adults * 3 +
                          calcDraft.elementaryKids * 2.5 +
                          calcDraft.toddlers * 2 +
                          calcDraft.elders * 2.5) *
                          calcDraft.prepDays
                      )}{' '}
                      餐份
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
                    <dt className="text-muted">簡易防災馬桶凝固劑</dt>
                    <dd className="font-bold tabular-nums text-ink">
                      {(calcDraft.adults * 5 +
                        calcDraft.elementaryKids * 5 +
                        calcDraft.toddlers * 3 +
                        calcDraft.elders * 5) *
                        calcDraft.prepDays}{' '}
                      次份
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3">
                    <dt className="text-rose-800">女童包建議清單總重</dt>
                    <dd className="font-bold tabular-nums text-rose-900">
                      {stats.childRecommendedWeight.toFixed(2)} kg / {calcDraft.childMaxWeightKg.toFixed(1)} kg
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Backpack Sizing Reference Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Backpack className="h-4 w-4 text-sage-600" />
                  家庭避難背包容量建議（迪卡儂 NH / MH 系列）
                </h3>
                <div className="mt-3 space-y-2.5">
                  {BACKPACK_RECOMMENDATIONS.map((bag) => (
                    <div key={bag.role} className={`rounded-xl border p-3 ${bag.accentClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink">{bag.role}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${bag.badgeClass}`}>
                          {bag.liters}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink">{bag.topPick}</p>
                      <p className="text-xs text-ink/85">{bag.nhPick}</p>
                      <p className="text-[11px] text-muted">
                        {bag.budgetPick}・{bag.weightLimit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-xs leading-relaxed text-amber-950">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  家庭內避難 vs. 家庭外避難思維（手冊 P.092）
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4">
                  <li>
                    <strong>家庭內避難（留在家中）</strong>：只要住宅結構安全，優先留在家裡靠「日常儲備」度過停水停電 3–7 天，生活品質遠優於收容所。
                  </li>
                  <li>
                    <strong>家庭外避難（緊急撤離）</strong>：房屋受損或有火災危險時，保命第一！避難包只放步行到避難所的最低限度必需品，別背過重。
                  </li>
                  <li>
                    <strong>上班日情境</strong>：爸媽公司各備一組「職場步行回家包」，並與小二女兒約好學校接送與 1991 報平安方式。
                  </li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* ==================== TAB: FIRST AID / IFAK ==================== */}
        {activeTab === 'first_aid' && (
          <FirstAidTab
            items={firstAidItems}
            onUpdateQty={handleUpdateFirstAidQty}
            onUpdateExpiry={handleUpdateFirstAidExpiry}
            onAddItem={handleAddFirstAidItem}
            onDeleteItem={handleDeleteFirstAidItem}
            onOpenPrintFirstAid={() => openPrintModal('first_aid_a4')}
          />
        )}

        {/* ==================== TAB 5: EMERGENCY CONTACT CARD & FAMILY QUIZ ==================== */}
        {activeTab === 'card' && (
          <EmergencyCardTab
            card={household.emergencyCard}
            familyName={household.familyName}
            isSaving={false}
            onSaveCard={handleSaveEmergencyCard}
          />
        )}
      </main>

      {/* Add/Edit Item Modal */}
      <ItemModal
        isOpen={modalOpen}
        editingItem={editingItem}
        defaultKitType={kitFilter === 'all' ? 'adult_gobag' : kitFilter}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />

      {/* A4 3-Person Backpack & First Aid Print Modal */}
      <PrintBagsModal
        isOpen={printBagsOpen}
        initialMode={printInitialMode}
        household={household}
        items={items}
        firstAidItems={firstAidItems}
        onClose={() => setPrintBagsOpen(false)}
      />

      {/* GitHub Private Gist Cloud Sync Modal */}
      <CloudSyncModal
        isOpen={syncModalOpen}
        config={syncConfig}
        status={syncStatus}
        errorMessage={syncError}
        conflictRemoteTime={conflictRemoteTime}
        localUpdatedAt={lastSaved}
        onClose={() => setSyncModalOpen(false)}
        onConnect={handleConnectGist}
        onDisconnect={handleDisconnectGist}
        onToggleAutoSync={handleToggleAutoSync}
        onSmartSync={() => runSmartSync({ silent: false })}
        onForcePull={handleForcePullFromCloud}
        onForcePush={() => pushLocalToCloud({ force: true, silent: false })}
      />

      {/* Family One-Click Invite Modal (when opening #sync=... link) */}
      {pendingInvite && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-600 text-white">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink">收到家人雲端同步邀請</h2>
                <p className="text-xs text-muted">
                  來自：{pendingInvite.ownerLogin || '家安防災私人雲端空間'}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-stone-700">
              按下「立即綁定」後，這台手機／電腦將自動載入家人的最新防災物資清單、效期與聯絡卡，之後雙方的修改都會自動同步。
            </p>
            <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-muted">
              安全提示：網址中的綁定資訊已自動清除，連線憑證僅安全儲存在本裝置瀏覽器內。
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={acceptingInvite}
                onClick={() => setPendingInvite(null)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-muted hover:bg-stone-50"
              >
                取消
              </button>
              <button
                type="button"
                disabled={acceptingInvite}
                onClick={() => void handleAcceptInvite()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sage-700 disabled:opacity-50"
              >
                {acceptingInvite ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Cloud className="h-3.5 w-3.5" />
                )}
                {acceptingInvite ? '綁定同步中...' : '立即綁定並載入資料'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
