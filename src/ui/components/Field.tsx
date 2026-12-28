import React, { useRef, useContext, useState } from 'react';
import { FocusField } from './FormScroll';
import { TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../theme/Theme';
import { Text } from './Text';
export function Field({
  label,
  error,
  hint,
  style,
  ...props
}: TextInputProps & { label: string; error?: string; hint?: string }) {
  const { colors } = useTheme();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const focus = useContext(FocusField);
  const [focused, setFocused] = useState(false);
  const money = props.keyboardType === 'decimal-pad';
  return (
    <View style={{ gap: 7 }}>
      <Text size={13} weight="600">
        {label}
      </Text>
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          selectionColor={colors.positive}
          {...props}
          ref={input}
          onFocus={(event) => {
            setFocused(true);
            focus(input.current);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            focus(null);
            props.onBlur?.(event);
          }}
          style={[
            {
              backgroundColor: colors.surface,
              borderRadius: 14,
              minHeight: props.multiline ? 82 : 52,
              maxHeight: props.multiline ? 128 : undefined,
              textAlignVertical: props.multiline ? 'top' : 'center',
              color: colors.ink,
              paddingHorizontal: 15,
              paddingLeft: money ? 40 : 15,
              paddingVertical: 13,
              fontSize: 16,
              borderWidth: 1,
              borderColor: error ? colors.negative : focused ? colors.ink : colors.line,
            },
            style,
          ]}
        />
        {money && (
          <Text
            pointerEvents="none"
            size={19}
            muted
            weight="600"
            style={{ position: 'absolute', left: 14 }}
          >
            ₦
          </Text>
        )}
      </View>
      {error ? (
        <Text accessibilityRole="alert" size={12} color={colors.negative}>
          {error}
        </Text>
      ) : hint ? (
        <Text size={12} muted>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
