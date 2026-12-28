import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buildEmptyState } from './seed.js';
import { isSupabaseConfigured, supabase } from './supabaseClient.js';
import {
  cloudInsertAudit,
  cloudInsertNotification,
  cloudManageStaff,
  cloudSyncOperation,
  fetchAllCloudState,
  subscribeCloudRealtime
} from './supabaseRepo.js';
import {
  applyDebtPayment,
  computeLineCommission,
  computeSaleTotals,
  getBranchStock,
  hashPassword,
  makeCode,
  makeId,
  resolveCommissionPct,
  roundMoney,
  stockKey
} from '../utils/logic.js';
import { createTranslator, getDir } from '../utils/i18n.js';
import { playChime, showBrowserNotification } from '../utils/pwa.js';
import { applyTheme, getSavedThemeMode, resolveTheme } from '../utils/theme.js';

const LEGACY_KEYS = ['vetspace_state_v1', 'vetspace_session_v1'];
const STORAGE_KEY = 'vetspace_state_prod_v1';
const SESSION_KEY = 'vetspace_session_prod_v1';
const LANG_KEY = 'vetspace_lang_v1';
const SOUND_KEY = 'vetspace_sound_v1';
const CHANNEL_NAME = 'vetspace_sync_prod_v1';

const AppContext = createContext(null);

function sanitizeStaff(member) {
  if (!member) return null;
  const { passwordHash, ...safe } = member;
  return safe;
}

