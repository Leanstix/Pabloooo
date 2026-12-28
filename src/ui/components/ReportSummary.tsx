import React from 'react';
import { View } from 'react-native';
import { formatMoney, type Summary } from '../../domain';
import { useTheme } from '../theme/Theme';
import { Text } from './Text';

export function ReportSummary({ totals }: { totals: Summary }) {
  const { colors } = useTheme();
  const { incomeKobo: income, expenseKobo: spending, balanceKobo: balance, count } = totals;
  return (
    <View style={{ backgroundColor: colors.hero, borderRadius: 22, padding: 20, gap: 14 }}>
      <View style={{ gap: 4 }}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Text color="#DDDDF4" size={13} weight="600">
            Net cash flow
          </Text>
          <Text color={colors.accent} size={12} weight="600">
            {count} {count === 1 ? 'entry' : 'entries'}
          </Text>
        </View>
        <Text
          size={32}
          style={{ letterSpacing: -0.9 }}
          weight="800"
          color={balance < 0 ? '#FFB39F' : colors.heroText}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {formatMoney(balance)}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {[
          { label: 'Income', amount: income, color: '#83E2CE' },
          { label: 'Spending', amount: spending, color: '#FFB39F' },
        ].map((item) => (
          <View key={item.label} style={{ flex: 1, gap: 4 }}>
            <Text size={12} color={item.color}>
              {item.label}
            </Text>
            <Text
              size={18}
              color={colors.heroText}
              weight="700"
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {formatMoney(item.amount)}
            </Text>
          </View>
        ))}
      </View>
      <View style={{ borderTopWidth: 1, borderColor: '#48476A', paddingTop: 12 }}>
        <Text color="#E1E1F6" size={13}>
          {!count
            ? 'No entries in this period.'
            : !income
              ? 'No income recorded in this period.'
              : balance < 0
                ? 'Spending exceeded income by ' + formatMoney(-balance) + '.'
                : ((spending / income) * 100).toFixed(1) + '% of recorded income spent.'}
        </Text>
      </View>
    </View>
  );
}
