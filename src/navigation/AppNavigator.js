import React from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { COLORS } from '../constants/colors';
import { useApp } from '../context/AppContext';

import OnboardingScreen  from '../screens/OnboardingScreen';
import HomeScreen        from '../screens/HomeScreen';
import ChatScreen        from '../screens/ChatScreen';
import PlanScreen        from '../screens/PlanScreen';
import CheckinScreen     from '../screens/CheckinScreen';
import ProgressScreen    from '../screens/ProgressScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import ProfileScreen     from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_ICONS = {
  Home:        { emoji: '🏠', label: 'Home' },
  Plan:        { emoji: '📋', label: 'My Plan' },
  Progress:    { emoji: '📊', label: 'Progress' },
  Marketplace: { emoji: '🛒', label: 'Shop' },
  Profile:     { emoji: '👤', label: 'Profile' },
};

function CustomTabBar({ state, navigation }) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const icon = TAB_ICONS[route.name];
        return (
          <Pressable
            key={route.key}
            onPress={() => navigation.navigate(route.name)}
            style={({ pressed }) => [
              styles.tabItem,
              focused && styles.tabItemActive,
              pressed && { opacity: 0.7 }
            ]}
          >
            <Text style={[styles.tabEmoji, focused && styles.tabEmojiFocused]}>{icon.emoji}</Text>
            <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{icon.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home"        component={HomeScreen} />
      <Tab.Screen name="Plan"        component={PlanScreen} />
      <Tab.Screen name="Progress"    component={ProgressScreen} />
      <Tab.Screen name="Marketplace" component={MarketplaceScreen} />
      <Tab.Screen name="Profile"     component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { userProfile, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.navyDeep, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.gold} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userProfile
          ? <Stack.Screen name="Main"       component={MainTabs} />
          : <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        }
        <Stack.Screen name="Chat"    component={ChatScreen}    options={{ presentation: 'modal' }} />
        <Stack.Screen name="Checkin" component={CheckinScreen} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.navyMid,
    paddingBottom: 28,
    paddingTop: 10,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.navyBorder,
  },
  tabItem:         { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, borderRadius: 12 },
  tabItemActive:   { backgroundColor: COLORS.goldGlow },
  tabEmoji:        { fontSize: 20, opacity: 0.5 },
  tabEmojiFocused: { opacity: 1 },
  tabLabel:        { fontSize: 9, color: COLORS.textMuted, marginTop: 3, fontWeight: '600' },
  tabLabelFocused: { color: COLORS.goldLight },
});