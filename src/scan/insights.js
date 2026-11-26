// Turns evaluated lab results into a plain-language summary. Rule-based, no AI.
import { analyteByKey, testByKey, evaluate, GROUPS } from './labRef';

export const STATUS = {
  normal: { label: 'Normal', tone: 'green' },
  high: { label: 'High', tone: 'amber' },
  low: { label: 'Low', tone: 'amber' },
  'very-high': { label: 'Very high', tone: 'red' },
  'very-low': { label: 'Very low', tone: 'red' },
  unknown: { label: 'No range', tone: 'sub' },
};

// Patterns that vets commonly look at together.
const PATTERNS = [
  {
    when: (s) => s.isLow('HCT') || s.isLow('RBC') || s.isLow('HGB'),
    also: (s) => s.isLow('PLT'),
    title: 'Anemia with low platelets',
    text: 'Low red cells together with low platelets is a pattern often seen with tick-borne diseases (like Ehrlichia), which are common in the Philippines. Ask your vet whether a tick-disease test was done.',
  },
  {
    when: (s) => s.isLow('HCT') || s.isLow('RBC'),
    title: 'Anemia',
    text: 'Red blood cells are below the usual range. Your vet will look for the cause — common ones are blood loss, parasites (fleas, hookworms, blood parasites) or long-term illness.',
  },
  {
    when: (s) => s.isHigh('BUN') && s.isHigh('CREA'),
    title: 'Kidney values up',
    text: 'Both kidney waste markers are high. This can mean dehydration or reduced kidney function. Vets usually check a urine sample and may recheck after fluids.',
  },
  {
    when: (s) => s.isHigh('ALT') || s.isHigh('ALP') || s.isHigh('GGT') || s.isHigh('TBIL'),
    title: 'Liver values up',
    text: 'One or more liver values are raised. Causes range from mild (some medicines, steroids, recent illness) to more serious liver disease. A recheck in a few weeks is common.',
  },
  {
    when: (s) => s.isHigh('WBC') || s.isHigh('NEU'),
    title: 'Signs of inflammation or infection',
    text: 'White blood cells are high, which often means the body is fighting infection or inflammation. Stress during the visit can also raise them.',
  },
  {
    when: (s) => s.isHigh('ALB') || s.isHigh('TP') || s.isHigh('HCT'),
    title: 'Possible dehydration',
    text: 'Several values that rise with dehydration are high. Make sure fresh water is always available and tell your vet if your pet has been vomiting or not drinking.',
  },
  {
    when: (s) => s.isHigh('GLU'),
    title: 'Blood sugar high',
    text: 'High glucose can come from stress at the clinic (very common in cats), a recent meal, or diabetes if it stays high. Vets may recheck or run a fructosamine test.',
  },
  {
    when: (s) => s.isHigh('EOS'),
    title: 'Possible parasites or allergy',
    text: 'Eosinophils are high — commonly from worms, fleas, heartworm or allergies.',
  },
];

export function analyzeLab(lab, species) {
  const rows = (lab.results || []).map((r) => {
    const a = analyteByKey(r.key);
    const ev = evaluate(r, species);
    return { ...r, a, ev };
  });
  const st = (k) => (rows.find((r) => r.key === k) || {}).ev?.status || '';
  const s = {
    isHigh: (k) => /high/.test(st(k)),
    isLow: (k) => /low/.test(st(k)),
  };
  const abnormal = rows.filter((r) => /high|low/.test(r.ev.status));
  const groups = {};
  rows.forEach((r) => {
    const g = (r.a && r.a.group) || 'other';
    (groups[g] = groups[g] || []).push(r);
  });
  const groupList = Object.entries(groups).map(([key, items]) => ({
    key,
    meta: GROUPS[key] || { name: 'Other', icon: 'ellipse', about: '' },
    items,
    flagged: items.filter((r) => /high|low/.test(r.ev.status)).length,
  }));

  const findings = [];
  const used = new Set();
  PATTERNS.forEach((p) => {
    if (p.when(s) && (!p.also || p.also(s)) && !used.has(p.title.split(' ')[0])) {
      findings.push(p);
      used.add(p.title.split(' ')[0]);
    }
  });

  const tests = (lab.tests || []).map((t) => ({ ...t, ref: testByKey(t.key) }));
  tests.filter((t) => t.result === 'Positive').forEach((t) =>
    findings.unshift({ title: `${t.name}: positive`, text: t.ref ? t.ref.pos : 'Positive result — ask your vet what it means.', urgent: true }),
  );

  const questions = [];
  if (abnormal.length) questions.push(`What do you think is causing the ${abnormal.slice(0, 3).map((r) => r.key).join(', ')} result${abnormal.length > 1 ? 's' : ''}?`);
  if (abnormal.length) questions.push('Should we repeat this test, and when?');
  if (tests.some((t) => t.result === 'Positive')) questions.push('How long is treatment and when do we retest?');
  if (s.isHigh('BUN') || s.isHigh('CREA') || s.isHigh('SDMA')) questions.push('Do we need a urine test? Should I change the food?');
  if (s.isHigh('ALT') || s.isHigh('ALP')) questions.push('Could any current medicine affect the liver values?');
  if (abnormal.length) questions.push('Are there warning signs I should watch for at home?');

  const flaggedPct = rows.length ? Math.round(((rows.length - abnormal.length) / rows.length) * 100) : 0;
  return { rows, abnormal, groupList, findings, tests, questions, normalPct: flaggedPct };
}
