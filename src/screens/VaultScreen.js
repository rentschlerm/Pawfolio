import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Chip, ChipRow, Thumb, Empty, HeaderBtn, Badge } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { vaultItems } from '../agenda';
import { PetPicker } from '../widgets';
import { fmtDate } from '../utils';
import { C } from '../theme';

export default function VaultScreen() {
  const { state } = useStore();
  const nav = useNav();
  const [petId, setPetId] = useState('');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const all = vaultItems(state);
  const cats = ['All', ...new Set(all.map((d) => d.category).filter(Boolean))];
  const items = all
    .filter((d) => !petId || d.petId === petId)
    .filter((d) => cat === 'All' || d.category === cat)
    .filter((d) => !q || `${d.title} ${d.category}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Screen
      title="Document vault"
      subtitle="Vet cards, records, results & receipts"
      back={false}
      right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'docs', preset: { petId } })} />}
    >
      {state.pets.length ? (
        <TouchableOpacity onPress={() => nav.push('Scan', { kind: 'vetcard', petId: petId || undefined })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.primary }}>
            <Ionicons name="scan" size={34} color="#fff" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Scan a vet card</Text>
              <Text style={{ color: '#ffffffcc', fontSize: 13 }}>We read vaccines & dates and fill them in for you</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#fff" />
          </Card>
        </TouchableOpacity>
      ) : null}

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search documents"
        placeholderTextColor={C.faint}
        style={{ backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 11, marginBottom: 10, color: C.text }}
      />
      {state.pets.length > 1 ? <PetPicker value={petId} onChange={setPetId} allowAll /> : null}
      <ChipRow>
        {cats.map((c) => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} color={C.text} />)}
      </ChipRow>

      {!items.length ? (
        <Card>
          <Empty icon="folder-open" title="No documents here yet" text="Upload vet cards, vaccination records, lab results, X-rays, registration papers, insurance and receipts. Photos attached to vaccines and vet visits show up here too." />
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
        {items.map((d) => {
          const pet = state.pets.find((p) => p.id === d.petId);
          return (
            <TouchableOpacity key={d.col + d.id} style={{ width: '50%', padding: 6 }} onPress={() => nav.push('Doc', { col: d.col, id: d.id })}>
              <Card style={{ padding: 8, marginBottom: 0 }}>
                <View pointerEvents="none">
                  <Thumb f={d.images[0]} size={0} />
                </View>
                <Text numberOfLines={1} style={{ fontWeight: '800', color: C.text }}>{d.title}</Text>
                <Text numberOfLines={1} style={{ fontSize: 12, color: C.sub }}>{[pet && pet.name, fmtDate(d.date)].filter(Boolean).join(' · ')}</Text>
                <View style={{ flexDirection: 'row', marginTop: 6 }}>
                  <Badge text={d.category} color={C.primaryDark} />
                  {d.images.length > 1 ? <Text style={{ marginLeft: 6, fontSize: 11, color: C.sub, alignSelf: 'center' }}>{d.images.length} pages</Text> : null}
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}
      </View>
    </Screen>
  );
}
