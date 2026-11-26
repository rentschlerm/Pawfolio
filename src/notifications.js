import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { parseISO, addDays, daysUntil, fmtDate } from './utils';
import { DAILY_FREQS } from './schemas';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CH = 'reminders';
const T = Notifications.SchedulableTriggerInputTypes;

export async function initNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CH, {
        name: 'Pet reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      });
    }
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') await Notifications.requestPermissionsAsync();
  } catch (e) {}
}

export async function cancelIds(ids) {
  for (const id of ids || []) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch (e) {}
  }
}
export async function cancelAll() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {}
}

async function at(dateISO, h, m, title, body) {
  const d = parseISO(dateISO);
  if (!d) return null;
  d.setHours(h, m || 0, 0, 0);
  if (d.getTime() <= Date.now() + 5000) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: T.DATE, date: d, channelId: CH },
  });
}
function daily(h, m, title, body) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: T.DAILY, hour: h, minute: m, channelId: CH },
  });
}
function weekly(weekday, h, m, title, body) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: T.WEEKLY, weekday, hour: h, minute: m, channelId: CH },
  });
}

export const parseTimes = (s) =>
  (s || '')
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map((t) => {
      const [h, m] = t.split(':').map(Number);
      if (!(h >= 0 && h < 24)) return null;
      return { h, m: m >= 0 && m < 60 ? m : 0 };
    })
    .filter(Boolean);

export async function testNotification() {
  await Notifications.scheduleNotificationAsync({
    content: { title: '🐾 Pawfolio', body: 'Reminders are working!' },
    trigger: { type: T.TIME_INTERVAL, seconds: 3, channelId: CH },
  });
}

// Returns the list of scheduled notification ids for a record.
export async function scheduleFor(col, r, petName, hour = 9) {
  const ids = [];
  const add = async (p) => {
    try {
      const id = await p;
      if (id) ids.push(id);
    } catch (e) {}
  };
  const who = petName ? `${petName} · ` : '';

  if (col === 'vaccines' && r.nextDue && r.remind !== false && !r.completed) {
    const body = `${r.name} is due ${fmtDate(r.nextDue)}. Book your vet visit.`;
    await add(at(addDays(r.nextDue, -7), hour, 0, `💉 ${who}Vaccine due next week`, body));
    await add(at(addDays(r.nextDue, -1), hour, 0, `💉 ${who}Vaccine due tomorrow`, body));
    await add(at(r.nextDue, hour, 0, `💉 ${who}${r.name} due today`, body));
  }

  if (col === 'meds' && r.active !== false && r.remind !== false) {
    const ended = r.endDate && daysUntil(r.endDate) < 0;
    if (!ended) {
      const title = `💊 ${who}${r.name}`;
      const body = `Time for ${r.dose ? r.dose + ' of ' : ''}${r.name}.`;
      if (DAILY_FREQS.includes(r.frequency)) {
        let times = parseTimes(r.times);
        if (!times.length) {
          times = r.frequency === 'Twice daily' ? [{ h: 8, m: 0 }, { h: 20, m: 0 }]
            : r.frequency === 'Three times daily' ? [{ h: 8, m: 0 }, { h: 14, m: 0 }, { h: 20, m: 0 }]
            : [{ h: 8, m: 0 }];
        }
        for (const t of times) await add(daily(t.h, t.m, title, body));
      } else if (r.nextDose && r.frequency !== 'As needed') {
        await add(at(r.nextDose, hour, 0, title, `${r.type || 'Dose'} due today: ${r.name}`));
      }
    }
  }

  if (col === 'visits' && r.followUp) {
    const body = `Follow-up for: ${r.reason || 'vet visit'}${r.clinic ? ' at ' + r.clinic : ''}`;
    await add(at(addDays(r.followUp, -1), hour, 0, `🩺 ${who}Vet follow-up tomorrow`, body));
    await add(at(r.followUp, hour, 0, `🩺 ${who}Vet follow-up today`, body));
  }

  if (col === 'reminders' && !r.done) {
    const t = parseTimes(r.time)[0] || { h: hour, m: 0 };
    const title = `⏰ ${who}${r.title}`;
    const body = r.notes || 'Pawfolio reminder';
    if (r.repeat === 'Daily') await add(daily(t.h, t.m, title, body));
    else if (r.repeat === 'Weekly' && parseISO(r.date)) await add(weekly(parseISO(r.date).getDay() + 1, t.h, t.m, title, body));
    else await add(at(r.date, t.h, t.m, title, body));
  }

  return ids;
}
