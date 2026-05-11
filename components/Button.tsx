import React from 'react';
import { Pressable, Text, ViewStyle, StyleSheet, ActivityIndicator } from 'react-native';
import Theme from '../constants/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'success';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const variantConfig: Record<Variant, { bg: string; text: string; border?: string }> = {
  primary:   { bg: Theme.primary,  text: Theme.white },
  secondary: { bg: '#F5F5F5',      text: Theme.textPrimary },
  danger:    { bg: Theme.danger,   text: Theme.white },
  success:   { bg: Theme.success,  text: Theme.white },
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  const config = variantConfig[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: isDisabled ? '#E0E0E0' : config.bg },
        pressed && !isDisabled && { opacity: 0.85, transform: [{ scale: 0.97 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={isDisabled ? Theme.textMuted : config.text} />
      ) : (
        <Text style={[styles.text, { color: isDisabled ? Theme.textMuted : config.text }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 48,
    borderRadius: Theme.r.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
});
