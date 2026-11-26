import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, TextInput } from 'react-native';
import { Card, Screen, Avatar, Badge, Btn, Chip, ChipRow, ItemRow, InfoRow, Empty, SectionTitle, LinkBtn, HeaderBtn, Thumb, Stat } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { buildAgenda, spendEntries, vaultItems, logsByDay, sumBy } from '../agenda';
import { AgendaList, QuickLog, MedsToday, LogEntry } from '../widgets';
import { ageText, humanYears, fmtDate, fmtShort, daysUntil, relDays, dueColor, peso, nextBirthday, today } from '../utils';
import { DAILY_FREQS, COL_META } from '../schemas';
import { sharePetId, shareLostPet } from '../share';
import { shareFile } from '../media';
import { C } from '../theme';
import { analyzeLab } from '../scan/insights';
import { drugForName } from '../scan/drugs';
import { Ionicons } from '@expo/vector-icons';

const TABS = ['Overview', 'Vaccines', 'Meds', 'Labs', 'Visits', 'Weight', 'Docs', 'Spend', 'Log'];

export default function PetDetailScreen({ params }) {
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const pet = store.pet(params.id);
  const [tab, setTab] = useState(params.tab || 'Overview');
  if (!pet) return <Screen title="Pet"><Empty title="Pet not found" /></Screen>;

  const add = (col, preset = {}) => nav.push('Form', { col, preset: { petId: pet.id, ...preset } });
  const hy = humanYears(pet.species, pet.birthday);
  const bday = nextBirthday(pet.birthday);

  return (
    <Screen
      title={pet.name}
      subtitle={[pet.breed || pet.species, ageText(pet.birthday)].filter(Boolean).join(' · ')}
      right={<HeaderBtn icon="create-outline" onPress={() => nav.push('Form', { col: 'pets', id: pet.id })} />}
    >
      <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
        <Avatar pet={pet} size={110} ring />
        <Text style={{ fontSize: 24, fontWeight: '800', marginTop: 10, color: C.text }}>{pet.name}</Text>
        <Text style={{ color: C.sub, marginTop: 2 }}>{[pet.species, pet.breed, pet.sex].filter(Boolean).join(' · ')}</Text>
        <View style={{ flexDirection: 'row', marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {pet.birthday ? <Badge text={ageText(pet.birthday)} /> : null}
          {hy ? <View style={{ width: 6 }} /> : null}
          {hy ? <Badge text={`≈ ${hy} human yrs`} color={C.purple} /> : null}
          {bday && bday.days <= 30 ? <View style={{ width: 6 }} /> : null}
          {bday && bday.days <= 30 ? <Badge text={bday.days === 0 ? '🎂 Birthday today!' : `🎂 in ${bday.days}d`} color={C.amber} /> : null}
        </View>
      </Card>

      <ChipRow>
        {TABS.map((t) => <Chip key={t} label={t} active={tab === t} onPress={() => setTab(t)} />)}
      </ChipRow>

      {tab === 'Overview' && <Overview pet={pet} add={add} />}
      {tab === 'Vaccines' && <Vaccines pet={pet} add={add} />}
      {tab === 'Meds' && <Meds pet={pet} add={add} />}
      {tab === 'Labs' && <Labs pet={pet} />}
      {tab === 'Visits' && <Visits pet={pet} add={add} />}
      {tab === 'Weight' && <Weight pet={pet} add={add} />}
      {tab === 'Docs' && <Docs pet={pet} add={add} />}
      {tab === 'Spend' && <Spend pet={pet} add={add} />}
      {tab === 'Log' && <Log pet={pet} />}
    </Screen>
  );
}

function Overview({ pet, add }) {
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const [lastSeen, setLastSeen] = useState('');
  const agenda = buildAgenda(state, { petId: pet.id, horizon: 60 });
  return (
    <>
      <Card>
        <SectionTitle right={<LinkBtn title="Reminder" onPress={() => add('reminders')} />}>Coming up</SectionTitle>
        <AgendaList items={agenda} showPet={false} emptyText="Nothing due in the next 60 days." />
      </Card>
      <MedsToday petId={pet.id} />
      <Card>
        <SectionTitle>Quick log</SectionTitle>
        <QuickLog petId={pet.id} compact />
      </Card>
      <Card>
        <SectionTitle>Profile</SectionTitle>
        <InfoRow label="Birthday" value={pet.birthday ? fmtDate(pet.birthday) : ''} />
        <InfoRow label="Color" value={pet.color} />
        <InfoRow label="Spayed/neutered" value={pet.neutered ? 'Yes' : ''} />
        <InfoRow label="Microchip" value={pet.microchip} />
        <InfoRow label="Registration" value={pet.license} />
        <InfoRow label="Allergies" value={pet.allergies} />
        <InfoRow label="Conditions" value={pet.conditions} />
        <InfoRow label="Blood type" value={pet.bloodType} />
        <InfoRow label="Food" value={pet.food} />
        <InfoRow label="Feeding" value={pet.feeding} />
        <InfoRow label="Insurance" value={[pet.insurance, pet.policy].filter(Boolean).join(' · ')} />
        <InfoRow label="Notes" value={pet.notes} />
        <Btn title="Edit profile" icon="create-outline" kind="soft" small style={{ marginTop: 12 }} onPress={() => nav.push('Form', { col: 'pets', id: pet.id })} />
      </Card>
      <Card>
        <SectionTitle>Share</SectionTitle>
        <Text style={{ color: C.sub, marginBottom: 10 }}>Send a medical ID to a pet sitter, groomer, boarding or a new vet.</Text>
        <Btn title="Share Pet ID & health summary" icon="share-social" onPress={() => sharePetId(state, pet)} />
        <View style={{ height: 10 }} />
        <Text style={{ fontWeight: '800', color: C.red, marginBottom: 6 }}>🚨 Lost pet alert</Text>
        <TextInput
          value={lastSeen}
          onChangeText={setLastSeen}
          placeholder="Where & when last seen (optional)"
          placeholderTextColor={C.faint}
          style={{ borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 10, marginBottom: 8, color: C.text }}
        />
        <View style={{ flexDirection: 'row' }}>
          <Btn title="Share alert text" kind="danger" icon="megaphone" style={{ flex: 1 }} onPress={() => shareLostPet(state, pet, lastSeen)} />
          {pet.photo ? <Btn title="Photo" kind="danger" icon="image" style={{ marginLeft: 8 }} onPress={() => shareFile(pet.photo)} /> : null}
        </View>
      </Card>
    </>
  );
}

function Vaccines({ pet, add }) {
  const { state } = useStore();
  const nav = useNav();
  const list = state.vaccines.filter((v) => v.petId === pet.id).sort((a, b) => (b.dateGiven || '').localeCompare(a.dateGiven || ''));
  return (
    <Card>
      <SectionTitle right={<View style={{ flexDirection: 'row' }}><LinkBtn icon="scan" title="Scan card" onPress={() => nav.push('Scan', { kind: 'vetcard', petId: pet.id })} /><View style={{ width: 14 }} /><LinkBtn title="Add" onPress={() => add('vaccines')} /></View>}>Vaccinations</SectionTitle>
      {!list.length ? <Empty icon="shield-checkmark" title="No vaccines yet" text="Log past shots from the vet card and set the next due date — we’ll remind you." action="Add vaccine" onAction={() => add('vaccines')} /> : null}
      {list.map((v) => {
        const d = daysUntil(v.nextDue);
        const badge = v.completed ? <Badge text="Done" color={C.sub} /> : v.nextDue ? <Badge text={d < 0 ? 'Overdue' : d <= 30 ? `Due ${relDays(d)}` : `Next ${fmtShort(v.nextDue)}`} color={dueColor(d, C)} /> : null;
        return (
          <ItemRow
            key={v.id}
            icon="shield-checkmark"
            color={v.completed ? C.faint : C.green}
            title={v.name}
            sub={`Given ${fmtDate(v.dateGiven)}${v.clinic ? ' · ' + v.clinic : ''}${(v.images || []).length ? ' · 📎' : ''}`}
            right={badge}
            onPress={() => nav.push('Form', { col: 'vaccines', id: v.id })}
          />
        );
      })}
    </Card>
  );
}

function Meds({ pet, add }) {
  const store = useStore();
  const nav = useNav();
  const list = store.state.meds.filter((m) => m.petId === pet.id).sort((a, b) => (b.active !== false) - (a.active !== false));
  return (
    <Card>
      <SectionTitle right={<View style={{ flexDirection: 'row' }}><LinkBtn icon="scan" title="Scan Rx" onPress={() => nav.push('Scan', { kind: 'rx', petId: pet.id })} /><View style={{ width: 14 }} /><LinkBtn title="Add" onPress={() => add('meds')} /></View>}>Meds & preventives</SectionTitle>
      {!list.length ? <Empty icon="medkit" title="No meds yet" text="Track medicine, deworming, flea & tick and heartworm prevention with reminders." action="Add medication" onAction={() => add('meds')} /> : null}
      {list.map((m) => {
        const active = m.active !== false;
        const daily = DAILY_FREQS.includes(m.frequency);
        const d = daysUntil(m.nextDose);
        return (
          <ItemRow
            key={m.id}
            icon="medkit"
            color={active ? C.purple : C.faint}
            title={`${m.name}${m.dose ? ' · ' + m.dose : ''}`}
            sub={`${m.type || ''} · ${m.frequency || ''}${!daily && m.nextDose && active ? ' · next ' + fmtShort(m.nextDose) : ''}${active ? '' : ' · stopped'}${drugForName(m.name) ? '\n💡 ' + drugForName(m.name).use : ''}`}
            right={active && !daily && m.frequency !== 'As needed' ? <Btn small title="Given" onPress={() => store.giveDose(m)} /> : active && m.frequency === 'As needed' ? <Btn small kind="soft" title="Log" onPress={() => store.quickLog(m.petId, 'Meds', { note: m.name, medId: m.id })} /> : d !== null && d < 0 && active ? <Badge text="Overdue" color={C.red} /> : null}
            onPress={() => nav.push('Form', { col: 'meds', id: m.id })}
          />
        );
      })}
    </Card>
  );
}

function Visits({ pet, add }) {
  const { state } = useStore();
  const nav = useNav();
  const list = state.visits.filter((v) => v.petId === pet.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <Card>
      <SectionTitle right={<LinkBtn title="Add" onPress={() => add('visits')} />}>Vet visits</SectionTitle>
      {!list.length ? <Empty icon="medical" title="No vet visits yet" text="Record check-ups, diagnoses, prescriptions and attach the vet card or lab results." action="Add visit" onAction={() => add('visits')} /> : null}
      {list.map((v) => (
        <ItemRow
          key={v.id}
          icon="medical"
          color={C.blue}
          title={v.reason}
          sub={`${fmtDate(v.date)}${v.clinic ? ' · ' + v.clinic : ''}${v.diagnosis ? '\n' + v.diagnosis : ''}`}
          right={v.cost ? <Text style={{ fontWeight: '800', color: C.text }}>{peso(v.cost)}</Text> : null}
          onPress={() => nav.push('Form', { col: 'visits', id: v.id })}
        />
      ))}
    </Card>
  );
}

function WeightChart({ data }) {
  if (data.length < 2) return null;
  const vals = data.map((d) => Number(d.weight) || 0);
  const max = Math.max(...vals);
  const min = Math.min(...vals);
  const lo = min - (max - min || max * 0.2) * 0.5;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 140, marginVertical: 10 }}>
      {data.map((d, i) => {
        const h = 20 + ((vals[i] - lo) / (max - lo || 1)) * 100;
        return (
          <View key={d.id} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 10, color: C.sub, marginBottom: 2 }}>{vals[i]}</Text>
            <View style={{ width: '60%', height: h, backgroundColor: i === data.length - 1 ? C.primary : C.primary + '55', borderRadius: 6 }} />
            <Text style={{ fontSize: 9, color: C.faint, marginTop: 4 }}>{fmtShort(d.date)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Weight({ pet, add }) {
  const { state } = useStore();
  const nav = useNav();
  const list = state.weights.filter((w) => w.petId === pet.id).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const last = list[list.length - 1];
  const prev = list[list.length - 2];
  const diff = last && prev ? Math.round((last.weight - prev.weight) * 100) / 100 : null;
  return (
    <Card>
      <SectionTitle right={<LinkBtn title="Add" onPress={() => add('weights')} />}>Weight</SectionTitle>
      {!list.length ? <Empty icon="barbell" title="No weigh-ins yet" text="Weigh monthly to spot sudden gain or loss early." action="Add weight" onAction={() => add('weights')} /> : null}
      {last ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: C.text }}>{last.weight} kg</Text>
          {diff !== null ? <Text style={{ marginLeft: 10, fontWeight: '700', color: diff === 0 ? C.sub : diff > 0 ? C.amber : C.blue }}>{diff > 0 ? '▲' : diff < 0 ? '▼' : '•'} {Math.abs(diff)} kg since {fmtShort(prev.date)}</Text> : null}
        </View>
      ) : null}
      <WeightChart data={list.slice(-10)} />
      {[...list].reverse().map((w) => (
        <ItemRow key={w.id} icon="barbell" color={C.teal} title={`${w.weight} kg${w.condition ? ' · ' + w.condition : ''}`} sub={fmtDate(w.date)} onPress={() => nav.push('Form', { col: 'weights', id: w.id })} />
      ))}
    </Card>
  );
}

function Docs({ pet, add }) {
  const { state } = useStore();
  const nav = useNav();
  const items = vaultItems(state).filter((d) => d.petId === pet.id);
  return (
    <Card>
      <SectionTitle right={<LinkBtn title="Upload" onPress={() => add('docs')} />}>Documents</SectionTitle>
      {!items.length ? <Empty icon="document-text" title="No documents yet" text="Snap the vet card, lab results, registration or receipts so they’re always on your phone." action="Upload vet card" onAction={() => add('docs')} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {items.map((d) => (
          <TouchableOpacity key={d.col + d.id} style={{ width: '33.33%', marginBottom: 10 }} onPress={() => nav.push('Doc', { col: d.col, id: d.id })}>
            <Thumb f={d.images[0]} size={96} onPress={() => nav.push('Doc', { col: d.col, id: d.id })} />
            <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '700', color: C.text, marginTop: -4 }}>{d.title}</Text>
            <Text numberOfLines={1} style={{ fontSize: 11, color: C.sub }}>{d.category}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );
}

function Spend({ pet, add }) {
  const { state } = useStore();
  const nav = useNav();
  const list = spendEntries(state, pet.id);
  const y = today().slice(0, 4);
  const m = today().slice(0, 7);
  const total = (f) => list.filter(f).reduce((a, e) => a + e.amount, 0);
  const cats = sumBy(list.filter((e) => (e.date || '').startsWith(y)), (e) => e.category || 'Other');
  return (
    <>
      <View style={{ flexDirection: 'row', marginHorizontal: -4, marginBottom: 12 }}>
        <Stat label="This month" value={peso(total((e) => (e.date || '').startsWith(m)))} color={C.amber} />
        <Stat label={`In ${y}`} value={peso(total((e) => (e.date || '').startsWith(y)))} />
        <Stat label="All time" value={peso(total(() => true))} />
      </View>
      <Card>
        <SectionTitle right={<LinkBtn title="Add" onPress={() => add('expenses')} />}>{`${y} by category`}</SectionTitle>
        {!cats.length ? <Text style={{ color: C.sub }}>No spending logged this year. Vet visit costs are counted automatically.</Text> : null}
        {cats.map(([c, v]) => (
          <View key={c} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
            <Text style={{ color: C.text }}>{c}</Text>
            <Text style={{ fontWeight: '800', color: C.text }}>{peso(v)}</Text>
          </View>
        ))}
      </Card>
      <Card>
        <SectionTitle>History</SectionTitle>
        {list.slice(0, 40).map((e) => (
          <ItemRow
            key={e.col + e.id}
            icon={COL_META[e.col].icon}
            color={COL_META[e.col].color}
            title={e.note || e.category}
            sub={`${fmtDate(e.date)} · ${e.category}`}
            right={<Text style={{ fontWeight: '800', color: C.text }}>{peso(e.amount)}</Text>}
            onPress={() => nav.push('Form', { col: e.col, id: e.id })}
          />
        ))}
      </Card>
    </>
  );
}

function Log({ pet }) {
  const { state } = useStore();
  const nav = useNav();
  const groups = logsByDay(state.logs.filter((l) => l.petId === pet.id), 30);
  return (
    <Card>
      <SectionTitle right={<LinkBtn title="Entry" onPress={() => nav.push('Form', { col: 'logs', preset: { petId: pet.id } })} />}>Care log (30 days)</SectionTitle>
      {!groups.length ? <Text style={{ color: C.sub }}>Nothing logged yet. Use Quick log on the Overview tab.</Text> : null}
      {groups.map(([date, logs]) => (
        <View key={date}>
          <Text style={{ fontWeight: '800', color: C.sub, marginTop: 8 }}>{date === today() ? 'Today' : fmtDate(date)}</Text>
          {logs.map((l) => <LogEntry key={l.id} l={l} />)}
        </View>
      ))}
    </Card>
  );
}

function Labs({ pet }) {
  const { state } = useStore();
  const nav = useNav();
  const labs = (state.labs || []).filter((l) => l.petId === pet.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <Card>
      <SectionTitle right={<LinkBtn icon="scan" title="Scan results" onPress={() => nav.push('Scan', { kind: 'lab', petId: pet.id })} />}>Lab results</SectionTitle>
      {!labs.length ? (
        <Empty icon="flask" title="No lab results yet" text="Snap a photo of blood work or test kit results — we’ll record the values and explain what they mean." action="Scan lab results" onAction={() => nav.push('Scan', { kind: 'lab', petId: pet.id })} />
      ) : null}
      {labs.map((l) => {
        const A = analyzeLab(l, pet.species);
        const pos = A.tests.filter((t) => t.result === 'Positive').length;
        const flags = A.abnormal.length + pos;
        return (
          <ItemRow
            key={l.id}
            icon="flask"
            color={flags ? C.amber : C.green}
            title={l.title || 'Lab results'}
            sub={`${fmtDate(l.date)} · ${A.rows.length} values${A.tests.length ? ` · ${A.tests.length} test kits` : ''}`}
            right={<Badge text={flags ? `${flags} to check` : 'All normal'} color={flags ? C.amber : C.green} />}
            onPress={() => nav.push('Lab', { id: l.id })}
          />
        );
      })}
    </Card>
  );
}
