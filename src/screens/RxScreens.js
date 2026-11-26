import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, SectionTitle, Btn, Chip, Badge, DateField, TextField, Thumb, LinkBtn, SwitchField } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { drugForName, DRUGS, ABBREVIATIONS, drugLabel } from '../scan/drugs';
import { endDateFor } from '../scan/parsers';
import { FREQS, MED_TYPES, DAILY_FREQS, VACCINE_PRESETS } from '../schemas';
import { today, addMonths, addDays } from '../utils';
import { C } from '../theme';

const small = { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, color: C.text, backgroundColor: C.card, fontSize: 14, marginBottom: 8 };
const Mini = ({ label, ...p }) => (
  <View style={{ flex: 1 }}>
    <Text style={{ fontSize: 11, fontWeight: '700', color: C.sub, marginBottom: 3 }}>{label}</Text>
    <TextInput style={small} placeholderTextColor={C.faint} {...p} />
  </View>
);

export function DrugInfo({ d, compact }) {
  if (!d) return null;
  return (
    <View style={{ backgroundColor: C.purpleSoft, borderRadius: 12, padding: 10, marginTop: 4 }}>
      <Text style={{ fontWeight: '800', color: C.purple }}>{d.cls}</Text>
      <Text style={{ color: C.text, marginTop: 4, lineHeight: 20 }}>{`💡 ${d.use}`}</Text>
      {!compact ? <Text style={{ color: C.text, marginTop: 4, lineHeight: 20 }}>{`⚠️ Watch for: ${d.side}`}</Text> : null}
      {!compact && d.tips ? <Text style={{ color: C.text, marginTop: 4, lineHeight: 20 }}>{`✅ ${d.tips}`}</Text> : null}
    </View>
  );
}

