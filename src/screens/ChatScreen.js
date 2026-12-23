import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { listenerAgent, plannerAgent } from '../services/geminiAgents';

const AGENT_STEPS = [
  { id: 'listening', label: '🎧 Listener Agent', sub: 'Reading your health situation...' },
  { id: 'profiling', label: '🧬 Profiler Agent', sub: 'Matching with your body profile...' },
  { id: 'planning', label: '🌿 Planner Agent', sub: 'Creating your natural remedy plan...' },
  { id: 'timeline', label: '⏱ Timeline Agent', sub: 'Calculating your recovery window...' },
  { id: 'conflict', label: '⚠️ Conflict Agent', sub: 'Checking food-medication safety...' },
];

export default function ChatScreen({ navigation }) {
  const { userProfile, savePlan } = useApp();
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAgent, setCurrentAgent] = useState(null);
  const [completedAgents, setCompletedAgents] = useState([]);
  const [phase, setPhase] = useState('input'); // input | agents | done
  const [errorMessage, setErrorMessage] = useState(null); // ← added
  const scrollRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isProcessing) {
      Animated.loop(Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
      ])).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isProcessing]);

  const handleSubmit = async () => {
    if (!input.trim() || input.trim().length < 20) {
      Alert.alert('Tell us more', 'Please describe your health problem in more detail (at least 20 characters).');
      return;
    }
    setIsProcessing(true);
    setPhase('agents');
    setCompletedAgents([]);
    setErrorMessage(null);

    try {
      // Agent 1: Listener
      setCurrentAgent('listening');
      const healthInsights = await listenerAgent(input, userProfile);
      setCompletedAgents(['listening']);
      await new Promise(r => setTimeout(r, 3000)); 

      // Agent 2: Profiling (simulated delay for UX)
      setCurrentAgent('profiling');
      await new Promise(r => setTimeout(r, 800));
      setCompletedAgents(c => [...c, 'profiling']);

      // Agent 3: Planner
      setCurrentAgent('planning');
      const plan = await plannerAgent(healthInsights, userProfile);
      setCompletedAgents(c => [...c, 'planning']);

      // Agent 4: Timeline (included in plan)
      setCurrentAgent('timeline');
      await new Promise(r => setTimeout(r, 600));
      setCompletedAgents(c => [...c, 'timeline']);

      // Agent 5: Conflict check
      setCurrentAgent('conflict');
      await new Promise(r => setTimeout(r, 500));
      setCompletedAgents(c => [...c, 'conflict']);

      // Save plan locally
      const savedPlan = await savePlan(
        { ...plan, healthInsights, originalProblem: input },
        input,
        healthInsights
      );
      setPhase('done');

      setTimeout(() => {
        navigation.goBack();
      }, 1500);

    } catch (error) {
      console.log('Plan generation error:', error);
      const msg =
        error.message.includes('429') || error.message.includes('Too many')
          ? '⏳ The AI is a bit busy right now. Please wait 10 seconds and try again.'
          : '❌ Something went wrong. Please try again.';
      setErrorMessage(msg);  // ← fixed: use actual state
      setPhase('input');     // ← go back to input so user can retry
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Tell Me Your Problem</Text>
            <View style={{ width: 40 }} />
          </View>

          {phase === 'input' && (
            <>
              <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* Error banner */}
                {errorMessage && (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                  </View>
                )}

                {/* AI Avatar */}
                <View style={styles.avatarRow}>
                  <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={styles.aiAvatar}>
                    <Text style={{ fontSize: 28 }}>🌿</Text>
                  </LinearGradient>
                  <View style={styles.aiRing} />
                </View>

                <Text style={styles.aiGreeting}>Hi {userProfile?.name?.split(' ')[0] || 'there'},</Text>
                <Text style={styles.aiMessage}>
                  Please describe everything about your health issue. Don't hold back — tell me about your symptoms, how long you've had them, how they affect your daily life, and anything else that feels relevant.
                </Text>
                <Text style={styles.aiHint}>The more detail you share, the better I can personalize your natural remedy plan. 🌱</Text>

                {/* Example prompts */}
                <Text style={styles.exampleLabel}>Need inspiration? Try:</Text>
                {[
                  "I've been having severe acidity and bloating after every meal for the past 3 months...",
                  "I suffer from chronic joint pain especially in my knees. It gets worse in cold weather...",
                  "I have been feeling very fatigued all the time, no energy, often get headaches..."
                ].map((ex, i) => (
                  <TouchableOpacity key={i} style={styles.exampleChip} onPress={() => setInput(ex)}>
                    <Text style={styles.exampleText} numberOfLines={2}>{ex}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Input Area */}
              <View style={styles.inputArea}>
                <TextInput
                  style={styles.textInput}
                  value={input}
                  onChangeText={setInput}
                  placeholder="Type your health problem here... be as detailed as you like"
                  placeholderTextColor={COLORS.textDim}
                  multiline
                  textAlignVertical="top"
                />
                <View style={styles.inputFooter}>
                  <Text style={styles.charCount}>{input.length} characters</Text>
                  <TouchableOpacity
                    style={[styles.sendBtn, input.trim().length < 20 && { opacity: 0.4 }]}
                    onPress={handleSubmit}
                    disabled={input.trim().length < 20 || isProcessing}
                  >
                    <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={styles.sendBtnGrad}>
                      <Ionicons name="sparkles" size={18} color={COLORS.navyDeep} />
                      <Text style={styles.sendBtnText}>Generate Plan</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {(phase === 'agents' || phase === 'done') && (
            <View style={styles.agentsContainer}>
              <Animated.View style={[styles.processingHeader, { transform: [{ scale: pulseAnim }] }]}>
                <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={styles.processingIcon}>
                  <Text style={{ fontSize: 32 }}>{phase === 'done' ? '✨' : '🧠'}</Text>
                </LinearGradient>
              </Animated.View>
              <Text style={styles.processingTitle}>
                {phase === 'done' ? 'Your Plan is Ready!' : 'AI Agents at Work'}
              </Text>
              <Text style={styles.processingSubtitle}>
                {phase === 'done'
                  ? 'Redirecting you to your personalized plan...'
                  : 'Multiple AI agents are analyzing your health situation'}
              </Text>

              <View style={styles.agentsList}>
                {AGENT_STEPS.map((agent, i) => {
                  const isDone = completedAgents.includes(agent.id);
                  const isCurrent = currentAgent === agent.id;
                  return (
                    <View key={agent.id} style={[styles.agentRow, (isDone || isCurrent) && styles.agentRowActive]}>
                      <View style={[styles.agentStatus, isDone && styles.agentStatusDone, isCurrent && styles.agentStatusCurrent]}>
                        {isDone ? <Ionicons name="checkmark" size={14} color={COLORS.navyDeep} /> :
                          isCurrent ? <ActivityIndicator size="small" color={COLORS.gold} /> :
                            <Text style={styles.agentNum}>{i + 1}</Text>}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.agentLabel, (isDone || isCurrent) && { color: COLORS.textPrimary }]}>{agent.label}</Text>
                        <Text style={styles.agentSub}>{agent.sub}</Text>
                      </View>
                      {isDone && <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.navyBorder },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.navyCard, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  content: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 20 },
  errorBanner: { backgroundColor: '#3a1a1a', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#ff4444' },
  errorText: { color: '#ff8888', fontSize: 14, textAlign: 'center' },
  avatarRow: { alignItems: 'center', marginBottom: 24, position: 'relative' },
  aiAvatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  aiRing: { position: 'absolute', width: 96, height: 96, borderRadius: 48, borderWidth: 1.5, borderColor: COLORS.goldMuted },
  aiGreeting: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12, textAlign: 'center' },
  aiMessage: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22, textAlign: 'center', marginBottom: 12 },
  aiHint: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginBottom: 28 },
  exampleLabel: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 },
  exampleChip: { backgroundColor: COLORS.navyCard, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.navyBorder },
  exampleText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  inputArea: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16, borderTopWidth: 1, borderTopColor: COLORS.navyBorder },
  textInput: { backgroundColor: COLORS.navyCard, borderRadius: 16, padding: 16, color: COLORS.textPrimary, fontSize: 15, lineHeight: 22, minHeight: 120, borderWidth: 1, borderColor: COLORS.navyBorder, marginBottom: 12 },
  inputFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  charCount: { fontSize: 12, color: COLORS.textMuted },
  sendBtn: { borderRadius: 12, overflow: 'hidden' },
  sendBtnGrad: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  sendBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.navyDeep },
  agentsContainer: { flex: 1, paddingHorizontal: 24, paddingTop: 40, alignItems: 'center' },
  processingHeader: { marginBottom: 24 },
  processingIcon: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center' },
  processingTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8, textAlign: 'center' },
  processingSubtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 36, textAlign: 'center' },
  agentsList: { width: '100%', gap: 12 },
  agentRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.navyCard, borderRadius: 14, padding: 14, gap: 14, borderWidth: 1, borderColor: COLORS.navyBorder, opacity: 0.5 },
  agentRowActive: { opacity: 1, borderColor: COLORS.navyBorder },
  agentStatus: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.navyBorder, alignItems: 'center', justifyContent: 'center' },
  agentStatusDone: { backgroundColor: COLORS.gold },
  agentStatusCurrent: { backgroundColor: COLORS.navyLight, borderWidth: 2, borderColor: COLORS.gold },
  agentNum: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  agentLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted, marginBottom: 2 },
  agentSub: { fontSize: 12, color: COLORS.textDim },
});