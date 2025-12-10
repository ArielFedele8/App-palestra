// storage/auth.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export type User = {
  id: string;
  email: string;
  password: string; // solo demo, in produzione va hashata
  role: 'coach' | 'client';
};

export type ClientProfile = {
  id: string;
  email: string;
  name: string;
  coachId: string;
  userId?: string;
};

export type CurrentUser = {
  userId: string;
  email: string;
  role: 'coach' | 'client';
};

const USERS_KEY = 'users';
const CLIENTS_KEY = 'client_profiles';
const CURRENT_USER_KEY = 'current_user';

// ---- USERS ----
export async function getUsers(): Promise<User[]> {
  const stored = await AsyncStorage.getItem(USERS_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
}

export async function saveUsers(users: User[]) {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ---- CLIENT PROFILES ----
export async function getClientProfiles(): Promise<ClientProfile[]> {
  const stored = await AsyncStorage.getItem(CLIENTS_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
}

export async function saveClientProfiles(clients: ClientProfile[]) {
  await AsyncStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

// ---- CURRENT USER ----
export async function setCurrentUser(user: CurrentUser | null) {
  if (!user) {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  } else {
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const stored = await AsyncStorage.getItem(CURRENT_USER_KEY);
  if (!stored) return null;
  return JSON.parse(stored);
}
