import React, { useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { AppController } from '../../app/contracts';
import type { Category, EntryKind } from '../../domain/types';
import { CategoryEditor } from '../screens/CategoryEditor';
import { useTheme } from '../theme/Theme';
import { CategoryIcon } from './CategoryIcon';
import { Sheet } from './Sheet';
import { Button } from './Button';
import { Field } from './Field';
import { Text } from './Text';

export function CategoryPicker({
  controller,
  kind,
  value,
  onChange,
}: {
  controller: AppController;
  kind: EntryKind;
  value: string;
  onChange: (id: string) => void;
}) {
  const { colors } = useTheme();
  const [dialog, setDialog] = useState<'list' | 'new' | null>(null);
  const [search, setSearch] = useState('');
  const { categories } = controller.state;
  const selected = categories.find((c) => c.id === value);
  function label(c: Category) {
    return c.parentId
      ? categories.find((parent) => parent.id === c.parentId)?.name + ' / ' + c.name
      : c.name;
  }
  const matches = categories.filter(
    (c) =>
      c.kind === kind &&
      !c.archived &&
      label(c).toLowerCase().includes(search.trim().toLowerCase()),
  );
  function choose(id: string) {
    Keyboard.dismiss();
    onChange(id);
    setDialog(null);
  }
  return (
    <View style={{ gap: 7 }}>
      <Text size={13} weight="600">
        Category
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose category"
        accessibilityValue={{ text: selected ? label(selected) : 'None' }}
        onPress={() => {
          Keyboard.dismiss();
          setSearch('');
          setDialog('list');
        }}
        style={{
          minHeight: 52,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 14,
          backgroundColor: colors.surface,
          paddingHorizontal: 13,
          alignItems: 'center',
          gap: 10,
          flexDirection: 'row',
        }}
      >
        {selected ? (
          <CategoryIcon category={selected} size={32} />
        ) : (
          <Ionicons name="shapes-outline" size={19} color={colors.muted} />
        )}
        <Text style={{ flex: 1 }} muted={!selected}>
          {selected
            ? label(selected) + (selected.archived ? ' (archived)' : '')
            : 'Choose category'}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
      {dialog === 'list' && (
        <Sheet
          visible
          title={kind === 'expense' ? 'Expense category' : 'Income category'}
          onClose={() => setDialog(null)}
        >
          <Field
            label="Find a category"
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name"
          />
          <Button
            label="Create category"
            variant="secondary"
            icon="add"
            onPress={() => {
              Keyboard.dismiss();
              setDialog('new');
            }}
          />
          <View>
            {matches.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={label(c)}
                accessibilityState={{ selected: value === c.id }}
                onPress={() => choose(c.id)}
                style={{
                  minHeight: 56,
                  flexDirection: 'row',
                  gap: 12,
                  alignItems: 'center',
                  borderBottomWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <CategoryIcon category={c} size={36} />
                <Text weight="600" style={{ flex: 1 }}>
                  {label(c)}
                </Text>
                {value === c.id && (
                  <Ionicons name="checkmark-circle" color={colors.positive} size={22} />
                )}
              </Pressable>
            ))}
            {!matches.length && (
              <Text muted>
                {search ? 'No matching categories.' : 'Add a category to get started.'}
              </Text>
            )}
          </View>
        </Sheet>
      )}
      {dialog === 'new' && (
        <CategoryEditor
          controller={controller}
          initialKind={kind}
          lockKind
          onSaved={choose}
          onClose={() => setDialog((current) => (current === 'new' ? 'list' : null))}
        />
      )}
    </View>
  );
}
