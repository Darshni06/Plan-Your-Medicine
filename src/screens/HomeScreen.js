import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

export default function HomeScreen({ navigation }) {
  const { userProfile, activePlan, checkIns } = useApp();
  const today = format(new Date(), 'EEEE, MMMM d');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const latestCheckIn = checkIns[checkIns.length - 1];
  const progressPercent = activePlan ? Math.min(Math.round((checkIns.length / 30) * 100), 100) : 0;

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting},</Text>
              <Text style={styles.name}>{userProfile?.name || 'Friend'} 👋</Text>
              <Text style={styles.date}>{today}</Text>
            </View>
            <View style={styles.avatarCircle}>
              <Text style={{ fontSize: 28 }}>🌿</Text>
            </View>
          </View>

          {/* Hero - Tell your problem */}
          <TouchableOpacity onPress={() => navigation.navigate('Chat')} activeOpacity={0.9}>
            <LinearGradient colors={[COLORS.gold, COLORS.goldMuted]} style={styles.heroCard}>
              <View style={styles.heroContent}>
                <View>
                  <Text style={styles.heroLabel}>START YOUR JOURNEY</Text>
                  <Text style={styles.heroTitle}>Tell me what's{'\n'}bothering you</Text>
                  <Text style={styles.heroSub}>Describe your health problem freely — our AI will create your personal natural remedy plan</Text>
                </View>
                <View style={styles.heroIcon}>
                  <Ionicons name="chatbubble-ellipses" size={32} color={COLORS.navyDeep} />
                </View>
              </View>
              <View style={styles.heroArrow}>
                <Ionicons name="arrow-forward" size={20} color={COLORS.navyDeep} />
                <Text style={styles.heroArrowText}>Start talking</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Active Plan Card */}
          {activePlan ? (
            <TouchableOpacity style={styles.planCard} onPress={() => navigation.navigate('Plan')} activeOpacity={0.85}>
              <View style={styles.planCardHeader}>
                <View style={styles.planBadge}><Text style={styles.planBadgeText}>ACTIVE PLAN</Text></View>
                <Text style={styles.planDay}>Day {activePlan.dayNumber || 1}</Text>
              </View>
              <Text style={styles.planTitle}>{activePlan.planTitle}</Text>
              <Text style={styles.planSummary} numberOfLines={2}>{activePlan.planSummary}</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>
              <View style={styles.planMeta}>
                <Text style={styles.planMetaText}>{progressPercent}% complete</Text>
                <Text style={styles.planMetaText}>{activePlan.timeline?.minimum} – {activePlan.timeline?.maximum}</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.emptyPlanCard}>
              <Text style={styles.emptyPlanEmoji}>🌱</Text>
              <Text style={styles.emptyPlanTitle}>No active plan yet</Text>
              <Text style={styles.emptyPlanSub}>Tap "Tell me what's bothering you" to get started</Text>
            </View>
          )}

          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            <QuickCard icon="chatbubble-ellipses-outline" label="Daily Check-In" color={COLORS.success} onPress={() => navigation.navigate('Checkin')} />
            <QuickCard icon="trending-up-outline" label="My Progress" color={COLORS.info} onPress={() => navigation.navigate('Progress')} />
            <QuickCard icon="basket-outline" label="Shop Natural" color={COLORS.warning} onPress={() => navigation.navigate('Marketplace')} />
            <QuickCard icon="person-outline" label="My Profile" color={COLORS.goldMuted} onPress={() => navigation.navigate('Profile')} />
          </View>

          {/* Today's tip */}
          <View style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <Ionicons name="bulb-outline" size={18} color={COLORS.gold} />
              <Text style={styles.tipLabel}>WELLNESS TIP</Text>
            </View>
            <Text style={styles.tipText}>
              {activePlan?.stages?.[0]?.foods?.[0]
                ? `Today: Try "${activePlan.stages[0].foods[0].name}" — ${activePlan.stages[0].foods[0].benefit}`
                : 'Start your natural healing journey today. Nature has a remedy for almost everything.'}
            </Text>
          </View>

          {/* Last check-in */}
          {latestCheckIn && (
            <View style={styles.lastCheckIn}>
              <Text style={styles.sectionTitle}>Last Check-In</Text>
              <View style={styles.checkInCard}>
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.checkInText}>{latestCheckIn.feedback || 'Great job keeping up!'}</Text>
                  <Text style={styles.checkInDate}>{format(new Date(latestCheckIn.date), 'MMM d, yyyy')}</Text>
                </View>
                <View style={styles.scoreBadge}>
                  <Text style={styles.scoreText}>{latestCheckIn.overallScore || '—'}/10</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function QuickCard({ icon, label, color, onPress }) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.quickIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24 },
  greeting: { fontSize: 14, color: COLORS.textMuted, letterSpacing: 0.5 },
  name: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary, marginVertical: 2 },
  date: { fontSize: 13, color: COLORS.textMuted },
  avatarCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.goldGlow, borderWidth: 1.5, borderColor: COLORS.goldMuted, alignItems: 'center', justifyContent: 'center' },
  heroCard: { marginHorizontal: 24, borderRadius: 20, padding: 24, marginBottom: 20 },
  heroContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  heroLabel: { fontSize: 10, fontWeight: '700', color: COLORS.navyMid, letterSpacing: 2, marginBottom: 8 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: COLORS.navyDeep, lineHeight: 32, marginBottom: 10 },
  heroSub: { fontSize: 13, color: COLORS.navyLight, lineHeight: 18, maxWidth: 220 },
  heroIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(13,27,42,0.15)', alignItems: 'center', justifyContent: 'center' },
  heroArrow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroArrowText: { fontSize: 14, fontWeight: '700', color: COLORS.navyDeep },
  planCard: { marginHorizontal: 24, backgroundColor: COLORS.navyCard, borderRadius: 20, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: COLORS.navyBorder },
  planCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  planBadge: { backgroundColor: COLORS.goldGlow, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: COLORS.goldMuted },
  planBadgeText: { fontSize: 10, color: COLORS.gold, fontWeight: '700', letterSpacing: 1 },
  planDay: { fontSize: 13, color: COLORS.textMuted },
  planTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  planSummary: { fontSize: 13, color: COLORS.textMuted, lineHeight: 18, marginBottom: 16 },
  progressBar: { height: 4, backgroundColor: COLORS.navyBorder, borderRadius: 2, marginBottom: 8 },
  progressFill: { height: 4, backgroundColor: COLORS.gold, borderRadius: 2 },
  planMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  planMetaText: { fontSize: 12, color: COLORS.textMuted },
  emptyPlanCard: { marginHorizontal: 24, backgroundColor: COLORS.navyCard, borderRadius: 20, padding: 32, marginBottom: 24, borderWidth: 1, borderColor: COLORS.navyBorder, alignItems: 'center', borderStyle: 'dashed' },
  emptyPlanEmoji: { fontSize: 40, marginBottom: 12 },
  emptyPlanTitle: { fontSize: 17, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  emptyPlanSub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', lineHeight: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: 24, marginBottom: 14 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, gap: 12, marginBottom: 28 },
  quickCard: { width: '47%', backgroundColor: COLORS.navyCard, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.navyBorder },
  quickIcon: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  quickLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  tipCard: { marginHorizontal: 24, backgroundColor: COLORS.navyCard, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: COLORS.navyBorder },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  tipLabel: { fontSize: 10, fontWeight: '700', color: COLORS.gold, letterSpacing: 1.5 },
  tipText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  lastCheckIn: { marginBottom: 20 },
  checkInCard: { marginHorizontal: 24, backgroundColor: COLORS.navyCard, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.navyBorder, flexDirection: 'row', alignItems: 'center' },
  checkInText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 18 },
  checkInDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  scoreBadge: { backgroundColor: COLORS.goldGlow, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.goldMuted },
  scoreText: { fontSize: 13, fontWeight: '700', color: COLORS.gold },
});
