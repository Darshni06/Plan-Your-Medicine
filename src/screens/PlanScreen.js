import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';

export default function PlanScreen({ navigation }) {
  const { activePlan, clearPlan, userProfile } = useApp();
  const [expandedStage, setExpandedStage] = useState(0);

  if (!activePlan) {
    return (
      <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 60, marginBottom: 20 }}>🌱</Text>
          <Text style={{ fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 12 }}>No Plan Yet</Text>
          <Text style={{ fontSize: 15, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 32 }}>Tell us about your health problem and we'll create your personalized natural remedy plan.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Chat')} style={{ borderRadius: 14, overflow: 'hidden' }}>
            <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={{ paddingHorizontal: 32, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="chatbubble-ellipses" size={20} color={COLORS.navyDeep} />
              <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.navyDeep }}>Start Now</Text>
            </LinearGradient>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const handleClearPlan = () => {
    Alert.alert('Start New Plan?', 'This will remove your current plan and all check-in history. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes, Start Fresh', style: 'destructive', onPress: clearPlan }
    ]);
  };

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerSub}>YOUR NATURAL REMEDY PLAN</Text>
              <Text style={styles.headerTitle}>{activePlan.planTitle}</Text>
            </View>
            <TouchableOpacity onPress={handleClearPlan} style={styles.resetBtn}>
              <Ionicons name="refresh-outline" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Summary Card */}
          <LinearGradient colors={[COLORS.navyCard, COLORS.navyLight]} style={styles.summaryCard}>
            <Text style={styles.summaryText}>{activePlan.planSummary}</Text>
            <View style={styles.timelineRow}>
              <View style={styles.timelineItem}>
                <Ionicons name="time-outline" size={16} color={COLORS.gold} />
                <Text style={styles.timelineLabel}>Minimum</Text>
                <Text style={styles.timelineValue}>{activePlan.timeline?.minimum}</Text>
              </View>
              <View style={styles.timelineDivider} />
              <View style={styles.timelineItem}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.goldLight} />
                <Text style={styles.timelineLabel}>Maximum</Text>
                <Text style={styles.timelineValue}>{activePlan.timeline?.maximum}</Text>
              </View>
              <View style={styles.timelineDivider} />
              <View style={styles.timelineItem}>
                <Ionicons name="sunny-outline" size={16} color={COLORS.warning} />
                <Text style={styles.timelineLabel}>Day</Text>
                <Text style={styles.timelineValue}>{activePlan.dayNumber || 1}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Doctor Warning */}
          {activePlan.doctorNote && (
            <View style={styles.doctorCard}>
              <Ionicons name="medkit-outline" size={20} color={COLORS.warning} />
              <View style={{ flex: 1 }}>
                <Text style={styles.doctorTitle}>Doctor's Note</Text>
                <Text style={styles.doctorText}>{activePlan.doctorNote}</Text>
              </View>
            </View>
          )}

          {/* Food Conflicts */}
          {activePlan.foodConflicts?.length > 0 && activePlan.foodConflicts[0] && (
            <View style={styles.conflictCard}>
              <Ionicons name="warning-outline" size={20} color={COLORS.error} />
              <View style={{ flex: 1 }}>
                <Text style={styles.conflictTitle}>⚠️ Food-Medication Alerts</Text>
                {activePlan.foodConflicts.map((c, i) => <Text key={i} style={styles.conflictText}>• {c}</Text>)}
              </View>
            </View>
          )}

          {/* Plan Stages */}
          <Text style={styles.sectionTitle}>Your Plan Stages</Text>
          {activePlan.stages?.map((stage, idx) => (
            <View key={stage.id || idx} style={styles.stageCard}>
              <TouchableOpacity style={styles.stageHeader} onPress={() => setExpandedStage(expandedStage === idx ? -1 : idx)}>
                <View style={styles.stageNumBadge}>
                  <Text style={styles.stageNum}>{idx + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stageTitle}>{stage.title}</Text>
                  <Text style={styles.stageDuration}>{stage.duration}</Text>
                </View>
                <Ionicons name={expandedStage === idx ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textMuted} />
              </TouchableOpacity>

              {expandedStage === idx && (
                <View style={styles.stageContent}>
                  <Text style={styles.stageDescription}>{stage.description}</Text>

                  {/* Foods */}
                  <Text style={styles.subSectionTitle}>🥗 Natural Foods</Text>
                  {stage.foods?.map((food, fi) => (
                    <View key={fi} style={styles.foodCard}>
                      <Text style={styles.foodEmoji}>{food.emoji || '🌿'}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.foodName}>{food.name}</Text>
                        <Text style={styles.foodQuantity}>{food.quantity} · {food.timing}</Text>
                        <Text style={styles.foodBenefit}>{food.benefit}</Text>
                        {food.preparation && <Text style={styles.foodPrep}>📝 {food.preparation}</Text>}
                      </View>
                    </View>
                  ))}

                  {/* Lifestyle tips */}
                  {stage.lifestyle?.length > 0 && (
                    <>
                      <Text style={styles.subSectionTitle}>🧘 Lifestyle Tips</Text>
                      {stage.lifestyle.map((tip, ti) => (
                        <View key={ti} style={styles.tipRow}>
                          <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.success} />
                          <Text style={styles.tipText}>{tip}</Text>
                        </View>
                      ))}
                    </>
                  )}

                  {/* Avoid */}
                  {stage.avoid?.length > 0 && (
                    <>
                      <Text style={styles.subSectionTitle}>🚫 Avoid</Text>
                      {stage.avoid.map((av, ai) => (
                        <View key={ai} style={styles.tipRow}>
                          <Ionicons name="close-circle-outline" size={16} color={COLORS.error} />
                          <Text style={styles.tipText}>{av}</Text>
                        </View>
                      ))}
                    </>
                  )}
                </View>
              )}
            </View>
          ))}

          {/* Success Markers */}
          {activePlan.successMarkers?.length > 0 && (
            <View style={styles.successCard}>
              <Text style={styles.sectionTitle}>✅ Signs of Improvement</Text>
              {activePlan.successMarkers.map((m, i) => (
                <View key={i} style={styles.tipRow}>
                  <Ionicons name="star-outline" size={16} color={COLORS.gold} />
                  <Text style={styles.tipText}>{m}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Shop Button */}
          <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Marketplace')}>
            <LinearGradient colors={[COLORS.navyCard, COLORS.navyLight]} style={styles.shopBtnInner}>
              <Ionicons name="basket-outline" size={22} color={COLORS.gold} />
              <Text style={styles.shopBtnText}>Shop Natural Products for This Plan</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.goldMuted} />
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 20 },
  headerSub: { fontSize: 10, color: COLORS.gold, letterSpacing: 2, fontWeight: '700', marginBottom: 6 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, maxWidth: 260 },
  resetBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.navyCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.navyBorder },
  summaryCard: { marginHorizontal: 24, borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: COLORS.navyBorder },
  summaryText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 20 },
  timelineRow: { flexDirection: 'row', justifyContent: 'space-around' },
  timelineItem: { alignItems: 'center', gap: 4 },
  timelineDivider: { width: 1, backgroundColor: COLORS.navyBorder },
  timelineLabel: { fontSize: 10, color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  timelineValue: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  doctorCard: { marginHorizontal: 24, backgroundColor: COLORS.warningLight, borderRadius: 14, padding: 16, flexDirection: 'row', gap: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.warning + '44' },
  doctorTitle: { fontSize: 13, fontWeight: '700', color: COLORS.warning, marginBottom: 4 },
  doctorText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  conflictCard: { marginHorizontal: 24, backgroundColor: COLORS.errorLight, borderRadius: 14, padding: 16, flexDirection: 'row', gap: 12, marginBottom: 16, borderWidth: 1, borderColor: COLORS.error + '44' },
  conflictTitle: { fontSize: 13, fontWeight: '700', color: COLORS.error, marginBottom: 6 },
  conflictText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: 24, marginBottom: 14, marginTop: 8 },
  stageCard: { marginHorizontal: 24, backgroundColor: COLORS.navyCard, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.navyBorder, overflow: 'hidden' },
  stageHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  stageNumBadge: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.goldGlow, borderWidth: 1, borderColor: COLORS.goldMuted, alignItems: 'center', justifyContent: 'center' },
  stageNum: { fontSize: 14, fontWeight: '700', color: COLORS.gold },
  stageTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  stageDuration: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  stageContent: { paddingHorizontal: 16, paddingBottom: 16, borderTopWidth: 1, borderTopColor: COLORS.navyBorder },
  stageDescription: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, paddingVertical: 14 },
  subSectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.gold, marginBottom: 10, marginTop: 4 },
  foodCard: { flexDirection: 'row', backgroundColor: COLORS.navyMid, borderRadius: 12, padding: 12, marginBottom: 8, gap: 12 },
  foodEmoji: { fontSize: 28, marginTop: 2 },
  foodName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 3 },
  foodQuantity: { fontSize: 12, color: COLORS.gold, marginBottom: 4 },
  foodBenefit: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 17 },
  foodPrep: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, fontStyle: 'italic' },
  tipRow: { flexDirection: 'row', gap: 10, marginBottom: 8, alignItems: 'flex-start' },
  tipText: { flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  successCard: { marginHorizontal: 24, backgroundColor: COLORS.successLight, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: COLORS.success + '44' },
  shopBtn: { marginHorizontal: 24, borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  shopBtnInner: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14, borderWidth: 1, borderColor: COLORS.navyBorder, borderRadius: 16 },
  shopBtnText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
});
