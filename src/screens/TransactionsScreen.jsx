import React, { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CATEGORIES, formatAmount, monthsAvailable, totalForMonth } from '../core/ledger';
import AmountBadge from '../components/AmountBadge';

const categoryLookup = new Map(CATEGORIES.map((category) => [category.id, category]));

function MonthChip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.chipText, active ? styles.chipTextActive : styles.chipTextIdle]}>
        {label}
      </Text>
    </Pressable>
  );
}

function TransactionRow({ item, onDelete }) {
  const category = categoryLookup.get(item.category);
  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <View style={styles.rowTitleWrap}>
          <View style={[styles.categoryDot, { backgroundColor: category?.color || '#8D99AE' }]} />
          <Text style={styles.rowCategory}>{category?.label || item.category}</Text>
        </View>
        <Text style={styles.rowNote}>{item.note || 'No note'}</Text>
        <Text style={styles.rowDate}>{item.date}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowAmount}>{formatAmount(item.amount)}</Text>
        <Pressable
          onPress={() => onDelete(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${category?.label || 'transaction'} from ${item.date}`}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function TransactionsScreen({
  transactions,
  selectedMonth,
  onSelectMonth,
  onDeleteTransaction,
  onNavigate,
}) {
  const months = useMemo(() => monthsAvailable(transactions), [transactions]);
  const filtered = useMemo(() => {
    const base =
      selectedMonth === 'all'
        ? transactions
        : transactions.filter((item) => item.date.slice(0, 7) === selectedMonth);
    return [...base].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [transactions, selectedMonth]);
  const total = useMemo(
    () => totalForMonth(transactions, selectedMonth),
    [transactions, selectedMonth],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Expenses</Text>
        <AmountBadge
          label={selectedMonth === 'all' ? 'All-time total' : `Total for ${selectedMonth}`}
          cents={total}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          contentContainerStyle={styles.chipRowContent}
        >
          <MonthChip
            label="All"
            active={selectedMonth === 'all'}
            onPress={() => onSelectMonth('all')}
          />
          {months.map((month) => (
            <MonthChip
              key={month}
              label={month}
              active={selectedMonth === month}
              onPress={() => onSelectMonth(month)}
            />
          ))}
        </ScrollView>

        <View style={styles.actions}>
          <Pressable style={styles.primaryAction} onPress={() => onNavigate('add')}>
            <Text style={styles.primaryActionText}>Add transaction</Text>
          </Pressable>
          <Pressable style={styles.secondaryAction} onPress={() => onNavigate('categories')}>
            <Text style={styles.secondaryActionText}>Category breakdown</Text>
          </Pressable>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionRow item={item} onDelete={onDeleteTransaction} />}
          contentContainerStyle={filtered.length === 0 ? styles.emptyContainer : styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No transactions yet</Text>
              <Text style={styles.emptyBody}>
                Add your first expense to see monthly totals and category trends.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F7F2' },
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  title: { fontSize: 30, fontWeight: '700', color: '#102A43', marginBottom: 12 },
  chipRow: { maxHeight: 44, marginBottom: 12 },
  chipRowContent: { paddingRight: 8, alignItems: 'center' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginRight: 8,
    borderWidth: 1,
  },
  chipActive: { backgroundColor: '#1B4332', borderColor: '#1B4332' },
  chipIdle: { backgroundColor: '#FFFFFF', borderColor: '#CBD2D9' },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  chipTextIdle: { color: '#334E68' },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  primaryAction: {
    flex: 1,
    backgroundColor: '#1B4332',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryActionText: { color: '#FFFFFF', fontWeight: '600' },
  secondaryAction: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD2D9',
  },
  secondaryActionText: { color: '#1B4332', fontWeight: '600' },
  listContent: { paddingBottom: 24 },
  row: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E4E7EB',
  },
  rowMain: { flex: 1, paddingRight: 12 },
  rowTitleWrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  categoryDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  rowCategory: { fontSize: 15, fontWeight: '600', color: '#243B53' },
  rowNote: { fontSize: 14, color: '#52606D', marginBottom: 2 },
  rowDate: { fontSize: 12, color: '#7B8794' },
  rowRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  rowAmount: { fontSize: 16, fontWeight: '700', color: '#102A43', marginBottom: 8 },
  deleteButton: { paddingVertical: 4, paddingHorizontal: 2 },
  deleteText: { color: '#B91C1C', fontWeight: '600', fontSize: 13 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#243B53', marginBottom: 8 },
  emptyBody: { fontSize: 14, color: '#52606D', textAlign: 'center', lineHeight: 20 },
});
