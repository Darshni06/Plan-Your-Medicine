// ─── Daily Check-In Screen ─────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, TextInput
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { checkInAgent, adapterAgent } from '../services/geminiAgents';

export default function CheckinScreen({ navigation }) {
  const { activePlan, checkIns, saveCheckIn } = useApp();
  const [phase, setPhase] = useState('loading'); // loading | questions | processing | done
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [greeting, setGreeting] = useState('');
  const [motivational, setMotivational] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!activePlan) { setPhase('no-plan'); return; }
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setPhase('loading');
    try {
      const data = await checkInAgent(activePlan, checkIns, activePlan.dayNumber || 1);
      setQuestions(data.questions || []);
      setGreeting(data.greeting || 'How are you feeling today?');
      setMotivational(data.motivationalNote || 'Keep going!');
      setPhase('questions');
    } catch (e) {
      console.warn('CheckIn load error:', e);
      // Fallback questions if AI fails
      setQuestions([
        { id: 'q1', question: 'How are you feeling today overall?', type: 'scale', options: ['1','2','3','4','5','6','7','8','9','10'] },
        { id: 'q2', question: 'Did you follow your food plan yesterday?', type: 'yesno', options: ['Yes, completely', 'Partially', 'Not today'] },
        { id: 'q3', question: 'Any new symptoms or changes?', type: 'text' },
      ]);
      setGreeting(`Day ${activePlan.dayNumber || 1} check-in! How are you doing?`);
      setMotivational('Every step forward counts. Keep going!');
      setPhase('questions');
    }
  };

  const handleSubmit = async () => {
    const unanswered = questions.filter(q => q.type !== 'text' && !answers[q.id]);
    if (unanswered.length > 0) {
      Alert.alert('Almost there!', 'Please answer all questions before submitting.');
      return;
    }
    setPhase('processing');
    try {
      const checkinPayload = { answers, greeting, dayNumber: activePlan.dayNumber || 1 };
      let feedback = { overallScore: 6, feedback: 'Great job checking in today!', progressStatus: 'stable', encouragement: motivational };
      try {
        feedback = await adapterAgent(activePlan, answers, checkIns);
      } catch {}

      const fullCheckin = { ...checkinPayload, ...feedback };
      const progressSnap = { dayNumber: activePlan.dayNumber || 1, score: feedback.overallScore || 5, status: feedback.progressStatus || 'stable' };
      await saveCheckIn(fullCheckin, progressSnap);
      setResult(feedback);
      setPhase('done');
    } catch (e) {
      Alert.alert('Error', 'Could not save your check-in. Please try again.');
      setPhase('questions');
    }
  };

  const ScaleQuestion = ({ q }) => (
    <View style={styles.qBlock}>
      <Text style={styles.qText}>{q.question}</Text>
      <View style={styles.scaleRow}>
        {(q.options || ['1','2','3','4','5','6','7','8','9','10']).map(opt => (
          <TouchableOpacity
            key={opt}
            style={[styles.scalePill, answers[q.id] === opt && styles.scalePillActive]}
            onPress={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
          >
            <Text style={[styles.scalePillText, answers[q.id] === opt && styles.scalePillTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const ChoiceQuestion = ({ q }) => (
    <View style={styles.qBlock}>
      <Text style={styles.qText}>{q.question}</Text>
      {(q.options || ['Yes', 'No']).map(opt => (
        <TouchableOpacity
          key={opt}
          style={[styles.choiceRow, answers[q.id] === opt && styles.choiceRowActive]}
          onPress={() => setAnswers(a => ({ ...a, [q.id]: opt }))}
        >
          <Text style={[styles.choiceText, answers[q.id] === opt && styles.choiceTextActive]}>{opt}</Text>
          {answers[q.id] === opt && <Ionicons name="checkmark-circle" size={20} color={COLORS.gold} />}
        </TouchableOpacity>
      ))}
    </View>
  );

  const TextQuestion = ({ q }) => (
    <View style={styles.qBlock}>
      <Text style={styles.qText}>{q.question}</Text>
      <TextInput
        style={styles.textAnswer}
        value={answers[q.id] || ''}
        onChangeText={v => setAnswers(a => ({ ...a, [q.id]: v }))}
        placeholder="Type here... (optional)"
        placeholderTextColor={COLORS.textDim}
        multiline
      />
    </View>
  );

  if (phase === 'no-plan') return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontSize: 50, marginBottom: 16 }}>📋</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 }}>No Active Plan</Text>
        <Text style={{ fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginBottom: 24 }}>Create a plan first to start daily check-ins.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ backgroundColor: COLORS.navyCard, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: COLORS.navyBorder }}>
          <Text style={{ color: COLORS.textSecondary, fontWeight: '600' }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Daily Check-In</Text>
          <View style={{ width: 40 }} />
        </View>

        {phase === 'loading' && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <ActivityIndicator color={COLORS.gold} size="large" />
            <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>Preparing your check-in...</Text>
          </View>
        )}

        {phase === 'questions' && (
          <>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
              <View style={styles.greetingBox}>
                <Text style={styles.dayBadge}>DAY {activePlan?.dayNumber || 1}</Text>
                <Text style={styles.greetingText}>{greeting}</Text>
                <Text style={styles.motivational}>💬 {motivational}</Text>
              </View>
              {questions.map(q =>
                q.type === 'scale' ? <ScaleQuestion key={q.id} q={q} /> :
                q.type === 'text'  ? <TextQuestion  key={q.id} q={q} /> :
                                     <ChoiceQuestion key={q.id} q={q} />
              )}
            </ScrollView>
            <View style={styles.submitBar}>
              <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={styles.submitGrad}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.navyDeep} />
                  <Text style={styles.submitText}>Submit Check-In</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </>
        )}

        {phase === 'processing' && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <ActivityIndicator color={COLORS.gold} size="large" />
            <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>Analysing your progress...</Text>
          </View>
        )}

        {phase === 'done' && result && (
          <ScrollView contentContainerStyle={[styles.content, { alignItems: 'center' }]}>
            <View style={styles.doneIcon}>
              <Text style={{ fontSize: 50 }}>
                {result.progressStatus === 'improving' ? '🎉' : result.progressStatus === 'concerning' ? '💛' : '✅'}
              </Text>
            </View>
            <Text style={styles.doneTitle}>Check-In Saved!</Text>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>TODAY'S SCORE</Text>
              <Text style={styles.scoreValue}>{result.overallScore || '—'}<Text style={{ fontSize: 18 }}>/10</Text></Text>
              <Text style={styles.statusBadge}>{(result.progressStatus || 'stable').toUpperCase()}</Text>
            </View>
            <View style={styles.feedbackCard}>
              <Text style={styles.feedbackText}>{result.feedback}</Text>
              {result.adjustments?.length > 0 && result.adjustments[0] && (
                <View style={styles.adjustBox}>
                  <Text style={styles.adjustTitle}>📝 Plan Adjustments</Text>
                  {result.adjustments.map((a, i) => <Text key={i} style={styles.adjustItem}>• {a}</Text>)}
                </View>
              )}
              <Text style={styles.encouragement}>✨ {result.encouragement}</Text>
            </View>
            <TouchableOpacity style={styles.doneBtn} onPress={() => { navigation.goBack(); }}>
              <Text style={styles.doneBtnText}>Back to Home</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#2C4A63' },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1E3448', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#F0EAD6' },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  greetingBox: { backgroundColor: '#1E3448', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63' },
  dayBadge: { fontSize: 10, color: '#C9A84C', fontWeight: '700', letterSpacing: 1.5, marginBottom: 8 },
  greetingText: { fontSize: 18, fontWeight: '700', color: '#F0EAD6', marginBottom: 8, lineHeight: 24 },
  motivational: { fontSize: 13, color: '#6B8099', lineHeight: 18 },
  qBlock: { marginBottom: 24 },
  qText: { fontSize: 15, fontWeight: '600', color: '#F0EAD6', marginBottom: 14, lineHeight: 22 },
  scaleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scalePill: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1E3448', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#2C4A63' },
  scalePillActive: { backgroundColor: 'rgba(201,168,76,0.2)', borderColor: '#C9A84C' },
  scalePillText: { fontSize: 13, fontWeight: '700', color: '#6B8099' },
  scalePillTextActive: { color: '#C9A84C' },
  choiceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1E3448', borderRadius: 12, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: '#2C4A63' },
  choiceRowActive: { borderColor: '#C9A84C', backgroundColor: 'rgba(201,168,76,0.1)' },
  choiceText: { fontSize: 14, color: '#B8C5D3' },
  choiceTextActive: { color: '#C9A84C', fontWeight: '600' },
  textAnswer: { backgroundColor: '#1E3448', borderRadius: 12, padding: 14, color: '#F0EAD6', fontSize: 14, minHeight: 80, borderWidth: 1, borderColor: '#2C4A63', textAlignVertical: 'top' },
  submitBar: { paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#2C4A63' },
  submitBtn: { borderRadius: 14, overflow: 'hidden' },
  submitGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  submitText: { fontSize: 15, fontWeight: '700', color: '#0D1B2A' },
  doneIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(201,168,76,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 16, marginTop: 16, borderWidth: 1, borderColor: 'rgba(201,168,76,0.3)' },
  doneTitle: { fontSize: 26, fontWeight: '800', color: '#F0EAD6', marginBottom: 24 },
  scoreCard: { backgroundColor: '#1E3448', borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: '#2C4A63', width: '100%' },
  scoreLabel: { fontSize: 10, color: '#6B8099', letterSpacing: 1.5, fontWeight: '700', marginBottom: 8 },
  scoreValue: { fontSize: 48, fontWeight: '800', color: '#C9A84C', marginBottom: 8 },
  statusBadge: { fontSize: 11, color: '#4CAF82', fontWeight: '700', letterSpacing: 1 },
  feedbackCard: { backgroundColor: '#1E3448', borderRadius: 16, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#2C4A63', width: '100%' },
  feedbackText: { fontSize: 15, color: '#B8C5D3', lineHeight: 22, marginBottom: 16 },
  adjustBox: { backgroundColor: 'rgba(232,169,74,0.1)', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(232,169,74,0.3)' },
  adjustTitle: { fontSize: 13, fontWeight: '700', color: '#E8A94A', marginBottom: 8 },
  adjustItem: { fontSize: 13, color: '#B8C5D3', lineHeight: 20, marginBottom: 4 },
  encouragement: { fontSize: 14, color: '#C9A84C', fontStyle: 'italic', lineHeight: 20 },
  doneBtn: { backgroundColor: '#1E3448', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, borderWidth: 1, borderColor: '#2C4A63' },
  doneBtnText: { fontSize: 15, fontWeight: '700', color: '#B8C5D3' },
});
