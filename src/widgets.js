import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, ItemRow, Badge, Btn, Chip, ChipRow, Avatar, Empty } from './components';
import { useStore } from './store';
import { useNav } from './nav';
import { LOG_TYPES, logType } from './schemas';
import { todaysMeds } from './agenda';
import { relDays, dueColor, fmtShort, fmtTime, today } from './utils';
import { C } from './theme';

export function PetPicker({ value, onChange, allowAll }) {
  const { state } = useStore();
  return (
    <ChipRow>
      {allowAll ? <Chip label="All pets" active={!value} onPress={() => onChange('')} /> : null}
      {state.pets.map((p) => (
        <Chip key={p.id} label={p.name} active={value === p.id} onPress={() => onChange(p.id)} />
      ))}
    </ChipRow>
  );
}

export function QuickLog({ petId, compact }) {
  const store = useStore();
  const nav = useNav();
  const [flash, setFlash] = useState('');
  const todays = store.state.logs.filter((l) => l.petId === petId && l.date === today());
  const types = compact ? LOG_TYPES.slice(0, 8) : LOG_TYPES;
  const log = async (t) => {
    if (t.key === 'Symptom' || t.key === 'Note') return nav.push('Form', { col: 'logs', preset: { petId, type: t.key } });
    await store.quickLog(petId, t.key);
    setFlash(`${t.key} logged ✓`);
    setTimeout(() => setFlash(''), 1500);
  };
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {types.map((t) => {
          const n = todays.filter((l) => l.type === t.key).length;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => log(t)}
              onLongPress={() => nav.push('Form', { col: 'logs', preset: { petId, type: t.key } })}
              style={{ width: '25%', padding: 4 }}
            >
              <View style={{ backgroundColor: t.color + '18', borderRadius: 16, paddingVertical: 12, alignItems: 'center' }}>
                <Ionicons name={t.icon} size={24} color={t.color} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: C.text, marginTop: 4 }}>{t.key}</Text>
                {n ? (
                  <View style={{ position: 'absolute', top: 6, right: 8, backgroundColor: t.color, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{n}</Text>
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={{ textAlign: 'center', color: flash ? C.green : C.faint, fontSize: 12, marginTop: 6, fontWeight: '600' }}>
        {flash || 'Tap to log now · long-press to add details'}
      </Text>
    </View>
  );
}

export function MedsToday({ petId }) {
  const store = useStore();
  const items = todaysMeds(store.state, petId);
  if (!items.length) return null;
  return (
    <Card>
      <Text style={{ fontWeight: '800', fontSize: 15, marginBottom: 4 }}>💊 Today’s meds</Text>
      {items.map(({ med, given, needed }) => {
        const done = given >= needed;
        const pet = store.pet(med.petId);
        return (
          <ItemRow
            key={med.id}
            icon={done ? 'checkmark-circle' : 'medkit'}
            color={done ? C.green : C.purple}
            title={`${med.name}${med.dose ? ' · ' + med.dose : ''}`}
            sub={`${!petId && pet ? pet.name + ' · ' : ''}${given}/${needed} given${med.times ? ' · ' + med.times : ''}`}
            right={
              done ? <Badge text="Done" color={C.green} /> : (
                <Btn small title="Given" onPress={() => store.quickLog(med.petId, 'Meds', { note: med.name, medId: med.id })} />
              )
            }
          />
        );
      })}
    </Card>
  );
}

export function AgendaList({ items, showPet = true, limit, emptyText }) {
  const store = useStore();
  const nav = useNav();
  const list = limit ? items.slice(0, limit) : items;
  if (!list.length) return emptyText ? <Text style={{ color: C.sub, paddingVertical: 8 }}>{emptyText}</Text> : null;

  const open = (it) => {
    if (it.kind === 'Vaccine') {
      const v = store.state.vaccines.find((x) => x.id === it.id);
      return Alert.alert(it.title, 'What would you like to do?', [
        { text: 'Record new dose', onPress: () => nav.push('Form', { col: 'vaccines', preset: { petId: v.petId, name: v.name, clinic: v.clinic, vet: v.vet }, fromVaccineId: v.id }) },
        { text: 'Edit', onPress: () => nav.push('Form', { col: 'vaccines', id: v.id }) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
    if (it.kind === 'Birthday') return nav.push('Pet', { id: it.id });
    nav.push('Form', { col: it.col, id: it.id });
  };

  const action = (it) => {
    if (it.kind === 'Dose') return <Btn small title="Given" onPress={() => store.giveDose(it.med)} />;
    if (it.kind === 'Reminder') return <Btn small kind="soft" title="Done" onPress={() => store.completeReminder(it.reminder)} />;
    return <Badge text={it.days < 0 ? 'Overdue' : it.days === 0 ? 'Today' : `${it.days}d`} color={dueColor(it.days, C)} />;
  };

  return list.map((it) => {
    const pet = store.pet(it.petId);
    return (
      <ItemRow
        key={it.kind + it.id}
        icon={it.icon}
        color={dueColor(it.days, C)}
        title={it.title}
        sub={`${showPet && pet ? pet.name + ' · ' : ''}${fmtShort(it.date)}${it.time ? ' ' + fmtTime(it.time) : ''} · ${relDays(it.days)}`}
        right={action(it)}
        onPress={() => open(it)}
      />
    );
  });
}

export function LogEntry({ l, showPet }) {
  const store = useStore();
  const nav = useNav();
  const t = logType(l.type);
  const pet = store.pet(l.petId);
  return (
    <ItemRow
      icon={t.icon}
      color={t.color}
      title={`${l.type}${l.note ? ' — ' + l.note : ''}`}
      sub={`${showPet && pet ? pet.name + ' · ' : ''}${fmtTime(l.time)}`}
      onPress={() => nav.push('Form', { col: 'logs', id: l.id })}
    />
  );
}

export function NoPets() {
  const nav = useNav();
  return (
    <Card>
      <Empty
        icon="paw"
        title="Welcome to Pawfolio!"
        text="Add your first pet to start tracking vaccines, meds, vet visits, documents and daily care."
        action="Add a pet"
        onAction={() => nav.push('Form', { col: 'pets' })}
      />
    </Card>
  );
}

export function PetStrip({ selected, onSelect }) {
  const { state } = useStore();
  const nav = useNav();
  return (
    <ChipRow>
      {state.pets.map((p) => (
        <TouchableOpacity
          key={p.id}
          onPress={() => (onSelect ? onSelect(p.id) : nav.push('Pet', { id: p.id }))}
          onLongPress={() => nav.push('Pet', { id: p.id })}
          style={{ alignItems: 'center', marginRight: 14 }}
        >
          <Avatar pet={p} size={62} ring={selected === p.id} />
          <Text style={{ marginTop: 4, fontWeight: '700', color: C.text, fontSize: 13 }} numberOfLines={1}>{p.name}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity onPress={() => nav.push('Form', { col: 'pets' })} style={{ alignItems: 'center' }}>
        <View style={{ width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderStyle: 'dashed', borderColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="add" size={28} color={C.primary} />
        </View>
        <Text style={{ marginTop: 4, fontWeight: '700', color: C.primary, fontSize: 13 }}>Add</Text>
      </TouchableOpacity>
    </ChipRow>
  );
}
