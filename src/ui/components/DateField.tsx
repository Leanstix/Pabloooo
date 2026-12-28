import React from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import { localDate, today } from '../utils';
import { Text } from './Text';

export function DateField({
  label,
  value,
  onChange,
  mode = 'date',
  clearable = false,
  caption,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  mode?: 'date' | 'time';
  clearable?: boolean;
  caption?: string;
}) {
  const { colors } = useTheme();
  const time = mode === 'time';
  // Parse calendar dates in local time. ISO date-only construction can shift a day west of UTC.
  const seed = new Date(time ? today() + 'T' + value + ':00' : (value || today()) + 'T12:00:00');
  const display = time
    ? value
    : !value
      ? 'Choose date'
      : seed.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
  function open() {
    Keyboard.dismiss();
    DateTimePickerAndroid.open({
      value: seed,
      mode,
      is24Hour: true,
      onValueChange: (_, chosen) =>
        onChange(time ? chosen.toTimeString().slice(0, 5) : localDate(chosen)),
    });
  }
  return (
    <View style={{ gap: 7 }}>
      {!caption && (
        <Text size={13} weight="600">
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={{ text: caption || display }}
          onPress={open}
          style={{
            flex: 1,
            flexDirection: 'row',
            gap: 8,
            justifyContent: caption ? 'center' : 'flex-start',
            alignItems: 'center',
            paddingHorizontal: 12,
            minHeight: 50,
          }}
        >
          <Ionicons
            name={time ? 'time-outline' : 'calendar-outline'}
            color={colors.muted}
            size={18}
          />
          <Text weight="500" muted={!value} style={{ flexShrink: 1 }}>
            {caption || display}
          </Text>
        </Pressable>
        {clearable && !!value && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear date"
            onPress={() => onChange('')}
            style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="close-circle" color={colors.muted} size={20} />
          </Pressable>
        )}
      </View>
    </View>
  );
}
