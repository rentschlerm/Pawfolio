import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, Card, SectionTitle, LinkBtn, Stat, HeaderBtn } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { buildAgenda, spendEntries } from '../agenda';
import { QuickLog, MedsToday, AgendaList, NoPets, PetStrip } from '../widgets';
import { peso, today, DAYS, MONTHS, parseISO } from '../utils';
import { C } from '../theme';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

const SHORTCUTS = [
  { label: 'Emergency', icon: 'alert-circle', color: C.red, to: 'Emergency' },
  { label: 'Food checker', icon: 'nutrition', color: C.green, to: 'Toxic' },
  { label: 'Med guide', icon: 'medkit', color: C.blue, to: 'MedGuide' },
  { label: 'Spending', icon: 'wallet', color: C.amber, to: 'Expenses' },
  { label: 'Contacts', icon: 'call', color: C.teal, to: 'Contacts' },
  { label: 'Care guides', icon: 'book', color: C.purple, to: 'Guides' },
];

export default function HomeScreen() {
  const { state } = useStore();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState(state.pets[0] && state.pets[0].id);
  useEffect(() => {
    if (!state.pets.find((p) => p.id === sel)) setSel(state.pets[0] && state.pets[0].id);
  }, [state.pets.length]); // eslint-disable-line

  const agenda = buildAgenda(state, { horizon: 14 });
  const month = today().slice(0, 7);
  const spend = spendEntries(state).filter((e) => (e.date || '').startsWith(month)).reduce((a, e) => a + e.amount, 0);
  const overdue = agenda.filter((a) => a.days < 0).length;
  const d = parseISO(today());
  const selPet = state.pets.find((p) => p.id === sel);

  const header = (
    <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 6, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.sub, fontSize: 13, fontWeight: '600' }}>{`${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`}</Text>
        <Text style={{ fontSize: 24, fontWeight: '800', color: C.text }}>
          {greeting()}{state.settings.ownerName ? `, ${state.settings.ownerName.split(' ')[0]}` : ''} 👋
        </Text>
      </View>
      <HeaderBtn icon="settings-outline" onPress={() => nav.push('Settings')} />
    </View>
  );

  return (
    <Screen header={header}>
      {!state.pets.length ? <NoPets /> : <PetStrip />}

      {state.pets.length ? (
        <>
          <View style={{ flexDirection: 'row', marginHorizontal: -4, marginBottom: 12 }}>
            <Stat icon="alert-circle" label="Overdue" value={String(overdue)} color={overdue ? C.red : C.green} />
            <Stat icon="calendar" label="Next 14 days" value={String(agenda.length - overdue)} color={C.blue} />
            <Stat icon="wallet" label="This month" value={peso(spend)} color={C.amber} />
          </View>

          <Card>
            <SectionTitle right={<LinkBtn title="Reminder" onPress={() => nav.push('Form', { col: 'reminders' })} />}>Needs attention</SectionTitle>
            <AgendaList items={agenda} limit={6} emptyText="All caught up! 🎉 Nothing due in the next 2 weeks." />
            {agenda.length > 6 ? <LinkBtn icon="chevron-forward" title={`See all ${agenda.length}`} onPress={() => nav.push('Upcoming')} /> : null}
          </Card>

          <TouchableOpacity activeOpacity={0.9} onPress={() => nav.push('Scan', { kind: 'lab' })}>
            <Card style={{ backgroundColor: C.blue, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' }}>
              <View style={{ position: 'absolute', right: -30, top: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#ffffff1f' }} />
              <View style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: '#ffffff33', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="flask" size={26} color="#fff" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Got lab results?</Text>
                <Text style={{ color: '#ffffffd9', fontSize: 13 }}>Snap them — we explain every value in plain words</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#fff" />
            </Card>
          </TouchableOpacity>

          <MedsToday />

          <Card>
            <SectionTitle>Quick log</SectionTitle>
            {state.pets.length > 1 ? <PetStrip selected={sel} onSelect={setSel} /> : null}
            {selPet ? <QuickLog petId={sel} compact /> : null}
          </Card>
        </>
      ) : null}

      <SectionTitle>Tools</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {SHORTCUTS.map((sc) => (
          <TouchableOpacity key={sc.label} onPress={() => nav.push(sc.to)} style={{ width: '33.33%', padding: 4 }}>
            <Card style={{ alignItems: 'center', marginBottom: 0, paddingVertical: 16 }}>
              <Ionicons name={sc.icon} size={26} color={sc.color} />
              <Text style={{ fontSize: 12, fontWeight: '700', marginTop: 6, color: C.text }}>{sc.label}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </View>
    </Screen>
  );
}
