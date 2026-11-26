import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { saveFile, fileUri } from './utils';

const extOf = (uri, fallback) => {
  const e = (uri.split('?')[0].split('.').pop() || '').toLowerCase();
  return e && e.length <= 4 ? e : fallback;
};

export async function pickImages({ camera = false, multiple = true } = {}) {
  try {
    if (camera) {
      const p = await ImagePicker.requestCameraPermissionsAsync();
      if (!p.granted) {
        Alert.alert('Camera blocked', 'Allow camera access in your phone settings to scan vet cards.');
        return [];
      }
    }
    const opts = { mediaTypes: ['images'], quality: 0.8, allowsMultipleSelection: !camera && multiple };
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled) return [];
    const out = [];
    for (const a of res.assets) {
      const file = await saveFile(a.uri, extOf(a.uri, 'jpg'));
      out.push({ file, kind: 'image', w: a.width, h: a.height });
    }
    return out;
  } catch (e) {
    Alert.alert('Could not add photo', String(e.message || e));
    return [];
  }
}

export async function pickFiles() {
  try {
    const r = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/*'],
      copyToCacheDirectory: true,
      multiple: true,
    });
    if (r.canceled) return [];
    const out = [];
    for (const a of r.assets) {
      const isPdf = (a.mimeType || '').includes('pdf') || /\.pdf$/i.test(a.name || '');
      const file = await saveFile(a.uri, isPdf ? 'pdf' : extOf(a.name || a.uri, 'jpg'));
      out.push({ file, kind: isPdf ? 'pdf' : 'image', name: a.name });
    }
    return out;
  } catch (e) {
    Alert.alert('Could not add file', String(e.message || e));
    return [];
  }
}

export function choosePhotoSource(onPicked, { multiple = true, files = false } = {}) {
  const buttons = [
    { text: 'Camera', onPress: async () => onPicked(await pickImages({ camera: true })) },
    { text: 'Gallery', onPress: async () => onPicked(await pickImages({ multiple })) },
  ];
  if (files) buttons.push({ text: 'PDF / File', onPress: async () => onPicked(await pickFiles()) });
  buttons.push({ text: 'Cancel', style: 'cancel' });
  Alert.alert('Add from', undefined, buttons);
}

export async function shareFile(f) {
  try {
    if (!(await Sharing.isAvailableAsync())) return Alert.alert('Sharing not available on this device');
    await Sharing.shareAsync(fileUri(f), f.kind === 'pdf' ? { mimeType: 'application/pdf' } : undefined);
  } catch (e) {
    Alert.alert('Could not share', String(e.message || e));
  }
}
