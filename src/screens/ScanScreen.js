import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Badge, Btn } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { PetPicker, NoPets } from '../widgets';
import { pickImages } from '../media';
import { readImages, ocrAvailable } from '../scan/ocr';
import { parseLab, parsePrescription, parseVetCard } from '../scan/parsers';
import { canScan, scansLeft, countScan, isPro, FREE_LIMITS } from '../pro';
import { C } from '../theme';

const KINDS = [
  { key: 'vetcard', title: 'Vet card', sub: 'Vaccines, deworming & weight', icon: 'card', color: C.green },
  { key: 'lab', title: 'Lab results', sub: 'Blood work & test kits, explained', icon: 'flask', color: C.blue },
  { key: 'rx', title: 'Prescription', sub: 'Meds, doses & reminders', icon: 'medkit', color: C.purple },
];

export default function ScanScreen({ params = {} }) {
  const store = useStore();
  const nav = useNav();
  const { state } = store;
  const [kind, setKind] = useState(params.kind || 'vetcard');
  const [petId, setPetId] = useState(params.petId || (state.pets[0] && state.pets[0].id));
  const [busy, setBusy] = useState(false);
  const left = scansLeft(state);
  const K = KINDS.find((k) => k.key === kind);

  if (!state.pets.length) return <Screen title="Smart scan"><NoPets /></Screen>;

  const go = async (camera) => {
    if (!canScan(state)) return nav.push('Paywall', { reason: `You’ve used your ${FREE_LIMITS.scansPerMonth} free smart scans this month.` });
    const images = await pickImages({ camera });
    if (!images.length) return;
    setBusy(true);
    let lines = [];
    let ocrError = '';
    try {
      lines = await readImages(images);
    } catch (e) {
      ocrError = String(e.message || e);
    }
    setBusy(false);
    if (lines.length) countScan(store);
    const common = { petId, images, ocrError };
    if (kind === 'lab') nav.replace('LabReview', { ...common, parsed: parseLab(lines) });
    if (kind === 'rx') nav.replace('RxReview', { ...common, parsed: parsePrescription(lines) });
    if (kind === 'vetcard') nav.replace('VetCardReview', { ...common, parsed: parseVetCard(lines) });
  };

  const manual = () => {
    const common = { petId, images: [], manual: true };
    if (kind === 'lab') nav.replace('LabReview', { ...common, parsed: parseLab([]) });
    if (kind === 'rx') nav.replace('RxReview', { ...common, parsed: parsePrescription([]) });
    if (kind === 'vetcard') nav.replace('VetCardReview', { ...common, parsed: parseVetCard([]) });
  };

  if (busy) {
    return (
      <Screen title="Reading…" back={false}>
        <View style={{ alignItems: 'center', paddingTop: 80 }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: K.color + '22', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={K.icon} size={54} color={K.color} />
          </View>
          <ActivityIndicator size="large" color={K.color} style={{ marginTop: 24 }} />
          <Text style={{ marginTop: 14, fontSize: 17, fontWeight: '800', color: C.text }}>Reading your {K.title.toLowerCase()}…</Text>
          <Text style={{ marginTop: 6, color: C.sub }}>Everything stays on your phone.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title="Smart scan" subtitle="Snap it — we fill it in for you">
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        {isPro(state) ? <Badge text="PRO · unlimited scans" color={C.primaryDark} /> : (
          <TouchableOpacity onPress={() => nav.push('Paywall')}>
            <Badge text={`${left} free scan${left === 1 ? '' : 's'} left this month · Go Pro`} color={left ? C.green : C.red} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={{ fontWeight: '800', color: C.sub, marginBottom: 8 }}>1. What are you scanning?</Text>
      {KINDS.map((k) => {
        const on = k.key === kind;
        return (
          <TouchableOpacity key={k.key} activeOpacity={0.85} onPress={() => setKind(k.key)}>
            <Card style={[{ flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: on ? k.color : 'transparent' }]}>
              <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: k.color + (on ? 'FF' : '1F'), alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={k.icon} size={26} color={on ? '#fff' : k.color} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: C.text }}>{k.title}</Text>
                <Text style={{ color: C.sub, marginTop: 2 }}>{k.sub}</Text>
              </View>
              <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? k.color : C.faint} />
            </Card>
          </TouchableOpacity>
        );
      })}

      {state.pets.length > 1 ? (
        <>
          <Text style={{ fontWeight: '800', color: C.sub, marginBottom: 8, marginTop: 4 }}>2. For which pet?</Text>
          <PetPicker value={petId} onChange={setPetId} />
        </>
      ) : null}

      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        <Btn title="Take photo" icon="camera" style={{ flex: 1, backgroundColor: K.color }} onPress={() => go(true)} />
        <Btn title="Gallery" icon="images" kind="soft" style={{ flex: 1, marginLeft: 10 }} onPress={() => go(false)} />
      </View>
      <TouchableOpacity onPress={manual} style={{ alignItems: 'center', padding: 14 }}>
        <Text style={{ color: C.primary, fontWeight: '700' }}>or type it in manually</Text>
      </TouchableOpacity>

      <Card style={{ backgroundColor: C.soft }}>
        <Text style={{ fontWeight: '800', color: C.text, marginBottom: 6 }}>📸 Tips for a good scan</Text>
        <Text style={{ color: C.text, lineHeight: 21 }}>
          • Lay the paper flat in good light{'\n'}• Fill the screen, no shadows or glare{'\n'}• One page per photo — add more pages from the gallery{'\n'}• You can review and fix everything before saving
        </Text>
        {!ocrAvailable() ? <Text style={{ color: C.red, marginTop: 8, fontSize: 12 }}>Text reading works in the installed app (APK), not in Expo Go.</Text> : null}
      </Card>
    </Screen>
  );
}
