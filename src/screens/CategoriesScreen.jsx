import React, { useMemo } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { byCategory, totalForMonth } from '../core/ledger';
import AmountBadge from '../components/AmountBadge';
import CategoryBar from '../components/CategoryBar';

export default function CategoriesScreen({ transactions, selectedMonth, onBack }) {
  const breakdown = useMemo(
    () => byCategory(transactions, selectedMonth),
    [transactions, selectedMonth],
  );
  const total = useMemo(() => totalForMonth(transactions, selectedMonth), [transactions, selectedMonth]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Categories</Text>
        <Text style={styles.subtitle}>
          {selectedMonth === 'all' ? 'All recorded spending' : `Breakdown for ${selectedMonth}`}
        </Text>

        <AmountBadge
          label={selectedMonth === 'all' ? 'All-time total' : 'Month total'}
          cents={total}
          tone="muted"
        />

        <View style={styles.card}>
          {breakdown.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Nothing to break down</Text>
              <Text style={styles.emptyBody}>
                Add transactions in this period and category totals will appear here.
              </Text>
            </View>
          ) : (
            breakdown.map((entry) => (
              <CategoryBar
                key={entry.id}
                label={entry.label}
                color={entry.color}
                total={entry.total}
                percentage={entry.percentage}
              />
            ))
          )}
        </View>

        <Pressable style={styles.backButton} onPress={onBack} accessibilityRole="button">
          <Text style={styles.backButtonText}>Back to transactions</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F7F2' },
  container: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 30, fontWeight: '700', color: '#102A43', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#52606D', marginBottom: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EB',
  },
  empty: { alignItems: 'center', paddingVertical: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#243B53', marginBottom: 8 },
  emptyBody: { fontSize: 14, color: '#52606D', textAlign: 'center', lineHeight: 20 },
  backButton: {
    marginTop: 20,
    backgroundColor: '#1B4332',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
