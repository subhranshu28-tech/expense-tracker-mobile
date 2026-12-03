import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CATEGORIES, parseAmount, validateTransaction } from '../core/ledger';

function todayIso() {
  const now = new Date();
  // Shift by the local timezone offset so the default date matches the user's day.
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function makeId() {
  return `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function AddTransactionScreen({ onSave, onCancel }) {
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso());
  const [errors, setErrors] = useState([]);

  const previewAmount = useMemo(() => parseAmount(amountText), [amountText]);

  function handleSave() {
    const amount = parseAmount(amountText);
    const draft = {
      id: makeId(),
      amount: amount ?? -1,
      category,
      note,
      date,
    };
    const nextErrors = validateTransaction(draft);
    if (amount === null) {
      nextErrors.unshift('Amount must be a positive number like 12.34.');
    }
    const uniqueErrors = [...new Set(nextErrors)];
    if (uniqueErrors.length > 0) {
      setErrors(uniqueErrors);
      return;
    }
    onSave({ ...draft, amount });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add transaction</Text>
        <Text style={styles.subtitle}>Track spending with a clear amount, category, and date.</Text>

        <Text style={styles.label}>Amount (USD)</Text>
        <TextInput
          value={amountText}
          onChangeText={setAmountText}
          placeholder="12.34"
          keyboardType="decimal-pad"
          inputMode="decimal"
          style={styles.input}
          accessibilityLabel="Amount in dollars"
        />
        <Text style={styles.hint}>
          {previewAmount === null ? 'Enter a positive amount with up to 2 decimals.' : `Stored as ${previewAmount} cents.`}
        </Text>

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((item) => {
            const active = item.id === category;
            return (
              <Pressable
                key={item.id}
                onPress={() => setCategory(item.id)}
                style={[styles.categoryChip, active && { backgroundColor: item.color, borderColor: item.color }]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Note</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Coffee with team"
          maxLength={120}
          style={styles.input}
          accessibilityLabel="Note"
        />

        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="2026-03-01"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          accessibilityLabel="Date"
        />

        {errors.length > 0 ? (
          <View style={styles.errorBox}>
            {errors.map((error) => (
              <Text key={error} style={styles.errorText}>
                • {error}
              </Text>
            ))}
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable style={styles.secondary} onPress={onCancel} accessibilityRole="button">
            <Text style={styles.secondaryText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.primary} onPress={handleSave} accessibilityRole="button">
            <Text style={styles.primaryText}>Save</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F7F2' },
  container: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 30, fontWeight: '700', color: '#102A43', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#52606D', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#243B53', marginBottom: 8, marginTop: 8 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD2D9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#102A43',
  },
  hint: { fontSize: 12, color: '#7B8794', marginTop: 6, marginBottom: 4 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD2D9',
    backgroundColor: '#FFFFFF',
  },
  categoryChipText: { color: '#334E68', fontSize: 13, fontWeight: '500' },
  categoryChipTextActive: { color: '#FFFFFF' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  errorText: { color: '#991B1B', fontSize: 13, marginBottom: 2 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 24 },
  primary: {
    flex: 1,
    backgroundColor: '#1B4332',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  secondary: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD2D9',
  },
  secondaryText: { color: '#334E68', fontWeight: '600', fontSize: 16 },
});
