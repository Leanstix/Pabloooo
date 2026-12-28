import React from 'react';
import { View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatMoney } from '../../domain';
import { Text } from './Text';
import { Skyline } from './Brand';
import { useTheme } from '../theme/Theme';

export function BalanceCard({
  balance,
  income,
  spending,
  period,
}: {
  balance: number;
  income: number;
  spending: number;
  period: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: colors.hero }}>
      <Skyline style={{ minHeight: 148, justifyContent: 'center' }}>
        <Text size={13} color="#ECEAFB" weight="500">
          Cycle balance
        </Text>
        <Text
          size={36}
          weight="800"
          adjustsFontSizeToFit
          numberOfLines={1}
          color={colors.heroText}
          style={{ letterSpacing: -1, marginRight: 30, fontVariant: ['tabular-nums'] }}
        >
          {formatMoney(balance)}
        </Text>
        <Text size={13} weight="600" color="#FFE188">
          {period}
        </Text>
      </Skyline>
      <View style={{ flexDirection: 'row', paddingVertical: 16 }}>
        {[
          { label: 'Money in', value: income, icon: 'arrow-down' as const, color: '#76E5C2' },
          { label: 'Money out', value: spending, icon: 'arrow-up' as const, color: '#FFB398' },
        ].map((item, i) => (
          <View
            key={item.label}
            style={{
              flex: 1,
              paddingHorizontal: 18,
              gap: 4,
              borderLeftWidth: i,
              borderColor: '#454568',
            }}
          >
            <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
              <Ionicons name={item.icon} size={15} color={item.color} />
              <Text color="#D9D8ED" size={12}>
                {item.label}
              </Text>
            </View>
            <Text
              color={colors.heroText}
              size={18}
              weight="700"
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {formatMoney(item.value)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
