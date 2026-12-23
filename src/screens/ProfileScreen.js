// ─── Profile & Settings Screen ────────────────────────────────────────────
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { exportAllData } from '../services/database';

function SettingRow({ icon, label, value, onPress, isSwitch, switchValue, onSwitchChange, danger, hint }) {
  return (
    <TouchableOpacity style={[styles.settingRow, danger && styles.settingRowDanger]} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons name={icon} size={18} color={danger ? COLORS.error : COLORS.gold} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, danger && { color: COLORS.error }]}>{label}</Text>
        {hint ? <Text style={styles.settingHint}>{hint}</Text> : null}
      </View>
      {isSwitch
        ? <Switch value={switchValue} onValueChange={onSwitchChange} thumbColor={switchValue ? COLORS.gold : COLORS.textMuted} trackColor={{ false: '#2C4A63', true: 'rgba(201,168,76,0.4)' }} />
        : value ? <Text style={styles.settingValue}>{value}</Text>
        : onPress ? <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} /> : null
      }
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { userProfile, activePlan, checkIns, settings, updateSettings, resetAllData } = useApp();
  const [notifs, setNotifs] = useState(settings?.notificationsEnabled ?? true);

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const json = JSON.stringify(data, null, 2);
      Alert.alert(
        'Data Export',
        `Your data has been prepared (${Object.keys(data).length} records). In a production build, this would save to your Files app.\n\nData size: ${(json.length / 1024).toFixed(1)} KB`,
        [{ text: 'OK' }]
      );
    } catch {
      Alert.alert('Error', 'Could not export data.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      '⚠️ Reset All Data',
      'This will permanently delete your profile, plan, all check-ins, and progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            navigation.replace('Onboarding');
          }
        }
      ]
    );
  };

  const toggleNotifications = async (val) => {
    setNotifs(val);
    await updateSettings({ notificationsEnabled: val });
  };

  const infoRows = [
    { label: 'Name', value: userProfile?.name || '—' },
    { label: 'Age', value: userProfile?.age || '—' },
    { label: 'Gender', value: userProfile?.gender || '—' },
    { label: 'Diet', value: userProfile?.dietType || '—' },
    { label: 'Lifestyle', value: userProfile?.lifestyle || '—' },
    { label: 'Allergies', value: userProfile?.allergies?.join(', ') || 'None' },
    { label: 'On Medication', value: userProfile?.onMedication ? 'Yes' : 'No' },
  ];

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={{ fontSize: 36 }}>🌿</Text>
            </View>
            <Text style={styles.name}>{userProfile?.name || 'Your Profile'}</Text>
            <Text style={styles.subtitle}>Member since {userProfile?.createdAt ? new Date(userProfile.createdAt).getFullYear() : '—'}</Text>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{activePlan ? activePlan.dayNumber || 1 : 0}</Text>
              <Text style={styles.statLbl}>Current Day</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{checkIns.length}</Text>
              <Text style={styles.statLbl}>Check-ins</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{activePlan ? '✓' : '—'}</Text>
              <Text style={styles.statLbl}>Active Plan</Text>
            </View>
          </View>

          {/* Profile info */}
          <Text style={styles.sectionTitle}>Your Profile</Text>
          <View style={styles.infoCard}>
            {infoRows.map((row, i) => (
              <View key={row.label} style={[styles.infoRow, i < infoRows.length - 1 && styles.infoRowBorder]}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={styles.infoValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          {/* Settings */}
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.card}>
            <SettingRow
              icon="notifications-outline"
              label="Daily Reminders"
              hint="Get nudged to do your check-in"
              isSwitch
              switchValue={notifs}
              onSwitchChange={toggleNotifications}
            />
            <SettingRow
              icon="shield-checkmark-outline"
              label="Privacy"
              hint="All data is stored locally on this device only"
            />
          </View>

          {/* Data */}
          <Text style={styles.sectionTitle}>Data & Storage</Text>
          <View style={styles.card}>
            <SettingRow
              icon="download-outline"
              label="Export My Data"
              hint="Save a backup of all your health data"
              onPress={handleExport}
            />
            <SettingRow
              icon="information-circle-outline"
              label="Storage"
              hint="Your data never leaves your device — 100% local"
            />
          </View>

          {/* About */}
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <SettingRow icon="leaf-outline" label="Plan Your Medicine" value="v1.0.0" />
            <SettingRow icon="medkit-outline" label="Medical Disclaimer" hint="This app provides natural food suggestions only, not medical advice" />
            <SettingRow icon="sparkles-outline" label="Powered by" value="Gemini AI" />
          </View>

          {/* Danger zone */}
          <Text style={[styles.sectionTitle, { color: COLORS.error }]}>Danger Zone</Text>
          <View style={styles.card}>
            <SettingRow
              icon="trash-outline"
              label="Reset All Data"
              hint="Permanently delete everything"
              onPress={handleReset}
              danger
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>🔒 Your health data stays 100% on your device.</Text>
            <Text style={styles.footerText}>No accounts. No cloud. No tracking.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', paddingTop: 32, paddingBottom: 24, paddingHorizontal: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(201,168,76,0.15)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(201,168,76,0.4)', marginBottom: 12 },
  name: { fontSize: 24, fontWeight: '700', color: '#F0EAD6', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#6B8099' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginBottom: 28 },
  statBox: { flex: 1, backgroundColor: '#1E3448', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2C4A63' },
  statNum: { fontSize: 22, fontWeight: '800', color: '#C9A84C' },
  statLbl: { fontSize: 10, color: '#6B8099', marginTop: 4, fontWeight: '600', textAlign: 'center' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6B8099', paddingHorizontal: 24, marginBottom: 10, letterSpacing: 0.5, textTransform: 'uppercase' },
  infoCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63', overflow: 'hidden' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#2C4A63' },
  infoLabel: { fontSize: 13, color: '#6B8099' },
  infoValue: { fontSize: 13, color: '#F0EAD6', fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
  card: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63', overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14, borderBottomWidth: 1, borderBottomColor: '#2C4A63' },
  settingRowDanger: { borderBottomWidth: 0 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(201,168,76,0.1)', alignItems: 'center', justifyContent: 'center' },
  settingIconDanger: { backgroundColor: 'rgba(192,80,74,0.1)' },
  settingLabel: { fontSize: 14, fontWeight: '600', color: '#F0EAD6' },
  settingHint: { fontSize: 11, color: '#6B8099', marginTop: 2 },
  settingValue: { fontSize: 13, color: '#6B8099' },
  footer: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16, gap: 4 },
  footerText: { fontSize: 12, color: '#6B8099', textAlign: 'center' },
});
