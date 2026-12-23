// ─── Shared UI Components ──────────────────────────────────────────────────
import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Animated, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

// ─── GoldButton ────────────────────────────────────────────────────────────
export function GoldButton({ title, onPress, loading, style, textStyle, variant = 'gold' }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={loading}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={variant === 'gold'
            ? [COLORS.gold.soft, COLORS.gold.warm, COLORS.gold.deep]
            : [COLORS.navy.muted, COLORS.navy.soft]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.goldBtn}
        >
          {loading
            ? <ActivityIndicator color={COLORS.neutral.darkest} />
            : <Text style={[styles.goldBtnText, textStyle]}>{title}</Text>
          }
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Card ──────────────────────────────────────────────────────────────────
export function Card({ children, style, glow }) {
  return (
    <View style={[styles.card, glow && styles.cardGlow, style]}>
      {children}
    </View>
  );
}

// ─── Section Title ─────────────────────────────────────────────────────────
export function SectionTitle({ title, subtitle, center }) {
  return (
    <View style={[styles.sectionTitle, center && { alignItems: 'center' }]}>
      <Text style={styles.sectionTitleText}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
}

// ─── Pill Tag ──────────────────────────────────────────────────────────────
export function Pill({ label, color = 'navy', emoji }) {
  const bg = color === 'gold' ? COLORS.gold.deep + '33' : COLORS.navy.muted + '33';
  const tc = color === 'gold' ? COLORS.gold.light : COLORS.navy.ghost;
  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: tc + '44' }]}>
      {emoji && <Text style={styles.pillEmoji}>{emoji}</Text>}
      <Text style={[styles.pillText, { color: tc }]}>{label}</Text>
    </View>
  );
}

// ─── Input Field ───────────────────────────────────────────────────────────
export function InputField({ label, value, onChangeText, placeholder, multiline, style, ...props }) {
  return (
    <View style={[styles.inputWrap, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.text.muted}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputMulti]}
        {...props}
      />
    </View>
  );
}

// ─── Agent Status Indicator ────────────────────────────────────────────────
export function AgentStatus({ agents, currentAgent }) {
  return (
    <View style={styles.agentStatus}>
      {agents.map((agent, i) => {
        const isActive = agent.key === currentAgent;
        const isDone   = agents.findIndex(a => a.key === currentAgent) > i;
        return (
          <View key={agent.key} style={styles.agentRow}>
            <View style={[styles.agentDot,
              isDone   && styles.agentDotDone,
              isActive && styles.agentDotActive,
            ]}>
              {isActive && <ActivityIndicator size="small" color={COLORS.gold.light} />}
              {isDone   && <Text style={styles.agentCheck}>✓</Text>}
            </View>
            <Text style={[styles.agentLabel,
              isActive && { color: COLORS.gold.light },
              isDone   && { color: COLORS.success },
            ]}>
              {agent.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Progress Ring (simple) ────────────────────────────────────────────────
export function ProgressBar({ progress, color = COLORS.gold.soft, height = 6, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: progress, duration: 800, useNativeDriver: false }).start();
  }, [progress]);

  return (
    <View style={[styles.progressBg, { height }, style]}>
      <Animated.View style={[
        styles.progressFill,
        { height, backgroundColor: color, width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
      ]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // GoldButton
  goldBtn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    ...SHADOWS.gold,
  },
  goldBtnText: {
    fontFamily: FONTS.body,
    fontWeight: '700',
    fontSize: 16,
    color: COLORS.neutral.darkest,
    letterSpacing: 0.5,
  },

  // Card
  card: {
    backgroundColor: COLORS.bg.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.navy.soft + '40',
    ...SHADOWS.md,
  },
  cardGlow: {
    borderColor: COLORS.gold.deep + '60',
    ...SHADOWS.gold,
  },

  // Section Title
  sectionTitle: { marginBottom: SPACING.md },
  sectionTitleText: {
    fontFamily: FONTS.display,
    fontSize: 22,
    color: COLORS.text.primary,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text.secondary,
    marginTop: 4,
    lineHeight: 20,
  },

  // Pill
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 6,
  },
  pillEmoji: { fontSize: 12, marginRight: 4 },
  pillText: { fontFamily: FONTS.body, fontSize: 12, fontWeight: '600' },

  // Input
  inputWrap: { marginBottom: SPACING.md },
  inputLabel: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text.secondary,
    marginBottom: 6,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: COLORS.bg.input,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text.primary,
    fontFamily: FONTS.body,
    fontSize: 15,
    borderWidth: 1,
    borderColor: COLORS.navy.soft + '60',
  },
  inputMulti: {
    minHeight: 120,
    textAlignVertical: 'top',
  },

  // Agent Status
  agentStatus: {
    backgroundColor: COLORS.bg.elevated,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.navy.soft + '40',
  },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  agentDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.navy.mid,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.navy.soft,
  },
  agentDotActive: {
    borderColor: COLORS.gold.soft,
    backgroundColor: COLORS.navy.deep,
  },
  agentDotDone: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.successLight,
  },
  agentCheck: { color: '#fff', fontSize: 12, fontWeight: '700' },
  agentLabel: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text.muted,
    fontWeight: '500',
  },

  // Progress Bar
  progressBg: {
    backgroundColor: COLORS.navy.mid,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    borderRadius: RADIUS.full,
  },
});
