import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Theme from '../constants/theme';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = Theme.status[status] ?? { bg: '#F5F5F5', text: '#616161', border: '#9E9E9E' };

  const paddingH = size === 'md' ? 10 : 7;
  const paddingV = size === 'md' ? 5  : 3;
  const fontSize = size === 'md' ? 13  : 11;

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: config.bg,
        borderRadius: Theme.r.full,
        paddingHorizontal: paddingH,
        paddingVertical: paddingV,
        borderWidth: config.border !== 'transparent' ? 1 : 0,
        borderColor: config.border !== 'transparent' ? config.border : undefined,
      }}
    >
      <Text style={{ fontSize, fontWeight: '600', color: config.text }}>
        {status}
      </Text>
    </View>
  );
}
