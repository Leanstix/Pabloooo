import React from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import { Text } from './Text';
export function QuickActions({
  expense,
  income,
  calculator,
}: {
  expense: () => void;
  income: () => void;
  calculator: () => void;
}) {
  const { colors } = useTheme();
  const actions = [
    {
      label: 'Add expense',
      icon: 'arrow-up-outline' as const,
      action: expense,
      color: colors.accent,
    },
    {
      label: 'Add income',
      icon: 'arrow-down-outline' as const,
      action: income,
      color: colors.violet,
    },
    {
      label: 'Calculate',
      icon: 'calculator-outline' as const,
      action: calculator,
      color: colors.orange,
    },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {actions.map((item) => (
        <Pressable
          key={item.label}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          onPress={item.action}
          style={({ pressed }) => ({
            opacity: pressed ? 0.65 : 1,
            flex: 1,
            alignItems: 'center',
            paddingVertical: 12,
            backgroundColor: colors.surface,
            borderRadius: 18,
            gap: 8,
            borderColor: colors.line,
            borderWidth: 1,
          })}
        >
          <View
            style={{
              backgroundColor: item.color,
              width: 45,
              height: 45,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name={item.icon}
              size={22}
              color={item.label === 'Add expense' ? colors.accentInk : colors.ink}
            />
          </View>
          <Text size={12} weight="600">
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
