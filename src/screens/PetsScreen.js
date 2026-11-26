import React from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, Avatar, Badge, HeaderBtn } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { buildAgenda } from '../agenda';
import { NoPets } from '../widgets';
import { ageText } from '../utils';
import { C } from '../theme';

export default function PetsScreen() {
  const { state } = useStore();
  const nav = useNav();
  return (
    <Screen title="My pets" right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'pets' })} />}>
      {!state.pets.length ? <NoPets /> : null}
      {state.pets.map((p) => {
        const ag = buildAgenda(state, { petId: p.id, horizon: 14 });
        const overdue = ag.filter((a) => a.days < 0).length;
        const w = state.weights.filter((x) => x.petId === p.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
        return (
          <Card key={p.id} onPress={() => nav.push('Pet', { id: p.id })} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Avatar pet={p} size={72} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: C.text }}>{p.name}</Text>
              <Text style={{ color: C.sub, marginTop: 2 }}>{[p.breed || p.species, p.sex, ageText(p.birthday)].filter(Boolean).join(' · ')}</Text>
              <View style={{ flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' }}>
                {overdue ? <Badge text={`${overdue} overdue`} color={C.red} /> : <Badge text="Up to date" color={C.green} />}
                {w ? <View style={{ width: 6 }} /> : null}
                {w ? <Badge text={`${w.weight} kg`} color={C.teal} /> : null}
                {p.allergies ? <View style={{ width: 6 }} /> : null}
                {p.allergies ? <Badge text="Allergies" color={C.amber} /> : null}
              </View>
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
