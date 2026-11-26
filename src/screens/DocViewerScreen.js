import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, ScrollView, useWindowDimensions, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Btn, Badge, HeaderBtn, Empty, InfoRow } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { vaultItems } from '../agenda';
import { fileUri, fmtDate } from '../utils';
import { shareFile } from '../media';
import { C } from '../theme';

export default function DocViewerScreen({ params }) {
  const { state } = useStore();
  const store = useStore();
  const nav = useNav();
  const { width, height } = useWindowDimensions();
  const [full, setFull] = useState(null);
  const item = vaultItems(state).find((d) => d.col === params.col && d.id === params.id);
  if (!item) return <Screen title="Document"><Empty title="Document not found" /></Screen>;
  const rec = state[params.col].find((r) => r.id === params.id) || {};
  const pet = store.pet(item.petId);
  const w = width - 32;

  return (
    <Screen
      title={item.title}
      subtitle={[pet && pet.name, item.category].filter(Boolean).join(' · ')}
      right={<HeaderBtn icon="create-outline" onPress={() => nav.push('Form', { col: params.col, id: params.id })} />}
    >
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Badge text={item.category} />
          <Text style={{ marginLeft: 8, color: C.sub }}>{fmtDate(item.date)}</Text>
        </View>
        {rec.notes ? <Text style={{ marginTop: 10, color: C.text, lineHeight: 20 }}>{rec.notes}</Text> : null}
        {params.col === 'visits' ? (
          <View style={{ marginTop: 8 }}>
            <InfoRow label="Clinic" value={rec.clinic} />
            <InfoRow label="Vet" value={rec.vet} />
            <InfoRow label="Diagnosis" value={rec.diagnosis} />
            <InfoRow label="Treatment" value={rec.treatment} />
          </View>
        ) : null}
        {params.col === 'vaccines' ? (
          <View style={{ marginTop: 8 }}>
            <InfoRow label="Given" value={fmtDate(rec.dateGiven)} />
            <InfoRow label="Next due" value={rec.nextDue ? fmtDate(rec.nextDue) : ''} />
            <InfoRow label="Clinic" value={rec.clinic} />
            <InfoRow label="Lot no." value={rec.lot} />
          </View>
        ) : null}
      </Card>

      {item.images.map((f, i) => {
        if (f.kind === 'pdf') {
          return (
            <Card key={f.file || i} onPress={() => shareFile(f)} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="document" size={36} color={C.red} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: '800', color: C.text }} numberOfLines={1}>{f.name || 'PDF document'}</Text>
                <Text style={{ color: C.sub, fontSize: 12 }}>Tap to open or share</Text>
              </View>
              <Ionicons name="open-outline" size={20} color={C.sub} />
            </Card>
          );
        }
        const ratio = f.w && f.h ? f.h / f.w : 0.68;
        return (
          <Card key={f.file || i} style={{ padding: 0, overflow: 'hidden' }}>
            <TouchableOpacity activeOpacity={0.9} onPress={() => setFull(f)}>
              <Image source={{ uri: fileUri(f) }} style={{ width: w, height: Math.min(w * ratio, height * 0.75), backgroundColor: C.soft }} resizeMode="contain" />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10 }}>
              <Text style={{ color: C.sub, fontSize: 12 }}>{`Page ${i + 1} of ${item.images.length} · tap to enlarge`}</Text>
              <Btn small kind="soft" icon="share-outline" title="Share" onPress={() => shareFile(f)} />
            </View>
          </Card>
        );
      })}

      <Modal visible={!!full} transparent animationType="fade" onRequestClose={() => setFull(null)}>
        <StatusBar hidden />
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <ScrollView
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          >
            {full ? <Image source={{ uri: fileUri(full) }} style={{ width, height }} resizeMode="contain" /> : null}
          </ScrollView>
          <TouchableOpacity onPress={() => setFull(null)} style={{ position: 'absolute', top: 40, right: 20, backgroundColor: '#0008', borderRadius: 20, padding: 8 }}>
            <Ionicons name="close" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </Modal>
    </Screen>
  );
}
