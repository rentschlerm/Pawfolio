// Rule-based parsers that turn OCR text into structured records. No AI / no internet.
import { ANALYTES, RAPID_TESTS } from './labRef';
import { DRUGS, findDrugs } from './drugs';
import { toISO, today, addDays } from '../utils';

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };

const clean = (lines) =>
  lines
    .flatMap((l) => String(l).split(/\r?\n/))
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

// ---------- dates ----------
const DATE_RES = [
  /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g, // 2026-01-05
  /\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/g, // 01/05/2026 (PH: month first)
  /\b([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{2,4})\b/g, // Jan 5, 2026
  /\b(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{2,4})\b/g, // 5 Jan 2026
];
const fixYear = (y) => (y < 100 ? 2000 + y : y);
const valid = (y, m, d) => {
  if (y < 1990 || y > 2100 || m < 0 || m > 11 || d < 1 || d > 31) return null;
  const dt = new Date(y, m, d);
  return dt.getMonth() === m ? toISO(dt) : null;
};

export function findDates(line) {
  const out = [];
  DATE_RES.forEach((re, i) => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(line))) {
      let iso = null;
      if (i === 0) iso = valid(+m[1], +m[2] - 1, +m[3]);
      if (i === 1) {
        let a = +m[1], b = +m[2];
        const y = fixYear(+m[3]);
        iso = a > 12 ? valid(y, b - 1, a) : valid(y, a - 1, b); // mm/dd unless impossible
      }
      if (i === 2) { const mo = MONTHS[m[1].toLowerCase().slice(0, 4)] ?? MONTHS[m[1].toLowerCase().slice(0, 3)]; if (mo !== undefined) iso = valid(fixYear(+m[3]), mo, +m[2]); }
      if (i === 3) { const mo = MONTHS[m[2].toLowerCase().slice(0, 4)] ?? MONTHS[m[2].toLowerCase().slice(0, 3)]; if (mo !== undefined) iso = valid(fixYear(+m[3]), mo, +m[1]); }
      if (iso) out.push({ iso, index: m.index });
    }
  });
  return out.sort((a, b) => a.index - b.index).map((x) => x.iso).filter((v, i, a) => a.indexOf(v) === i);
}

// ---------- numbers ----------
const toNum = (s) => {
  if (s === undefined || s === null) return NaN;
  let t = String(s).trim();
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); // 1,234
  else t = t.replace(',', '.'); // 3,5 -> 3.5
  return parseFloat(t);
};
const NUM = '[<>]?\\d+(?:[.,]\\d+)*';
const RANGE_RE = new RegExp(`(${NUM})\\s*(?:-|–|—|~|to)\\s*(${NUM})`);
const UNIT_RE = /(K\/[µuμ]L|M\/[µuμ]L|x?10\^?(?:9|12|3|6)\/[µuμ]?L|10[³⁹]\/[µuμ]?L|g\/dL|g\/L|mg\/dL|[µuμ]g\/dL|mmol\/L|[µuμ]mol\/L|mEq\/L|U\/L|IU\/L|fL|pg|%)/i;

// ---------- LAB ----------
const ANALYTE_RES = ANALYTES.map((a) => ({
  a,
  // Short aliases (<=3 chars) must appear at the start of the line to avoid false hits.
  start: new RegExp(`^\\W*(${a.aliases.join('|')})(?![A-Za-z])`, 'i'),
  any: new RegExp(`(^|[^A-Za-z])(${a.aliases.filter((x) => x.replace(/\\/g, '').length > 3).join('|') || '$^'})(?![A-Za-z])`, 'i'),
}));
const TEST_RES = RAPID_TESTS.map((t) => ({ t, re: new RegExp(`(^|[^A-Za-z])(${t.aliases.join('|')})(?![A-Za-z])`, 'i') }));

function matchAnalyte(line) {
  for (const x of ANALYTE_RES) {
    const m = line.match(x.start) || line.match(x.any);
    if (m) return { a: x.a, rest: line.slice((m.index || 0) + m[0].length) };
  }
  return null;
}

function parseValuePart(rest) {
  const unitM = rest.match(UNIT_RE);
  const unit = unitM ? unitM[1].replace(/u(?=L)/i, 'µ') : '';
  let lo = '', hi = '';
  const rm = rest.match(RANGE_RE);
  let r2 = rest;
  if (rm) { lo = toNum(rm[1].replace(/[<>]/, '')); hi = toNum(rm[2].replace(/[<>]/, '')); r2 = rest.replace(rm[0], ' '); }
  // numbers in units like 10^9 shouldn't count
  r2 = r2.replace(UNIT_RE, ' ');
  const nums = r2.match(new RegExp(NUM, 'g')) || [];
  const value = nums.length ? toNum(nums[0].replace(/[<>]/, '')) : NaN;
  const flag = /(^|\s)(H|HIGH|HI|↑|\+)(\s|$)/i.test(r2) ? 'H' : /(^|\s)(L|LOW|LO|↓)(\s|$)/i.test(r2) ? 'L' : '';
  return { value, unit, lo, hi, flag };
}

