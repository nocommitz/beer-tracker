import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CostModal } from '@/components/CostModal';
import { formatMoney } from '@/lib/currencies';
import { dayKey } from '@/lib/day';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

function timeAgo(ms: number): string {
  const min = Math.floor(ms / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ${min % 60}m ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

export default function TrackScreen() {
  const { drinks, settings, addDrink, undoLast } = useStore();
  const [costOpen, setCostOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const scale = useRef(new Animated.Value(1)).current;

  // Re-render every 30s so "tonight" rolls over at 6 AM and "last drink" stays fresh.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(id);
  }, [toast]);

  const tonight = useMemo(() => {
    const key = dayKey(now);
    return drinks.filter((d) => dayKey(d.ts) === key);
  }, [drinks, now]);

  const tonightSpent = tonight.reduce(
    (sum, d) => (d.cost != null && d.currency === settings.currency ? sum + d.cost : sum),
    0,
  );

  const lastPriced = useMemo(() => {
    for (let i = drinks.length - 1; i >= 0; i--) {
      const d = drinks[i];
      if (d.cost != null && d.currency === settings.currency) return d.cost;
    }
    return null;
  }, [drinks, settings.currency]);

  const last = drinks[drinks.length - 1];

  const bounce = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
  };

  const commit = async (cost: number | null) => {
    setCostOpen(false);
    await addDrink(cost);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setToast(cost != null ? `Added · ${formatMoney(cost, settings.currency)}` : 'Drink added');
  };

  const onPress = () => {
    bounce();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (settings.financeEnabled) setCostOpen(true);
    else commit(null);
  };

  const onUndo = async () => {
    const removed = await undoLast();
    if (removed) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setToast('Last drink removed');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>TONIGHT</Text>
        <Text style={styles.count}>{tonight.length}</Text>
        <Text style={styles.sub}>
          {tonight.length === 1 ? 'drink' : 'drinks'}
          {settings.financeEnabled && tonightSpent > 0
            ? `  ·  ${formatMoney(tonightSpent, settings.currency)}`
            : ''}
        </Text>
      </View>

      <View style={styles.center}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Add one drink">
            <Ionicons name="beer" size={72} color="#1A1100" />
            <Text style={styles.buttonText}>+1</Text>
          </Pressable>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.toast}>{toast ?? (last ? `Last drink ${timeAgo(now - last.ts)}` : 'Tap to log your first drink')}</Text>
        <Pressable
          onPress={onUndo}
          disabled={!last}
          style={({ pressed }) => [styles.undo, !last && styles.undoDisabled, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-undo" size={18} color={colors.text} />
          <Text style={styles.undoText}>Undo last drink</Text>
        </Pressable>
        <Text style={styles.allTime}>{drinks.length} all time</Text>
      </View>

      <CostModal
        visible={costOpen}
        currency={settings.currency}
        initialCost={lastPriced}
        onSubmit={commit}
        onCancel={() => setCostOpen(false)}
      />
    </SafeAreaView>
  );
}

const BUTTON = 240;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: 'center', paddingTop: 24 },
  headerLabel: { color: colors.muted, fontSize: 13, fontWeight: '700', letterSpacing: 2 },
  count: { color: colors.text, fontSize: 80, fontWeight: '800', lineHeight: 90 },
  sub: { color: colors.muted, fontSize: 17 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  button: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 8,
    borderColor: colors.accentDark,
    shadowColor: colors.accent,
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  buttonPressed: { backgroundColor: colors.accentDark },
  buttonText: { color: '#1A1100', fontSize: 34, fontWeight: '800', marginTop: 4 },
  footer: { alignItems: 'center', gap: 14, paddingBottom: 24 },
  toast: { color: colors.muted, fontSize: 15, height: 20 },
  undo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  undoDisabled: { opacity: 0.35 },
  undoText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  allTime: { color: colors.muted, fontSize: 13 },
});
