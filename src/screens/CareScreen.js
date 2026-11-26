import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, SectionTitle, LinkBtn, ItemRow, Btn, HeaderBtn } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { QuickLog, MedsToday, PetStrip, NoPets, LogEntry } from '../widgets';
import { logsByDay } from '../agenda';
import { fmtDate, fmtShort, fmtTime, today, daysUntil, relDays, dueColor } from '../utils';
import { C } from '../theme';

export default function CareScreen() {
  const store = useStore();
  const { state } = store;
  const nav = useNav();
  const [sel, setSel] = useState(state.pets[0] && state.pets[0].id);
  useEffect(() => {
    if (!state.pets.find((p) => p.id === sel)) setSel(state.pets[0] && state.pets[0].id);
  }, [state.pets.length]); // eslint-disable-line
  const pet = store.pet(sel);

  if (!state.pets.length) return <Screen title="Daily care" back={false}><NoPets /></Screen>;

  const reminders = state.reminders
    .filter((r) => !r.done && (!r.petId || r.petId === sel))
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const groups = logsByDay(state.logs.filter((l) => l.petId === sel), 7);
  const todayLogs = state.logs.filter((l) => l.petId === sel && l.date === today());
  const count = (k) => todayLogs.filter((l) => l.type === k).length;

  return (
    <Screen title="Daily care" back={false} right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'logs', preset: { petId: sel } })} />}>
      {state.pets.length > 1 ? <PetStrip selected={sel} onSelect={setSel} /> : null}
      {pet ? (
        <>
          <Card>
            <Text style={{ fontSize: 15, fontWeight: '800', color: C.text }}>{`${pet.name}’s day so far`}</Text>
            <Text style={{ color: C.sub, marginTop: 4, lineHeight: 20 }}>
              {`🍽 Fed ${count('Fed')}× · 🚶 Walks ${count('Walk')} · 🌿 Potty ${count('Potty')} · 💧 Water ${count('Water')}`}
            </Text>
            {pet.feeding ? <Text style={{ color: C.sub, marginTop: 4 }}>{`Plan: ${pet.feeding}${pet.food ? ' of ' + pet.food : ''}`}</Text> : null}
          </Card>
          <Card>
            <SectionTitle>Log an activity</SectionTitle>
            <QuickLog petId={sel} />
          </Card>
          <MedsToday petId={sel} />
          <Card>
            <SectionTitle right={<LinkBtn title="Add" onPress={() => nav.push('Form', { col: 'reminders', preset: { petId: sel } })} />}>Routines & reminders</SectionTitle>
            {!reminders.length ? <Text style={{ color: C.sub }}>Set reminders for grooming, nail trims, baths, buying food, litter changes…</Text> : null}
            {reminders.map((r) => {
              const d = r.repeat === 'Daily' ? 0 : daysUntil(r.date);
              return (
                <ItemRow
                  key={r.id}
                  icon="alarm"
                  color={dueColor(d, C)}
                  title={r.title}
                  sub={`${r.repeat && r.repeat !== 'None' ? r.repeat + ' · ' : ''}${r.repeat === 'Daily' ? 'every day' : fmtShort(r.date) + ' · ' + relDays(d)}${r.time ? ' · ' + fmtTime(r.time) : ''}`}
                  right={<Btn small kind="soft" title="Done" onPress={() => store.completeReminder(r)} />}
                  onPress={() => nav.push('Form', { col: 'reminders', id: r.id })}
                />
              );
            })}
          </Card>
          <Card>
            <SectionTitle right={<LinkBtn icon="chevron-forward" title="All" onPress={() => nav.push('Pet', { id: sel, tab: 'Log' })} />}>Last 7 days</SectionTitle>
            {!groups.length ? <Text style={{ color: C.sub }}>No activity logged yet.</Text> : null}
            {groups.map(([date, logs]) => (
              <View key={date}>
                <Text style={{ fontWeight: '800', color: C.sub, marginTop: 8 }}>{date === today() ? 'Today' : fmtDate(date)}</Text>
                {logs.map((l) => <LogEntry key={l.id} l={l} />)}
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
