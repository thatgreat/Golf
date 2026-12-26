// Hai enum quyền và kênh có thật trong thư viện, nhưng luật import/namespace không đọc được cách export của chúng
/* eslint import/namespace: off */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import type { NewsItem, Tournament } from '../content/live';
import { isQuiet, pickNews, reminders } from './alertRules';
import { alertsOff, type AlertSettings, type SaveResult } from './alertSettings';
import { fetchLive, type LiveData } from './liveData';
import { openLink } from './openLink';

const TASK = 'golf-louis-news-check';
const SETTINGS_KEY = 'golf-louis/alerts/v1';
const SEEN_KEY = 'golf-louis/alerts-seen/v1';
const INTERVAL_MIN = 180;
const CHANNEL = 'golf';

export const alertsSupported = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const read = async <T,>(key: string, fallback: T): Promise<T> => {
  try {
    const s = await AsyncStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
};
const markSeen = (items: NewsItem[]) => AsyncStorage.setItem(SEEN_KEY, JSON.stringify(items.map((i) => i.id)));
export const getAlertSettings = () => read<AlertSettings>(SETTINGS_KEY, alertsOff);

const allowed = (p: Notifications.NotificationPermissionsStatus) => p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

async function syncReminders(tournaments: Tournament[], on: boolean) {
  const wanted = on ? reminders(tournaments, new Date()) : [];
  const keep = new Set(wanted.map((r) => r.id));
  for (const n of await Notifications.getAllScheduledNotificationsAsync())
    if (n.identifier.startsWith('tour-') && !keep.has(n.identifier)) await Notifications.cancelScheduledNotificationAsync(n.identifier);
  // Trùng identifier thì lời nhắc cũ được thay, nên đổi ngày giải không tạo hai lời nhắc
  for (const r of wanted)
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body, data: { screen: 'tournaments' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL },
    });
}

// Các lần cập nhật chạy lần lượt, tránh tắt rồi mà lần trước còn đặt lại lời nhắc
let queue: Promise<unknown> = Promise.resolve();
const enqueue = <T,>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job, job);
  queue = run.catch(() => {});
  return run;
};

TaskManager.defineTask(TASK, () =>
  enqueue(async () => {
    try {
      const settings = await getAlertSettings();
      const { news, tournaments } = await fetchLive();
      if (tournaments) await syncReminders(tournaments.tournaments, settings.tournaments);
      const now = new Date();
      if (news && settings.news && !isQuiet(now) && AppState.currentState !== 'active') {
        const pick = pickNews(news.items, await read<string[]>(SEEN_KEY, []), now);
        if (pick) {
          await Notifications.scheduleNotificationAsync({
            identifier: 'news',
            content: {
              title: pick.item.title,
              body: pick.others ? `${pick.item.source} · và ${pick.others} tin mới khác` : pick.item.source,
              data: { link: pick.item.url },
            },
            trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
          });
          await markSeen(news.items);
        }
      }
      return news || tournaments ? BackgroundTask.BackgroundTaskResult.Success : BackgroundTask.BackgroundTaskResult.Failed;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  }),
);

/** Lưu lựa chọn. 'restricted': đã bật nhưng máy đang chặn kiểm tra tin chạy nền */
export const saveAlertSettings = (next: AlertSettings, data: LiveData): Promise<SaveResult> =>
  enqueue(async () => {
    const on = next.news || next.tournaments;
    if (on) {
      // Android 13+ chỉ hiện hộp xin quyền khi đã có kênh thông báo
      if (Platform.OS === 'android')
        await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Tin và giải golf', importance: Notifications.AndroidImportance.DEFAULT });
      if (!allowed(await Notifications.getPermissionsAsync()) && !allowed(await Notifications.requestPermissionsAsync())) return 'denied';
    }
    const prev = await getAlertSettings();
    if (next.news && !prev.news) await markSeen(data.news.items);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    await syncReminders(data.tournaments.tournaments, next.tournaments);

    const registered = await TaskManager.isTaskRegisteredAsync(TASK);
    if (!on) {
      if (registered) await BackgroundTask.unregisterTaskAsync(TASK);
      return 'ok';
    }
    if ((await BackgroundTask.getStatusAsync()) === BackgroundTask.BackgroundTaskStatus.Restricted) return 'restricted';
    if (!registered) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: INTERVAL_MIN });
    return 'ok';
  });

/** Gọi mỗi khi app có dữ liệu mới lúc đang mở */
export function onLiveData(data: LiveData) {
  enqueue(async () => {
    const s = await getAlertSettings();
    if (s.news && AppState.currentState === 'active') await markSeen(data.news.items);
    if (s.tournaments) await syncReminders(data.tournaments.tournaments, true);
  }).catch(() => {});
}

/** Bấm thông báo: tin mở bài gốc, lời nhắc giải mở lịch giải */
export function useAlertTaps() {
  useEffect(() => {
    const open = (r: Notifications.NotificationResponse) => {
      const { link, screen } = r.notification.request.content.data ?? {};
      if (screen === 'tournaments') router.push('/tournaments');
      else if (typeof link === 'string' && link.startsWith('https://')) openLink(link);
      Notifications.clearLastNotificationResponse();
    };
    const first = Notifications.getLastNotificationResponse();
    if (first) open(first);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, []);
}
