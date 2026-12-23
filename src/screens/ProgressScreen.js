// ─── Progress Screen ───────────────────────────────────────────────────────
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { format, parseISO } from 'date-fns';

const W = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { activePlan, checkIns, progress } = useApp();

  const scores = useMemo(() =>
    checkIns.map(c => ({ day: c.dayNumber || 1, score: c.overallScore || 5, date: c.createdAt })),
    [checkIns]
  );

  const avgScore = scores.length > 0
    ? (scores.reduce((s, c) => s + c.score, 0) / scores.length).toFixed(1)
    : '--';

  const trend = scores.length >= 2
    ? scores[scores.length - 1].score - scores[0].score
    : 0;

  const trendLabel = trend > 0 ? `↑ +${trend.toFixed(1)} from start` : trend < 0 ? `↓ ${trend.toFixed(1)} from start` : 'Stable';
  const trendColor = trend > 0 ? COLORS.success : trend < 0 ? COLORS.error : COLORS.textMuted;

  // Simple bar chart data
  const maxScore = 10;
  const chartWidth = W - 48;
  const barW = scores.length > 0 ? Math.min(32, chartWidth / scores.length - 4) : 32;

  if (!activePlan) return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontSize: 50, marginBottom: 16 }}>📊</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 }}>No Plan Yet</Text>
        <Text style={{ fontSize: 14, color: COLORS.textMuted, textAlign: 'center' }}>Start a health plan to track your progress here.</Text>
      </SafeAreaView>
    </LinearGradient>
  );

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerSub}>YOUR RECOVERY</Text>
            <Text style={styles.headerTitle}>Progress Tracker</Text>
          </View>

          {/* Summary cards */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.gold} />
              <Text style={styles.statValue}>{activePlan.dayNumber || 1}</Text>
              <Text style={styles.statLabel}>Day</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="star-outline" size={20} color={COLORS.gold} />
              <Text style={styles.statValue}>{avgScore}</Text>
              <Text style={styles.statLabel}>Avg Score</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-done-outline" size={20} color={COLORS.gold} />
              <Text style={styles.statValue}>{checkIns.length}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </View>
          </View>

          {/* Trend */}
          {scores.length >= 2 && (
            <View style={styles.trendCard}>
              <Ionicons name="trending-up-outline" size={18} color={trendColor} />
              <Text style={[styles.trendText, { color: trendColor }]}>{trendLabel}</Text>
            </View>
          )}

          {/* Bar Chart */}
          {scores.length > 0 ? (
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Score Over Time</Text>
              <View style={styles.chartArea}>
                {/* Y axis labels */}
                <View style={styles.yAxis}>
                  {[10, 8, 6, 4, 2].map(v => (
                    <Text key={v} style={styles.yLabel}>{v}</Text>
                  ))}
                </View>
                {/* Bars */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
                  <View style={styles.barsContainer}>
                    {scores.map((s, i) => (
                      <View key={i} style={[styles.barWrapper, { width: barW + 8 }]}>
                        <View style={styles.barTrack}>
                          <View style={[styles.bar, {
                            height: `${(s.score / maxScore) * 100}%`,
                            backgroundColor: s.score >= 7 ? COLORS.success : s.score >= 4 ? COLORS.gold : COLORS.error,
                          }]} />
                        </View>
                        <Text style={styles.barLabel}>{s.day}</Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
              <Text style={styles.chartNote}>Day number → Score (1–10)</Text>
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Text style={{ fontSize: 36, marginBottom: 12 }}>📈</Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 14, textAlign: 'center' }}>Complete your first daily check-in to see your progress chart here.</Text>
            </View>
          )}

          {/* Check-in history */}
          <Text style={styles.sectionTitle}>Check-In History</Text>
          {checkIns.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>No check-ins yet.</Text>
            </View>
          ) : (
            [...checkIns].reverse().map((c, i) => (
              <View key={c.id || i} style={styles.historyCard}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyDay}>Day {c.dayNumber || '?'}</Text>
                  <Text style={styles.historyDate}>{c.createdAt ? format(parseISO(c.createdAt), 'MMM d, yyyy') : '—'}</Text>
                </View>
                <View style={styles.historyMiddle}>
                  <Text style={styles.historyStatus}>{(c.progressStatus || 'stable').toUpperCase()}</Text>
                  <Text style={styles.historyFeedback} numberOfLines={2}>{c.feedback || 'Checked in!'}</Text>
                </View>
                <View style={[styles.scoreBubble, {
                  backgroundColor: (c.overallScore || 5) >= 7
                    ? COLORS.successLight : (c.overallScore || 5) >= 4
                    ? COLORS.goldGlow : COLORS.errorLight
                }]}>
                  <Text style={[styles.historyScore, {
                    color: (c.overallScore || 5) >= 7 ? COLORS.success : (c.overallScore || 5) >= 4 ? COLORS.gold : COLORS.error
                  }]}>{c.overallScore || '—'}</Text>
                </View>
              </View>
            ))
          )}

          {/* Plan success markers */}
          {activePlan?.successMarkers?.length > 0 && (
            <View style={styles.markersCard}>
              <Text style={styles.markersTitle}>🎯 Signs of Progress to Watch For</Text>
              {activePlan.successMarkers.map((m, i) => (
                <View key={i} style={styles.markerRow}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.gold} />
                  <Text style={styles.markerText}>{m}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 20 },
  headerSub: { fontSize: 10, color: '#6B8099', letterSpacing: 2, fontWeight: '700', marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#F0EAD6' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: '#1E3448', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#2C4A63', gap: 6 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#C9A84C' },
  statLabel: { fontSize: 11, color: '#6B8099', fontWeight: '600' },
  trendCard: { marginHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, backgroundColor: '#1E3448', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#2C4A63' },
  trendText: { fontSize: 13, fontWeight: '600' },
  chartCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63' },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#F0EAD6', marginBottom: 16 },
  chartArea: { flexDirection: 'row', height: 140 },
  yAxis: { justifyContent: 'space-between', paddingRight: 8, paddingVertical: 4 },
  yLabel: { fontSize: 10, color: '#6B8099' },
  barsContainer: { flexDirection: 'row', alignItems: 'flex-end', height: '100%', paddingVertical: 4 },
  barWrapper: { alignItems: 'center' },
  barTrack: { flex: 1, justifyContent: 'flex-end', width: '80%' },
  bar: { borderRadius: 4, minHeight: 4 },
  barLabel: { fontSize: 9, color: '#6B8099', marginTop: 4 },
  chartNote: { fontSize: 11, color: '#6B8099', marginTop: 12, textAlign: 'center' },
  emptyChart: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, padding: 32, alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63', borderStyle: 'dashed' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#F0EAD6', paddingHorizontal: 24, marginBottom: 12 },
  emptyHistory: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#2C4A63' },
  historyCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#2C4A63', flexDirection: 'row', alignItems: 'center', gap: 12 },
  historyLeft: { width: 52 },
  historyDay: { fontSize: 13, fontWeight: '700', color: '#C9A84C' },
  historyDate: { fontSize: 10, color: '#6B8099', marginTop: 2 },
  historyMiddle: { flex: 1 },
  historyStatus: { fontSize: 9, fontWeight: '700', color: '#4CAF82', letterSpacing: 1, marginBottom: 4 },
  historyFeedback: { fontSize: 12, color: '#B8C5D3', lineHeight: 16 },
  scoreBubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  historyScore: { fontSize: 16, fontWeight: '800' },
  markersCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63' },
  markersTitle: { fontSize: 14, fontWeight: '700', color: '#F0EAD6', marginBottom: 14 },
  markerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  markerText: { flex: 1, fontSize: 13, color: '#B8C5D3', lineHeight: 18 },
});
