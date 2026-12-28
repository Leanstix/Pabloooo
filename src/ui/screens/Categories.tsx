import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { AppController } from '../../app/contracts';
import type { Category, EntryKind } from '../../domain/types';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Field } from '../components/Field';
import { Sheet } from '../components/Sheet';
import { Segmented } from '../components/Segmented';
import { Text } from '../components/Text';
import { CategoryIcon } from '../components/CategoryIcon';
import { CategoryEditor } from './CategoryEditor';
import { useTheme } from '../theme/Theme';
import { useTask } from '../hooks/useTask';

type Editor = { category?: Category; parent?: Category };
export function Categories({ controller }: { controller: AppController }) {
  const { colors } = useTheme();
  const [kind, setKind] = useState<EntryKind>('expense');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [archive, setArchive] = useState<Category | null>(null);
  const [query, setQuery] = useState('');
  const task = useTask();
  const categories = controller.state.categories.filter((c) => c.kind === kind);
  const matches = (c: Category) => c.name.toLowerCase().includes(query.trim().toLowerCase());
  const groups = categories
    .filter((c) => !c.archived && !c.parentId)
    .map((parent) => ({
      parent,
      children: categories.filter(
        (c) => c.parentId === parent.id && !c.archived && (matches(c) || matches(parent)),
      ),
    }))
    .filter((group) => matches(group.parent) || group.children.length);
  const archived = categories.filter((c) => c.archived && matches(c));
  const affected = categories.filter(
    (c) => !c.archived && (c.id === archive?.id || c.parentId === archive?.id),
  );
  const paused = controller.state.recurringRules.filter(
    (rule) => rule.active && affected.some((c) => c.id === rule.categoryId),
  ).length;

  function row(c: Category) {
    return (
      <View
        key={c.id}
        style={{ flexDirection: 'row', alignItems: 'center', marginLeft: c.parentId ? 24 : 0 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Edit ' + c.name}
          onPress={() => setEditor({ category: c })}
          style={{ flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <CategoryIcon category={c} size={c.parentId ? 30 : 38} />
          <Text weight={c.parentId ? '500' : '700'} style={{ flex: 1 }}>
            {c.name}
          </Text>
        </Pressable>
        {!c.parentId && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Add subcategory to ' + c.name}
            onPress={() => setEditor({ parent: c })}
            style={{ height: 46, width: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="add-circle-outline" size={22} color={colors.ink} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Archive ' + c.name}
          onPress={() => {
            task.setError('');
            setArchive(c);
          }}
          style={{ height: 46, width: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="archive-outline" size={19} color={colors.muted} />
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Screen
        title="Categories"
        action={<Button label="New" icon="add" onPress={() => setEditor({})} />}
      >
        <Segmented
          value={kind}
          onChange={(value) => {
            setKind(value);
            setQuery('');
            task.setError('');
          }}
          options={[
            { value: 'expense', label: 'Expenses' },
            { value: 'income', label: 'Income' },
          ]}
        />
        <Field
          label="Search categories"
          placeholder="Category or subcategory"
          value={query}
          onChangeText={setQuery}
          clearButtonMode="while-editing"
        />
        <Card style={{ gap: 0, paddingVertical: 6, paddingHorizontal: 14 }}>
          {groups.length ? (
            groups.map(({ parent, children }, i) => (
              <View key={parent.id} style={{ borderTopWidth: i ? 1 : 0, borderColor: colors.line }}>
                {row(parent)}
                {children.map(row)}
              </View>
            ))
          ) : (
            <Text muted style={{ paddingVertical: 18 }}>
              {query ? 'No active matches.' : 'No active categories. Tap New to add one.'}
            </Text>
          )}
        </Card>
        {!!archived.length && (
          <Card>
            <Text weight="700">Archived ({archived.length})</Text>
            {archived.map((c) => {
              const parent = categories.find((p) => p.id === c.parentId);
              return (
                <View key={c.id} style={{ gap: 4 }}>
                  <Button
                    variant="secondary"
                    icon="refresh-outline"
                    label={'Restore ' + (parent ? parent.name + ' / ' : '') + c.name}
                    disabled={parent?.archived || task.busy}
                    onPress={() =>
                      task.run(() =>
                        controller.dispatch({
                          type: 'category.save',
                          value: { ...c, archived: false },
                        }),
                      )
                    }
                  />
                  {parent?.archived && (
                    <Text size={12} muted>
                      Restore {parent.name} first.
                    </Text>
                  )}
                </View>
              );
            })}
          </Card>
        )}
        {!archive && !!task.error && (
          <Text accessibilityRole="alert" color={colors.negative}>
            {task.error}
          </Text>
        )}
      </Screen>
      {editor && (
        <CategoryEditor
          controller={controller}
          category={editor.category}
          parent={editor.parent}
          initialKind={kind}
          onSaved={(_, savedKind) => {
            setKind(savedKind);
            setQuery('');
          }}
          onClose={() => setEditor(null)}
        />
      )}
      {archive && (
        <Sheet visible title={'Archive ' + archive.name + '?'} onClose={() => setArchive(null)}>
          <Text>Existing entries stay in your reports. You can restore this category later.</Text>
          {affected.length > 1 && (
            <Text weight="600">
              Also archives{' '}
              {affected
                .filter((c) => c.id !== archive.id)
                .map((c) => c.name)
                .join(', ')}
              .
            </Text>
          )}
          {!!paused && (
            <Text weight="600">
              {paused} recurring {paused === 1 ? 'schedule will pause' : 'schedules will pause'}.
              Resume manually after restoring.
            </Text>
          )}
          {!!task.error && (
            <Text accessibilityRole="alert" color={colors.negative}>
              {task.error}
            </Text>
          )}
          <Button
            label="Confirm archive"
            icon="archive-outline"
            busy={task.busy}
            onPress={() =>
              task.run(
                () => controller.dispatch({ type: 'category.archive', id: archive.id }),
                () => setArchive(null),
              )
            }
          />
          <Button variant="ghost" label="Cancel" onPress={() => setArchive(null)} />
        </Sheet>
      )}
    </>
  );
}
