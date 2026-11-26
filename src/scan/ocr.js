// On-device text recognition (Google ML Kit on Android, Apple Vision on iOS).
// Free, offline, no per-scan cost. Requires a real build (APK) — not available in Expo Go.
import { fileUri } from '../utils';

let mod = null;
try {
  mod = require('expo-text-extractor');
} catch (e) {
  mod = null;
}

export const ocrAvailable = () => !!(mod && mod.isSupported !== false && mod.extractTextFromImage);

export async function readImages(files) {
  if (!ocrAvailable()) throw new Error('Text scanning needs the installed app (APK). It does not work inside Expo Go.');
  const lines = [];
  for (const f of files) {
    if (f.kind === 'pdf') continue;
    const out = await mod.extractTextFromImage(fileUri(f));
    (out || []).forEach((t) => lines.push(...String(t).split(/\r?\n/)));
  }
  return lines;
}
