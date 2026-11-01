import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BarChart } from '@/components/BarChart';
import { formatMoney } from '@/lib/currencies';
import { formatDate } from '@/lib/day';
import { computeReport, computeStreaks, Range, RANGE_LABELS } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

const RANGES: Range[] = ['7d', '30d', '12m', 'all'];

const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString();

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
      {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
    </View>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function ReportsScreen() {
  const { drinks, settings } = useStore();
  const [range, setRange] = useState<Range>('7d');

  const report = useMemo(() => computeReport(drinks, range, settings.currency), [drinks, range, settings.currency]);
  const streaks = useMemo(() => computeStreaks(drinks), [drinks]);
  const money = (n: number) => formatMoney(n, settings.currency);
  const labelEvery = range === '30d' ? 5 : 1;

  if (!drinks.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No drinks yet</Text>
        <Text style={styles.emptyText}>Log a few drinks on the Track tab and your reports will show up here.</Text>
      </View>
    );
  }

  const fin = report.finance;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.segment}>
        {RANGES.map((r) => (
          <Pressable key={r} onPress={() => setRange(r)} style={[styles.segBtn, range === r && styles.segActive]}>
            <Text style={[styles.segText, range === r && styles.segTextActive]}>{RANGE_LABELS[r]}</Text>
          </Pressable>
        ))}
      </View>

      <Card title="Overview">
        <View style={styles.grid}>
          <Stat label="Drinks" value={String(report.total)} />
          <Stat label="Drinking days" value={String(report.drinkingDays)} hint={`of ${report.periodDays}`} />
          <Stat label="Dry days" value={String(report.dryDays)} />
          <Stat label="Per drinking day" value={fmt1(report.avgPerDrinkingDay)} />
          <Stat label="Per week" value={fmt1(report.avgPerWeek)} />
          <Stat
            label="Biggest day"
            value={report.biggestDay ? String(report.biggestDay.count) : '–'}
            hint={report.biggestDay ? formatDate(report.biggestDay.date) : undefined}
          />
        </View>
      </Card>

      <Card title={report.barsTitle}>
        <BarChart data={report.bars} labelEvery={labelEvery} />
      </Card>

      {settings.financeEnabled && (
        <Card title="Spending">
          {fin ? (
            <>
              <View style={styles.grid}>
                <Stat label="Total spent" value={money(fin.spent)} />
                <Stat label="Avg per drink" value={money(fin.avgPerDrink)} />
                <Stat label="Avg per night" value={money(fin.avgPerDrinkingDay)} />
                <Stat
                  label="Priciest day"
                  value={fin.priciestDay ? money(fin.priciestDay.amount) : '–'}
                  hint={fin.priciestDay ? formatDate(fin.priciestDay.date) : undefined}
                />
                <Stat label="Priced drinks" value={String(fin.pricedCount)} hint={`of ${report.total}`} />
                <Stat label="Projected / year" value={money((fin.spent / report.periodDays) * 365)} />
              </View>
              <View style={{ height: 16 }} />
              <BarChart
                data={fin.bars}
                color={colors.green}
                labelEvery={labelEvery}
                formatValue={(v) => String(Math.round(v))}
              />
              {fin.otherCurrencyCount > 0 && (
                <Text style={styles.note}>
                  {fin.otherCurrencyCount} drink(s) priced in another currency aren't included.
                </Text>
              )}
            </>
          ) : (
            <Text style={styles.note}>No priced drinks in this period yet.</Text>
          )}
        </Card>
      )}

      <Card title="Streaks">
        <View style={styles.grid}>
          <Stat label="Current dry streak" value={`${streaks.currentDry}d`} />
          <Stat label="Longest dry streak" value={`${streaks.longestDry}d`} />
          <Stat label="Longest drinking run" value={`${streaks.longestDrinking}d`} />
        </View>
      </Card>

      <Card title="Day of the week">
        <BarChart data={report.weekdays} />
        {report.topWeekday && <Text style={styles.note}>Your big night: {report.topWeekday}</Text>}
      </Card>

      <Card title="Time of night">
        <BarChart data={report.hours} labelEvery={4} height={100} />
        {report.peakHour && <Text style={styles.note}>Peak hour: {report.peakHour}</Text>}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  segment: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segActive: { backgroundColor: colors.accent },
  segText: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  segTextActive: { color: '#1A1100' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  stat: { width: '33.33%', paddingRight: 8 },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  statHint: { color: colors.muted, fontSize: 10, marginTop: 1, opacity: 0.8 },
  note: { color: colors.muted, fontSize: 13, marginTop: 12 },
  empty: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: colors.muted, fontSize: 15, textAlign: 'center' },
});
