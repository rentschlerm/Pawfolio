import React, { useState } from 'react';
import { Text } from 'react-native';
import { Screen, Card, SectionTitle, HeaderBtn, Empty } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { buildAgenda } from '../agenda';
import { AgendaList, PetPicker } from '../widgets';
import { C } from '../theme';

export default function UpcomingScreen() {
  const { state } = useStore();
  const nav = useNav();
  const [petId, setPetId] = useState('');
  const all = buildAgenda(state, { horizon: 365, petId: petId || undefined });
  const groups = [
    ['Overdue', all.filter((a) => a.days < 0)],
    ['Today', all.filter((a) => a.days === 0)],
    ['This week', all.filter((a) => a.days > 0 && a.days <= 7)],
    ['This month', all.filter((a) => a.days > 7 && a.days <= 31)],
    ['Later', all.filter((a) => a.days > 31)],
  ].filter(([, l]) => l.length);

  return (
    <Screen title="Upcoming" subtitle="Vaccines, doses, follow-ups, reminders & birthdays" right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'reminders', preset: { petId } })} />}>
      {state.pets.length > 1 ? <PetPicker value={petId} onChange={setPetId} allowAll /> : null}
      {!groups.length ? (
        <Card>
          <Empty icon="calendar" title="Nothing scheduled" text="Add next-due dates to vaccines, set follow-ups on vet visits, or create reminders." />
        </Card>
      ) : null}
      {groups.map(([label, list]) => (
        <Card key={label}>
          <SectionTitle>
            <Text style={{ color: label === 'Overdue' ? C.red : C.text }}>{`${label} (${list.length})`}</Text>
          </SectionTitle>
          <AgendaList items={list} showPet={!petId} />
        </Card>
      ))}
    </Screen>
  );
}