export function parseLab(rawLines) {
  const lines = clean(rawLines);
  const results = [];
  const tests = [];
  const pendingNames = [];
  const seen = new Set();

  lines.forEach((line, i) => {
    // rapid tests (positive / negative)
    for (const { t, re } of TEST_RES) {
      if (re.test(line) && !tests.find((x) => x.key === t.key)) {
        const judge = (txt) => (/\b(non[- ]?reactive|negative|neg)\b|\(-\)|\s-\s*$/i.test(txt) ? 'Negative'
          : /\b(reactive|positive|pos|detected)\b|\(\+\)|\s\+\s*$/i.test(txt) ? 'Positive' : '');
        const nextIsTest = TEST_RES.some((x) => x.re.test(lines[i + 1] || ''));
        const res = judge(line) || (nextIsTest ? '' : judge(lines[i + 1] || ''));
        if (res) tests.push({ key: t.key, name: t.name, result: res });
      }
    }
    const m = matchAnalyte(line);
    if (!m || seen.has(m.a.key)) return;
    const v = parseValuePart(m.rest);
    if (!isNaN(v.value)) {
      seen.add(m.a.key);
      results.push({ key: m.a.key, name: m.a.name, value: v.value, unit: v.unit || '', lo: v.lo, hi: v.hi, flag: v.flag });
    } else {
      // name without a value: OCR split the table into columns. Pair later.
      pendingNames.push({ a: m.a, idx: i });
    }
  });

  // Column-split fallback: pair names (in order) with the bare numeric lines that follow them.
  if (pendingNames.length) {
    const bare = new RegExp(`^${NUM}\\s*(H|L|HIGH|LOW)?$`, 'i');
    const numeric = lines.filter((l, j) => j > pendingNames[0].idx && bare.test(l));
    pendingNames.forEach(({ a }, k) => {
      if (seen.has(a.key) || !numeric[k]) return;
      seen.add(a.key);
      const f = (numeric[k].match(/(H|L)/i) || [''])[0].toUpperCase();
      results.push({ key: a.key, name: a.name, value: toNum(numeric[k].replace(/[<>A-Za-z\s]/g, '')), unit: '', lo: '', hi: '', flag: f, check: true });
    });
  }

  const allDates = lines.flatMap(findDates);
  return { results, tests, date: allDates[0] || today(), rawText: lines.join('\n') };
}

// ---------- PRESCRIPTION ----------
const FREQ_RULES = [
  [/\b(QID|q\s?6\s?h(rs?)?|4x|four times)\b/i, 'Three times daily', 'Vet wrote 4× a day — adjust reminder times'],
  [/\b(TID|q\s?8\s?h(rs?)?|3x|thrice|three times)\b/i, 'Three times daily'],
  [/\b(BID|b\.i\.d|q\s?12\s?h(rs?)?|2x|twice)\b/i, 'Twice daily'],
  [/\b(SID|s\.i\.d|OD|q\s?24\s?h(rs?)?|once a day|once daily|1x a day|daily)\b/i, 'Once daily'],
  [/\b(EOD|q\s?48\s?h|every other day)\b/i, 'As needed', 'Every other day'],
  [/\b(weekly|once a week|q\s?7\s?d)\b/i, 'Weekly'],
  [/\b(monthly|once a month|every month|q\s?30\s?d)\b/i, 'Monthly'],
  [/\b(every 3 months|q\s?3\s?mo|quarterly)\b/i, 'Every 3 months'],
  [/\b(PRN|as needed|when needed)\b/i, 'As needed'],
];
const DEFAULT_TIMES = { 'Once daily': '08:00', 'Twice daily': '08:00, 20:00', 'Three times daily': '07:00, 14:00, 21:00' };

