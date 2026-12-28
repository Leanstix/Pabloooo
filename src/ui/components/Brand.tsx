import React from 'react';
import { Image, View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import logo from '../../../assets/icon.png';
import city from '../../../assets/ibadan.jpg';
import { Text } from './Text';
import { useTheme } from '../theme/Theme';

export function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Image accessible={false} source={logo} style={{ width: 42, height: 42, borderRadius: 14 }} />
      <Text
        size={24}
        weight="800"
        color={inverse ? '#FFFFFF' : undefined}
        style={{ letterSpacing: -1 }}
      >
        Pabloooo
      </Text>
    </View>
  );
}

export function Skyline({ children, style }: ViewProps) {
  return (
    <View style={{ backgroundColor: '#100831', overflow: 'hidden' }}>
      <Image
        source={city}
        accessible={false}
        style={{ position: 'absolute', right: 0, top: 0, height: '100%', aspectRatio: 2.5 }}
      />
      <LinearGradient
        colors={['rgba(13,8,48,.86)', 'rgba(13,8,48,.42)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 0 }}
        style={[{ padding: 20, gap: 6 }, style]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

export function Backdrop() {
  const { dark, colors } = useTheme();
  return (
    <LinearGradient
      pointerEvents="none"
      colors={[dark ? '#232142' : '#E7E4F6', colors.background]}
      start={{ x: 1, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 285 }}
    />
  );
}
