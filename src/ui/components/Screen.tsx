import { FormScroll } from './FormScroll';
import React from 'react';
import { View } from 'react-native';
import { Text } from './Text';
import { Enter } from './Enter';
export function Screen({
  eyebrow,
  title,
  subtitle,
  children,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <FormScroll
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 34, gap: 18 }}
    >
      <Enter>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            {eyebrow && (
              <Text size={11} weight="700" muted style={{ letterSpacing: 2 }}>
                {eyebrow.toUpperCase()}
              </Text>
            )}
            {typeof title === 'string' ? (
              <Text
                accessibilityRole="header"
                size={32}
                weight="800"
                style={{ letterSpacing: -0.9 }}
              >
                {title}
              </Text>
            ) : (
              title
            )}
            {!!subtitle && (
              <Text size={14} muted>
                {subtitle}
              </Text>
            )}
          </View>
          {action}
        </View>
      </Enter>
      {children}
    </FormScroll>
  );
}
