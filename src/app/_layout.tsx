import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { migrateDb } from '@/lib/db';
import { StoreProvider } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="drinks.db" onInit={migrateDb}>
      <StoreProvider>
        <StatusBar style="light" />
        <Tabs
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTintColor: colors.text,
            tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.muted,
            sceneStyle: { backgroundColor: colors.bg },
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Track',
              headerShown: false,
              tabBarIcon: ({ color, size }) => <Ionicons name="beer" size={size} color={color as string} />,
            }}
          />
          <Tabs.Screen
            name="reports"
            options={{
              title: 'Reports',
              tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color as string} />,
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'Settings',
              tabBarIcon: ({ color, size }) => <Ionicons name="settings-sharp" size={size} color={color as string} />,
            }}
          />
        </Tabs>
      </StoreProvider>
    </SQLiteProvider>
  );
}
