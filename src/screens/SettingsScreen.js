import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Screen, Card, SectionTitle, TextField, SelectField, Btn } from '../components';
import { useStore, COLS } from '../store';
import { testNotification, initNotifications } from '../notifications';
import { FILES_DIR, ensureDir, filesOf, today } from '../utils';
import { isPro, scansLeft, FREE_LIMITS } from '../pro';
import { SwitchField } from '../components';
import { useNav } from '../nav';
import { C } from '../theme';

const HOURS = [6, 7, 8, 9, 10, 12, 18, 20].map((h) => ({ value: h, label: `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}` }));

export default function SettingsScreen() {
  const store = useStore();
  const { state } = store;
  const [name, setName] = useState(state.settings.ownerName);
  const [phone, setPhone] = useState(state.settings.ownerPhone);
  const [busy, setBusy] = useState('');
  const nav = useNav();

  const exportBackup = async () => {
    setBusy('export');
    try {
      const files = {};
      for (const col of COLS) {
        for (const r of state[col]) {
          for (const f of filesOf(r)) {
            try {
              files[f.file] = await FileSystem.readAsStringAsync(FILES_DIR + f.file, { encoding: FileSystem.EncodingType.Base64 });
            } catch (e) {}
          }
        }
      }
      const data = { app: 'pawfolio', version: 1, exportedAt: new Date().toISOString(), state, files };
      const uri = FileSystem.cacheDirectory + `pawfolio-backup-${today()}.json`;
      await FileSystem.writeAsStringAsync(uri, JSON.stringify(data));
      await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'Save your Pawfolio backup' });
    } catch (e) {
      Alert.alert('Backup failed', String(e.message || e));
    } finally {
      setBusy('');
    }
  };

  const importBackup = async () => {
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
      if (r.canceled) return;
      setBusy('import');
      const raw = await FileSystem.readAsStringAsync(r.assets[0].uri);
      const data = JSON.parse(raw);
      if (data.app !== 'pawfolio' || !data.state) throw new Error('This is not a Pawfolio backup file.');
      Alert.alert('Restore backup?', `From ${data.exportedAt ? data.exportedAt.slice(0, 10) : 'unknown date'}. This REPLACES everything currently in the app.`, [
        { text: 'Cancel', style: 'cancel', onPress: () => setBusy('') },
        {
          text: 'Restore', style: 'destructive',
          onPress: async () => {
            try {
              await ensureDir();
              for (const [file, b64] of Object.entries(data.files || {})) {
                await FileSystem.writeAsStringAsync(FILES_DIR + file, b64, { encoding: FileSystem.EncodingType.Base64 });
              }
              await store.replaceAll(data.state);
              setName(data.state.settings ? data.state.settings.ownerName : '');
              setPhone(data.state.settings ? data.state.settings.ownerPhone : '');
              Alert.alert('Restored 🎉', 'Your pets and documents are back.');
            } catch (e) {
              Alert.alert('Restore failed', String(e.message || e));
            } finally {
              setBusy('');
            }
          },
        },
      ]);
    } catch (e) {
      setBusy('');
      Alert.alert('Could not read backup', String(e.message || e));
    }
  };

  const wipe = () =>
    Alert.alert('Erase everything?', 'All pets, records, documents and reminders will be deleted from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Erase', style: 'destructive', onPress: () => store.wipe() },
    ]);

  const counts = COLS.filter((c) => c !== 'logs').map((c) => `${state[c].length} ${c}`).join(' · ');

  return (
    <Screen title="Settings & backup">
      <Card>
        <SectionTitle>Owner info</SectionTitle>
        <Text style={{ color: C.sub, marginBottom: 10 }}>Shown on the Pet ID and lost-pet alert.</Text>
        <TextField label="Your name" value={name} onChange={setName} />
        <TextField label="Phone" value={phone} onChange={setPhone} keyboard="phone-pad" />
        <Btn title="Save" small onPress={() => { store.updateSettings({ ownerName: name.trim(), ownerPhone: phone.trim() }); Alert.alert('Saved'); }} />
      </Card>

      <Card>
        <SectionTitle>Reminders</SectionTitle>
        <SelectField label="Send due-date reminders at" value={state.settings.reminderHour} options={HOURS} onChange={(h) => store.updateSettings({ reminderHour: h })} />
        <View style={{ flexDirection: 'row' }}>
          <Btn small kind="soft" icon="notifications" title="Send test" onPress={async () => { await initNotifications(); await testNotification(); }} />
          <Btn small kind="soft" icon="refresh" title="Re-sync all" style={{ marginLeft: 8 }} onPress={async () => { await store.rescheduleAll(); Alert.alert('Reminders re-synced'); }} />
        </View>
        <Text style={{ color: C.faint, fontSize: 12, marginTop: 8 }}>Vaccines remind you 7 days before, 1 day before and on the due date.</Text>
      </Card>

      <Card>
        <SectionTitle>Backup</SectionTitle>
        <Text style={{ color: C.sub, marginBottom: 10, lineHeight: 20 }}>
          Everything is stored only on this phone. Export a backup (includes all vet card photos) to Google Drive, Messenger or email before changing phones.
        </Text>
        <Btn title={busy === 'export' ? 'Preparing…' : 'Export backup'} icon="cloud-upload" onPress={exportBackup} disabled={!!busy} />
        <View style={{ height: 8 }} />
        <Btn title={busy === 'import' ? 'Restoring…' : 'Restore from backup'} icon="cloud-download" kind="soft" onPress={importBackup} disabled={!!busy} />
        <Text style={{ color: C.faint, fontSize: 12, marginTop: 8 }}>{counts}</Text>
      </Card>

      <Card>
        <SectionTitle>Pawfolio Pro</SectionTitle>
        <Text style={{ color: C.sub, marginBottom: 10 }}>
          {isPro(state) ? 'Pro is active — unlimited pets and scans.' : `Free plan: ${FREE_LIMITS.pets} pets, ${scansLeft(state)} of ${FREE_LIMITS.scansPerMonth} smart scans left this month.`}
        </Text>
        <Btn title="See Pro plans" icon="star" kind="soft" small onPress={() => nav.push('Paywall')} />
        <View style={{ height: 10 }} />
        <SwitchField label="Unlock Pro (testing only — remove before release)" value={!!state.settings.pro} onChange={(v) => store.updateSettings({ pro: v })} />
      </Card>

      <Card>
        <SectionTitle>Danger zone</SectionTitle>
        <Btn title="Erase all data" icon="trash" kind="danger" onPress={wipe} />
      </Card>
      <Text style={{ textAlign: 'center', color: C.faint, fontSize: 12 }}>Pawfolio v1.0 · Made with 🧡 for pets</Text>
    </Screen>
  );
}
