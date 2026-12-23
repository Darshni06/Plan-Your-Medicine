// ─── Local Database Service ────────────────────────────────────────────────
// 100% offline — no Firebase, no internet required for storage.
// Uses AsyncStorage (device-local key-value store).

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER_PROFILE: 'pym_user_profile',
  ACTIVE_PLAN:  'pym_active_plan',
  ALL_PLANS:    'pym_all_plans',
  CHECKINS:     'pym_checkins',
  PROGRESS:     'pym_progress',
  MARKETPLACE:  'pym_marketplace',
  SETTINGS:     'pym_settings',
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function nowISO() { return new Date().toISOString(); }

async function getJSON(key) {
  try { const raw = await AsyncStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}
async function setJSON(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// USER PROFILE
export async function saveUserProfile(profile) {
  const stored = { ...profile, id: profile.id || generateId(), createdAt: profile.createdAt || nowISO(), updatedAt: nowISO() };
  await setJSON(KEYS.USER_PROFILE, stored);
  return stored;
}
export async function getUserProfile() { return getJSON(KEYS.USER_PROFILE); }
export async function updateUserProfile(updates) {
  const existing = await getUserProfile() || {};
  const merged = { ...existing, ...updates, updatedAt: nowISO() };
  await setJSON(KEYS.USER_PROFILE, merged);
  return merged;
}

// PLANS
export async function savePlan(plan, problemText, listenerOutput) {
  const planId = generateId();
  const stored = { ...plan, id: planId, problemText, listenerOutput, status: 'active', dayNumber: 1, startDate: nowISO(), createdAt: nowISO(), updatedAt: nowISO() };
  await setJSON(KEYS.ACTIVE_PLAN, stored);
  const allPlans = (await getJSON(KEYS.ALL_PLANS)) || [];
  allPlans.unshift({ id: planId, planTitle: plan.planTitle, startDate: stored.startDate, status: 'active' });
  await setJSON(KEYS.ALL_PLANS, allPlans);
  return stored;
}
export async function getActivePlan() { return getJSON(KEYS.ACTIVE_PLAN); }
export async function updateActivePlan(updates) {
  const plan = await getActivePlan();
  if (!plan) return null;
  const updated = { ...plan, ...updates, updatedAt: nowISO() };
  await setJSON(KEYS.ACTIVE_PLAN, updated);
  return updated;
}
export async function clearActivePlan() {
  const plan = await getActivePlan();
  if (plan) {
    await AsyncStorage.removeItem(`${KEYS.CHECKINS}_${plan.id}`);
    await AsyncStorage.removeItem(`${KEYS.PROGRESS}_${plan.id}`);
    await AsyncStorage.removeItem(`${KEYS.MARKETPLACE}_${plan.id}`);
    const allPlans = (await getJSON(KEYS.ALL_PLANS)) || [];
    await setJSON(KEYS.ALL_PLANS, allPlans.filter(p => p.id !== plan.id));
  }
  await AsyncStorage.removeItem(KEYS.ACTIVE_PLAN);
}
export async function getPlanHistory() { return (await getJSON(KEYS.ALL_PLANS)) || []; }

// CHECK-INS
export async function saveCheckin(planId, checkin) {
  const key = `${KEYS.CHECKINS}_${planId}`;
  const all = (await getJSON(key)) || [];
  const stored = { ...checkin, id: generateId(), planId, createdAt: nowISO() };
  all.push(stored);
  await setJSON(key, all);
  const plan = await getActivePlan();
  if (plan && plan.id === planId) {
    await updateActivePlan({ dayNumber: (plan.dayNumber || 1) + 1, lastCheckIn: stored.createdAt });
  }
  return stored;
}
export async function getCheckins(planId) { return (await getJSON(`${KEYS.CHECKINS}_${planId}`)) || []; }

// PROGRESS
export async function saveProgress(planId, progressData) {
  const key = `${KEYS.PROGRESS}_${planId}`;
  const all = (await getJSON(key)) || [];
  const stored = { ...progressData, id: generateId(), planId, createdAt: nowISO() };
  all.push(stored);
  await setJSON(key, all);
  return stored;
}
export async function getProgress(planId) { return (await getJSON(`${KEYS.PROGRESS}_${planId}`)) || []; }

// MARKETPLACE CACHE
export async function saveMarketplaceData(planId, data) {
  await setJSON(`${KEYS.MARKETPLACE}_${planId}`, { ...data, cachedAt: nowISO() });
}
export async function getMarketplaceData(planId) { return getJSON(`${KEYS.MARKETPLACE}_${planId}`); }

// SETTINGS
export async function getSettings() {
  return (await getJSON(KEYS.SETTINGS)) || { notificationsEnabled: true, reminderTime: '08:00' };
}
export async function saveSettings(settings) {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await setJSON(KEYS.SETTINGS, updated);
  return updated;
}

// RESET & EXPORT
export async function clearAllData() {
  const allKeys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(allKeys.filter(k => k.startsWith('pym_')));
}
export async function exportAllData() {
  const allKeys = await AsyncStorage.getAllKeys();
  const pymKeys = allKeys.filter(k => k.startsWith('pym_'));
  const pairs = await AsyncStorage.multiGet(pymKeys);
  const data = {};
  pairs.forEach(([k, v]) => { data[k] = JSON.parse(v || 'null'); });
  return data;
}