export function parsePrescription(rawLines) {
  const lines = clean(rawLines);
  const meds = [];
  let vet = '';
  lines.forEach((l) => {
    const m = l.match(/\b(Dr\.?|Doc\.?|DVM)\s*[A-Z][\w.\s-]{2,40}/);
    if (m && !vet) vet = m[0].trim();
  });

  lines.forEach((line, i) => {
    const drugs = findDrugs(line);
    if (!drugs.length) return;
    // gather instructions from this line + following lines until another drug appears
    let block = line;
    for (let j = i + 1; j < Math.min(lines.length, i + 4); j++) {
      if (findDrugs(lines[j]).length) break;
      block += ' ' + lines[j];
    }
    drugs.forEach((d) => {
      if (meds.find((x) => x.drugKey === d.key)) return;
      const strength = (line.match(/(\d+(?:\.\d+)?\s?(mg|mcg|g|ml|mL|%)(?:\s?\/\s?(ml|mL|tab))?)/) || [])[1] || '';
      const doseM = block.match(/(\d+(?:\.\d+)?|½|¼|1\/2|1\/4|half)\s?(tabs?|tablets?|caps?|capsules?|ml|mL|cc|drops?|gtts?|chews?|pumps?|sachets?)/i);
      let frequency = '', note = '';
      for (const [re, f, n] of FREQ_RULES) {
        if (re.test(block)) { frequency = f; note = n || ''; break; }
      }
      const durM = block.match(/(?:x|for)\s?(\d{1,3})\s?(d|days?|wks?|weeks?)\b/i);
      const days = durM ? +durM[1] * (/w/i.test(durM[2]) ? 7 : 1) : 0;
      const nameInText = (line.match(new RegExp(d.names.join('|'), 'i')) || [d.names[0]])[0];
      meds.push({
        drugKey: d.key,
        name: `${nameInText}${strength ? ' ' + strength : ''}`.trim(),
        dose: doseM ? `${doseM[1]} ${doseM[2]}` : '',
        frequency: frequency || 'Once daily',
        times: DEFAULT_TIMES[frequency || 'Once daily'] || '',
        days: days ? String(days) : '',
        instructions: block.slice(0, 160),
        note,
        type: /Dewormer/.test(d.cls) ? 'Deworming' : /Flea|tick/i.test(d.cls) ? 'Flea & Tick' : /heartworm/i.test(d.cls) ? 'Heartworm' : /supplement|vitamin/i.test(d.cls) ? 'Supplement' : /eye|ear/i.test(d.cls) ? 'Eye/Ear drops' : 'Medication',
      });
    });
  });
  return { meds, vet, date: lines.flatMap(findDates)[0] || today(), rawText: lines.join('\n') };
}

export const endDateFor = (start, days) => (Number(days) > 0 ? addDays(start || today(), Number(days) - 1) : '');

// ---------- VET CARD ----------
const VAX_RULES = [
  [/anti[- ]?rabies|rabies|rabisin|nobivac\s?r|defensor/i, 'Anti-Rabies'],
  [/8[- ]?in[- ]?1|dhppi?\+?l4?\+?cv|dhlpp\+?c/i, '8-in-1'],
  [/6[- ]?in[- ]?1|dhppi?\+?l\+?c|dhlppc/i, '6-in-1'],
  [/5[- ]?in[- ]?1|dhppi?\+?l|dhlpp|dhpp|da2pp|vanguard|nobivac\s?dhppi|eurican/i, '5-in-1 (DHPPi+L)'],
  [/4[- ]?in[- ]?1|fvrcp\+?c|felocell\s?4|purevax\s?rcpch/i, '4-in-1 (FVRCP+C)'],
  [/3[- ]?in[- ]?1|tricat|fvrcp|felocell/i, '3-in-1 (FVRCP)'],
  [/kennel\s?cough|bordetella|kc\b|pneumodog|bronchi-?shield/i, 'Kennel Cough'],
  [/lepto(spirosis)?/i, 'Leptospirosis'],
  [/corona|\bccv\b/i, 'Canine Corona'],
  [/felv|leuk(a)?emia/i, 'FeLV'],
  [/\b2[- ]?in[- ]?1\b|puppy\s?dp|\bdp\b/i, '2-in-1 (Puppy DP)'],
];
const DEWORM_RE = /de-?worm(ing|er)?|drontal|pyrantel|praziquantel|nemex|canex|fenbendazole|panacur|milbemax|cestocur|combantrin|albendazole/i;
const PREVENT_RE = /nexgard|bravecto|simparica|revolution|frontline|heartgard|advocate|credelio|broadline/i;

export function parseVetCard(rawLines) {
  const lines = clean(rawLines);
  const vaccines = [];
  const dewormings = [];
  const preventives = [];
  let weight = '';

  lines.forEach((line, i) => {
    const w = line.match(/\b(?:wt|weight|bw)\.?\s*:?\s*(\d+(?:[.,]\d+)?)\s*(kg|kgs)?/i);
    if (w && !weight) weight = String(toNum(w[1]));

    let dates = findDates(line);
    if (!dates.length) dates = findDates(`${lines[i - 1] || ''} ${lines[i + 1] || ''}`);

    const vax = VAX_RULES.find(([re]) => re.test(line));
    if (vax) {
      vaccines.push({ name: vax[1], dateGiven: dates[0] || '', nextDue: dates[1] || '', raw: line });
      return;
    }
    if (DEWORM_RE.test(line)) {
      const prod = (line.match(DEWORM_RE) || [''])[0];
      dewormings.push({ name: /de-?worm/i.test(prod) ? 'Dewormer' : prod, date: dates[0] || '', next: dates[1] || '', raw: line });
      return;
    }
    if (PREVENT_RE.test(line)) {
      preventives.push({ name: (line.match(PREVENT_RE) || [''])[0], date: dates[0] || '', next: dates[1] || '', raw: line });
    }
  });

  return { vaccines, dewormings, preventives, weight, rawText: lines.join('\n') };
}
