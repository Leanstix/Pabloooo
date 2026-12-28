import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../theme/Theme';
import { Pressable, View } from 'react-native';
import type { AppController } from '../../app/contracts';
import type { Category, EntryKind } from '../../domain/types';
import { Sheet } from '../components/Sheet';
import { Field } from '../components/Field';
import { Segmented } from '../components/Segmented';
import { Chip } from '../components/Chip';
import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { ColorPicker, categoryColors } from '../components/ColorPicker';
import { useTask } from '../hooks/useTask';
import { uid } from '../utils';
export function CategoryEditor({
  controller,
  category,
  initialKind,
  parent,
  onSaved,
  lockKind = false,
  onClose,
}: {
  controller: AppController;
  category?: Category;
  parent?: Category;
  initialKind: EntryKind;
  lockKind?: boolean;
  onSaved?: (id: string, kind: EntryKind) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(category?.name || '');
  const [kind, setKind] = useState<EntryKind>(category?.kind || initialKind);
  const [parentId, setParentId] = useState<string | null>(category?.parentId || parent?.id || null);
  const [color, setColor] = useState(category?.color || parent?.color || categoryColors[0]!);
  const task = useTask();
  const { colors } = useTheme();
  const { state } = controller;
  const hasChildren = category && state.categories.some((c) => c.parentId === category.id);
  const fixed =
    lockKind ||
    !!parent ||
    hasChildren ||
    (category &&
      [...state.transactions, ...state.budgets, ...state.recurringRules].some(
        (row) => row.categoryId === category.id,
      ));
  const [icon, setIcon] = useState(
    category?.icon ||
      parent?.icon ||
      (initialKind === 'expense' ? 'pricetag-outline' : 'wallet-outline'),
  );
  const icons = Array.from(
    new Set(
      [
        category?.icon,
        parent?.icon,
        'pricetag-outline',
        'wallet-outline',
        'restaurant',
        'bus',
        'home',
        'cart',
        'school',
        'briefcase',
        'gift',
        'heart',
        'flash',
        'film',
      ].filter((name): name is string => !!name && name in Ionicons.glyphMap),
    ),
  );
  function save() {
    if (!name.trim()) return task.setError('Give this category a name.');
    const id = category?.id || uid();
    task.run(
      () =>
        controller.dispatch({
          type: 'category.save',
          value: {
            id,
            name: name.trim(),
            kind,
            parentId,
            color,
            icon,
            archived: false,
          },
        }),
      () => {
        onSaved?.(id, kind);
        onClose();
      },
    );
  }
  return (
    <Sheet
      visible
      title={category ? 'Edit category' : parent ? 'New subcategory' : 'New category'}
      subtitle={
        parent
          ? 'Under ' + parent.name
          : fixed
            ? kind === 'expense'
              ? 'Expense'
              : 'Income'
            : undefined
      }
      onClose={onClose}
    >
      <Field
        label="Category name"
        value={name}
        onChangeText={setName}
        maxLength={100}
        placeholder="e.g. Weekend treats"
      />
      {!fixed && (
        <Segmented
          value={kind}
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
          onChange={(value) => {
            if (value === kind) return;
            setKind(value);
            setParentId(null);
          }}
        />
      )}
      {!hasChildren && !parent && (
        <View style={{ gap: 8 }}>
          <Text size={13} weight="600">
            Parent category
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip label="None · top level" active={!parentId} onPress={() => setParentId(null)} />
            {controller.state.categories
              .filter((c) => !c.archived && !c.parentId && c.kind === kind && c.id !== category?.id)
              .map((c) => (
                <Chip
                  key={c.id}
                  label={c.name}
                  active={c.id === parentId}
                  onPress={() => setParentId(c.id)}
                />
              ))}
          </View>
        </View>
      )}
      <View style={{ gap: 8 }}>
        <Text size={13} weight="600">
          Icon
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {icons.map((name) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={'Icon ' + name}
              accessibilityState={{ selected: icon === name }}
              onPress={() => setIcon(name)}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 44,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: icon === name ? color : colors.line,
                backgroundColor: icon === name ? color : colors.surface,
              }}
            >
              <Ionicons
                name={name as keyof typeof Ionicons.glyphMap}
                size={21}
                color={icon === name ? 'white' : colors.ink}
              />
            </Pressable>
          ))}
        </View>
      </View>
      <ColorPicker value={color} onChange={setColor} />
      {!!task.error && (
        <Text color={colors.negative} accessibilityRole="alert">
          {task.error}
        </Text>
      )}
      <Button label="Save category" onPress={save} busy={task.busy} />
    </Sheet>
  );
}
