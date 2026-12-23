// ─── App Context (100% Local Storage) ─────────────────────────────────────
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as db from '../services/database';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [userProfile, setUserProfile] = useState(null);
  const [activePlan, setActivePlan]   = useState(null);
  const [checkIns, setCheckIns]       = useState([]);
  const [progress, setProgress]       = useState([]);
  const [settings, setSettings]       = useState({});
  const [isLoading, setIsLoading]     = useState(true);

  // ── Boot: load everything from AsyncStorage ────────────────────────────
  const loadLocalData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [profile, plan, prefs] = await Promise.all([
        db.getUserProfile(),
        db.getActivePlan(),
        db.getSettings(),
      ]);
      if (profile) setUserProfile(profile);
      if (plan) {
        setActivePlan(plan);
        const [checkins, prog] = await Promise.all([
          db.getCheckins(plan.id),
          db.getProgress(plan.id),
        ]);
        setCheckIns(checkins);
        setProgress(prog);
      }
      setSettings(prefs);
    } catch (e) {
      console.warn('AppContext load error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadLocalData(); }, []);

  // ── Profile ───────────────────────────────────────────────────────────
  const saveProfile = async (profileData) => {
    const saved = await db.saveUserProfile(profileData);
    setUserProfile(saved);
    return saved;
  };

  const updateProfile = async (updates) => {
    const saved = await db.updateUserProfile(updates);
    setUserProfile(saved);
    return saved;
  };

  // ── Plan ──────────────────────────────────────────────────────────────
  const savePlan = async (plan, problemText, listenerOutput) => {
    const saved = await db.savePlan(plan, problemText, listenerOutput);
    setActivePlan(saved);
    setCheckIns([]);
    setProgress([]);
    return saved;
  };

  const updatePlan = async (updates) => {
    const saved = await db.updateActivePlan(updates);
    if (saved) setActivePlan(saved);
    return saved;
  };

  const clearPlan = async () => {
    await db.clearActivePlan();
    setActivePlan(null);
    setCheckIns([]);
    setProgress([]);
  };

  // ── Check-ins ─────────────────────────────────────────────────────────
  const saveCheckIn = async (checkinData, progressData) => {
    if (!activePlan) throw new Error('No active plan');
    const checkin = await db.saveCheckin(activePlan.id, checkinData);
    setCheckIns(prev => [...prev, checkin]);

    // Refresh plan (dayNumber bumped inside db.saveCheckin)
    const updatedPlan = await db.getActivePlan();
    if (updatedPlan) setActivePlan(updatedPlan);

    // Save progress snapshot if provided
    if (progressData) {
      const prog = await db.saveProgress(activePlan.id, progressData);
      setProgress(prev => [...prev, prog]);
    }

    return checkin;
  };

  // ── Settings ─────────────────────────────────────────────────────────
  const updateSettings = async (newSettings) => {
    const saved = await db.saveSettings(newSettings);
    setSettings(saved);
    return saved;
  };

  // ── Full reset ────────────────────────────────────────────────────────
  const resetAllData = async () => {
    await db.clearAllData();
    setUserProfile(null);
    setActivePlan(null);
    setCheckIns([]);
    setProgress([]);
    setSettings({});
  };

  return (
    <AppContext.Provider value={{
      // State
      userProfile, activePlan, checkIns, progress, settings, isLoading,
      // Actions
      saveProfile, updateProfile,
      savePlan, updatePlan, clearPlan,
      saveCheckIn,
      updateSettings,
      resetAllData,
      loadLocalData,
      // Convenience setters (for screens that need raw state access)
      setUserProfile, setActivePlan,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
