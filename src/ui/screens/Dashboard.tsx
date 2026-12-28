import React from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { AppController } from '../../app/contracts';
import { cycleRange, formatMoney, summarize, plan } from '../../domain';
import { Wordmark } from '../components/Brand';
import { Screen } from '../components/Screen';
import { BalanceCard } from '../components/BalanceCard';
import { QuickActions } from '../components/QuickActions';
import { Section } from '../components/Section';
import { Card } from '../components/Card';
import { Text } from '../components/Text';
import { Enter } from '../components/Enter';
import { EmptyState } from '../components/EmptyState';
import { TransactionRow } from '../components/TransactionRow';
import { useTheme } from '../theme/Theme';
import { friendlyDate, today } from '../utils';
import type { EntryDraft } from './EntryEditor';
export function Dashboard({
  controller,
  add,
  calculator,
  activity,
  planner,
}: {
  controller: AppController;
  add: (draft: EntryDraft) => void;
  calculator: () => void;
  activity: () => void;
  planner: () => void;
}) {
  const { state } = controller;
  const { colors } = useTheme();
  const range = cycleRange(today(), state.settings.cycleStartDay);
  const totals = summarize(state, range);
  const projection = plan(state, today());
  const entries = state.transactions
    .filter((t) => !t.deletedAt)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, 4);
  return (
    <Screen
      title={<Wordmark />}
      action={
        <Text size={13} muted weight="600">
          {new Date().toLocaleDateString('en-NG', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          })}
        </Text>
      }
    >
      <Enter delay={40}>
        <BalanceCard
          balance={totals.balanceKobo}
          income={totals.incomeKobo}
          spending={totals.expenseKobo}
          period={`${friendlyDate(range.start)} – ${friendlyDate(new Date(new Date(range.end).getTime() - 1).toISOString())}`}
        />
      </Enter>
      <Enter delay={90}>
        <QuickActions
          expense={() => add({ kind: 'expense' })}
          income={() => add({ kind: 'income' })}
          calculator={calculator}
        />
      </Enter>
      <Enter delay={140}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Plan ahead"
          onPress={planner}
          style={({ pressed }) => ({
            opacity: pressed ? 0.75 : 1,
            backgroundColor: colors.raised,
            borderRadius: 18,
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            gap: 12,
          })}
        >
          <Ionicons name="pie-chart-outline" size={24} color={colors.ink} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text weight="700">
              {!projection.plannedIncomeKobo
                ? 'Set your income'
                : projection.remainingKobo < 0
                  ? formatMoney(-projection.remainingKobo) + ' over plan'
                  : formatMoney(projection.dailyAvailableKobo) + ' per day'}
            </Text>
            <Text size={12} muted>
              {projection.plannedIncomeKobo
                ? 'After scheduled bills · ' + projection.daysRemaining + ' days left'
                : 'See how much you can spend each day.'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      </Enter>
      <View style={{ gap: 4 }}>
        <Section title="Recent activity" action="See all" onPress={activity} />
        <Card style={{ paddingVertical: 6, gap: 0 }}>
          {entries.length ? (
            entries.map((item) => (
              <TransactionRow
                key={item.id}
                item={item}
                category={state.categories.find((c) => c.id === item.categoryId)}
                onPress={() => add({ transaction: item })}
              />
            ))
          ) : (
            <EmptyState
              icon="receipt-outline"
              title="No entries yet"
              body="Record a transfer, lunch or your latest payday."
              action="Add your first entry"
              onPress={() => add({ kind: 'expense' })}
            />
          )}
        </Card>
      </View>
    </Screen>
  );
}
