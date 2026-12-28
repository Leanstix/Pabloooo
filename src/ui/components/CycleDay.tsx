import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import { Sheet } from './Sheet';
import { Text } from './Text';

export function CycleDay({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text size={13} weight="600">
        Budget cycle starts on
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose cycle start day"
        accessibilityValue={{ text: 'Day ' + value }}
        onPress={() => setOpen(true)}
        style={{
          minHeight: 52,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 14,
          borderRadius: 14,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <Ionicons name="calendar-outline" color={colors.muted} size={19} />
        <Text weight="600" style={{ flex: 1 }}>
          Day {value} of each month
        </Text>
        <Ionicons name="chevron-down" color={colors.muted} size={18} />
      </Pressable>
      {value > 28 && (
        <Text size={12} muted>
          Shorter months use their last day.
        </Text>
      )}
      {open && (
        <Sheet
          visible
          title="Cycle start day"
          subtitle="Choose the day your monthly budget resets."
          onClose={() => setOpen(false)}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={'Day ' + day}
                accessibilityState={{ selected: day === value }}
                onPress={() => {
                  onChange(day);
                  setOpen(false);
                }}
                style={({ pressed }) => ({
                  width: '16.66%',
                  height: 50,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor:
                    value === day ? colors.accent : pressed ? colors.raised : 'transparent',
                  borderRadius: 16,
                })}
              >
                <Text weight="700" color={day === value ? colors.accentInk : colors.ink}>
                  {day}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text muted size={13}>
            For days 29 to 31, shorter months use their last day.
          </Text>
        </Sheet>
      )}
    </View>
  );
}
