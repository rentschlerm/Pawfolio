import * as FileSystem from 'expo-file-system/legacy';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => {
  if (!s || typeof s !== 'string') return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};
export const today = () => toISO(new Date());
export const nowTime = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const fmtDate = (s) => {
  const d = parseISO(s);
  if (!d) return '—';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};
export const fmtShort = (s) => {
  const d = parseISO(s);
  if (!d) return '—';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
};
export const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  if (isNaN(h)) return t;
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${pad(m || 0)} ${ap}`;
};

export const daysUntil = (s) => {
  const d = parseISO(s);
  if (!d) return null;
  return Math.round((d - parseISO(today())) / 86400000);
};
export const addDays = (s, n) => {
  const d = parseISO(s) || new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const addMonths = (s, n) => {
  const d = parseISO(s) || new Date();
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
};
export const relDays = (n) => {
  if (n === null || n === undefined) return '';
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  return n > 0 ? `in ${n} days` : `${-n} days overdue`;
};
export const dueColor = (n, C) => (n === null ? C.sub : n < 0 ? C.red : n <= 7 ? C.amber : C.green);

export function ageParts(birthday) {
  const b = parseISO(birthday);
  if (!b) return null;
  const n = new Date();
  let months = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) months--;
  if (months < 0) return null;
  return { years: Math.floor(months / 12), months: months % 12, totalMonths: months };
}
export function ageText(birthday) {
  const a = ageParts(birthday);
  if (!a) return '';
  if (a.totalMonths < 1) return 'Newborn';
  if (a.years === 0) return `${a.months} mo old`;
  return a.months ? `${a.years} yr ${a.months} mo old` : `${a.years} yr old`;
}
// Fun estimate only. Dogs: UCSD epigenetic clock formula. Cats: common vet rule of thumb.
export function humanYears(species, birthday) {
  const a = ageParts(birthday);
  if (!a || a.totalMonths < 2) return null;
  const y = a.totalMonths / 12;
  if (species === 'Dog') return Math.max(1, Math.round(16 * Math.log(y) + 31));
  if (species === 'Cat') {
    if (y <= 1) return Math.round(15 * y);
    if (y <= 2) return Math.round(15 + 9 * (y - 1));
    return Math.round(24 + 4 * (y - 2));
  }
  return null;
}
export function nextBirthday(birthday) {
  const b = parseISO(birthday);
  if (!b) return null;
  const t = parseISO(today());
  let nb = new Date(t.getFullYear(), b.getMonth(), b.getDate());
  if (nb < t) nb = new Date(t.getFullYear() + 1, b.getMonth(), b.getDate());
  return { date: toISO(nb), days: Math.round((nb - t) / 86400000), turning: nb.getFullYear() - b.getFullYear() };
}

export const peso = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  const [i, d] = v.toFixed(2).split('.');
  const s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return '₱' + (d === '00' ? s : `${s}.${d}`);
};

export const SPECIES_EMOJI = {
  Dog: '🐶', Cat: '🐱', Bird: '🦜', Rabbit: '🐰', Hamster: '🐹', 'Guinea pig': '🐹',
  Fish: '🐠', Turtle: '🐢', Reptile: '🦎', Other: '🐾',
};
export const speciesEmoji = (s) => SPECIES_EMOJI[s] || '🐾';

// ---------- files ----------
export const FILES_DIR = (FileSystem.documentDirectory || '') + 'pawfolio/';
export const fileUri = (f) => (f ? (f.file ? FILES_DIR + f.file : f.uri) : null);

export async function ensureDir() {
  const info = await FileSystem.getInfoAsync(FILES_DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(FILES_DIR, { intermediates: true });
}
export async function saveFile(srcUri, ext) {
  await ensureDir();
  const file = uid() + '.' + ext;
  await FileSystem.copyAsync({ from: srcUri, to: FILES_DIR + file });
  return file;
}
export async function deleteFile(f) {
  try {
    if (f && f.file) await FileSystem.deleteAsync(FILES_DIR + f.file, { idempotent: true });
  } catch (e) {}
}
export const filesOf = (r) =>
  [...((r && r.images) || []), ...(r && r.photo ? [r.photo] : [])].filter((f) => f && f.file);
