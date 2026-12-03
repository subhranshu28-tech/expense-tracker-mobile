import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'expense-tracker.transactions.v1';

let memoryFallback = [];

/**
 * AsyncStorage is the normal persistence layer in Expo. In constrained
 * environments (tests, web previews without a polyfill, or a broken storage
 * bridge) we degrade to an in-memory fallback instead of crashing the UI.
 */
function canUseAsyncStorage() {
  return (
    AsyncStorage &&
    typeof AsyncStorage.getItem === 'function' &&
    typeof AsyncStorage.setItem === 'function'
  );
}

export async function loadTransactions() {
  if (!canUseAsyncStorage()) return [...memoryFallback];
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [...memoryFallback];
  }
}

export async function saveTransactions(transactions) {
  const safe = Array.isArray(transactions) ? transactions : [];
  memoryFallback = [...safe];
  if (!canUseAsyncStorage()) return;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // Keep the in-memory fallback; the UI remains usable for this session.
  }
}

export async function clearTransactions() {
  memoryFallback = [];
  if (!canUseAsyncStorage()) return;
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage bridge failures; the in-memory state is already cleared.
  }
}
