import { FormScroll } from './FormScroll';
import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Text } from './Text';
export function Sheet({
  title,
  subtitle,
  visible,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduced ? 'none' : 'slide'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}>
        <Pressable
          accessibilityLabel="Close dialog"
          onPress={onClose}
          style={{ flex: 1, minHeight: 22 }}
        />
        <View
          style={{
            maxHeight: '92%',
            backgroundColor: colors.background,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
          }}
        >
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.line,
              alignSelf: 'center',
              marginTop: 10,
            }}
          />
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: 6,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                size={24}
                weight="800"
                style={{ letterSpacing: -0.6 }}
                accessibilityRole="header"
              >
                {title}
              </Text>
              {!!subtitle && (
                <Text muted size={13}>
                  {subtitle}
                </Text>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={{
                backgroundColor: colors.raised,
                borderRadius: 22,
                height: 44,
                width: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
          </View>
          <FormScroll
            contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: 40, gap: 15 }}
          >
            {children}
          </FormScroll>
        </View>
      </View>
    </Modal>
  );
}
