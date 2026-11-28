import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, TextInput, useWindowDimensions, KeyboardAvoidingView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, Card, Btn, Badge } from '../components';
import { useStore } from '../store';
import { useNav } from '../nav';
import { PRO_FEATURES, PRICES, purchasePro, restorePro, isPro } from '../pro';
import { C } from '../theme';

// ---------------- Paywall ----------------
export function PaywallScreen({ params = {} }) {
  const store = useStore();
  const nav = useNav();
  const [plan, setPlan] = useState('yearly');
  const pro = isPro(store.state);
  const buy = async () => {
    try {
      await purchasePro(store, plan);
    } catch (e) {
      Alert.alert('Coming soon', 'Pawfolio Pro will be available when the app launches on Google Play.');
    }
  };
  const plans = [
    { key: 'monthly', label: 'Monthly', price: PRICES.monthly },
    { key: 'yearly', label: 'Yearly', price: PRICES.yearly, tag: 'Best value' },
    { key: 'lifetime', label: 'Lifetime', price: PRICES.lifetime },
  ];
  return (
    <Screen title="" footer={pro ? null : <Btn title="Start Pawfolio Pro" icon="star" onPress={buy} />}>
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <View style={{ width: 88, height: 88, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="star" size={44} color="#fff" />
        </View>
        <Text style={{ fontSize: 26, fontWeight: '800', color: C.text, marginTop: 12 }}>Pawfolio Pro</Text>
        <Text style={{ color: C.sub, marginTop: 4, textAlign: 'center' }}>{params.reason || 'Everything your pets need, without limits.'}</Text>
        {pro ? <Badge text="You’re Pro — thank you! 🧡" color={C.green} /> : null}
      </View>
      <Card>
        {PRO_FEATURES.map((f) => (
          <View key={f.title} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={f.icon} size={20} color={C.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontWeight: '800', color: C.text }}>{f.title}</Text>
              <Text style={{ color: C.sub, fontSize: 13 }}>{f.sub}</Text>
            </View>
          </View>
        ))}
      </Card>
      {!pro ? plans.map((p) => (
        <TouchableOpacity key={p.key} onPress={() => setPlan(p.key)} activeOpacity={0.85}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: plan === p.key ? C.primary : 'transparent' }}>
            <Ionicons name={plan === p.key ? 'radio-button-on' : 'radio-button-off'} size={22} color={plan === p.key ? C.primary : C.faint} />
            <Text style={{ flex: 1, marginLeft: 10, fontWeight: '800', fontSize: 16, color: C.text }}>{p.label}</Text>
            {p.tag ? <Badge text={p.tag} color={C.green} /> : null}
            <Text style={{ marginLeft: 8, fontWeight: '800', color: C.text }}>{p.price}</Text>
          </Card>
        </TouchableOpacity>
      )) : null}
      {!pro ? (
        <TouchableOpacity onPress={async () => { try { await restorePro(store); } catch (e) { Alert.alert('Nothing to restore yet'); } }} style={{ alignItems: 'center', padding: 8 }}>
          <Text style={{ color: C.sub, fontWeight: '700' }}>Restore purchase</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={{ color: C.faint, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
        All your records stay free to view, edit and back up — always. Cancel anytime in Google Play.
      </Text>
    </Screen>
  );
}

// ---------------- Onboarding ----------------
const SLIDES = [
  { emoji: '🐾', title: 'Your pet’s whole life, in one app', text: 'Vaccines, meds, vet visits, weight and daily care — all organized for every pet.', color: C.primary },
  { emoji: '📸', title: 'Snap it, we file it', text: 'Scan vet cards, lab results and prescriptions. We fill in the details and explain them in plain words.', color: C.blue },
  { emoji: '⏰', title: 'Never miss a shot again', text: 'Get reminders before vaccines, deworming and meds are due. Works offline, private to your phone.', color: C.green },
];

export function Onboarding() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const [name, setName] = useState('');
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  const finish = () => store.updateSettings({ onboarded: true, ownerName: name.trim() || store.state.settings.ownerName });
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: s.color }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20, paddingHorizontal: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        {!last ? <TouchableOpacity onPress={finish}><Text style={{ color: '#ffffffcc', fontWeight: '700' }}>Skip</Text></TouchableOpacity> : <View style={{ height: 18 }} />}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: width * 0.55, height: width * 0.55, borderRadius: width * 0.275, backgroundColor: '#ffffff26', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: width * 0.4, height: width * 0.4, borderRadius: width * 0.2, backgroundColor: '#ffffff33', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: width * 0.18 }}>{s.emoji}</Text>
          </View>
        </View>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 36 }}>{s.title}</Text>
        <Text style={{ color: '#ffffffdd', fontSize: 16, textAlign: 'center', marginTop: 12, lineHeight: 23 }}>{s.text}</Text>
        {last ? (
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="What should we call you?"
            placeholderTextColor="#ffffffaa"
            style={{ marginTop: 24, width: '100%', borderRadius: 14, backgroundColor: '#ffffff2e', color: '#fff', padding: 14, fontSize: 16, textAlign: 'center' }}
          />
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
        {SLIDES.map((_, j) => <View key={j} style={{ width: j === i ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: j === i ? '#fff' : '#ffffff66', marginHorizontal: 4 }} />)}
      </View>
      <TouchableOpacity onPress={() => (last ? finish() : setI(i + 1))} activeOpacity={0.9} style={{ backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, alignItems: 'center' }}>
        <Text style={{ color: s.color, fontWeight: '800', fontSize: 17 }}>{last ? 'Let’s go!' : 'Next'}</Text>
      </TouchableOpacity>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
