import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, BackHandler, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StoreProvider, useStore } from './src/store';
import { NavCtx } from './src/nav';
import { C } from './src/theme';
import { uid } from './src/utils';

import HomeScreen from './src/screens/HomeScreen';
import PetsScreen from './src/screens/PetsScreen';
import VaultScreen from './src/screens/VaultScreen';
import CareScreen from './src/screens/CareScreen';
import MoreScreen from './src/screens/MoreScreen';
import PetDetailScreen from './src/screens/PetDetailScreen';
import FormScreen from './src/screens/FormScreen';
import DocViewerScreen from './src/screens/DocViewerScreen';
import UpcomingScreen from './src/screens/UpcomingScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { EmergencyScreen, ToxicScreen, ContactsScreen, GuidesScreen } from './src/screens/InfoScreens';
import ScanScreen from './src/screens/ScanScreen';
import { LabReviewScreen, LabReportScreen } from './src/screens/LabScreens';
import { RxReviewScreen, VetCardReviewScreen, MedGuideScreen } from './src/screens/RxScreens';
import { PaywallScreen, Onboarding } from './src/screens/GrowthScreens';

const TABS = [
  { key: 'Home', icon: 'home', comp: HomeScreen },
  { key: 'Vault', icon: 'folder', comp: VaultScreen },
  { key: 'Scan', icon: 'scan', center: true },
  { key: 'Care', icon: 'heart', comp: CareScreen },
  { key: 'More', icon: 'grid', comp: MoreScreen },
];

const SCREENS = {
  Pets: PetsScreen,
  Scan: ScanScreen,
  LabReview: LabReviewScreen,
  Lab: LabReportScreen,
  RxReview: RxReviewScreen,
  VetCardReview: VetCardReviewScreen,
  MedGuide: MedGuideScreen,
  Paywall: PaywallScreen,
  Pet: PetDetailScreen,
  Form: FormScreen,
  Doc: DocViewerScreen,
  Upcoming: UpcomingScreen,
  Expenses: ExpensesScreen,
  Settings: SettingsScreen,
  Emergency: EmergencyScreen,
  Toxic: ToxicScreen,
  Contacts: ContactsScreen,
  Guides: GuidesScreen,
};

function TabBar({ tab, setTab, onScan }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, paddingBottom: insets.bottom + 4, paddingTop: 6 }}>
      {TABS.map((t) => {
        if (t.center) {
          return (
            <TouchableOpacity key={t.key} onPress={onScan} activeOpacity={0.85} style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ marginTop: -28, width: 62, height: 62, borderRadius: 31, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: C.bg, shadowColor: C.primary, shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
                <Ionicons name="scan" size={28} color="#fff" />
              </View>
              <Text style={{ fontSize: 11, marginTop: 2, fontWeight: '800', color: C.primary }}>Scan</Text>
            </TouchableOpacity>
          );
        }
        const active = tab === t.key;
        return (
          <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <Ionicons name={active ? t.icon : `${t.icon}-outline`} size={24} color={active ? C.primary : C.faint} />
            <Text style={{ fontSize: 11, marginTop: 2, fontWeight: active ? '800' : '600', color: active ? C.primary : C.faint }}>{t.key}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function Root() {
  const store = useStore();
  const [stack, setStack] = useState([]);
  const [tab, setTab] = useState('Home');

  const nav = useMemo(() => ({
    push: (name, params = {}) => setStack((s) => [...s, { name, params, key: uid() }]),
    pop: () => setStack((s) => s.slice(0, -1)),
    replace: (name, params = {}) => setStack((s) => [...s.slice(0, -1), { name, params, key: uid() }]),
    popToTop: () => setStack([]),
    goTab: (t) => { setStack([]); setTab(t); },
  }), []);

  const onBack = useCallback(() => {
    if (stack.length) { nav.pop(); return true; }
    if (tab !== 'Home') { setTab('Home'); return true; }
    return false;
  }, [stack.length, tab, nav]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack]);

  if (!store) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <Text style={{ fontSize: 56 }}>🐾</Text>
        <Text style={{ fontSize: 24, fontWeight: '800', color: C.text, marginTop: 8 }}>Pawfolio</Text>
        <ActivityIndicator color={C.primary} style={{ marginTop: 16 }} />
      </View>
    );
  }

  if (!store.state.settings.onboarded) return <Onboarding />;

  const top = stack[stack.length - 1];
  const TabComp = TABS.find((t) => t.key === tab).comp;
  const Comp = top ? SCREENS[top.name] : null;

  return (
    <NavCtx.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {Comp ? <Comp key={top.key} params={top.params} /> : (
          <>
            <View style={{ flex: 1 }}><TabComp key={tab} /></View>
            <TabBar tab={tab} setTab={setTab} onScan={() => nav.push('Scan')} />
          </>
        )}
      </View>
    </NavCtx.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