export function AppProvider({ children }) {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return ['fr', 'ar', 'en'].includes(saved) ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [soundEnabled, setSoundEnabledState] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [themeMode, setThemeModeState] = useState(() => getSavedThemeMode());
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(getSavedThemeMode()));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const channelRef = useRef(null);
  const stateRef = useRef(null);
  stateRef.current = state;

  const t = useMemo(() => createTranslator(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = getDir(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setLang = useCallback((nextLang) => {
    if (['fr', 'ar', 'en'].includes(nextLang)) setLangState(nextLang);
  }, []);

  const setThemeMode = useCallback((nextMode) => {
    if (!['system', 'light', 'dark'].includes(nextMode)) return;
    setThemeModeState(nextMode);
    setResolvedTheme(applyTheme(nextMode));
  }, []);

  useEffect(() => {
    setResolvedTheme(applyTheme(themeMode));
    if (themeMode !== 'system' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolvedTheme(applyTheme('system'));
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [themeMode]);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const notifyToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const persistState = useCallback((nextState, broadcast = true) => {
    setState(nextState);
    stateRef.current = nextState;
    if (!isSupabaseConfigured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // ignore quota errors
      }
      if (broadcast && channelRef.current) {
        try {
          channelRef.current.postMessage({ type: 'state-updated', ts: Date.now() });
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const mutate = useCallback(
    (updater, cloudOp = null, cloudPayload = null) => {
      const curr = stateRef.current;
      if (!curr) return null;
      const draft = structuredClone(curr);
      const result = updater(draft);
      persistState(draft, true);
      if (isSupabaseConfigured && cloudOp) {
        const payload = typeof cloudPayload === 'function' ? cloudPayload(result, draft) : cloudPayload;
        if (payload) {
          cloudSyncOperation(cloudOp, payload).then((res) => {
            if (!res.ok) notifyToast(res.error || 'Sync error', 'error');
          });
        }
      }
      return result;
    },
    [notifyToast, persistState]
  );

  const refreshCloudState = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return false;
    const res = await fetchAllCloudState();
    if (res.ok) {
      setState(res.data);
      stateRef.current = res.data;
      return true;
    }
    return false;
  }, []);

  // Load initial state: purge legacy test keys, then load Supabase Cloud OR clean local store
  useEffect(() => {
    let cancelled = false;
    async function init() {
      // Automatically delete any old test/demo localStorage state
      for (const k of LEGACY_KEYS) {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore
        }
      }

      if (isSupabaseConfigured && supabase) {
        const { data: sessData } = await supabase.auth.getSession();
        if (sessData?.session) {
          const res = await fetchAllCloudState();
          if (!cancelled && res.ok) {
            setState(res.data);
            stateRef.current = res.data;
            const me = res.data.staff.find((s) => s.id === sessData.session.user.id && s.active);
            if (me) {
              const s = { userId: me.id, role: me.role };
              setSession(s);
              try {
                localStorage.setItem(SESSION_KEY, JSON.stringify(s));
              } catch {
                // ignore
              }
            }
            setLoading(false);
            return;
          }
        }
        if (!cancelled) {
          const empty = buildEmptyState();
          setState(empty);
          stateRef.current = empty;
          setLoading(false);
        }
        return;
      }

      // Standalone clean browser mode (zero fake data)
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.branches) && Array.isArray(parsed.staff)) {
            if (!cancelled) {
              setState(parsed);
              stateRef.current = parsed;
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // ignore
      }

      const empty = buildEmptyState();
      if (!cancelled) {
        setState(empty);
        stateRef.current = empty;
        setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Realtime sync: Supabase Realtime in cloud mode, BroadcastChannel/storage in local mode
  useEffect(() => {
    if (isSupabaseConfigured && supabase && session?.userId) {
      return subscribeCloudRealtime(() => {
        refreshCloudState();
      });
    }

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setState(parsed);
          stateRef.current = parsed;
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev.data?.type === 'state-updated') {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw);
              setState(parsed);
              stateRef.current = parsed;
            }
          } catch {
            // ignore
          }
        } else if (ev.data?.type === 'event' && ev.data?.notify) {
          const { title, body, url, targetRole } = ev.data.notify;
          if (!targetRole || targetRole === session?.role || session?.role === 'admin') {
            if (soundEnabled) playChime('alert');
            showBrowserNotification(title, body, url);
          }
        }
      };
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, [refreshCloudState, session?.role, session?.userId, soundEnabled]);

  const currentUser = useMemo(() => {
    if (!session || !state) return null;
    const found = state.staff.find((s) => s.id === session.userId && s.active);
    return found ? sanitizeStaff(found) : null;
  }, [session, state]);

  const needsSetup = useMemo(() => {
    if (isSupabaseConfigured || loading || !state) return false;
    return state.staff.length === 0;
  }, [loading, state]);

  const pushAudit = (draft, action, details) => {
    const entry = {
      id: makeId('aud'),
      actor: currentUser?.fullName || 'System',
      role: currentUser?.role || 'system',
      action,
      details,
      createdAt: new Date().toISOString()
    };
    draft.auditLogs.unshift(entry);
    if (draft.auditLogs.length > 300) draft.auditLogs.length = 300;
    if (isSupabaseConfigured) cloudInsertAudit(currentUser, action, details);
  };

  const pushNotification = (draft, { type, title, body, url, targetRole = null, branchId = null }) => {
    const ntf = {
      id: makeId('ntf'),
      type,
      title,
      body,
      url,
      targetRole,
      branchId,
      read: false,
      createdAt: new Date().toISOString()
    };
    draft.notifications.unshift(ntf);
    if (draft.notifications.length > 150) draft.notifications.length = 150;
    if (isSupabaseConfigured) cloudInsertNotification(ntf);
    return ntf;
  };

  // --- FIRST-RUN CLEAN SETUP (standalone local mode only, zero fake data) ---
  const initializeCleanWorkspace = useCallback(
    async ({ branchName, branchCode, fullName, username, password }) => {
      if (isSupabaseConfigured) return { ok: false, error: 'Use bootstrap script in cloud mode.' };
      const cleanName = String(fullName || '').trim();
      const cleanBranch = String(branchName || '').trim();
      const cleanUser = String(username || '').trim().toLowerCase();
      if (!cleanName || !cleanBranch || !cleanUser || !password || password.length < 6) {
        return { ok: false, error: 'Invalid setup details.' };
      }

      const empty = buildEmptyState();
      const mainBranch = {
        id: makeId('br'),
        name: cleanBranch,
        code: (branchCode || cleanBranch.slice(0, 4)).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'MAIN',
        address: '',
        phone: '',
        active: true,
        isMain: true
      };
      const passwordHash = await hashPassword(password);
      const admin = {
        id: makeId('st'),
        username: cleanUser,
        fullName: cleanName,
        role: 'admin',
        branchId: null,
        phone: '',
        defaultCommissionPct: 0,
        active: true,
        passwordHash
      };
      empty.branches.push(mainBranch);
      empty.staff.push(admin);
      empty.auditLogs.push({
        id: makeId('aud'),
        actor: admin.fullName,
        role: 'admin',
        action: 'workspace.init',
        details: `${mainBranch.name} (${mainBranch.code})`,
        createdAt: new Date().toISOString()
      });

      persistState(empty, true);
      const sess = { userId: admin.id, role: 'admin' };
      setSession(sess);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      } catch {
        // ignore
      }
      return { ok: true, user: sanitizeStaff(admin) };
    },
    [persistState]
  );

  // --- AUTH ---
  const login = useCallback(
    async (username, password) => {
      const cleanUser = String(username || '').trim().toLowerCase();
      if (!cleanUser || !password) return { ok: false, error: t('loginError') };

      if (isSupabaseConfigured && supabase) {
        const email = cleanUser.includes('@') ? cleanUser : `${cleanUser}@vetspace.internal`;
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data?.user) return { ok: false, error: t('loginError') };
        const fetched = await fetchAllCloudState();
        if (!fetched.ok) return { ok: false, error: fetched.error || t('loginError') };
        setState(fetched.data);
        stateRef.current = fetched.data;
        const matched = fetched.data.staff.find((s) => s.id === data.user.id && s.active);
        if (!matched) {
          await supabase.auth.signOut().catch(() => undefined);
          return { ok: false, error: t('loginError') };
        }
        const sess = { userId: matched.id, role: matched.role };
        setSession(sess);
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        } catch {
          // ignore
        }
        return { ok: true, user: sanitizeStaff(matched) };
      }

      const member = stateRef.current?.staff.find((s) => s.username.toLowerCase() === cleanUser && s.active);
      if (!member) return { ok: false, error: t('loginError') };
      const hash = await hashPassword(password);
      if (hash !== member.passwordHash) return { ok: false, error: t('loginError') };

      const sess = { userId: member.id, role: member.role };
      setSession(sess);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      } catch {
        // ignore
      }
      return { ok: true, user: sanitizeStaff(member) };
    },
    [t]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => undefined);
      setState(buildEmptyState());
      stateRef.current = buildEmptyState();
    }
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, []);

  // --- ACTIONS ---
  const actions = useMemo(
    () => ({
      initializeCleanWorkspace,
      login,
      logout,
      refreshCloudState,

      clearLocalWorkspace: () => {
        if (isSupabaseConfigured) return;
        const empty = buildEmptyState();
        try {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore
        }
        setSession(null);
        persistState(empty, true);
      },

      markAllNotificationsRead: () => {
        mutate(
          (draft) => {
            draft.notifications.forEach((n) => {
              n.read = true;
            });
          },
          'markAllNotificationsRead',
          {}
        );
      },

      // Branches
      upsertBranch: (payload) => {
        return mutate(
          (draft) => {
            if (payload.id) {
              const idx = draft.branches.findIndex((b) => b.id === payload.id);
              if (idx >= 0) {
                draft.branches[idx] = { ...draft.branches[idx], ...payload };
                pushAudit(draft, 'branch.update', `${payload.name} (${payload.code})`);
                return draft.branches[idx];
              }
            }
            const created = {
              id: makeId('br'),
              name: payload.name.trim(),
              code: (payload.code || payload.name.slice(0, 4)).toUpperCase(),
              address: payload.address || '',
              phone: payload.phone || '',
              active: payload.active !== false,
              isMain: draft.branches.length === 0
            };
            draft.branches.push(created);
            pushAudit(draft, 'branch.create', `${created.name} (${created.code})`);
            return created;
          },
          'upsertBranch',
          (res) => res
        );
      },

      // Staff (uses Edge Function in Supabase Cloud mode!)
      createStaff: async (payload) => {
        if (isSupabaseConfigured) {
          const res = await cloudManageStaff({
            action: 'create',
            username: payload.username,
            password: payload.password,
            fullName: payload.fullName,
            role: payload.role || 'vet',
            branchId: payload.branchId || null,
            phone: payload.phone || '',
            defaultCommissionPct: Number(payload.defaultCommissionPct) || 0
          });
          if (!res.ok) return res;
          await refreshCloudState();
          return { ok: true, data: res.data };
        }

        const pwHash = await hashPassword(payload.password);
        let error = null;
        const created = mutate((draft) => {
          const uname = payload.username.trim().toLowerCase();
          if (draft.staff.some((s) => s.username.toLowerCase() === uname)) {
            error = 'Nom d’utilisateur déjà utilisé.';
            return null;
          }
          const row = {
            id: makeId('st'),
            username: uname,
            fullName: payload.fullName.trim(),
            role: payload.role || 'vet',
            branchId: payload.role === 'admin' && !payload.branchId ? null : payload.branchId || draft.branches[0]?.id || null,
            phone: payload.phone || '',
            defaultCommissionPct: Number(payload.defaultCommissionPct) || 0,
            active: true,
            passwordHash: pwHash
          };
          draft.staff.push(row);
          pushAudit(draft, 'staff.create', `${row.fullName} (@${row.username}, ${row.role})`);
          return sanitizeStaff(row);
        });
        if (error) return { ok: false, error };
        return { ok: true, data: created };
      },

      updateStaff: async (id, patch) => {
        if (isSupabaseConfigured) {
          if (patch.newPassword) {
            const res = await cloudManageStaff({ action: 'reset_password', staffId: id, password: patch.newPassword });
            if (!res.ok) notifyToast(res.error, 'error');
          }
          if (patch.active !== undefined) {
            const res = await cloudManageStaff({ action: 'toggle_active', staffId: id, active: patch.active });
            if (!res.ok) notifyToast(res.error, 'error');
          }
          await refreshCloudState();
          return;
        }

        const pwHash = patch.newPassword ? await hashPassword(patch.newPassword) : null;
        mutate((draft) => {
          const row = draft.staff.find((s) => s.id === id);
          if (!row) return;
          if (patch.fullName !== undefined) row.fullName = patch.fullName.trim();
          if (patch.role !== undefined) row.role = patch.role;
          if (patch.branchId !== undefined) row.branchId = patch.branchId || null;
          if (patch.phone !== undefined) row.phone = patch.phone;
          if (patch.defaultCommissionPct !== undefined) row.defaultCommissionPct = Number(patch.defaultCommissionPct) || 0;
          if (patch.active !== undefined) row.active = Boolean(patch.active);
          if (pwHash) row.passwordHash = pwHash;
          pushAudit(draft, 'staff.update', `${row.fullName} (@${row.username})`);
        });
      },

      // Owners & Pets
      createOwnerWithPet: ({ owner, pet }) => {
        const res = mutate((draft) => {
          const newOwner = {
            id: makeId('ow'),
            fullName: owner.fullName.trim(),
            phone: (owner.phone || '').trim(),
            email: (owner.email || '').trim(),
            address: (owner.address || '').trim(),
            notes: (owner.notes || '').trim(),
            branchId: owner.branchId || currentUser?.branchId || draft.branches[0]?.id || null,
            createdAt: new Date().toISOString()
          };
          draft.owners.unshift(newOwner);

          let newPet = null;
          if (pet && pet.name && pet.name.trim()) {
            newPet = {
              id: makeId('pet'),
              ownerId: newOwner.id,
              name: pet.name.trim(),
              species: pet.species || 'dog',
              breed: (pet.breed || '').trim(),
              sex: pet.sex || 'unknown',
              birthDate: pet.birthDate || '',
              weightKg: pet.weightKg ? Number(pet.weightKg) : null,
              color: (pet.color || '').trim(),
              allergies: (pet.allergies || '').trim(),
              notes: (pet.notes || '').trim(),
              createdAt: new Date().toISOString()
            };
            draft.pets.unshift(newPet);
          }
          pushAudit(draft, 'client.create', `${newOwner.fullName}${newPet ? ` / ${newPet.name}` : ''}`);
          return { owner: newOwner, pet: newPet };
        });
        if (isSupabaseConfigured && res?.owner) {
          cloudSyncOperation('createOwner', res.owner).then(() => {
            if (res.pet) cloudSyncOperation('upsertPet', res.pet);
          });
        }
        return res;
      },

      updateOwner: (id, patch) => {
        mutate(
          (draft) => {
            const row = draft.owners.find((o) => o.id === id);
            if (!row) return;
            Object.assign(row, patch);
          },
          'updateOwner',
          { id, ...patch }
        );
      },

      upsertPet: (payload) => {
        return mutate(
          (draft) => {
            if (payload.id) {
              const row = draft.pets.find((p) => p.id === payload.id);
              if (row) {
                Object.assign(row, {
                  ...payload,
                  weightKg: payload.weightKg !== '' && payload.weightKg !== null && payload.weightKg !== undefined ? Number(payload.weightKg) : null
                });
                return row;
              }
            }
            const created = {
              id: makeId('pet'),
              ownerId: payload.ownerId,
              name: payload.name.trim(),
              species: payload.species || 'dog',
              breed: payload.breed || '',
              sex: payload.sex || 'unknown',
              birthDate: payload.birthDate || '',
              weightKg: payload.weightKg ? Number(payload.weightKg) : null,
              color: payload.color || '',
              allergies: payload.allergies || '',
              notes: payload.notes || '',
              createdAt: new Date().toISOString()
            };
            draft.pets.unshift(created);
            return created;
          },
          'upsertPet',
          (res) => res
        );
      },

      // Catalog
      upsertCatalogItem: (payload) => {
        let initialQty = 0;
        let initialBranch = null;
        const saved = mutate(
          (draft) => {
            const clean = {
              type: payload.type === 'service' ? 'service' : 'product',
              sku: (payload.sku || '').trim() || makeCode(payload.type === 'service' ? 'SRV' : 'MED'),
              name: (payload.name || payload.nameFr || payload.nameEn || payload.nameAr || '').trim(),
              nameFr: (payload.nameFr || payload.name || '').trim(),
              nameAr: (payload.nameAr || payload.nameFr || payload.name || '').trim(),
              nameEn: (payload.nameEn || payload.nameFr || payload.name || '').trim(),
              category: (payload.category || (payload.type === 'service' ? 'Consultation' : 'Médicaments')).trim(),
              priceDzd: roundMoney(payload.priceDzd),
              costDzd: roundMoney(payload.costDzd),
              minStock: Math.max(0, Number(payload.minStock) || 0),
              unit: (payload.unit || (payload.type === 'service' ? 'acte' : 'boîte')).trim(),
              batchNumber: (payload.batchNumber || '').trim(),
              expiryDate: payload.expiryDate || '',
              supplier: (payload.supplier || '').trim(),
              isCommissionable: payload.type === 'service' ? Boolean(payload.isCommissionable) : false,
              defaultCommissionPct: payload.type === 'service' ? Number(payload.defaultCommissionPct) || 0 : 0,
              active: payload.active !== false
            };

            if (payload.id) {
              const idx = draft.catalog.findIndex((c) => c.id === payload.id);
              if (idx >= 0) {
                draft.catalog[idx] = { ...draft.catalog[idx], ...clean };
                pushAudit(draft, 'catalog.update', `${clean.name} (${clean.priceDzd} DZD)`);
                return draft.catalog[idx];
              }
            }

            const created = { id: makeId(clean.type === 'service' ? 'srv' : 'prd'), ...clean };
            draft.catalog.unshift(created);
            if (clean.type === 'product') {
              initialBranch = payload.branchId || draft.branches[0]?.id || null;
              initialQty = Math.max(0, Number(payload.initialStock) || 0);
              for (const b of draft.branches) {
                draft.branchStock[stockKey(b.id, created.id)] = b.id === initialBranch ? initialQty : 0;
              }
              if (initialQty > 0 && initialBranch) {
                draft.stockMovements.unshift({
                  id: makeId('sm'),
                  productId: created.id,
                  branchId: initialBranch,
                  deltaQty: initialQty,
                  reason: 'restock',
                  supplier: clean.supplier,
                  batchNumber: clean.batchNumber,
                  expiryDate: clean.expiryDate,
                  unitCostDzd: clean.costDzd,
                  note: 'Stock initial',
                  createdBy: currentUser?.fullName || 'Admin',
                  createdAt: new Date().toISOString()
                });
              }
            }
            pushAudit(draft, 'catalog.create', `${created.name} (${created.priceDzd} DZD)`);
            return created;
          },
          'upsertCatalog',
          (res) => res
        );

        if (isSupabaseConfigured && saved && !payload.id && saved.type === 'product' && initialQty > 0 && initialBranch) {
          cloudSyncOperation('adjustStock', {
            branchId: initialBranch,
            productId: saved.id,
            deltaQty: initialQty,
            reason: 'restock',
            supplier: saved.supplier,
            batchNumber: saved.batchNumber,
            expiryDate: saved.expiryDate || null,
            unitCostDzd: saved.costDzd,
            note: 'Stock initial'
          });
        }
        return saved;
      },

      toggleCatalogActive: (id) => {
        mutate(
          (draft) => {
            const item = draft.catalog.find((c) => c.id === id);
            if (!item) return null;
            item.active = !item.active;
            pushAudit(draft, 'catalog.toggle', `${item.name} → ${item.active ? 'active' : 'archived'}`);
            return item;
          },
          'upsertCatalog',
          (res) => res
        );
      },

      restockProduct: ({ productId, branchId, deltaQty, supplier = '', batchNumber = '', expiryDate = '', unitCostDzd = null, note = '', reason = 'restock' }) => {
        return mutate(
          (draft) => {
            const prod = draft.catalog.find((c) => c.id === productId);
            if (!prod || prod.type !== 'product') return { ok: false };
            const delta = Number(deltaQty) || 0;
            if (delta === 0) return { ok: false };
            const key = stockKey(branchId, productId);
            const currQty = Math.max(0, Number(draft.branchStock[key]) || 0);
            const nextQty = Math.max(0, currQty + delta);
            draft.branchStock[key] = nextQty;
            if (batchNumber) prod.batchNumber = batchNumber;
            if (expiryDate) prod.expiryDate = expiryDate;
            if (supplier) prod.supplier = supplier;
            if (unitCostDzd !== null && unitCostDzd !== '' && Number(unitCostDzd) >= 0) {
              prod.costDzd = roundMoney(unitCostDzd);
            }
            draft.stockMovements.unshift({
              id: makeId('sm'),
              productId,
              branchId,
              deltaQty: delta,
              reason,
              supplier,
              batchNumber: batchNumber || prod.batchNumber,
              expiryDate: expiryDate || prod.expiryDate,
              unitCostDzd: unitCostDzd !== null && unitCostDzd !== '' ? roundMoney(unitCostDzd) : prod.costDzd,
              note,
              createdBy: currentUser?.fullName || 'Admin',
              createdAt: new Date().toISOString()
            });
            pushAudit(draft, 'stock.adjust', `${prod.name} (${delta > 0 ? `+${delta}` : delta}) — ${reason}`);
            return { ok: true, qty: nextQty };
          },
          'adjustStock',
          { productId, branchId, deltaQty: Number(deltaQty) || 0, supplier, batchNumber, expiryDate: expiryDate || null, unitCostDzd, note, reason }
        );
      },

      transferStock: ({ productId, fromBranchId, toBranchId, qty, note = '' }) => {
        const n = Math.floor(Number(qty) || 0);
        if (!productId || !fromBranchId || !toBranchId || fromBranchId === toBranchId || n <= 0) {
          return { ok: false, error: 'Paramètres de transfert invalides.' };
        }
        let err = null;
        mutate(
          (draft) => {
            const available = getBranchStock(draft.branchStock, productId, fromBranchId);
            if (available < n) {
              err = t('insufficientStock');
              return;
            }
            const prod = draft.catalog.find((c) => c.id === productId);
            draft.branchStock[stockKey(fromBranchId, productId)] = available - n;
            draft.branchStock[stockKey(toBranchId, productId)] =
              getBranchStock(draft.branchStock, productId, toBranchId) + n;
            const now = new Date().toISOString();
            draft.stockMovements.unshift(
              {
                id: makeId('sm'),
                productId,
                branchId: toBranchId,
                deltaQty: n,
                reason: 'transfer_in',
                supplier: '',
                batchNumber: prod?.batchNumber || '',
                expiryDate: prod?.expiryDate || '',
                unitCostDzd: prod?.costDzd || 0,
                note: note || `Transfert depuis ${fromBranchId}`,
                createdBy: currentUser?.fullName || 'Admin',
                createdAt: now
              },
              {
                id: makeId('sm'),
                productId,
                branchId: fromBranchId,
                deltaQty: -n,
                reason: 'transfer_out',
                supplier: '',
                batchNumber: prod?.batchNumber || '',
                expiryDate: prod?.expiryDate || '',
                unitCostDzd: prod?.costDzd || 0,
                note: note || `Transfert vers ${toBranchId}`,
                createdBy: currentUser?.fullName || 'Admin',
                createdAt: now
              }
            );
            pushAudit(draft, 'stock.transfer', `${prod?.name || productId}: ${n} (${fromBranchId} → ${toBranchId})`);
          },
          'transferStock',
          () => (err ? null : { productId, fromBranchId, toBranchId, qty: n, note })
        );
        return err ? { ok: false, error: err } : { ok: true };
      },

      // Commission Rules (Admin only)
      upsertCommissionRule: (payload) => {
        if (currentUser?.role !== 'admin') return { ok: false };
        return mutate(
          (draft) => {
            const clean = {
              vetId: payload.vetId || null,
              serviceId: payload.serviceId || null,
              category: payload.category || null,
              percentage: Math.max(0, Math.min(100, Number(payload.percentage) || 0)),
              active: payload.active !== false,
              note: (payload.note || '').trim()
            };
            if (payload.id) {
              const idx = draft.commissionRules.findIndex((r) => r.id === payload.id);
              if (idx >= 0) {
                draft.commissionRules[idx] = { ...draft.commissionRules[idx], ...clean };
                pushAudit(draft, 'commission_rule.update', `${clean.percentage}% (${clean.note || 'rule'})`);
                return draft.commissionRules[idx];
              }
            }
            const created = { id: makeId('cr'), ...clean };
            draft.commissionRules.unshift(created);
            pushAudit(draft, 'commission_rule.create', `${clean.percentage}% (${clean.note || 'rule'})`);
            return created;
          },
          'upsertRule',
          (res) => res
        );
      },

      deleteCommissionRule: (id) => {
        if (currentUser?.role !== 'admin') return;
        mutate(
          (draft) => {
            draft.commissionRules = draft.commissionRules.filter((r) => r.id !== id);
            pushAudit(draft, 'commission_rule.delete', `Rule ${id} deleted`);
          },
          'deleteRule',
          { id }
        );
      },

      recordCommissionPayout: ({ vetId, branchId, amountDzd, periodLabel = '', method = 'cash', note = '' }) => {
        if (currentUser?.role !== 'admin') return { ok: false };
        const amt = roundMoney(amountDzd);
        if (amt <= 0) return { ok: false };
        return mutate(
          (draft) => {
            const vet = draft.staff.find((s) => s.id === vetId);
            const payout = {
              id: makeId('cp'),
              vetId,
              branchId: branchId || vet?.branchId || null,
              amountDzd: amt,
              periodLabel: periodLabel.trim(),
              method,
              note: note.trim(),
              paidById: currentUser?.id || null,
              paidBy: currentUser?.fullName || 'Admin',
              createdAt: new Date().toISOString()
            };
            draft.commissionPayouts.unshift(payout);
            pushNotification(draft, {
              type: 'commission_payout',
              title: `Commission versée — ${vet?.fullName || ''}`,
              body: `${amt} DZD (${periodLabel || method})`,
              url: '/vet',
              targetRole: 'vet',
              branchId: payout.branchId
            });
            pushAudit(draft, 'commission.payout', `${vet?.fullName || vetId}: ${amt} DZD`);
            return payout;
          },
          'recordPayout',
          (res) => res
        );
      },

      // Appointments / Queue
      createAppointment: ({ branchId, ownerId, petId, vetId, scheduledAt, reason = '', status = 'waiting', notes = '' }) => {
        return mutate(
          (draft) => {
            const created = {
              id: makeId('apt'),
              branchId: branchId || currentUser?.branchId || draft.branches[0]?.id,
              ownerId,
              petId,
              vetId: vetId || null,
              scheduledAt: scheduledAt || new Date().toISOString(),
              reason: reason.trim(),
              status,
              notes: notes.trim(),
              createdAt: new Date().toISOString()
            };
            draft.appointments.unshift(created);
            return created;
          },
          'createAppointment',
          (res) => res
        );
      },

      updateAppointmentStatus: (id, status) => {
        mutate(
          (draft) => {
            const apt = draft.appointments.find((a) => a.id === id);
            if (apt) apt.status = status;
          },
          'updateAppointmentStatus',
          { id, status }
        );
      },

      // Encounters (Vet -> Cashier)
      submitEncounter: ({ branchId, vetId, petId, chiefComplaint = '', diagnosis = '', treatmentNotes = '', weightKg = '', temperatureC = '', nextVisitDate = '', selectedItems = [], appointmentId = null }) => {
        let notifyPayload = null;
        let createdApt = null;
        const created = mutate(
          (draft) => {
            const vet = draft.staff.find((s) => s.id === vetId);
            const pet = draft.pets.find((p) => p.id === petId);
            if (!vet || !pet || !selectedItems.length) return null;

            const items = selectedItems.map((sel) => {
              const cat = draft.catalog.find((c) => c.id === sel.catalogId);
              const qty = Math.max(1, Math.floor(Number(sel.qty) || 1));
              const unitPriceDzd = roundMoney(sel.unitPriceDzd ?? cat?.priceDzd ?? 0);
              const isComm = Boolean(cat && cat.type === 'service' && cat.isCommissionable);
              const pct = isComm ? resolveCommissionPct({ vet, item: cat, rules: draft.commissionRules }) : 0;
              const commissionDzd = isComm ? computeLineCommission({ unitPrice: unitPriceDzd, qty, pct }) : 0;
              return {
                catalogId: cat.id,
                type: cat.type,
                name: cat.name,
                category: cat.category,
                qty,
                unitPriceDzd,
                costDzd: roundMoney(cat.costDzd || 0),
                vetId: cat.type === 'service' ? vet.id : null,
                isCommissionable: isComm,
                commissionPct: pct,
                commissionDzd
              };
            });

            const totalDzd = items.reduce((s, it) => s + it.unitPriceDzd * it.qty, 0);
            const totalCommissionDzd = items.reduce((s, it) => s + it.commissionDzd, 0);

            const enc = {
              id: makeId('enc'),
              code: makeCode('ENC'),
              branchId: branchId || vet.branchId || draft.branches[0]?.id,
              vetId: vet.id,
              ownerId: pet.ownerId,
              petId: pet.id,
              chiefComplaint: chiefComplaint.trim(),
              diagnosis: diagnosis.trim(),
              treatmentNotes: treatmentNotes.trim(),
              weightKg: weightKg !== '' && weightKg !== null ? Number(weightKg) : pet.weightKg,
              temperatureC: temperatureC !== '' && temperatureC !== null ? Number(temperatureC) : null,
              nextVisitDate: nextVisitDate || '',
              items,
              totalDzd,
              totalCommissionDzd,
              status: 'pending',
              createdAt: new Date().toISOString()
            };

            if (weightKg !== '' && weightKg !== null && Number(weightKg) > 0) {
              pet.weightKg = Number(weightKg);
            }

            draft.encounters.unshift(enc);

            if (appointmentId) {
              const apt = draft.appointments.find((a) => a.id === appointmentId);
              if (apt) apt.status = 'done';
            }

            if (nextVisitDate) {
              createdApt = {
                id: makeId('apt'),
                branchId: enc.branchId,
                ownerId: pet.ownerId,
                petId: pet.id,
                vetId: vet.id,
                scheduledAt: `${nextVisitDate}T09:00:00.000Z`,
                reason: `Rappel / Suivi (${enc.code})`,
                status: 'scheduled',
                notes: treatmentNotes.trim().slice(0, 120),
                createdAt: new Date().toISOString()
              };
              draft.appointments.unshift(createdApt);
            }

            notifyPayload = {
              title: `Nouvelle consultation — ${pet.name}`,
              body: `${vet.fullName} a envoyé ${enc.code} (${totalDzd} DZD) en caisse.`,
              url: '/cashier',
              targetRole: 'vendor',
              branchId: enc.branchId
            };
            pushNotification(draft, { type: 'new_encounter', ...notifyPayload });
            pushAudit(draft, 'encounter.create', `${enc.code} — ${pet.name} (${totalDzd} DZD)`);
            return enc;
          },
          'createEncounter',
          (res) => res
        );

        if (isSupabaseConfigured && created) {
          if (appointmentId) cloudSyncOperation('updateAppointmentStatus', { id: appointmentId, status: 'done' });
          if (createdApt) cloudSyncOperation('createAppointment', createdApt);
        }

        if (created && notifyPayload && channelRef.current) {
          try {
            channelRef.current.postMessage({ type: 'event', notify: notifyPayload });
          } catch {
            // ignore
          }
        }
        return created;
      },

      cancelEncounter: (encounterId) => {
        mutate(
          (draft) => {
            const enc = draft.encounters.find((e) => e.id === encounterId);
            if (enc && enc.status === 'pending') {
              enc.status = 'cancelled';
              pushAudit(draft, 'encounter.cancel', `${enc.code}`);
            }
          },
          'cancelEncounter',
          { id: encounterId }
        );
      },

      // Sales / Checkout (atomic RPC in Supabase Cloud mode!)
      checkoutSale: ({ branchId, encounterId = null, ownerId = null, petId = null, items = [], discountDzd = 0, paymentMethod = 'cash', paidDzd = null }) => {
        let error = null;
        const sale = mutate(
          (draft) => {
            if (!items.length) {
              error = t('emptyCartShort');
              return null;
            }
            const totals = computeSaleTotals({ items, discountDzd, paidDzd, paymentMethod });
            if (totals.dueDzd > 0 && !ownerId) {
              error = t('customerRequiredForCredit');
              return null;
            }

            const targetBranch = branchId || currentUser?.branchId || draft.branches[0]?.id;

            const productTotals = {};
            for (const it of items) {
              if (it.type === 'product') {
                productTotals[it.catalogId] = (productTotals[it.catalogId] || 0) + Math.max(1, Number(it.qty) || 1);
              }
            }
            for (const [productId, needed] of Object.entries(productTotals)) {
              const avail = getBranchStock(draft.branchStock, productId, targetBranch);
              if (avail < needed) {
                const p = draft.catalog.find((c) => c.id === productId);
                error = `${t('insufficientStock')} (${p?.name || productId}: ${avail})`;
                return null;
              }
            }

            const enc = encounterId ? draft.encounters.find((e) => e.id === encounterId) : null;
            const now = new Date().toISOString();

            const saleItems = items.map((it) => {
              const cat = draft.catalog.find((c) => c.id === it.catalogId);
              const qty = Math.max(1, Math.floor(Number(it.qty) || 1));
              const unitPriceDzd = roundMoney(it.unitPriceDzd ?? cat?.priceDzd ?? 0);
              const vetId = it.vetId || enc?.vetId || null;
              const vet = vetId ? draft.staff.find((s) => s.id === vetId) : null;
              const isComm = Boolean(it.isCommissionable ?? (cat?.type === 'service' && cat?.isCommissionable));
              const pct = isComm
                ? it.commissionPct !== undefined
                  ? Number(it.commissionPct)
                  : resolveCommissionPct({ vet, item: cat, rules: draft.commissionRules })
                : 0;
              const commissionDzd = isComm ? computeLineCommission({ unitPrice: unitPriceDzd, qty, pct }) : 0;
              return {
                catalogId: it.catalogId,
                type: it.type || cat?.type || 'product',
                name: it.name || cat?.name || '',
                category: it.category || cat?.category || '',
                qty,
                unitPriceDzd,
                costDzd: roundMoney(it.costDzd ?? cat?.costDzd ?? 0),
                vetId: (it.type || cat?.type) === 'service' ? vetId : null,
                isCommissionable: isComm,
                commissionPct: pct,
                commissionDzd
              };
            });

            const createdSale = {
              id: makeId('sale'),
              code: makeCode('TX'),
              branchId: targetBranch,
              encounterId: enc?.id || null,
              ownerId: ownerId || enc?.ownerId || null,
              petId: petId || enc?.petId || null,
              vetId: enc?.vetId || saleItems.find((i) => i.vetId)?.vetId || null,
              cashierId: currentUser?.id || null,
              items: saleItems,
              subtotalDzd: totals.subtotalDzd,
              discountDzd: totals.discountDzd,
              netTotalDzd: totals.netTotalDzd,
              paidDzd: totals.paidDzd,
              dueDzd: totals.dueDzd,
              paymentMethod,
              paymentStatus: totals.paymentStatus,
              status: 'completed',
              payments:
                totals.paidDzd > 0
                  ? [
                      {
                        id: makeId('pay'),
                        amountDzd: totals.paidDzd,
                        method: paymentMethod === 'credit' ? 'cash' : paymentMethod,
                        by: currentUser?.fullName || 'Cashier',
                        createdAt: now
                      }
                    ]
                  : [],
              createdAt: now
            };

            draft.sales.unshift(createdSale);

            for (const [productId, used] of Object.entries(productTotals)) {
              const key = stockKey(targetBranch, productId);
              const nextQty = Math.max(0, (Number(draft.branchStock[key]) || 0) - used);
              draft.branchStock[key] = nextQty;
              const prod = draft.catalog.find((c) => c.id === productId);
              draft.stockMovements.unshift({
                id: makeId('sm'),
                productId,
                branchId: targetBranch,
                deltaQty: -used,
                reason: 'sale',
                supplier: '',
                batchNumber: prod?.batchNumber || '',
                expiryDate: prod?.expiryDate || '',
                unitCostDzd: prod?.costDzd || 0,
                note: `Vente ${createdSale.code}`,
                createdBy: currentUser?.fullName || 'Cashier',
                createdAt: now
              });
              if (prod && nextQty <= (prod.minStock || 0)) {
                pushNotification(draft, {
                  type: 'low_stock',
                  title: `Stock faible — ${prod.name}`,
                  body: `${nextQty} ${prod.unit} restant(s).`,
                  url: '/admin',
                  targetRole: 'admin',
                  branchId: targetBranch
                });
              }
            }

            if (enc) {
              enc.status = totals.dueDzd > 0 ? 'partial' : 'paid';
            }

            pushAudit(
              draft,
              totals.dueDzd > 0 ? 'sale.credit' : 'sale.complete',
              `${createdSale.code} — ${totals.netTotalDzd} DZD (payé ${totals.paidDzd} DZD, reste ${totals.dueDzd} DZD)`
            );
            return createdSale;
          },
          'checkoutSale',
          (res) => res
        );

        if (error) return { ok: false, error };
        return { ok: true, sale };
      },

      recordDebtPayment: (saleId, amountDzd, method = 'cash') => {
        return mutate(
          (draft) => {
            const sale = draft.sales.find((s) => s.id === saleId);
            if (!sale || sale.status === 'cancelled') return { ok: false };
            const updated = applyDebtPayment(sale, amountDzd);
            if (updated.appliedDzd <= 0) return { ok: false };
            sale.paidDzd = updated.paidDzd;
            sale.dueDzd = updated.dueDzd;
            sale.paymentStatus = updated.paymentStatus;
            if (!Array.isArray(sale.payments)) sale.payments = [];
            sale.payments.push({
              id: makeId('pay'),
              amountDzd: updated.appliedDzd,
              method,
              by: currentUser?.fullName || 'Cashier',
              createdAt: new Date().toISOString()
            });
            if (sale.encounterId && updated.dueDzd === 0) {
              const enc = draft.encounters.find((e) => e.id === sale.encounterId);
              if (enc) enc.status = 'paid';
            }
            pushAudit(draft, 'sale.debt_payment', `${sale.code}: +${updated.appliedDzd} DZD (reste ${updated.dueDzd} DZD)`);
            return { ok: true, appliedDzd: updated.appliedDzd, sale };
          },
          'updateSalePayment',
          (res) => (res?.ok ? res.sale : null)
        );
      },

      voidSale: (saleId) => {
        if (currentUser?.role !== 'admin') return;
        mutate(
          (draft) => {
            const sale = draft.sales.find((s) => s.id === saleId);
            if (!sale || sale.status === 'cancelled') return;
            sale.status = 'cancelled';
            sale.dueDzd = 0;
            for (const it of sale.items || []) {
              if (it.type === 'product') {
                const key = stockKey(sale.branchId, it.catalogId);
                draft.branchStock[key] = (Number(draft.branchStock[key]) || 0) + Math.max(1, Number(it.qty) || 1);
                draft.stockMovements.unshift({
                  id: makeId('sm'),
                  productId: it.catalogId,
                  branchId: sale.branchId,
                  deltaQty: Math.max(1, Number(it.qty) || 1),
                  reason: 'void_restore',
                  supplier: '',
                  batchNumber: '',
                  expiryDate: '',
                  unitCostDzd: it.costDzd || 0,
                  note: `Annulation ${sale.code}`,
                  createdBy: currentUser?.fullName || 'Admin',
                  createdAt: new Date().toISOString()
                });
              }
            }
            if (sale.encounterId) {
              const enc = draft.encounters.find((e) => e.id === sale.encounterId);
              if (enc) enc.status = 'cancelled';
            }
            pushAudit(draft, 'sale.void', `${sale.code} annulée (${sale.netTotalDzd} DZD)`);
          },
          'voidSale',
          { id: saleId }
        );
      }
    }),
    [currentUser, initializeCleanWorkspace, login, logout, mutate, notifyToast, persistState, refreshCloudState, t]
  );

  const value = useMemo(
    () => ({
      state,
      loading,
      currentUser,
      needsSetup,
      isCloudMode: isSupabaseConfigured,
      lang,
      setLang,
      dir: getDir(lang),
      themeMode,
      setThemeMode,
      resolvedTheme,
      t,
      soundEnabled,
      toggleSound,
      toast,
      notifyToast,
      actions
    }),
    [actions, currentUser, lang, loading, needsSetup, notifyToast, resolvedTheme, setLang, setThemeMode, soundEnabled, state, t, themeMode, toast, toggleSound]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
