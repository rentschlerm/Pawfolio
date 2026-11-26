import React, { useState } from 'react';
import { View, Text, TextInput, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, SectionTitle, Chip, ChipRow, ItemRow, Btn, Badge, Empty, HeaderBtn, Avatar, LinkBtn, Divider } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { FOODS, FIRST_AID, EMERGENCY_SIGNS, GUIDES } from '../data';
import { petSummary, sharePetId } from '../share';
import { C } from '../theme';

const call = (phone) => phone && Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
const mapSearch = (q) => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`);

export function EmergencyScreen() {
  const { state } = useStore();
  const nav = useNav();
  const emergency = state.contacts.filter((c) => c.role === '24/7 Emergency' || c.role === 'Vet clinic');
  return (
    <Screen title="Emergency" subtitle="Stay calm — you’ve got this">
      <Card style={{ backgroundColor: C.red }}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>Find an open vet now</Text>
        <Text style={{ color: '#ffffffd0', marginTop: 4, marginBottom: 12 }}>Opens Google Maps with 24-hour vet clinics near you.</Text>
        <Btn title="24/7 vets near me" icon="navigate" kind="soft" onPress={() => mapSearch('24 hour veterinary clinic near me')} />
      </Card>

      <Card>
        <SectionTitle right={<LinkBtn title="Add" onPress={() => nav.push('Form', { col: 'contacts', preset: { role: '24/7 Emergency' } })} />}>Your vets</SectionTitle>
        {!emergency.length ? <Text style={{ color: C.sub }}>Save your vet and nearest 24/7 clinic so they’re one tap away.</Text> : null}
        {emergency.map((c) => (
          <ItemRow
            key={c.id}
            icon={c.role === '24/7 Emergency' ? 'alert-circle' : 'medical'}
            color={c.role === '24/7 Emergency' ? C.red : C.blue}
            title={c.name}
            sub={[c.role, c.phone].filter(Boolean).join(' · ')}
            right={c.phone ? <Btn small icon="call" title="Call" onPress={() => call(c.phone)} /> : null}
            onPress={() => nav.push('Form', { col: 'contacts', id: c.id })}
          />
        ))}
      </Card>

      <Card>
        <SectionTitle>Go to a vet NOW if you see</SectionTitle>
        {EMERGENCY_SIGNS.map((s) => (
          <View key={s} style={{ flexDirection: 'row', paddingVertical: 4 }}>
            <Ionicons name="alert" size={16} color={C.red} style={{ marginTop: 2 }} />
            <Text style={{ marginLeft: 6, color: C.text, flex: 1 }}>{s}</Text>
          </View>
        ))}
      </Card>

      {state.pets.map((p) => (
        <Card key={p.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Avatar pet={p} size={40} />
            <Text style={{ marginLeft: 10, fontWeight: '800', fontSize: 16, flex: 1 }}>{`${p.name}’s medical summary`}</Text>
            <Btn small kind="soft" icon="share-social" title="Share" onPress={() => sharePetId(state, p)} />
          </View>
          <Text style={{ color: C.text, lineHeight: 20, fontSize: 13 }}>{petSummary(state, p)}</Text>
        </Card>
      ))}

      <SectionTitle>First aid basics</SectionTitle>
      {FIRST_AID.map((f) => (
        <Card key={f.title}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name={f.icon} size={20} color={C.red} />
            <Text style={{ marginLeft: 8, fontWeight: '800', fontSize: 15 }}>{f.title}</Text>
          </View>
          <Text style={{ color: C.text, marginTop: 6, lineHeight: 20 }}>{f.text}</Text>
        </Card>
      ))}
      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center' }}>General guidance only — always follow your veterinarian’s advice.</Text>
    </Screen>
  );
}

const LEVELS = {
  danger: { label: 'Toxic', color: C.red, icon: 'close-circle' },
  caution: { label: 'Caution', color: C.amber, icon: 'warning' },
  safe: { label: 'OK in moderation', color: C.green, icon: 'checkmark-circle' },
};

export function ToxicScreen() {
  const [q, setQ] = useState('');
  const [lvl, setLvl] = useState('all');
  const list = FOODS.filter((f) => (lvl === 'all' || f.level === lvl) && (!q || (f.name + ' ' + f.why).toLowerCase().includes(q.toLowerCase())));
  return (
    <Screen title="Can my pet eat this?">
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search: grapes, chocolate, rice…"
        placeholderTextColor={C.faint}
        style={{ backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 12, marginBottom: 10, color: C.text, fontSize: 15 }}
      />
      <ChipRow>
        <Chip label="All" active={lvl === 'all'} onPress={() => setLvl('all')} />
        {Object.entries(LEVELS).map(([k, v]) => <Chip key={k} label={v.label} active={lvl === k} color={v.color} onPress={() => setLvl(k)} />)}
      </ChipRow>
      {!list.length ? <Card><Empty icon="help-circle" title="Not in the list" text="When in doubt, don’t feed it — ask your vet first." /></Card> : null}
      {list.map((f) => {
        const L = LEVELS[f.level];
        return (
          <Card key={f.name}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={L.icon} size={22} color={L.color} />
              <Text style={{ marginLeft: 8, fontWeight: '800', fontSize: 15, flex: 1, color: C.text }}>{f.name}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginTop: 6 }}>
              <Badge text={L.label} color={L.color} />
              <Text style={{ marginLeft: 8, color: C.sub, fontSize: 12, alignSelf: 'center' }}>{f.who}</Text>
            </View>
            <Text style={{ marginTop: 6, color: C.text, lineHeight: 20 }}>{f.why}</Text>
          </Card>
        );
      })}
      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center' }}>If your pet ate something toxic, call your vet right away.</Text>
    </Screen>
  );
}

export function ContactsScreen() {
  const { state } = useStore();
  const nav = useNav();
  return (
    <Screen title="Vets & contacts" right={<HeaderBtn icon="add-circle" color={C.primary} onPress={() => nav.push('Form', { col: 'contacts' })} />}>
      {!state.contacts.length ? (
        <Card><Empty icon="call" title="No contacts yet" text="Save your vet clinic, the nearest 24/7 emergency vet, groomer and pet sitter." action="Add contact" onAction={() => nav.push('Form', { col: 'contacts' })} /></Card>
      ) : null}
      {state.contacts.map((c) => (
        <Card key={c.id} onPress={() => nav.push('Form', { col: 'contacts', id: c.id })}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>{c.name}</Text>
          <View style={{ flexDirection: 'row', marginTop: 4 }}><Badge text={c.role || 'Contact'} color={c.role === '24/7 Emergency' ? C.red : C.blue} /></View>
          {c.address ? <Text style={{ color: C.sub, marginTop: 6 }}>{c.address}</Text> : null}
          {c.hours ? <Text style={{ color: C.sub, marginTop: 2 }}>{`🕒 ${c.hours}`}</Text> : null}
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            {c.phone ? <Btn small icon="call" title={c.phone} onPress={() => call(c.phone)} /> : null}
            {c.address ? <Btn small kind="soft" icon="map" title="Map" style={{ marginLeft: 8 }} onPress={() => mapSearch(`${c.name} ${c.address}`)} /> : null}
          </View>
        </Card>
      ))}
    </Screen>
  );
}

export function GuidesScreen() {
  return (
    <Screen title="Care guides" subtitle="Typical schedules — your vet has the final say">
      {GUIDES.map((g) => (
        <Card key={g.title}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Ionicons name={g.icon} size={20} color={C.purple} />
            <Text style={{ marginLeft: 8, fontWeight: '800', fontSize: 16, color: C.text }}>{g.title}</Text>
          </View>
          {g.items.map((it) => (
            <View key={it} style={{ flexDirection: 'row', paddingVertical: 3 }}>
              <Text style={{ color: C.primary, fontWeight: '800' }}>•</Text>
              <Text style={{ marginLeft: 8, color: C.text, flex: 1, lineHeight: 20 }}>{it}</Text>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
