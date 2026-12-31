import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  addNutritionEntry,
  deleteNutritionEntry,
  getNutritionForDate,
  getNutritionTotals,
} from '@/src/data/nutrition';
import { getProfile } from '@/src/data/profile';
import { dateKey, formatDateLong } from '@/src/domain/dates';
import { MEAL_TYPES, nutritionTargets, type MealTypeMeta } from '@/src/domain/nutrition';
import type { MealType } from '@/src/domain/types';
import { bumpRevision, useDbQuery } from '@/src/store/revision';
import { colors, radius, spacing } from '@/src/theme';
import { Button, Card, Chip, Field, ProgressBar, Screen } from '@/src/ui/components';

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: colors.carbs,
  lunch: colors.success,
  dinner: colors.info,
  snack: colors.protein,
};

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

export default function NutritionScreen() {
  const insets = useSafeAreaInsets();
  const profile = useDbQuery(getProfile);
  const today = dateKey();
  const entries = useDbQuery(() => getNutritionForDate(today));
  const totals = useDbQuery(() => getNutritionTotals(today));

  const [visible, setVisible] = useState(false);
  const [meal, setMeal] = useState<MealType>('breakfast');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!profile) {
    return null;
  }

  const targets = nutritionTargets(profile.bodyweightKg, profile.goal);
  const remainingCalories = targets.calories - totals.calories;
  const remainingProtein = targets.proteinG - totals.proteinG;

  const openAdd = (mealType: MealType) => {
    setMeal(mealType);
    setName('');
    setCalories('');
    setProtein('');
    setError(null);
    setVisible(true);
  };

  const close = () => setVisible(false);

  const save = () => {
    const parsedCalories = parseDecimal(calories);
    const parsedProtein = protein.trim() ? parseDecimal(protein) : 0;

    if (name.trim().length < 2) {
      setError('Escreve o que comeste.');
      return;
    }
    if (!Number.isFinite(parsedCalories) || parsedCalories < 0 || parsedCalories > 5000) {
      setError('Calorias inválidas (0–5000 kcal).');
      return;
    }
    if (!Number.isFinite(parsedProtein) || parsedProtein < 0 || parsedProtein > 500) {
      setError('Proteína inválida (0–500 g).');
      return;
    }

    addNutritionEntry({
      date: today,
      mealType: meal,
      name,
      calories: parsedCalories,
      proteinG: parsedProtein,
    });
    bumpRevision();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setVisible(false);
  };

  const remove = (id: string) => {
    deleteNutritionEntry(id);
    bumpRevision();
    Haptics.selectionAsync().catch(() => {});
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Nutrição</Text>
        <Text style={styles.subtitle}>{formatDateLong()}</Text>
      </View>

      <Card style={{ gap: spacing.md }}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.eyebrow}>RESTAM HOJE</Text>
            <Text style={[styles.remaining, { color: remainingCalories < 0 ? colors.danger : colors.text }]}>
              {Math.abs(remainingCalories)} kcal
            </Text>
            <Text style={styles.remainingHint}>
              {remainingCalories < 0 ? 'acima da meta' : 'disponíveis'}
            </Text>
          </View>
          <View style={styles.calorieBadge}>
            <Ionicons name="flame" size={20} color={colors.carbs} />
            <Text style={styles.calorieBadgeText}>
              {totals.calories}/{targets.calories}
            </Text>
          </View>
        </View>

        <View style={{ gap: 6 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.macroLabel}>Calorias</Text>
            <Text style={styles.macroValue}>{targets.calories} kcal</Text>
          </View>
          <ProgressBar value={totals.calories / targets.calories} color={colors.carbs} height={6} />
        </View>

        <View style={{ gap: 6 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.macroLabel}>Proteína</Text>
            <Text style={styles.macroValue}>
              {totals.proteinG} / {targets.proteinG} g
              {remainingProtein > 0 ? ` · faltam ${remainingProtein} g` : ' · meta batida'}
            </Text>
          </View>
          <ProgressBar value={totals.proteinG / targets.proteinG} color={colors.protein} height={6} />
        </View>
      </Card>

      {MEAL_TYPES.map((mealType: MealTypeMeta) => {
        const mealEntries = entries.filter((entry) => entry.mealType === mealType.id);
        const mealCalories = mealEntries.reduce((total, entry) => total + entry.calories, 0);
        const accent = MEAL_COLORS[mealType.id];

        return (
          <Card key={mealType.id} style={{ gap: spacing.sm }}>
            <View style={styles.mealHeader}>
              <View style={[styles.mealIcon, { backgroundColor: `${accent}18` }]}>
                <Ionicons name={mealType.icon} size={17} color={accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.mealTitle}>{mealType.label}</Text>
                <Text style={styles.mealMeta}>
                  {mealCalories > 0 ? `${mealCalories} kcal` : 'Sem registos'}
                </Text>
              </View>
              <Pressable onPress={() => openAdd(mealType.id)} style={styles.addButton} hitSlop={6}>
                <Ionicons name="add" size={18} color={colors.primary} />
              </Pressable>
            </View>

            {mealEntries.length === 0 ? (
              <Text style={styles.emptyMeal}>Ainda nada registado.</Text>
            ) : (
              <View style={{ gap: spacing.xs }}>
                {mealEntries.map((entry) => (
                  <View key={entry.id} style={styles.entryRow}>
                    <View style={{ flex: 1, gap: 1 }}>
                      <Text style={styles.entryName}>{entry.name}</Text>
                      <Text style={styles.entryMeta}>
                        {entry.calories} kcal · {entry.proteinG} g proteína
                      </Text>
                    </View>
                    <Pressable onPress={() => remove(entry.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={16} color={colors.textDim} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </Card>
        );
      })}

      <Text style={styles.disclaimer}>
        Metas estimadas a partir do teu peso e objetivo. Não é aconselhamento médico ou nutricional.
      </Text>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalRoot}
        >
          <Pressable style={styles.backdrop} onPress={close} />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
            <View style={styles.handle} />
            <View style={styles.rowBetween}>
              <Text style={styles.sheetTitle}>Adicionar refeição</Text>
              <Pressable onPress={close} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={{ gap: spacing.lg }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={{ gap: spacing.sm }}>
                <Text style={styles.label}>Refeição</Text>
                <View style={styles.wrap}>
                  {MEAL_TYPES.map((item) => (
                    <Chip
                      key={item.id}
                      label={item.label}
                      selected={meal === item.id}
                      onPress={() => setMeal(item.id)}
                      color={MEAL_COLORS[item.id]}
                    />
                  ))}
                </View>
              </View>

              <Field
                label="O que comeste?"
                value={name}
                onChangeText={setName}
                placeholder="Ex.: Frango com arroz"
                autoCapitalize="sentences"
                maxLength={60}
              />

              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Calorias (kcal)"
                    value={calories}
                    onChangeText={setCalories}
                    placeholder="550"
                    keyboardType="number-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Proteína (g)"
                    value={protein}
                    onChangeText={setProtein}
                    placeholder="40"
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Button label="Guardar refeição" icon="checkmark" onPress={save} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.textDim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  remaining: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  remainingHint: {
    color: colors.textMuted,
    fontSize: 11,
  },
  calorieBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calorieBadgeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  macroLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  macroValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  mealIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  mealMeta: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.35)',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMeal: {
    color: colors.textDim,
    fontSize: 12,
    paddingTop: spacing.xs,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
  },
  entryName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  entryMeta: {
    color: colors.textMuted,
    fontSize: 11,
  },
  disclaimer: {
    color: colors.textDim,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    maxHeight: '90%',
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginTop: -spacing.xs,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
