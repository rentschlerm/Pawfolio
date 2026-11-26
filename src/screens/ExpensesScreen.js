import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, SectionTitle, Chip, ChipRow, ItemRow, HeaderBtn, Stat, Empty } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { spendEntries, sumBy } from '../agenda';
import { PetPicker } from '../widgets';
import { peso, fmtDate, today, MONTHS, addMonths } from '../utils';
import { COL_META } from '../schemas';
import { C } from '../theme';

const PERIODS = ['This month', 'Last month', 'This year', 'All time'];

export default function ExpensesScreen() {
  const { state } = useStore();
  const nav = useNav();
  const [period, setPeriod] = useState('This month');
  const [petId, setPetId] = useState('');
  const t = today();
  const lastMonth = addMonths(t.slice(0, 7) + '-01', -1).slice(0, 7);
  const prefix = period === 'This month' ? t.slice(0, 7) : period === 'Last month' ? lastMonth : period === 'This year' ? t.slice(0, 4) : '';
  const list = spendEntries(state, petId || undefined).filter((e) => (e.date || '').startsWith(prefix));
  const total = list.reduce((a, e) => a + e.amount, 0);
  const byCat = sumBy(list, (e) => e.category || 'Other');
  const byPet = sumBy(list, (e) => (state.pets.find((p) => p.id === e.petId) || { name: 'Shared' }).name);

  // 6-month trend
  const months = [...Array(6)].map((_, i) => addMonths(t.slice(0, 7) + '-01', i - 5).slice(0, 7));
  const all = spendEntries(state, petId || undefined);
  const trend = months.map((m) => all.filter((e) => (e.date || '').startsWith(m)).reduce((a, e) => a + e.amount, 0));
  const maxT = Math.max(...trend, 1);

  return (
    <Screen title="Spending" right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'expenses', preset: { petId } })} />}>
      <ChipRow>{PERIODS.map((p) => <Chip key={p} label={p} active={period === p} onPress={() => setPeriod(p)} />)}</ChipRow>
      {state.pets.length > 1 ? <PetPicker value={petId} onChange={setPetId} allowAll /> : null}

      <View style={{ flexDirection: 'row', marginHorizontal: -4, marginBottom: 12 }}>
        <Stat label={period} value={peso(total)} color={C.amber} icon="wallet" />
        <Stat label="Entries" value={String(list.length)} icon="receipt" />
      </View>

      <Card>
        <SectionTitle>Last 6 months</SectionTitle>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120 }}>
          {trend.map((v, i) => (
            <View key={months[i]} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 9, color: C.sub }}>{v ? peso(v).replace('₱', '') : ''}</Text>
              <View style={{ width: '55%', height: 4 + (v / maxT) * 80, backgroundColor: i === 5 ? C.amber : C.amber + '66', borderRadius: 6 }} />
              <Text style={{ fontSize: 10, color: C.sub, marginTop: 4 }}>{MONTHS[Number(months[i].slice(5, 7)) - 1]}</Text>
            </View>
          ))}
        </View>
      </Card>

      {byCat.length ? (
        <Card>
          <SectionTitle>By category</SectionTitle>
          {byCat.map(([c, v]) => (
            <View key={c} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: C.text, fontWeight: '600' }}>{c}</Text>
                <Text style={{ fontWeight: '800', color: C.text }}>{`${peso(v)} · ${Math.round((v / total) * 100)}%`}</Text>
              </View>
              <View style={{ height: 6, backgroundColor: C.border, borderRadius: 3, marginTop: 4 }}>
                <View style={{ height: 6, width: `${(v / total) * 100}%`, backgroundColor: C.amber, borderRadius: 3 }} />
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      {!petId && byPet.length > 1 ? (
        <Card>
          <SectionTitle>By pet</SectionTitle>
          {byPet.map(([n, v]) => (
            <View key={n} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
              <Text style={{ color: C.text }}>{n}</Text>
              <Text style={{ fontWeight: '800', color: C.text }}>{peso(v)}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <SectionTitle>Entries</SectionTitle>
        {!list.length ? <Empty icon="wallet" title="No spending here" text="Add food, grooming, supplies and more. Vet visit costs are included automatically." /> : null}
        {list.map((e) => {
          const pet = state.pets.find((p) => p.id === e.petId);
          return (
            <ItemRow
              key={e.col + e.id}
              icon={COL_META[e.col].icon}
              color={COL_META[e.col].color}
              title={e.note || e.category}
              sub={`${fmtDate(e.date)} · ${e.category}${pet ? ' · ' + pet.name : ''}`}
              right={<Text style={{ fontWeight: '800', color: C.text }}>{peso(e.amount)}</Text>}
              onPress={() => nav.push('Form', { col: e.col, id: e.id })}
            />
          );
        })}
      </Card>
    </Screen>
  );
}
