import { DateField } from '../components/DateField';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { AppController } from '../../app/contracts';
import { prepareReport, shiftPeriod } from '../report';
import { Screen } from '../components/Screen';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import type { ReportPeriod } from '../../domain';
import { Card } from '../components/Card';

import { Text } from '../components/Text';
import { Button } from '../components/Button';
import { Section } from '../components/Section';
import { CashflowChart } from '../components/CashflowChart';
import { ReportSummary } from '../components/ReportSummary';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { useTask } from '../hooks/useTask';
import { today } from '../utils';
const periods = [
  ['day', 'Day'],
  ['week', 'Week'],
  ['month', 'Month'],
  ['quarter', 'Qtr'],
  ['year', 'Year'],
  ['custom', 'Custom'],
] as const;
export function Insights({ controller }: { controller: AppController }) {
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [anchor, setAnchor] = useState(today());
  const [start, setStart] = useState(today().slice(0, 8) + '01');
  const [end, setEnd] = useState(today());
  const task = useTask();
  const report = prepareReport(controller.state, { period, anchor, start, end });
  const { colors } = useTheme();
  const date = new Date(anchor + 'T12:00:00');
  const fullDate = (value: Date) =>
    value.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
  function periodTitle() {
    if (period === 'month')
      return date.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
    if (period === 'year') return String(date.getFullYear());
    if (period === 'quarter')
      return 'Q' + (Math.floor(date.getMonth() / 3) + 1) + ' · ' + date.getFullYear();
    if (period === 'week' && report.ok) {
      const a = new Date(report.range.start),
        b = new Date(Date.parse(report.range.end) - 1);
      return (
        (a.getFullYear() === b.getFullYear()
          ? a.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
          : fullDate(a)) +
        ' – ' +
        fullDate(b)
      );
    }
    return fullDate(date);
  }
  function step(direction: 1 | -1) {
    const next = shiftPeriod(anchor, period, direction);
    return (
      <Pressable
        accessibilityRole="button"
        disabled={!next}
        accessibilityState={{ disabled: !next }}
        accessibilityLabel={direction === 1 ? 'Next period' : 'Previous period'}
        onPress={() => next && setAnchor(next)}
        style={({ pressed }) => ({
          width: 44,
          height: 48,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 14,
          backgroundColor: pressed ? colors.raised : colors.surface,
          opacity: next ? 1 : 0.4,
        })}
      >
        <Ionicons
          color={colors.ink}
          name={direction === 1 ? 'chevron-forward' : 'chevron-back'}
          size={20}
        />
      </Pressable>
    );
  }
  return (
    <Screen title="Insights">
      <View style={{ gap: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            padding: 3,
            backgroundColor: colors.surface,
            borderRadius: 16,
          }}
        >
          {periods.map(([key, label]) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === 'quarter' ? 'Quarter' : label}
              accessibilityState={{ selected: period === key }}
              onPress={() => setPeriod(key)}
              style={{
                flex: key === 'custom' ? 1.35 : 1,
                minHeight: 44,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: key === period ? colors.ink : 'transparent',
                borderRadius: 13,
              }}
            >
              <Text
                size={12}
                weight="700"
                color={period === key ? colors.background : colors.muted}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
        {period === 'custom' ? (
          <View style={{ gap: 10, flexDirection: 'row' }}>
            <View style={{ flex: 1 }}>
              <DateField label="From (inclusive)" value={start} onChange={setStart} />
            </View>
            <View style={{ flex: 1 }}>
              <DateField label="To (inclusive)" value={end} onChange={setEnd} />
            </View>
          </View>
        ) : (
          <View style={{ gap: 8, flexDirection: 'row', alignItems: 'center' }}>
            {step(-1)}
            <View style={{ flex: 1 }}>
              <DateField
                label="Date within period"
                caption={periodTitle()}
                value={anchor}
                onChange={setAnchor}
              />
            </View>
            {step(1)}
          </View>
        )}
      </View>
      {report.ok ? (
        <>
          <ReportSummary totals={report.totals} />
          <Card>
            <Section
              title="Cash flow"
              detail={period === 'day' ? 'Hour by hour · local time' : undefined}
            />
            {report.totals.count ? (
              <CashflowChart points={report.points} hourly={period === 'day'} />
            ) : (
              <Text muted>Choose a period with entries to explore income and spending.</Text>
            )}
          </Card>
          {report.totals.expenseKobo > 0 && (
            <Card>
              <Section
                title="Spending by category"
                detail="Share of total spending, highest first"
              />
              <CategoryBreakdown state={controller.state} range={report.range} />
            </Card>
          )}
        </>
      ) : (
        <Card>
          <Text accessibilityRole="alert">{report.error}</Text>
          <Text size={12} muted>
            Your saved entries are unchanged. Adjust the dates above to continue.
          </Text>
        </Card>
      )}
      {task.error ? <Text accessibilityRole="alert">{task.error}</Text> : null}
      <Button
        label="Export this report"
        icon="download-outline"
        variant="secondary"
        busy={task.busy}
        disabled={!report.ok}
        onPress={() => {
          if (report.ok) task.run(() => controller.exportSpreadsheet(report.range));
        }}
      />
    </Screen>
  );
}