// ---------------- Prescription review ----------------
export function RxReviewScreen({ params }) {
  const store = useStore();
  const nav = useNav();
  const p = params.parsed || {};
  const pet = store.pet(params.petId) || {};
  const [vet, setVet] = useState(p.vet || '');
  const [start, setStart] = useState(today());
  const [meds, setMeds] = useState((p.meds || []).map((m) => ({ ...m, include: true })));
  const upd = (i, k, v) => setMeds((x) => x.map((m, j) => (j === i ? { ...m, [k]: v } : m)));
  const add = () => setMeds((x) => [...x, { name: '', dose: '', frequency: 'Once daily', times: '08:00', days: '', type: 'Medication', include: true }]);

  const save = async () => {
    const chosen = meds.filter((m) => m.include && m.name.trim());
    if (!chosen.length && !(params.images || []).length) return Alert.alert('Nothing to save', 'Add at least one medicine.');
    if ((params.images || []).length) {
      await store.upsert('docs', { petId: params.petId, title: `Prescription${vet ? ' — ' + vet : ''}`, category: 'Prescription', date: start, images: params.images });
    }
    for (const m of chosen) {
      const daily = DAILY_FREQS.includes(m.frequency);
      await store.upsert('meds', {
        petId: params.petId, type: m.type, name: m.name.trim(), dose: m.dose, frequency: m.frequency,
        times: daily ? m.times : '', nextDose: daily ? '' : start, startDate: start, endDate: endDateFor(start, m.days),
        prescribedBy: vet, active: true, remind: true, notes: m.instructions || '',
      });
    }
    nav.replace('Pet', { id: params.petId, tab: 'Meds' });
  };

  return (
    <Screen title="Prescription" subtitle={pet.name} footer={<Btn title={`Save ${meds.filter((m) => m.include).length} med(s) & set reminders`} icon="alarm" onPress={save} />}>
      {params.ocrError ? <Card style={{ backgroundColor: C.amberSoft }}><Text>{params.ocrError} Add the medicines below.</Text></Card> : null}
      {!params.manual && !params.ocrError ? (
        <Card style={{ backgroundColor: C.purpleSoft }}>
          <Text style={{ color: C.text, lineHeight: 20 }}>
            {meds.length ? `We found ${meds.length} medicine${meds.length > 1 ? 's' : ''}. Check the dose and schedule against the prescription — handwriting can be tricky!` : 'We couldn’t recognize medicine names. Add them below — the explanation appears as you type.'}
          </Text>
        </Card>
      ) : null}
      {(params.images || []).length ? <View style={{ flexDirection: 'row' }}>{params.images.map((f) => <Thumb key={f.file} f={f} size={64} />)}</View> : null}
      <TextField label="Prescribed by" value={vet} onChange={setVet} placeholder="Dr. …" />
      <DateField label="Start date" value={start} onChange={setStart} />

      {meds.map((m, i) => {
        const d = drugForName(m.name);
        return (
          <Card key={i} style={{ opacity: m.include ? 1 : 0.5 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Ionicons name="medkit" size={18} color={C.purple} />
              <Text style={{ flex: 1, marginLeft: 6, fontWeight: '800', color: C.text }}>{`Medicine ${i + 1}`}</Text>
              <TouchableOpacity onPress={() => upd(i, 'include', !m.include)}>
                <Badge text={m.include ? 'Included' : 'Skipped'} color={m.include ? C.green : C.sub} />
              </TouchableOpacity>
            </View>
            <Mini label="NAME & STRENGTH" value={m.name} onChangeText={(v) => upd(i, 'name', v)} placeholder="e.g. Doxycycline 100mg" />
            <View style={{ flexDirection: 'row' }}>
              <Mini label="DOSE" value={m.dose} onChangeText={(v) => upd(i, 'dose', v)} placeholder="1 tab" />
              <View style={{ width: 8 }} />
              <Mini label="FOR HOW MANY DAYS" value={m.days} onChangeText={(v) => upd(i, 'days', v)} keyboardType="number-pad" placeholder="blank = ongoing" />
            </View>
            <Text style={{ fontSize: 11, fontWeight: '700', color: C.sub, marginBottom: 3 }}>HOW OFTEN</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {FREQS.slice(0, 9).map((f) => <Chip key={f} label={f} active={m.frequency === f} onPress={() => upd(i, 'frequency', f)} color={C.purple} />)}
            </View>
            {m.note ? <Text style={{ color: C.amber, fontSize: 12, marginBottom: 6 }}>{m.note}</Text> : null}
            {DAILY_FREQS.includes(m.frequency) ? <Mini label="REMINDER TIMES" value={m.times} onChangeText={(v) => upd(i, 'times', v)} placeholder="08:00, 20:00" /> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {MED_TYPES.map((t) => <Chip key={t} label={t} active={m.type === t} onPress={() => upd(i, 'type', t)} color={C.text} />)}
            </View>
            {m.instructions ? <Text style={{ color: C.sub, fontSize: 12, marginTop: 4 }}>{`From the paper: “${m.instructions}”`}</Text> : null}
            <DrugInfo d={d} />
          </Card>
        );
      })}
      <LinkBtn title="Add medicine" onPress={add} />
      <View style={{ height: 12 }} />
      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center' }}>Always follow your vet’s instructions. Never give human medicine without asking your vet.</Text>
    </Screen>
  );
}

// ---------------- Vet card review ----------------
export function VetCardReviewScreen({ params }) {
  const store = useStore();
  const nav = useNav();
  const p = params.parsed || {};
  const pet = store.pet(params.petId) || {};
  const [vax, setVax] = useState((p.vaccines || []).map((v) => ({ ...v, include: true })));
  const [dew, setDew] = useState([...(p.dewormings || []).map((d) => ({ ...d, type: 'Deworming' })), ...(p.preventives || []).map((d) => ({ ...d, type: 'Flea & Tick' }))].map((d) => ({ ...d, include: true })));
  const [weight, setWeight] = useState(p.weight || '');
  const [keepPhoto, setKeepPhoto] = useState(true);
  const presets = VACCINE_PRESETS[pet.species] || VACCINE_PRESETS.Other;
  const updV = (i, k, v) => setVax((x) => x.map((m, j) => (j === i ? { ...m, [k]: v } : m)));
  const updD = (i, k, v) => setDew((x) => x.map((m, j) => (j === i ? { ...m, [k]: v } : m)));

  const save = async () => {
    const vs = vax.filter((v) => v.include && v.name);
    const ds = dew.filter((d) => d.include && d.name);
    if (keepPhoto && (params.images || []).length) await store.upsert('docs', { petId: params.petId, title: 'Vet card', category: 'Vet card', date: today(), images: params.images });
    for (const v of vs) await store.upsert('vaccines', { petId: params.petId, name: v.name, dateGiven: v.dateGiven || today(), nextDue: v.nextDue, remind: true });
    for (const d of ds) {
      const freq = d.type === 'Deworming' ? 'Every 3 months' : 'Monthly';
      const next = d.next || (d.date ? addMonths(d.date, d.type === 'Deworming' ? 3 : 1) : today());
      await store.upsert('meds', { petId: params.petId, type: d.type, name: d.name, frequency: freq, nextDose: next, startDate: d.date || today(), active: true, remind: true });
      if (d.date) await store.upsert('logs', { petId: params.petId, type: 'Meds', date: d.date, time: '09:00', note: d.name });
    }
    if (weight && !isNaN(Number(weight))) await store.upsert('weights', { petId: params.petId, date: today(), weight: Number(weight) });
    nav.replace('Pet', { id: params.petId, tab: 'Vaccines' });
  };

  return (
    <Screen title="Vet card" subtitle={pet.name} footer={<Btn title="Save to health record" icon="checkmark-circle" onPress={save} />}>
      {params.ocrError ? <Card style={{ backgroundColor: C.amberSoft }}><Text>{params.ocrError} Add entries below.</Text></Card> : null}
      {!params.manual && !params.ocrError ? (
        <Card style={{ backgroundColor: C.greenSoft }}>
          <Text style={{ color: C.text, lineHeight: 20 }}>
            {vax.length || dew.length ? `Found ${vax.length} vaccine${vax.length === 1 ? '' : 's'} and ${dew.length} deworming/preventive entr${dew.length === 1 ? 'y' : 'ies'}. Fix any wrong dates before saving.` : 'We couldn’t read entries from this card (handwriting is hard!). The photo is still saved — add the entries below.'}
          </Text>
        </Card>
      ) : null}
      {(params.images || []).length ? (
        <>
          <View style={{ flexDirection: 'row' }}>{params.images.map((f) => <Thumb key={f.file} f={f} size={64} />)}</View>
          <SwitchField label="Save photo to Document vault" value={keepPhoto} onChange={setKeepPhoto} />
        </>
      ) : null}

      <SectionTitle right={<LinkBtn title="Add" onPress={() => setVax((x) => [...x, { name: '', dateGiven: today(), nextDue: '', include: true }])} />}>💉 Vaccines</SectionTitle>
      {vax.map((v, i) => (
        <Card key={i} style={{ opacity: v.include ? 1 : 0.5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput style={[small, { flex: 1, fontWeight: '700' }]} value={v.name} onChangeText={(t) => updV(i, 'name', t)} placeholder="Vaccine" placeholderTextColor={C.faint} />
            <TouchableOpacity onPress={() => updV(i, 'include', !v.include)} style={{ marginLeft: 8, marginBottom: 8 }}>
              <Ionicons name={v.include ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={v.include ? C.green : C.faint} />
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{presets.map((x) => <Chip key={x} label={x} active={v.name === x} onPress={() => updV(i, 'name', x)} color={C.green} />)}</View>
          <DateField label="Given" value={v.dateGiven} onChange={(d) => updV(i, 'dateGiven', d)} />
          <DateField label="Next due" value={v.nextDue} onChange={(d) => updV(i, 'nextDue', d)} quick={[{ label: '+3 wks', apply: (b) => addDays(b, 21) }, { label: '+1 yr', apply: (b) => addMonths(b, 12) }]} quickBase={v.dateGiven || today()} />
        </Card>
      ))}

      <SectionTitle right={<LinkBtn title="Add" onPress={() => setDew((x) => [...x, { name: 'Dewormer', type: 'Deworming', date: today(), next: '', include: true }])} />}>🪱 Deworming & flea/tick</SectionTitle>
      {dew.map((d, i) => (
        <Card key={i} style={{ opacity: d.include ? 1 : 0.5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput style={[small, { flex: 1, fontWeight: '700' }]} value={d.name} onChangeText={(t) => updD(i, 'name', t)} placeholderTextColor={C.faint} />
            <TouchableOpacity onPress={() => updD(i, 'include', !d.include)} style={{ marginLeft: 8, marginBottom: 8 }}>
              <Ionicons name={d.include ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={d.include ? C.green : C.faint} />
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {['Deworming', 'Flea & Tick', 'Heartworm'].map((t) => <Chip key={t} label={t} active={d.type === t} onPress={() => updD(i, 'type', t)} />)}
          </View>
          <DateField label="Given" value={d.date} onChange={(x) => updD(i, 'date', x)} />
          <DateField label="Next dose (blank = auto)" value={d.next} onChange={(x) => updD(i, 'next', x)} />
        </Card>
      ))}

      <SectionTitle>⚖️ Weight on the card</SectionTitle>
      <TextField label="Weight (kg)" value={weight} onChange={setWeight} keyboard="decimal-pad" placeholder="optional" />
    </Screen>
  );
}

// ---------------- Medicine guide ----------------
export function MedGuideScreen({ params = {} }) {
  const [q, setQ] = useState(params.q || '');
  const [tab, setTab] = useState('meds');
  const list = DRUGS.filter((d) => !q || `${d.names.join(' ')} ${d.cls} ${d.use}`.toLowerCase().includes(q.toLowerCase().trim()));
  return (
    <Screen title="Medicine guide" subtitle="What your pet’s meds are for">
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <Chip label="Medicines" active={tab === 'meds'} onPress={() => setTab('meds')} />
        <Chip label="Rx abbreviations" active={tab === 'abbr'} onPress={() => setTab('abbr')} />
      </View>
      {tab === 'meds' ? (
        <>
          <TextInput value={q} onChangeText={setQ} placeholder="Search: doxycycline, NexGard, antibiotic…" placeholderTextColor={C.faint} style={[small, { padding: 12, fontSize: 15 }]} />
          {list.map((d) => (
            <Card key={d.key}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>{drugLabel(d.names[0])}</Text>
              <Text style={{ color: C.sub, fontSize: 12, marginBottom: 4 }}>{d.names.slice(1).map(drugLabel).join(' · ')}</Text>
              <DrugInfo d={d} />
            </Card>
          ))}
        </>
      ) : (
        <Card>
          {ABBREVIATIONS.map(([a, b]) => (
            <View key={a} style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <Text style={{ width: 130, fontWeight: '800', color: C.purple }}>{a}</Text>
              <Text style={{ flex: 1, color: C.text }}>{b}</Text>
            </View>
          ))}
        </Card>
      )}
      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center' }}>General information only — follow your vet’s instructions.</Text>
    </Screen>
  );
}
