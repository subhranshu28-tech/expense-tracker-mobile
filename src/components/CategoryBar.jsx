import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatAmount } from '../core/ledger';

export default function CategoryBar({ label, color, total, percentage }) {
  const safeWidth = Math.max(0, Math.min(100, percentage));

  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <View style={styles.labelWrap}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.label}>{label}</Text>
        </View>
        <Text style={styles.value}>
          {formatAmount(total)} · {percentage}%
        </Text>
      </View>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={`${label} share`}
        accessibilityValue={{ min: 0, max: 100, now: safeWidth }}
      >
        <View style={[styles.fill, { width: `${safeWidth}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    color: '#1F2933',
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    color: '#52606D',
    marginLeft: 12,
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E4E7EB',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
