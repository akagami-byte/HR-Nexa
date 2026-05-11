import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import Theme from '../constants/theme';

interface FilterChipsProps {
  options: string[];
  selected: string;
  onChange: (value: string) => void;
}

export default function FilterChips({ options, selected, onChange }: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      {options.map((opt) => {
        const isActive = selected === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.chip,
              isActive ? styles.chipActive : styles.chipInactive,
            ]}
          >
            <Text style={[styles.chipText, isActive ? styles.textActive : styles.textInactive]}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: Theme.r.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: Theme.primary,
  },
  chipInactive: {
    backgroundColor: '#F0F0F0',
  },
  chipText: {
    fontSize: 13,
  },
  textActive: {
    color: Theme.white,
    fontWeight: '600',
  },
  textInactive: {
    color: Theme.textSecondary,
    fontWeight: '400',
  },
});
