import { daysUntil, nextBirthday, parseISO, toISO, today, addDays } from './utils';
import { DAILY_FREQS, DOSES_PER_DAY } from './schemas';

// Everything with a date that's coming up or overdue, sorted.
export function buildAgenda(state, { horizon = 90, petId } = {}) {
  const items = [];
  const ok = (r) => !petId || r.petId === petId;
  const push = (o) => {
    const days = daysUntil(o.date);
    if (days === null || days > horizon) return;
    items.push({ ...o, days });
  };

  state.vaccines.filter(ok).forEach((v) => {
    if (v.nextDue && !v.completed) push({ kind: 'Vaccine', icon: 'shield-checkmark', col: 'vaccines', id: v.id, petId: v.petId, date: v.nextDue, title: `${v.name} due` });
  });
  state.meds.filter(ok).forEach((m) => {
    if (m.active !== false && m.nextDose && !DAILY_FREQS.includes(m.frequency) && m.frequency !== 'As needed')
      push({ kind: 'Dose', icon: 'medkit', col: 'meds', id: m.id, petId: m.petId, date: m.nextDose, title: `${m.type === 'Medication' ? '' : m.type + ': '}${m.name}`, med: m });
  });
  state.visits.filter(ok).forEach((v) => {
    if (v.followUp && daysUntil(v.followUp) >= -14) push({ kind: 'Follow-up', icon: 'medical', col: 'visits', id: v.id, petId: v.petId, date: v.followUp, title: `Vet follow-up: ${v.reason || ''}` });
  });
  state.reminders.filter(ok).forEach((r) => {
    if (r.done) return;
    let date = r.date;
    if (r.repeat === 'Daily') date = today();
    if (r.repeat === 'Weekly' && daysUntil(date) < 0) {
      const d = parseISO(date);
      const t = parseISO(today());
      const diff = (d.getDay() - t.getDay() + 7) % 7;
      date = addDays(today(), diff);
    }
    push({ kind: 'Reminder', icon: 'alarm', col: 'reminders', id: r.id, petId: r.petId, date, title: r.title, time: r.time, reminder: r });
  });
  state.pets.filter((p) => !petId || p.id === petId).forEach((p) => {
    const b = nextBirthday(p.birthday);
    if (b && b.days <= 30 && b.turning > 0) push({ kind: 'Birthday', icon: 'gift', col: 'pets', id: p.id, petId: p.id, date: b.date, title: `${p.name} turns ${b.turning}! 🎂` });
  });

  return items.sort((a, b) => a.days - b.days);
}

// Daily meds checklist for today.
export function todaysMeds(state, petId) {
  const t = today();
  return state.meds
    .filter((m) => m.active !== false && DAILY_FREQS.includes(m.frequency) && (!petId || m.petId === petId))
    .filter((m) => !m.endDate || m.endDate >= t)
    .filter((m) => !m.startDate || m.startDate <= t)
    .map((m) => {
      const given = state.logs.filter((l) => l.medId === m.id && l.date === t).length;
      return { med: m, given, needed: DOSES_PER_DAY[m.frequency] || 1 };
    });
}

export function logsByDay(logs, days = 14) {
  const cutoff = toISO(new Date(Date.now() - days * 86400000));
  const groups = {};
  logs
    .filter((l) => l.date >= cutoff)
    .sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')))
    .forEach((l) => {
      (groups[l.date] = groups[l.date] || []).push(l);
    });
  return Object.entries(groups);
}

// Expenses + vet visit costs, as one list.
export function spendEntries(state, petId) {
  const ex = state.expenses.map((e) => ({ ...e, col: 'expenses', amount: Number(e.amount) || 0 }));
  const vis = state.visits
    .filter((v) => Number(v.cost) > 0)
    .map((v) => ({ id: v.id, col: 'visits', petId: v.petId, date: v.date, amount: Number(v.cost), category: 'Vet', note: v.reason || 'Vet visit' }));
  return [...ex, ...vis]
    .filter((e) => !petId || e.petId === petId)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export const sumBy = (list, keyFn) => {
  const out = {};
  list.forEach((e) => {
    const k = keyFn(e);
    out[k] = (out[k] || 0) + e.amount;
  });
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
};

// Documents + photos attached to any record, for the Vault.
const ATTACH_CATS = { vaccines: 'Vaccination record', visits: 'Vet visit', meds: 'Prescription', expenses: 'Receipt' };
export function vaultItems(state) {
  const items = [...state.docs, ...(state.labs || []).filter((l) => (l.images || []).length).map((l) => ({ ...l, category: 'Lab result', col: 'labs' }))].map((d) => ({ col: d.col || 'docs', id: d.id, petId: d.petId, title: d.title, category: d.category, date: d.date, images: d.images || [] }));
  Object.entries(ATTACH_CATS).forEach(([col, cat]) => {
    state[col].forEach((r) => {
      if (!(r.images || []).length) return;
      const title = col === 'vaccines' ? r.name : col === 'visits' ? `Visit: ${r.reason || ''}` : col === 'meds' ? r.name : r.note || r.category;
      items.push({ col, id: r.id, petId: r.petId, title, category: cat, date: r.date || r.dateGiven || r.startDate, images: r.images, attached: true });
    });
  });
  return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
