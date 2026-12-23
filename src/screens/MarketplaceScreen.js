// ─── Marketplace Screen ────────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { marketplaceAgent } from '../services/geminiAgents';
import { saveMarketplaceData, getMarketplaceData } from '../services/database';

const PRIORITY_COLOR = { essential: COLORS.error, recommended: COLORS.gold, optional: COLORS.textMuted };
const PRIORITY_BG    = { essential: COLORS.errorLight, recommended: COLORS.goldGlow, optional: '#1E3448' };

export default function MarketplaceScreen() {
  const { activePlan } = useApp();
  const [products, setProducts] = useState([]);
  const [tip, setTip] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (activePlan) loadProducts();
  }, [activePlan?.id]);

  const loadProducts = async () => {
    // Check local cache first
    const cached = await getMarketplaceData(activePlan.id);
    if (cached?.products?.length) {
      setProducts(cached.products);
      setTip(cached.shoppingTip || '');
      return;
    }
    await fetchProducts();
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await marketplaceAgent(activePlan);
      setProducts(data.products || []);
      setTip(data.shoppingTip || '');
      await saveMarketplaceData(activePlan.id, data);
    } catch (e) {
      Alert.alert('Error', 'Could not load product suggestions. Please check your Gemini API key.');
    } finally {
      setLoading(false);
    }
  };

  const openAmazon = (searchQuery) => {
    const url = `https://www.amazon.in/s?k=${encodeURIComponent(searchQuery)}&tag=planmedicine-21`;
    Linking.openURL(url);
  };

  const openIHerb = (searchQuery) => {
    const url = `https://www.iherb.com/search?kw=${encodeURIComponent(searchQuery)}`;
    Linking.openURL(url);
  };

  const filtered = filter === 'all' ? products : products.filter(p => p.priority === filter);
  const categories = ['all', 'essential', 'recommended', 'optional'];

  if (!activePlan) return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontSize: 50, marginBottom: 16 }}>🛒</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8 }}>No Plan Active</Text>
        <Text style={{ fontSize: 14, color: COLORS.textMuted, textAlign: 'center' }}>Create a health plan first to get personalized product recommendations.</Text>
      </SafeAreaView>
    </LinearGradient>
  );

  return (
    <LinearGradient colors={[COLORS.navyDeep, COLORS.navyMid]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerSub}>NATURAL REMEDIES</Text>
            <Text style={styles.headerTitle}>Your Shop List</Text>
            <Text style={styles.headerPlan}>For: {activePlan.planTitle}</Text>
          </View>

          {/* Tip */}
          {tip ? (
            <View style={styles.tipCard}>
              <Ionicons name="bulb-outline" size={16} color={COLORS.gold} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ) : null}

          {/* Filter pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 24, marginBottom: 20 }} contentContainerStyle={{ gap: 8 }}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.filterPill, filter === cat && styles.filterPillActive]}
                onPress={() => setFilter(cat)}
              >
                <Text style={[styles.filterText, filter === cat && styles.filterTextActive]}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={fetchProducts} style={styles.refreshBtn}>
              <Ionicons name="refresh" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </ScrollView>

          {/* Products */}
          {loading ? (
            <View style={{ padding: 40, alignItems: 'center', gap: 12 }}>
              <ActivityIndicator color={COLORS.gold} size="large" />
              <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>Finding the best natural products for your plan...</Text>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={{ fontSize: 36, marginBottom: 12 }}>🌿</Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 14, textAlign: 'center' }}>No products in this category.</Text>
            </View>
          ) : (
            filtered.map(product => (
              <View key={product.id} style={styles.productCard}>
                <View style={styles.productHeader}>
                  <Text style={styles.productEmoji}>{product.emoji || '🌿'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>{product.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <View style={[styles.priorityBadge, { backgroundColor: PRIORITY_BG[product.priority] || '#1E3448' }]}>
                        <Text style={[styles.priorityText, { color: PRIORITY_COLOR[product.priority] || COLORS.textMuted }]}>
                          {(product.priority || 'optional').toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.category}>{product.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.price}>{product.priceRange || ''}</Text>
                </View>
                <Text style={styles.productDesc}>{product.description}</Text>
                {product.howToUse ? (
                  <View style={styles.howToUse}>
                    <Ionicons name="information-circle-outline" size={14} color={COLORS.gold} />
                    <Text style={styles.howToUseText}>{product.howToUse}</Text>
                  </View>
                ) : null}
                <View style={styles.shopRow}>
                  <TouchableOpacity style={styles.shopBtn} onPress={() => openAmazon(product.searchQuery || product.name)}>
                    <Text style={styles.shopBtnText}>🛒 Amazon</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.shopBtn, styles.iherbBtn]} onPress={() => openIHerb(product.searchQuery || product.name)}>
                    <Text style={styles.shopBtnText}>🌿 iHerb</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          {/* Disclaimer */}
          <View style={styles.disclaimer}>
            <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.textMuted} />
            <Text style={styles.disclaimerText}>
              Product suggestions are AI-generated based on your plan. Always read labels and consult your doctor before purchasing supplements.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
  headerSub: { fontSize: 10, color: '#6B8099', letterSpacing: 2, fontWeight: '700', marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#F0EAD6' },
  headerPlan: { fontSize: 13, color: '#6B8099', marginTop: 4 },
  tipCard: { marginHorizontal: 24, flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(201,168,76,0.1)', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(201,168,76,0.2)' },
  tipText: { flex: 1, fontSize: 13, color: '#B8C5D3', lineHeight: 18 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: '#1E3448', borderWidth: 1, borderColor: '#2C4A63' },
  filterPillActive: { backgroundColor: 'rgba(201,168,76,0.2)', borderColor: '#C9A84C' },
  filterText: { fontSize: 13, color: '#6B8099', fontWeight: '600' },
  filterTextActive: { color: '#C9A84C' },
  refreshBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1E3448', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#2C4A63' },
  emptyCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: '#2C4A63', borderStyle: 'dashed' },
  productCard: { marginHorizontal: 24, backgroundColor: '#1E3448', borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#2C4A63' },
  productHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  productEmoji: { fontSize: 28, width: 40 },
  productName: { fontSize: 15, fontWeight: '700', color: '#F0EAD6', lineHeight: 20 },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  priorityText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
  category: { fontSize: 11, color: '#6B8099' },
  price: { fontSize: 12, color: '#C9A84C', fontWeight: '600' },
  productDesc: { fontSize: 13, color: '#B8C5D3', lineHeight: 18, marginBottom: 10 },
  howToUse: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 14, backgroundColor: 'rgba(201,168,76,0.08)', borderRadius: 8, padding: 10 },
  howToUseText: { flex: 1, fontSize: 12, color: '#B8C5D3', lineHeight: 16 },
  shopRow: { flexDirection: 'row', gap: 10 },
  shopBtn: { flex: 1, backgroundColor: '#0D1B2A', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#2C4A63' },
  iherbBtn: { backgroundColor: 'rgba(76,175,130,0.08)', borderColor: 'rgba(76,175,130,0.3)' },
  shopBtnText: { fontSize: 13, fontWeight: '700', color: '#B8C5D3' },
  disclaimer: { marginHorizontal: 24, flexDirection: 'row', gap: 8, backgroundColor: '#1E3448', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#2C4A63' },
  disclaimerText: { flex: 1, fontSize: 12, color: '#6B8099', lineHeight: 16 },
});
