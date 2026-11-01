import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { CURRENCIES } from '@/lib/currencies';
import { DAY_CUTOFF_HOUR } from '@/lib/day';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function SettingsScreen() {
  const { settings, updateSettings, deleteAllDrinks, drinks } = useStore();

  const confirmDelete = () => {
    Alert.alert('Delete all drinks?', `This permanently removes all ${drinks.length} logged drinks.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAllDrinks },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.section}>FINANCE</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Track spending</Text>
            <Text style={styles.rowHint}>Ask for the price each time you add a drink.</Text>
          </View>
          <Switch
            value={settings.financeEnabled}
            onValueChange={(v) => updateSettings({ financeEnabled: v })}
            trackColor={{ true: colors.accent, false: colors.border }}
          />
        </View>
      </View>

      {settings.financeEnabled && (
        <>
          <Text style={styles.section}>CURRENCY</Text>
          <View style={styles.card}>
            {CURRENCIES.map((c, i) => {
              const selected = c.code === settings.currency;
              return (
                <Pressable
                  key={c.code}
                  onPress={() => updateSettings({ currency: c.code })}
                  style={({ pressed }) => [
                    styles.row,
                    i > 0 && styles.divider,
                    pressed && { opacity: 0.6 },
                  ]}>
                  <Text style={styles.currSymbol}>{c.symbol.trim()}</Text>
                  <Text style={[styles.rowTitle, { flex: 1 }]}>
                    {c.name} <Text style={styles.rowHint}>{c.code}</Text>
                  </Text>
                  {selected && <Ionicons name="checkmark" size={20} color={colors.accent} />}
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Text style={styles.section}>GENERAL</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Day resets at {DAY_CUTOFF_HOUR}:00 AM</Text>
            <Text style={styles.rowHint}>Drinks after midnight still count toward the same night.</Text>
          </View>
        </View>
        <View style={[styles.row, styles.divider]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Data is stored on this phone</Text>
            <Text style={styles.rowHint}>No account, works offline.</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Pressable onPress={confirmDelete} disabled={!drinks.length} style={[styles.row, !drinks.length && { opacity: 0.4 }]}>
          <Ionicons name="trash" size={18} color={colors.danger} />
          <Text style={[styles.rowTitle, { color: colors.danger }]}>Delete all drinks</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  section: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1.5, marginTop: 16, marginBottom: 8, marginLeft: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  rowTitle: { color: colors.text, fontSize: 16 },
  rowHint: { color: colors.muted, fontSize: 13, marginTop: 2 },
  currSymbol: { color: colors.accent, fontSize: 16, fontWeight: '700', width: 40 },
});
