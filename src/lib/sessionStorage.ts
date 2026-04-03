import AsyncStorage from '@react-native-async-storage/async-storage';

import {StoredSession} from '../types';

const SESSION_KEY = 'kepler.jellyfin.session';

export async function loadStoredSession(): Promise<StoredSession | null> {
  const rawValue = await AsyncStorage.getItem(SESSION_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as StoredSession;
  } catch {
    await AsyncStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export async function saveStoredSession(session: StoredSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearStoredSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}
