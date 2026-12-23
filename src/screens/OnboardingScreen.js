import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated, Dimensions, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/colors';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');
const DIET_OPTIONS = ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Keto', 'Gluten-Free', 'No Restriction'];
const LIFESTYLE_OPTIONS = ['Sedentary (desk job)', 'Lightly Active', 'Moderately Active', 'Very Active'];
const ALLERGY_OPTIONS = ['Nuts', 'Dairy', 'Gluten', 'Seafood', 'Eggs', 'Soy', 'None'];

function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

function InputField({ label, icon, multiline, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Ionicons name={icon} size={18} color={COLORS.goldMuted} style={{ marginRight: 10 }} />
        <TextInput style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]} placeholderTextColor={COLORS.textDim} multiline={multiline} {...props} />
      </View>
    </View>
  );
}

export default function OnboardingScreen({ navigation }) {
  const { saveProfile } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', age: '', gender: '', dietType: '', lifestyle: '', allergies: [], onMedication: false, medicationDetails: '' });
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const animateToStep = (nextStep) => {
    Animated.timing(slideAnim, { toValue: -width, duration: 200, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      slideAnim.setValue(width);
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    });
  };

  const handleNext = () => {
    if (step === 0 && (!form.name || !form.age || !form.gender)) { Alert.alert('Required', 'Please fill name, age, and gender.'); return; }
    if (step === 1 && (!form.dietType || !form.lifestyle)) { Alert.alert('Required', 'Please select diet type and lifestyle.'); return; }
    if (step < 2) animateToStep(step + 1);
    else handleSubmit();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await saveProfile(form);
      navigation.replace('Main');
    } catch (e) {
      Alert.alert('Error', 'Could not save profile. Try again.');
    } finally { setIsSubmitting(false); }
  };

  const toggleAllergy = (a) => {
    if (a === 'None') { setForm(f => ({ ...f, allergies: ['None'] })); return; }
    setForm(f => { const cur = f.allergies.filter(x => x !== 'None'); return { ...f, allergies: cur.includes(a) ? cur.filter(x => x !== a) : [...cur, a] }; });
  };

  const stepTitles = [{ title: 'Hello there! 👋', sub: "Let's get to know you" }, { title: 'Your lifestyle 🌱', sub: 'Helps us personalize your plan' }, { title: 'Almost done ✨', sub: 'One last important detail' }];

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.header}>
            <View style={styles.logoSmall}><Text style={{ fontSize: 20 }}>🌿</Text></View>
            <View style={styles.progressRow}>
              {[0, 1, 2].map(i => <View key={i} style={[styles.progressDot, i <= step && styles.progressDotActive, i === step && styles.progressDotCurrent]} />)}
            </View>
          </View>
          <Animated.View style={[{ flex: 1 }, { transform: [{ translateX: slideAnim }] }]}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
              <Text style={styles.stepCount}>Step {step + 1} of 3</Text>
              <Text style={styles.title}>{stepTitles[step].title}</Text>
              <Text style={styles.subtitle}>{stepTitles[step].sub}</Text>

              {step === 0 && (
                <View>
                  <InputField label="Your Name" value={form.name} onChangeText={v => setForm(f => ({ ...f, name: v }))} placeholder="Enter your full name" icon="person-outline" />
                  <InputField label="Age" value={form.age} onChangeText={v => setForm(f => ({ ...f, age: v }))} placeholder="e.g. 28" keyboardType="numeric" icon="calendar-outline" />
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.chipRow}>{['Male', 'Female', 'Other'].map(g => <Chip key={g} label={g} selected={form.gender === g} onPress={() => setForm(f => ({ ...f, gender: g }))} />)}</View>
                </View>
              )}

              {step === 1 && (
                <View>
                  <Text style={styles.label}>Diet Type</Text>
                  <View style={styles.chipRow}>{DIET_OPTIONS.map(d => <Chip key={d} label={d} selected={form.dietType === d} onPress={() => setForm(f => ({ ...f, dietType: d }))} />)}</View>
                  <Text style={[styles.label, { marginTop: 24 }]}>Lifestyle</Text>
                  {LIFESTYLE_OPTIONS.map(l => (
                    <TouchableOpacity key={l} style={[styles.listOption, form.lifestyle === l && styles.listOptionSelected]} onPress={() => setForm(f => ({ ...f, lifestyle: l }))}>
                      <Text style={[styles.listOptionText, form.lifestyle === l && styles.listOptionTextSelected]}>{l}</Text>
                      {form.lifestyle === l && <Ionicons name="checkmark-circle" size={20} color={COLORS.gold} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {step === 2 && (
                <View>
                  <Text style={styles.label}>Allergies</Text>
                  <View style={styles.chipRow}>{ALLERGY_OPTIONS.map(a => <Chip key={a} label={a} selected={form.allergies.includes(a)} onPress={() => toggleAllergy(a)} />)}</View>
                  <Text style={[styles.label, { marginTop: 24 }]}>Currently on medication?</Text>
                  <View style={styles.chipRow}>{['Yes', 'No'].map(o => <Chip key={o} label={o} selected={(o === 'Yes') === form.onMedication} onPress={() => setForm(f => ({ ...f, onMedication: o === 'Yes', medicationDetails: o === 'No' ? '' : f.medicationDetails }))} />)}</View>
                  {form.onMedication && <InputField label="Medication Details (optional)" value={form.medicationDetails} onChangeText={v => setForm(f => ({ ...f, medicationDetails: v }))} placeholder="e.g. Metformin 500mg for diabetes" icon="medical-outline" multiline />}
                  <View style={styles.disclaimerCard}>
                    <Ionicons name="information-circle-outline" size={18} color={COLORS.goldMuted} />
                    <Text style={styles.disclaimerText}>This app provides natural food suggestions only and is not a substitute for medical advice. Always consult your doctor.</Text>
                  </View>
                </View>
              )}
            </ScrollView>
          </Animated.View>
          <View style={styles.bottomBar}>
            {step > 0 && <TouchableOpacity style={styles.backBtn} onPress={() => animateToStep(step - 1)}><Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} /></TouchableOpacity>}
            <TouchableOpacity style={[styles.nextBtn, isSubmitting && { opacity: 0.7 }]} onPress={handleNext} disabled={isSubmitting}>
              <LinearGradient colors={[COLORS.gold, COLORS.goldLight]} style={styles.nextBtnGrad}>
                <Text style={styles.nextBtnText}>{step === 2 ? (isSubmitting ? 'Setting up...' : "Let's Begin 🌿") : 'Continue'}</Text>
                {step < 2 && <Ionicons name="arrow-forward" size={18} color={COLORS.navyDeep} style={{ marginLeft: 8 }} />}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 16 },
  logoSmall: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.goldGlow, alignItems: 'center', justifyContent: 'center' },
  progressRow: { flexDirection: 'row', gap: 8 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.navyBorder },
  progressDotActive: { backgroundColor: COLORS.goldMuted },
  progressDotCurrent: { width: 24, backgroundColor: COLORS.gold },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 120 },
  stepCount: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
  title: { fontSize: 30, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  subtitle: { fontSize: 15, color: COLORS.textMuted, marginBottom: 32 },
  label: { fontSize: 11, color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: 10, fontWeight: '600', textTransform: 'uppercase' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.navyCard, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: COLORS.navyBorder },
  input: { flex: 1, color: COLORS.textPrimary, fontSize: 15 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: COLORS.navyCard, borderWidth: 1, borderColor: COLORS.navyBorder },
  chipSelected: { backgroundColor: COLORS.goldGlow, borderColor: COLORS.gold },
  chipText: { color: COLORS.textMuted, fontSize: 13 },
  chipTextSelected: { color: COLORS.gold, fontWeight: '600' },
  listOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: COLORS.navyCard, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.navyBorder },
  listOptionSelected: { borderColor: COLORS.gold, backgroundColor: COLORS.goldGlow },
  listOptionText: { color: COLORS.textSecondary, fontSize: 15 },
  listOptionTextSelected: { color: COLORS.gold, fontWeight: '500' },
  disclaimerCard: { flexDirection: 'row', backgroundColor: COLORS.navyCard, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: COLORS.navyBorder, marginTop: 24, gap: 10 },
  disclaimerText: { flex: 1, fontSize: 13, color: COLORS.textMuted, lineHeight: 18 },
  bottomBar: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 16, gap: 12, borderTopWidth: 1, borderTopColor: COLORS.navyBorder },
  backBtn: { width: 52, height: 52, borderRadius: 12, backgroundColor: COLORS.navyCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.navyBorder },
  nextBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  nextBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  nextBtnText: { color: COLORS.navyDeep, fontSize: 15, fontWeight: '700' },
});
