import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { uid, deleteFile, filesOf, today, nowTime, addDays, addMonths } from './utils';
import { scheduleFor, cancelIds, cancelAll, initNotifications } from './notifications';
import { FREQ_STEP } from './schemas';

export const COLS = ['pets', 'vaccines', 'meds', 'visits', 'weights', 'expenses', 'docs', 'logs', 'contacts', 'reminders', 'labs'];
const NOTIF_COLS = ['vaccines', 'meds', 'visits', 'reminders'];
const KEY = 'pawfolio:v1';

const emptyState = () => ({
  settings: { ownerName: '', ownerPhone: '', reminderHour: 9, onboarded: false, pro: false },
  ...Object.fromEntries(COLS.map((c) => [c, []])),
});

const petName = (data, petId) => (data.pets.find((p) => p.id === petId) || {}).name || '';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [state, setState] = useState(null);
  const ref = useRef(null);

  const commit = useCallback((next) => {
    ref.current = next;
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const rescheduleAll = useCallback(async () => {
    const data = ref.current;
    await cancelAll();
    const idMap = {};
    for (const col of NOTIF_COLS) {
      for (const r of data[col]) {
        idMap[r.id] = await scheduleFor(col, r, petName(data, r.petId), data.settings.reminderHour);
      }
    }
    const cur = ref.current;
    const next = { ...cur };
    for (const col of NOTIF_COLS) next[col] = cur[col].map((r) => (idMap[r.id] ? { ...r, notifIds: idMap[r.id] } : r));
    commit(next);
  }, [commit]);

  useEffect(() => {
    (async () => {
      let data = emptyState();
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          data = { ...data, ...parsed, settings: { ...data.settings, ...(parsed.settings || {}) } };
        }
      } catch (e) {}
      ref.current = data;
      setState(data);
      await initNotifications();
      await rescheduleAll();
    })();
  }, [rescheduleAll]);

  const upsert = useCallback(async (col, rec) => {
    const cur = ref.current;
    const old = rec.id ? cur[col].find((x) => x.id === rec.id) : null;
    const r = { ...(old || {}), ...rec, id: rec.id || uid(), createdAt: (old && old.createdAt) || Date.now(), updatedAt: Date.now() };
    if (NOTIF_COLS.includes(col)) {
      await cancelIds(old && old.notifIds);
      r.notifIds = await scheduleFor(col, r, petName(cur, r.petId), cur.settings.reminderHour);
    }
    if (old) {
      const keep = new Set(filesOf(r).map((f) => f.file));
      filesOf(old).forEach((f) => !keep.has(f.file) && deleteFile(f));
    }
    const c2 = ref.current;
    const list = old ? c2[col].map((x) => (x.id === r.id ? r : x)) : [r, ...c2[col]];
    commit({ ...c2, [col]: list });
    if (col === 'pets' && old && old.name !== r.name) rescheduleAll();
    return r;
  }, [commit, rescheduleAll]);

  const remove = useCallback(async (col, id) => {
    const cur = ref.current;
    const old = cur[col].find((x) => x.id === id);
    if (!old) return;
    await cancelIds(old.notifIds);
    filesOf(old).forEach(deleteFile);
    commit({ ...ref.current, [col]: ref.current[col].filter((x) => x.id !== id) });
  }, [commit]);

  const removePet = useCallback(async (petId) => {
    const cur = ref.current;
    const next = { ...cur };
    for (const col of COLS) {
      const gone = col === 'pets' ? cur.pets.filter((p) => p.id === petId) : cur[col].filter((x) => x.petId === petId);
      for (const r of gone) {
        await cancelIds(r.notifIds);
        filesOf(r).forEach(deleteFile);
      }
      next[col] = col === 'pets' ? cur.pets.filter((p) => p.id !== petId) : cur[col].filter((x) => x.petId !== petId);
    }
    commit(next);
  }, [commit]);

  const updateSettings = useCallback((patch) => {
    const cur = ref.current;
    commit({ ...cur, settings: { ...cur.settings, ...patch } });
    if (patch.reminderHour !== undefined && patch.reminderHour !== cur.settings.reminderHour) rescheduleAll();
  }, [commit, rescheduleAll]);

  const replaceAll = useCallback(async (data) => {
    const base = emptyState();
    commit({ ...base, ...data, settings: { ...base.settings, ...(data.settings || {}) } });
    await rescheduleAll();
  }, [commit, rescheduleAll]);

  const wipe = useCallback(async () => {
    const cur = ref.current;
    for (const col of COLS) cur[col].forEach((r) => filesOf(r).forEach(deleteFile));
    await cancelAll();
    commit(emptyState());
  }, [commit]);

  // ---- common actions ----
  const quickLog = useCallback((petId, type, extra = {}) =>
    upsert('logs', { petId, type, date: today(), time: nowTime(), ...extra }), [upsert]);

  // Mark a non-daily med dose as given -> logs it and moves nextDose forward.
  const giveDose = useCallback(async (med) => {
    await quickLog(med.petId, 'Meds', { note: med.name, medId: med.id });
    const step = FREQ_STEP[med.frequency];
    if (step) {
      const base = med.nextDose && med.nextDose > today() ? med.nextDose : today();
      const nextDose = step.d ? addDays(base, step.d) : addMonths(base, step.m);
      await upsert('meds', { id: med.id, nextDose });
    } else if (med.frequency === 'One time') {
      await upsert('meds', { id: med.id, active: false });
    }
  }, [quickLog, upsert]);

  const completeReminder = useCallback(async (r) => {
    const rep = r.repeat || 'None';
    if (rep === 'None') return upsert('reminders', { id: r.id, done: true });
    if (rep === 'Daily') return quickLog(r.petId, 'Note', { note: `Done: ${r.title}` });
    const date = rep === 'Weekly' ? addDays(r.date, 7) : addMonths(r.date, rep === 'Monthly' ? 1 : 12);
    return upsert('reminders', { id: r.id, date });
  }, [upsert, quickLog]);

  const value = state && {
    state, upsert, remove, removePet, updateSettings, replaceAll, wipe, rescheduleAll,
    quickLog, giveDose, completeReminder,
    pet: (id) => state.pets.find((p) => p.id === id),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
