import React, { useMemo, useState } from 'react';
import { View, Text, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Btn, TextField, SelectField, SwitchField, DateField, Label, Chip, ChipRow, Thumb, Avatar, HeaderBtn } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { SCHEMAS, COL_META, VACCINE_PRESETS } from '../schemas';
import { today, nowTime, addDays, addMonths } from '../utils';
import { choosePhotoSource } from '../media';
import { canAddPet, FREE_LIMITS } from '../pro';
import { C } from '../theme';

// Generic add/edit form driven by SCHEMAS.
// params: { col, id?, preset?: {}, fromVaccineId? }
export default function FormScreen({ params }) {
  const { col, id, preset, fromVaccineId } = params;
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const fields = SCHEMAS[col];
  const existing = id ? state[col].find((x) => x.id === id) : null;
  const meta = COL_META[col];

  const initial = useMemo(() => {
    const v = {};
    fields.forEach((f) => {
      if (!f.key) return;
      if (f.default === 'today') v[f.key] = today();
      else if (f.default === 'now') v[f.key] = nowTime();
      else if (f.default !== undefined) v[f.key] = f.default;
    });
    if (fields.some((f) => f.type === 'pet' && f.required) && state.pets.length === 1) v.petId = state.pets[0].id;
    return { ...v, ...(preset || {}), ...(existing || {}) };
  }, []); // eslint-disable-line
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (k) => (val) => setV((o) => ({ ...o, [k]: val }));

  const save = async () => {
    if (col === 'pets' && !existing && !canAddPet(state)) {
      return nav.push('Paywall', { reason: `The free plan includes ${FREE_LIMITS.pets} pets. Go Pro for unlimited pets.` });
    }
    for (const f of fields) {
      if (!f.key || !f.required) continue;
      if (f.show && !f.show(v)) continue;
      const val = v[f.key];
      if (val === undefined || val === null || val === '' || (Array.isArray(val) && !val.length)) {
        return Alert.alert('Missing info', `Please fill in “${f.label}”.`);
      }
    }
    const rec = { ...v };
    fields.forEach((f) => {
      if (f.type === 'number' && rec[f.key] !== undefined && rec[f.key] !== '') {
        const n = parseFloat(String(rec[f.key]).replace(/,/g, ''));
        rec[f.key] = isNaN(n) ? '' : n;
      }
    });
    setSaving(true);
    try {
      await store.upsert(col, rec);
      if (fromVaccineId) await store.upsert('vaccines', { id: fromVaccineId, completed: true });
      // logging a visit cost? keep spend in one place: visits are counted in Spend automatically
      nav.pop();
    } finally {
      setSaving(false);
    }
  };

  const del = () => {
    const isPet = col === 'pets';
    Alert.alert(
      isPet ? `Delete ${existing.name}?` : 'Delete this entry?',
      isPet ? 'This removes the pet AND all its records, documents and reminders. This cannot be undone.' : 'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            if (isPet) {
              await store.removePet(existing.id);
              nav.popToTop();
            } else {
              await store.remove(col, existing.id);
              nav.pop();
            }
          },
        },
      ],
    );
  };

  const petSpecies = (store.pet(v.petId) || {}).species;

  const renderField = (f, i) => {
    if (f.section) return <Text key={'s' + i} style={{ fontSize: 15, fontWeight: '800', color: C.text, marginTop: 6, marginBottom: 10 }}>{f.section}</Text>;
    if (f.show && !f.show(v)) return null;
    const val = v[f.key];
    switch (f.type) {
      case 'text':
        return <TextField key={f.key} label={f.label} value={val} onChange={set(f.key)} placeholder={f.placeholder} keyboard={f.keyboard} required={f.required} />;
      case 'multiline':
        return <TextField key={f.key} label={f.label} value={val} onChange={set(f.key)} placeholder={f.placeholder} multiline />;
      case 'number':
        return <TextField key={f.key} label={f.label} value={val} onChange={set(f.key)} keyboard="decimal-pad" placeholder="0" required={f.required} />;
      case 'select':
        return <SelectField key={f.key} label={f.label} value={val} options={f.options} onChange={set(f.key)} required={f.required} />;
      case 'switch':
        return <SwitchField key={f.key} label={f.label} value={val} onChange={set(f.key)} />;
      case 'date': {
        const base = (f.quickFrom && v[f.quickFrom]) || today();
        const quick = f.quick && f.quick.map((q) => ({ label: q.label, apply: (b) => (q.d ? addDays(b, q.d) : addMonths(b, q.m)) }));
        return <DateField key={f.key} label={f.label} value={val} onChange={set(f.key)} quick={quick} quickBase={base} required={f.required} />;
      }
      case 'time':
        return <DateField key={f.key} mode="time" label={f.label} value={val} onChange={set(f.key)} />;
      case 'suggest': {
        const list = f.suggestions === 'vaccine' ? VACCINE_PRESETS[petSpecies] || VACCINE_PRESETS.Other : [];
        return (
          <View key={f.key}>
            <TextField label={f.label} value={val} onChange={set(f.key)} required={f.required} placeholder="Type or tap a suggestion" />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: -6, marginBottom: 12 }}>
              {list.map((x) => <Chip key={x} label={x} active={val === x} onPress={() => set(f.key)(x)} />)}
            </View>
          </View>
        );
      }
      case 'pet': {
        if (!state.pets.length) return <Text key="nopet" style={{ color: C.red, marginBottom: 12 }}>Add a pet first.</Text>;
        return (
          <View key={f.key} style={{ marginBottom: 14 }}>
            <Label required={f.required}>{f.label}</Label>
            <ChipRow>
              {f.allowNone ? <Chip label={f.allowNone} active={!val} onPress={() => set(f.key)('')} /> : null}
              {state.pets.map((p) => <Chip key={p.id} label={p.name} active={val === p.id} onPress={() => set(f.key)(p.id)} />)}
            </ChipRow>
          </View>
        );
      }
      case 'photo':
        return (
          <View key={f.key} style={{ alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity onPress={() => choosePhotoSource((arr) => arr[0] && set(f.key)(arr[0]), { multiple: false })}>
              <Avatar pet={{ ...v, photo: val }} size={110} ring />
              <View style={{ position: 'absolute', bottom: 2, right: 2, backgroundColor: C.primary, borderRadius: 16, padding: 7 }}>
                <Ionicons name="camera" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
          </View>
        );
      case 'images': {
        const arr = val || [];
        return (
          <View key={f.key} style={{ marginBottom: 14 }}>
            <Label required={f.required}>{f.label}</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {arr.map((img, idx) => (
                <Thumb key={img.file || idx} f={img} onRemove={() => set(f.key)(arr.filter((_, j) => j !== idx))} />
              ))}
              <TouchableOpacity
                onPress={() => choosePhotoSource((add) => setV((o) => ({ ...o, [f.key]: [...(o[f.key] || []), ...add] })), { files: f.files })}
                style={{ width: 84, height: 84, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: C.primary, alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft }}
              >
                <Ionicons name="camera" size={24} color={C.primary} />
                <Text style={{ fontSize: 11, color: C.primary, fontWeight: '700', marginTop: 2 }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }
      default:
        return null;
    }
  };

  return (
    <Screen
      title={`${existing ? 'Edit' : 'Add'} ${meta.label.toLowerCase()}`}
      right={existing ? <HeaderBtn icon="trash-outline" color={C.red} onPress={del} /> : null}
      footer={<Btn title={saving ? 'Saving…' : 'Save'} icon="checkmark" onPress={save} disabled={saving} />}
    >
      {fields.map(renderField)}
    </Screen>
  );
}
