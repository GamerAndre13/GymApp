import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  addExerciseToSession,
  addSet,
  deleteSession,
  deleteSet,
  finishSession,
  getExercises,
  getLastSetsForExercises,
  getSession,
  getSessionExercises,
  getSessionSets,
  removeExerciseFromSession,
} from '@/src/data/workouts';
import { formatElapsed, formatKg } from '@/src/domain/dates';
import { MUSCLE_GROUPS, muscleLabel } from '@/src/domain/muscles';
import { equipmentLabel, filterExercises } from '@/src/domain/catalog';
import type { Exercise, MuscleGroup, WorkoutSet } from '@/src/domain/types';
import { bumpRevision, useDbQuery } from '@/src/store/revision';
import { colors, radius, spacing } from '@/src/theme';
import { Button, Card, Chip, EmptyState } from '@/src/ui/components';

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

export default function SessionScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const insets = useSafeAreaInsets();

  const session = useDbQuery(() => (id ? getSession(id) : null), id);
  const exercises = useDbQuery(() => (id ? getSessionExercises(id) : []), id);
  const sets = useDbQuery(() => (id ? getSessionSets(id) : []), id);
  const lastSets = useDbQuery(() => (id ? getLastSetsForExercises(id) : {}), id);

  const [now, setNow] = useState(() => Date.now());
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!id || !session) {
    return <Redirect href="/(tabs)/workout" />;
  }
  if (session.finishedAt) {
    return <Redirect href={`/session-summary/${id}`} />;
  }

  const setsByExercise = sets.reduce<Record<string, WorkoutSet[]>>((acc, set) => {
    if (!acc[set.exerciseId]) {
      acc[set.exerciseId] = [];
    }
    acc[set.exerciseId].push(set);
    return acc;
  }, {});

  const totalVolume = sets.reduce((total, set) => total + set.weightKg * set.reps, 0);
  const elapsed = now - new Date(session.startedAt).getTime();
  const existingIds = new Set(exercises.map((exercise) => exercise.id));

  const handleAddExercise = (exerciseId: string) => {
    addExerciseToSession(id, exerciseId);
    bumpRevision();
    Haptics.selectionAsync().catch(() => {});
  };

  const handleRemoveExercise = (exercise: Exercise) => {
    Alert.alert(
      'Remover exercício?',
      `As séries de ${exercise.name} neste treino serão apagadas.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            removeExerciseFromSession(id, exercise.id);
            bumpRevision();
          },
        },
      ],
    );
  };

  const discard = () => {
    deleteSession(id);
    bumpRevision();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/workout');
    }
  };

  const handleFinish = () => {
    if (sets.length === 0) {
      Alert.alert('Treino vazio', 'Adiciona pelo menos uma série ou descarta este treino.', [
        { text: 'Continuar', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: discard },
      ]);
      return;
    }

    try {
      finishSession(id);
      bumpRevision();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace(`/session-summary/${id}`);
    } catch (error) {
      Alert.alert(
        'Não foi possível terminar',
        error instanceof Error ? error.message : 'Tenta novamente.',
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Treino</Text>
            <Text style={styles.timer}>{formatElapsed(elapsed)}</Text>
          </View>
          <Pressable
            onPress={() => setPickerVisible(true)}
            hitSlop={10}
            style={[styles.headerButton, styles.headerAdd]}
          >
            <Ionicons name="add" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {exercises.length === 0 ? (
            <Card>
              <EmptyState
                icon="add-circle-outline"
                title="Adiciona o primeiro exercício"
                body="Escolhe da biblioteca e começa a registar séries. O XP é calculado no fim."
              />
              <Button
                label="Escolher exercício"
                icon="search"
                variant="secondary"
                onPress={() => setPickerVisible(true)}
                style={{ marginTop: spacing.md }}
              />
            </Card>
          ) : (
            exercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                sets={setsByExercise[exercise.id] ?? []}
                lastSet={lastSets[exercise.id]}
                onAddSet={(weightKg, reps) => {
                  addSet({ sessionId: id, exerciseId: exercise.id, weightKg, reps });
                  bumpRevision();
                  Haptics.selectionAsync().catch(() => {});
                }}
                onDeleteSet={(setId) => {
                  deleteSet(setId);
                  bumpRevision();
                }}
                onRemove={() => handleRemoveExercise(exercise)}
              />
            ))
          )}

          {exercises.length > 0 ? (
            <Button
              label="Adicionar exercício"
              icon="add"
              variant="secondary"
              onPress={() => setPickerVisible(true)}
            />
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.footerStats}>
            <Text style={styles.footerStat}>
              {sets.length} {sets.length === 1 ? 'série' : 'séries'}
            </Text>
            <Text style={styles.footerStat}>{formatKg(totalVolume)}</Text>
          </View>
          <Button
            label={sets.length === 0 ? 'Descartar treino' : 'Terminar treino'}
            icon={sets.length === 0 ? 'trash-outline' : 'checkmark'}
            variant={sets.length === 0 ? 'danger' : 'primary'}
            onPress={handleFinish}
          />
        </View>
      </View>

      <ExercisePicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        existingIds={existingIds}
        onAdd={handleAddExercise}
      />
    </KeyboardAvoidingView>
  );
}

function ExerciseCard({
  exercise,
  sets,
  lastSet,
  onAddSet,
  onDeleteSet,
  onRemove,
}: {
  exercise: Exercise;
  sets: WorkoutSet[];
  lastSet?: { weightKg: number; reps: number };
  onAddSet: (weightKg: number, reps: number) => void;
  onDeleteSet: (id: string) => void;
  onRemove: () => void;
}) {
  const [weight, setWeight] = useState(
    lastSet ? String(lastSet.weightKg).replace('.', ',') : '',
  );
  const [reps, setReps] = useState(lastSet ? String(lastSet.reps) : '');

  const parsedWeight = parseDecimal(weight);
  const parsedReps = Number.parseInt(reps, 10);
  const canAdd =
    Number.isFinite(parsedWeight) &&
    parsedWeight >= 0 &&
    Number.isFinite(parsedReps) &&
    parsedReps > 0;

  const add = () => {
    if (!canAdd) {
      return;
    }
    onAddSet(parsedWeight, parsedReps);
    setReps('');
  };

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.exerciseHeader}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.exerciseMeta}>
            {muscleLabel(exercise.muscleGroup)} · {equipmentLabel(exercise.equipment)}
            {exercise.isCompound ? ' · composto' : ''}
            {lastSet
              ? ` · última vez ${lastSet.weightKg > 0 ? `${lastSet.weightKg} kg × ` : ''}${lastSet.reps}`
              : ''}
          </Text>
        </View>
        <Pressable onPress={onRemove} hitSlop={8}>
          <Ionicons name="trash-outline" size={17} color={colors.textDim} />
        </Pressable>
      </View>

      {sets.length > 0 ? (
        <View style={{ gap: 2 }}>
          {sets.map((set, index) => (
            <View key={set.id} style={styles.setRow}>
              <Text style={styles.setIndex}>{index + 1}</Text>
              <Text style={styles.setValue}>
                {set.weightKg > 0 ? `${set.weightKg} kg × ${set.reps}` : `${set.reps} reps`}
              </Text>
              <Pressable onPress={() => onDeleteSet(set.id)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.textDim} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.noSets}>Ainda sem séries.</Text>
      )}

      <View style={styles.inputRow}>
        <View style={styles.inputBox}>
          <TextInput
            value={weight}
            onChangeText={setWeight}
            placeholder="kg"
            placeholderTextColor={colors.textDim}
            selectionColor={colors.primary}
            keyboardType="decimal-pad"
            style={styles.setInput}
          />
          <Text style={styles.inputUnit}>kg</Text>
        </View>
        <Text style={styles.times}>×</Text>
        <View style={styles.inputBox}>
          <TextInput
            value={reps}
            onChangeText={setReps}
            placeholder="reps"
            placeholderTextColor={colors.textDim}
            selectionColor={colors.primary}
            keyboardType="number-pad"
            style={styles.setInput}
          />
          <Text style={styles.inputUnit}>reps</Text>
        </View>
        <Pressable
          onPress={add}
          disabled={!canAdd}
          style={[styles.addSet, !canAdd && { opacity: 0.35 }]}
        >
          <Ionicons name="add" size={22} color="#1A1405" />
        </Pressable>
      </View>
    </Card>
  );
}

function ExercisePicker({
  visible,
  onClose,
  existingIds,
  onAdd,
}: {
  visible: boolean;
  onClose: () => void;
  existingIds: Set<string>;
  onAdd: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const exercises = useDbQuery(getExercises);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<MuscleGroup | 'all'>('all');

  const filtered = filterExercises(exercises, { query: search, muscleGroup: filter });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={styles.rowBetween}>
            <Text style={styles.sheetTitle}>Exercícios</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={17} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Procurar por nome ou equipamento"
              placeholderTextColor={colors.textDim}
              selectionColor={colors.primary}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />
            {search.length > 0 ? (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={17} color={colors.textDim} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            <Chip label="Todos" selected={filter === 'all'} onPress={() => setFilter('all')} />
            {MUSCLE_GROUPS.map((muscle) => (
              <Chip
                key={muscle.id}
                label={muscle.label}
                selected={filter === muscle.id}
                onPress={() => setFilter(muscle.id)}
              />
            ))}
          </ScrollView>

          <ScrollView
            style={styles.pickerList}
            contentContainerStyle={{ gap: spacing.xs }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filtered.map((exercise) => {
              const added = existingIds.has(exercise.id);
              return (
                <Pressable
                  key={exercise.id}
                  onPress={() => onAdd(exercise.id)}
                  disabled={added}
                  style={[styles.pickerRow, added && { opacity: 0.55 }]}
                >
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={styles.pickerName}>{exercise.name}</Text>
                    <Text style={styles.pickerMeta}>
                      {muscleLabel(exercise.muscleGroup)} · {equipmentLabel(exercise.equipment)}
                    </Text>
                  </View>
                  <Ionicons
                    name={added ? 'checkmark-circle' : 'add-circle-outline'}
                    size={22}
                    color={added ? colors.success : colors.primary}
                  />
                </Pressable>
              );
            })}
            {filtered.length === 0 ? (
              <Text style={styles.noResults}>Nenhum exercício encontrado.</Text>
            ) : null}
          </ScrollView>

          <Button label="Concluir" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAdd: {
    borderColor: 'rgba(255, 107, 53, 0.35)',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  timer: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.bgElevated,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  footerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerStat: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  exerciseMeta: {
    color: colors.textMuted,
    fontSize: 11,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  setIndex: {
    width: 20,
    color: colors.textDim,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  setValue: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  noSets: {
    color: colors.textDim,
    fontSize: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
  },
  setInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: spacing.sm,
  },
  inputUnit: {
    color: colors.textDim,
    fontSize: 10,
    fontWeight: '700',
  },
  times: {
    color: colors.textDim,
    fontSize: 14,
  },
  addSet: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
    maxHeight: '92%',
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: spacing.sm,
  },
  filterRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  pickerList: {
    maxHeight: 360,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  pickerName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  pickerMeta: {
    color: colors.textMuted,
    fontSize: 10,
  },
  noResults: {
    color: colors.textDim,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
