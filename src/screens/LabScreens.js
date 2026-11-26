import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, SectionTitle, Btn, Chip, Badge, DateField, TextField, Thumb, HeaderBtn, LinkBtn, Empty } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { ANALYTES, RAPID_TESTS, analyteByKey, evaluate } from '../scan/labRef';
import { analyzeLab, STATUS } from '../scan/insights';
import { isPro } from '../pro';
import { fmtDate, today } from '../utils';
import { C } from '../theme';

const toneColor = (t) => ({ green: C.green, amber: C.amber, red: C.red, sub: C.sub }[t] || C.sub);
const small = { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 7, color: C.text, backgroundColor: C.card, fontSize: 14 };

// ---------------- Review / edit ----------------
export function LabReviewScreen({ params }) {
  const store = useStore();
  const nav = useNav();
  const existing = params.id ? store.state.labs.find((l) => l.id === params.id) : null;
  const p = params.parsed || {};
  const [petId] = useState(existing ? existing.petId : params.petId);
  const [title, setTitle] = useState(existing ? existing.title : 'Blood test');
  const [date, setDate] = useState(existing ? existing.date : p.date || today());
  const [clinic, setClinic] = useState(existing ? existing.clinic : '');
  const [results, setResults] = useState(existing ? existing.results : p.results || []);
  const [tests, setTests] = useState(existing ? existing.tests || [] : p.tests || []);
  const [adding, setAdding] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const pet = store.pet(petId) || {};
  const images = existing ? existing.images || [] : params.images || [];

  const upd = (i, k, v) => setResults((r) => r.map((x, j) => (j === i ? { ...x, [k]: v, check: false } : x)));
  const save = async () => {
    const clean = results
      .filter((r) => r.value !== '' && !isNaN(Number(r.value)))
      .map((r) => ({ key: r.key, name: r.name, value: Number(r.value), unit: r.unit || '', lo: r.lo === '' ? '' : Number(r.lo), hi: r.hi === '' ? '' : Number(r.hi) }));
    if (!clean.length && !tests.length) return Alert.alert('Nothing to save', 'Add at least one value or test result.');
    const rec = await store.upsert('labs', { ...(existing ? { id: existing.id } : {}), petId, title, date, clinic, results: clean, tests, images });
    nav.replace('Lab', { id: rec.id });
  };
  const status = (r) => STATUS[evaluate(r, pet.species).status];

  return (
    <Screen title={existing ? 'Edit lab results' : 'Check what we read'} subtitle={pet.name} footer={<Btn title="Save & explain results" icon="sparkles" onPress={save} />}>
      {params.ocrError ? <Card style={{ backgroundColor: C.amberSoft }}><Text style={{ color: C.text }}>{params.ocrError} You can type the values below.</Text></Card> : null}
      {!existing && !params.manual && !params.ocrError ? (
        <Card style={{ backgroundColor: C.blueSoft }}>
          <Text style={{ color: C.text, lineHeight: 20 }}>
            {results.length || tests.length ? `We found ${results.length} value${results.length === 1 ? '' : 's'}${tests.length ? ` and ${tests.length} test kit result${tests.length === 1 ? '' : 's'}` : ''}. Please compare with the paper — fields marked ` : 'We couldn’t read values from this photo. Add them below, or retake the photo flat and in good light.'}
            {results.length || tests.length ? <Text style={{ color: C.amber, fontWeight: '800' }}>⚠ check</Text> : null}
            {results.length || tests.length ? ' were guessed from a table.' : ''}
          </Text>
        </Card>
      ) : null}

      {images.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{images.map((f) => <Thumb key={f.file} f={f} size={64} />)}</View> : null}
      <TextField label="Title" value={title} onChange={setTitle} />
      <DateField label="Test date" value={date} onChange={setDate} />
      <TextField label="Clinic / lab" value={clinic} onChange={setClinic} />

      <SectionTitle>Values</SectionTitle>
      <View style={{ flexDirection: 'row', paddingHorizontal: 4, marginBottom: 4 }}>
        <Text style={{ flex: 1.4, fontSize: 11, color: C.sub, fontWeight: '700' }}>TEST</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.sub, fontWeight: '700' }}>RESULT</Text>
        <Text style={{ flex: 1.6, fontSize: 11, color: C.sub, fontWeight: '700' }}>RANGE (from paper)</Text>
      </View>
      {results.map((r, i) => {
        const st = status(r);
        return (
          <Card key={r.key} style={{ padding: 10, marginBottom: 8, borderWidth: r.check ? 2 : 0, borderColor: C.amber }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1.4 }}>
                <Text style={{ fontWeight: '800', color: C.text }} numberOfLines={1}>{r.key}</Text>
                <Text style={{ fontSize: 11, color: toneColor(st.tone), fontWeight: '700' }}>{r.check ? '⚠ check' : st.label}</Text>
              </View>
              <TextInput style={[small, { flex: 1, marginRight: 6 }]} value={String(r.value)} onChangeText={(v) => upd(i, 'value', v)} keyboardType="decimal-pad" />
              <TextInput style={[small, { flex: 0.75 }]} value={r.lo === '' ? '' : String(r.lo)} onChangeText={(v) => upd(i, 'lo', v)} keyboardType="decimal-pad" placeholder="min" placeholderTextColor={C.faint} />
              <Text style={{ marginHorizontal: 3, color: C.sub }}>–</Text>
              <TextInput style={[small, { flex: 0.75 }]} value={r.hi === '' ? '' : String(r.hi)} onChangeText={(v) => upd(i, 'hi', v)} keyboardType="decimal-pad" placeholder="max" placeholderTextColor={C.faint} />
              <TouchableOpacity onPress={() => setResults((x) => x.filter((_, j) => j !== i))} style={{ marginLeft: 6 }} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={C.faint} />
              </TouchableOpacity>
            </View>
            <TextInput style={[small, { marginTop: 6, paddingVertical: 4, fontSize: 12 }]} value={r.unit} onChangeText={(v) => upd(i, 'unit', v)} placeholder={`unit (e.g. ${(analyteByKey(r.key) || {}).unit || ''})`} placeholderTextColor={C.faint} />
          </Card>
        );
      })}
      <Text style={{ color: C.faint, fontSize: 12, marginBottom: 8 }}>Leave the range empty to use typical {pet.species || 'pet'} ranges.</Text>
      {adding === 'value' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
          {ANALYTES.filter((a) => !results.find((r) => r.key === a.key)).map((a) => (
            <Chip key={a.key} label={a.key} onPress={() => { setResults((r) => [...r, { key: a.key, name: a.name, value: '', unit: a.unit, lo: '', hi: '' }]); setAdding(''); }} />
          ))}
        </View>
      ) : <LinkBtn title="Add a value" onPress={() => setAdding('value')} />}

      <SectionTitle>Test kits (positive / negative)</SectionTitle>
      {tests.map((t, i) => (
        <Card key={t.key} style={{ padding: 10, marginBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ flex: 1, fontWeight: '800', color: C.text }}>{t.name}</Text>
          {['Negative', 'Positive'].map((r) => (
            <Chip key={r} label={r} active={t.result === r} color={r === 'Positive' ? C.red : C.green} onPress={() => setTests((x) => x.map((y, j) => (j === i ? { ...y, result: r } : y)))} />
          ))}
          <TouchableOpacity onPress={() => setTests((x) => x.filter((_, j) => j !== i))} hitSlop={8}><Ionicons name="close-circle" size={20} color={C.faint} /></TouchableOpacity>
        </Card>
      ))}
      {adding === 'test' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
          {RAPID_TESTS.filter((t) => !tests.find((x) => x.key === t.key)).map((t) => (
            <Chip key={t.key} label={t.name} onPress={() => { setTests((x) => [...x, { key: t.key, name: t.name, result: 'Negative' }]); setAdding(''); }} />
          ))}
        </View>
      ) : <LinkBtn title="Add a test kit result" onPress={() => setAdding('test')} />}

      {p.rawText ? (
        <TouchableOpacity onPress={() => setShowRaw(!showRaw)} style={{ marginTop: 16 }}>
          <Text style={{ color: C.sub, fontWeight: '700' }}>{showRaw ? '▾' : '▸'} Text we read from the photo</Text>
          {showRaw ? <Text selectable style={{ color: C.sub, fontSize: 12, marginTop: 6 }}>{p.rawText}</Text> : null}
        </TouchableOpacity>
      ) : null}
    </Screen>
  );
}

