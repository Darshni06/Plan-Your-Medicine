import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';

// ─── Builder Signature ─────────────────────────────────────────────────────
const BUILDER = {
  name:      'Darshni S',
  github:    'github.com/Darshni06',
  linkedin:  'linkedin.com/in/darshnis',
  portfolio: 'portfolio.darshnis.dev', // update when ready
};

export default function SplashScreen({ onFinish }) {
  const logoOpacity    = useRef(new Animated.Value(0)).current;
  const logoScale      = useRef(new Animated.Value(0.7)).current;
  const textOpacity    = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const bylineOpacity  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(logoScale,   { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
      Animated.timing(textOpacity,    { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(taglineOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(bylineOpacity,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.delay(900),
    ]).start(() => onFinish());
  }, []);

  return (
    <LinearGradient
      colors={[COLORS.navyDeep, COLORS.navyMid, COLORS.navyDeep]}
      style={styles.container}
    >
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Logo */}
      <Animated.View style={[styles.logoContainer, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <LinearGradient colors={[COLORS.gold, COLORS.goldLight, COLORS.gold]} style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🌿</Text>
        </LinearGradient>
        <View style={styles.logoRing} />
      </Animated.View>

      {/* App Name */}
      <Animated.View style={{ opacity: textOpacity, alignItems: 'center' }}>
        <Text style={styles.appName}>Plan Your</Text>
        <Text style={styles.appNameAccent}>Medicine</Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Nature heals. We guide.
      </Animated.Text>

      {/* ── Builder Signature (small, elegant, bottom) ── */}
      <Animated.View style={[styles.bylineWrap, { opacity: bylineOpacity }]}>
        {/* Monogram mark */}
        <View style={styles.monogram}>
          <Text style={styles.monogramText}>DS</Text>
        </View>
        <View style={styles.bylineText}>
          <Text style={styles.builtBy}>crafted by</Text>
          <Text style={styles.builderName}>{BUILDER.name}</Text>
        </View>
      </Animated.View>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  bgCircle1: {
    position: 'absolute', width: 400, height: 400, borderRadius: 200,
    backgroundColor: COLORS.goldGlow, top: -80, right: -100,
  },
  bgCircle2: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(13,27,42,0.3)', bottom: -60, left: -80,
    borderWidth: 1, borderColor: COLORS.navyBorder,
  },

  logoContainer: {
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 32, position: 'relative',
  },
  logoCircle: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center', elevation: 20,
  },
  logoRing: {
    position: 'absolute', width: 124, height: 124, borderRadius: 62,
    borderWidth: 1.5, borderColor: COLORS.goldMuted,
  },
  logoEmoji: { fontSize: 44 },

  appName: {
    fontSize: 36, fontWeight: '300', color: COLORS.textSecondary,
    letterSpacing: 4, textTransform: 'uppercase',
  },
  appNameAccent: {
    fontSize: 42, fontWeight: '700', color: COLORS.gold,
    letterSpacing: 6, textTransform: 'uppercase', marginTop: -4,
  },
  tagline: {
    marginTop: 20, fontSize: 14, color: COLORS.textMuted,
    letterSpacing: 3, textTransform: 'uppercase', fontWeight: '300',
  },

  // ── Byline / Builder Signature ──────────────────────────────────────────
  bylineWrap: {
    position: 'absolute',
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,67,0.15)', // gold tint border, very subtle
  },

  // DS monogram — tiny logo mark
  monogram: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: 'rgba(212,168,67,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,67,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 0.5,
  },

  bylineText: {
    alignItems: 'flex-start',
  },
  builtBy: {
    fontSize: 9,
    color: COLORS.textMuted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    lineHeight: 12,
  },
  builderName: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(212,168,67,0.75)', // soft gold — present but not loud
    letterSpacing: 0.8,
    lineHeight: 16,
  },
});
