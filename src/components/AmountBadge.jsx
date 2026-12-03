import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatAmount } from '../core/ledger';

export default function AmountBadge({ label, cents, tone = 'primary' }) {
  return (
    <View style={[styles.badge, styles[tone] || styles.primary]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{formatAmount(cents)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  primary: {
    backgroundColor: '#1B4332',
  },
  muted: {
    backgroundColor: '#344E41',
  },
  label: {
    color: '#D8F3DC',
    fontSize: 13,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  amount: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
});