// ---------------- Report / explanation ----------------
function RangeBar({ v, lo, hi, color }) {
  if (lo === undefined || hi === undefined || isNaN(v)) return null;
  const span = hi - lo || 1;
  const min = lo - span * 0.5;
  const max = hi + span * 0.5;
  const pos = Math.max(0, Math.min(1, (v - min) / (max - min)));
  return (
    <View style={{ height: 10, marginTop: 8, marginBottom: 2 }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 3, height: 4, borderRadius: 2, backgroundColor: C.border }} />
      <View style={{ position: 'absolute', left: '25%', width: '50%', top: 3, height: 4, borderRadius: 2, backgroundColor: C.green + '66' }} />
      <View style={{ position: 'absolute', left: `${pos * 100}%`, marginLeft: -5, width: 10, height: 10, borderRadius: 5, backgroundColor: color, borderWidth: 2, borderColor: '#fff' }} />
    </View>
  );
}

export function LabReportScreen({ params }) {
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const lab = state.labs.find((l) => l.id === params.id);
  const [open, setOpen] = useState({});
  if (!lab) return <Screen title="Lab results"><Empty title="Not found" /></Screen>;
  const pet = store.pet(lab.petId) || {};
  const A = analyzeLab(lab, pet.species);
  const pro = isPro(state);
  const prevLabs = state.labs.filter((l) => l.petId === lab.petId && l.id !== lab.id && (l.date || '') < (lab.date || '')).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const prevOf = (key) => {
    for (const l of prevLabs) {
      const r = (l.results || []).find((x) => x.key === key);
      if (r) return { value: r.value, date: l.date };
    }
    return null;
  };
  const hasFlags = A.abnormal.length || A.tests.some((t) => t.result === 'Positive');
  const del = () => Alert.alert('Delete these lab results?', 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { await store.remove('labs', lab.id); nav.pop(); } },
  ]);

  return (
    <Screen
      title={lab.title || 'Lab results'}
      subtitle={`${pet.name || ''} · ${fmtDate(lab.date)}`}
      right={<View style={{ flexDirection: 'row' }}><HeaderBtn icon="create-outline" onPress={() => nav.push('LabReview', { id: lab.id })} /><HeaderBtn icon="trash-outline" color={C.red} onPress={del} /></View>}
    >
      <Card style={{ backgroundColor: hasFlags ? C.amber : C.green, alignItems: 'center', paddingVertical: 22 }}>
        <Text style={{ fontSize: 44 }}>{hasFlags ? '🩺' : '🎉'}</Text>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 6, textAlign: 'center' }}>
          {A.rows.length ? `${A.rows.length - A.abnormal.length} of ${A.rows.length} values in the normal range` : 'Test kit results'}
        </Text>
        <Text style={{ color: '#ffffffdd', marginTop: 4, textAlign: 'center' }}>
          {hasFlags ? 'A few things to talk about with your vet ↓' : 'Everything we checked looks within range.'}
        </Text>
      </Card>

      {A.findings.map((f) => (
        <Card key={f.title} style={{ borderLeftWidth: 5, borderLeftColor: f.urgent ? C.red : C.amber }}>
          <Text style={{ fontWeight: '800', fontSize: 15, color: C.text }}>{f.title}</Text>
          <Text style={{ color: C.text, marginTop: 6, lineHeight: 21 }}>{f.text}</Text>
        </Card>
      ))}

      {A.tests.length ? (
        <Card>
          <SectionTitle>Test kits</SectionTitle>
          {A.tests.map((t) => (
            <View key={t.key} style={{ paddingVertical: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name={t.result === 'Positive' ? 'alert-circle' : 'checkmark-circle'} size={22} color={t.result === 'Positive' ? C.red : C.green} />
                <Text style={{ flex: 1, marginLeft: 8, fontWeight: '800', color: C.text }}>{t.name}</Text>
                <Badge text={t.result} color={t.result === 'Positive' ? C.red : C.green} />
              </View>
              {t.ref ? <Text style={{ color: C.sub, marginTop: 4, marginLeft: 30, lineHeight: 19 }}>{t.result === 'Positive' ? t.ref.pos : t.ref.neg}</Text> : null}
            </View>
          ))}
        </Card>
      ) : null}

      {A.groupList.map((g) => (
        <Card key={g.key}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={g.meta.icon} size={18} color={g.flagged ? C.amber : C.green} />
            <Text style={{ flex: 1, marginLeft: 8, fontSize: 16, fontWeight: '800', color: C.text }}>{g.meta.name}</Text>
            <Badge text={g.flagged ? `${g.flagged} to check` : 'All normal'} color={g.flagged ? C.amber : C.green} />
          </View>
          <Text style={{ color: C.sub, fontSize: 12, marginTop: 4, marginBottom: 4 }}>{g.meta.about}</Text>
          {g.items.map((r) => {
            const st = STATUS[r.ev.status];
            const col = toneColor(st.tone);
            const isOpen = open[r.key] || (/high|low/.test(r.ev.status) && open[r.key] === undefined);
            const prev = prevOf(r.key);
            const meaning = r.a ? (/high/.test(r.ev.status) ? r.a.high : /low/.test(r.ev.status) ? r.a.low : 'This value is within the usual range.') : '';
            return (
              <TouchableOpacity key={r.key} activeOpacity={0.8} onPress={() => setOpen((o) => ({ ...o, [r.key]: !isOpen }))} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.text }}>{r.a ? r.a.name : r.name}</Text>
                    <Text style={{ fontSize: 12, color: C.sub }}>
                      {r.ev.lo !== undefined ? `Range ${r.ev.lo}–${r.ev.hi}${r.ev.source === 'typical' ? ' (typical)' : ''}` : r.ev.note || ''}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: col, marginRight: 8 }}>{`${r.value}`}<Text style={{ fontSize: 11, color: C.sub }}>{r.unit ? ' ' + r.unit : ''}</Text></Text>
                  <Badge text={st.label} color={col} />
                </View>
                <RangeBar v={Number(r.value)} lo={r.ev.lo} hi={r.ev.hi} color={col} />
                {isOpen && r.a ? (
                  <View style={{ marginTop: 6, backgroundColor: C.bg, borderRadius: 12, padding: 10 }}>
                    <Text style={{ color: C.sub, fontSize: 13 }}>{r.a.about}</Text>
                    <Text style={{ color: C.text, marginTop: 6, lineHeight: 20 }}>{meaning}</Text>
                    {prev ? (
                      pro ? (
                        <Text style={{ marginTop: 6, color: C.blue, fontWeight: '700' }}>
                          {`Last time: ${prev.value} on ${fmtDate(prev.date)} ${Number(r.value) > prev.value ? '▲' : Number(r.value) < prev.value ? '▼' : '='}`}
                        </Text>
                      ) : (
                        <TouchableOpacity onPress={() => nav.push('Paywall')}><Text style={{ marginTop: 6, color: C.primary, fontWeight: '700' }}>🔒 See the change since the last test with Pro</Text></TouchableOpacity>
                      )
                    ) : null}
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </Card>
      ))}

      {A.questions.length ? (
        <Card>
          <SectionTitle>💬 Questions to ask your vet</SectionTitle>
          {A.questions.map((q) => <Text key={q} style={{ color: C.text, lineHeight: 22 }}>{`• ${q}`}</Text>)}
        </Card>
      ) : null}

      {(lab.images || []).length ? (
        <Card onPress={() => nav.push('Doc', { col: 'labs', id: lab.id })}>
          <SectionTitle>Original report</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }} pointerEvents="none">{lab.images.map((f) => <Thumb key={f.file} f={f} size={72} />)}</View>
        </Card>
      ) : null}

      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>
        For education only — not a diagnosis. Ranges differ between labs, ages and breeds. Your veterinarian’s interpretation always comes first.
      </Text>
    </Screen>
  );
}
