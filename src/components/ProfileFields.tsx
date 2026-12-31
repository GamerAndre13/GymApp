import { StyleSheet, Text, View } from 'react-native';

import { GOALS } from '@/src/domain/nutrition';
import type { Goal, Profile } from '@/src/domain/types';
import type { ProfileInput } from '@/src/data/profile';
import { colors, spacing } from '@/src/theme';
import { Chip, Field } from '@/src/ui/components';

export interface ProfileDraft {
  name: string;
  bodyweight: string;
  height: string;
  goal: Goal;
  weeklyTarget: number;
}

export const EMPTY_DRAFT: ProfileDraft = {
  name: '',
  bodyweight: '',
  height: '',
  goal: 'maintain',
  weeklyTarget: 3,
};

export function draftFromProfile(profile: Profile): ProfileDraft {
  return {
    name: profile.name,
    bodyweight: String(profile.bodyweightKg).replace('.', ','),
    height: profile.heightCm ? String(profile.heightCm).replace('.', ',') : '',
    goal: profile.goal,
    weeklyTarget: profile.weeklyTarget,
  };
}

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

export type DraftValidation =
  | { ok: true; input: ProfileInput }
  | { ok: false; message: string };

export function validateProfileDraft(draft: ProfileDraft): DraftValidation {
  const name = draft.name.trim();
  if (name.length < 2) {
    return { ok: false, message: 'Escreve o teu nome.' };
  }

  const bodyweight = parseDecimal(draft.bodyweight);
  if (!Number.isFinite(bodyweight) || bodyweight < 30 || bodyweight > 300) {
    return { ok: false, message: 'O peso deve estar entre 30 e 300 kg.' };
  }

  let height: number | null = null;
  if (draft.height.trim().length > 0) {
    height = parseDecimal(draft.height);
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      return { ok: false, message: 'A altura deve estar entre 100 e 250 cm.' };
    }
  }

  if (draft.weeklyTarget < 1 || draft.weeklyTarget > 7) {
    return { ok: false, message: 'Escolhe entre 1 e 7 treinos por semana.' };
  }

  return {
    ok: true,
    input: {
      name,
      bodyweightKg: bodyweight,
      heightCm: height,
      goal: draft.goal,
      weeklyTarget: draft.weeklyTarget,
    },
  };
}

export function ProfileFields({
  draft,
  onChange,
}: {
  draft: ProfileDraft;
  onChange: (draft: ProfileDraft) => void;
}) {
  const update = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => {
    onChange({ ...draft, [key]: value });
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <Field
        label="Nome"
        value={draft.name}
        onChangeText={(name) => update('name', name)}
        placeholder="Como te chamas?"
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={40}
      />

      <View style={styles.row}>
        <View style={styles.col}>
          <Field
            label="Peso (kg)"
            value={draft.bodyweight}
            onChangeText={(bodyweight) => update('bodyweight', bodyweight)}
            placeholder="75"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.col}>
          <Field
            label="Altura (cm)"
            value={draft.height}
            onChangeText={(height) => update('height', height)}
            placeholder="178"
            keyboardType="number-pad"
          />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={styles.label}>Objetivo</Text>
        <View style={styles.wrap}>
          {GOALS.map((goal) => (
            <Chip
              key={goal.id}
              label={goal.label}
              selected={draft.goal === goal.id}
              onPress={() => update('goal', goal.id)}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={styles.label}>Treinos por semana</Text>
        <View style={styles.wrap}>
          {[2, 3, 4, 5, 6].map((target) => (
            <Chip
              key={target}
              label={`${target}x`}
              selected={draft.weeklyTarget === target}
              onPress={() => update('weeklyTarget', target)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
