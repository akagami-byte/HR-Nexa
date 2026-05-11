import React, { ReactNode } from 'react';
import { View, Text, ViewStyle } from 'react-native';
import Theme from '../constants/theme';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  padding?: number;
}

export default function Card({ children, style, padding = 16 }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: Theme.white,
          borderRadius: Theme.r.lg,
          padding,
          ...Theme.shadow.sm,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
