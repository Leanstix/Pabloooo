import { FormScroll } from '../components/FormScroll';
import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { Skyline, Wordmark } from '../components/Brand';
import type { AppController } from '../../app/contracts';
import { Text } from '../components/Text';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Enter } from '../components/Enter';
import { useTheme } from '../theme/Theme';
import { useTask } from '../hooks/useTask';
export function Welcome({ controller }: { controller: AppController }) {
  const { colors } = useTheme();
  const [day, setDay] = useState('1');
  const [reminders, setReminders] = useState(true);
  const task = useTask();
  function start() {
    const cycleStartDay = Number(day);
    if (!/^\d{1,2}$/.test(day) || cycleStartDay < 1 || cycleStartDay > 31)
      return task.setError('Choose a cycle start day from 1 to 31.');
    task.run(async () => {
      await controller.dispatch({
        type: 'settings.update',
        value: { onboardingComplete: true, cycleStartDay },
      });
      // Completing setup does not depend on Android granting notification permission.
      // The controller presents a persistent error banner if scheduling is denied.
      if (reminders) await controller.setReminders(true).catch(() => undefined);
    });
  }
  return (
    <FormScroll
      contentContainerStyle={{
        padding: 20,
        paddingVertical: 26,
        gap: 22,
        flexGrow: 1,
        justifyContent: 'center',
      }}
    >
      <Enter style={{ borderRadius: 24, overflow: 'hidden' }}>
        <Skyline style={{ minHeight: 188, justifyContent: 'space-between' }}>
          <Wordmark inverse />
          <Text color="#FFDA61" size={12} weight="700" style={{ letterSpacing: 1.6 }}>
            NAIRA JOURNAL
          </Text>
        </Skyline>
      </Enter>
      <View style={{ gap: 8 }}>
        <Text weight="800" size={32} style={{ letterSpacing: -1 }}>
          Set up your journal
        </Text>
        <Text muted>
          Track your spending, income and savings in naira. Your entries stay on this phone.
        </Text>
      </View>
      <Field
        label="When does your budget month begin?"
        value={day}
        onChangeText={setDay}
        keyboardType="number-pad"
        maxLength={2}
        hint="Choose a day from 1 to 31. You can change this anytime."
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text weight="600">Daily reminders</Text>
          <Text size={12} muted>
            08:00 and 20:00 · Android will ask for notification permission.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Enable daily check-ins during setup"
          value={reminders}
          onValueChange={setReminders}
          trackColor={{ false: colors.line, true: colors.positive }}
          thumbColor={colors.accent}
        />
      </View>
      {!!task.error && (
        <Text accessibilityRole="alert" color={colors.negative}>
          {task.error}
        </Text>
      )}
      <Button label="Let’s begin" icon="arrow-forward" onPress={start} busy={task.busy} />
      <Text muted size={11} style={{ textAlign: 'center' }}>
        Works offline without a bank connection.
      </Text>
    </FormScroll>
  );
}
