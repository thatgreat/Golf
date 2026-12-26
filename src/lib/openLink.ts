import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

/** Mở video hoặc bài báo trong trình duyệt ngay trong app (iOS/Android), tab mới trên web */
export async function openLink(url: string) {
  if (Platform.OS === 'web') return Linking.openURL(url);
  try {
    await WebBrowser.openBrowserAsync(url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET });
  } catch {
    Linking.openURL(url);
  }
}
