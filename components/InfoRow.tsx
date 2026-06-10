import React, { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Theme from '../constants/theme';

interface InfoRowProps {
  label: string;
  value: ReactNode;
  noBorder?: boolean;
}

export default function InfoRow({ label, value, noBorder = false }: InfoRowProps) {
  return (
    <View
      style={[
        styles.row,
        !noBorder && styles.border,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Text style={styles.value}>{value}</Text>
      ) : (
        <View>{value}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: Theme.separator,
  },
  label: {
    fontSize: 12,
    color: Theme.textMuted,
    fontWeight: '400',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: Theme.textPrimary,
    fontWeight: '600',
    textAlign: 'right',
    maxWidth: '60%',
  },
});
