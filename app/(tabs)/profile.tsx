import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { clearAllData, getProfile, saveProfile } from '@/src/data/profile';
import { getWorkoutStats } from '@/src/data/workouts';
import { formatKg } from '@/src/domain/dates';
import { GOALS } from '@/src/domain/nutrition';
import { RANKS, getRankProgress } from '@/src/domain/ranks';
import { bumpRevision, useDbQuery } from '@/src/store/revision';
import { colors, spacing } from '@/src/theme';
import { Button, Card, Chip, Screen, SectionTitle, StatTile } from '@/src/ui/components';
import {
  draftFromProfile,
  ProfileFields,
  validateProfileDraft,
  type ProfileDraft,
} from '@/src/components/ProfileFields';

export default function ProfileScreen() {
  const profile = useDbQuery(getProfile);
  const stats = useDbQuery(getWorkoutStats);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!profile) {
    return null;
  }

  const rank = getRankProgress(stats.totalXp);
  const goal = GOALS.find((item) => item.id === profile.goal);
  const initial = profile.name.trim().slice(0, 1).toUpperCase();

  const startEditing = () => {
    setDraft(draftFromProfile(profile));
    setError(null);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setDraft(null);
    setError(null);
  };

  const save = () => {
    if (!draft) {
      return;
    }
    const validation = validateProfileDraft(draft);
    if (!validation.ok) {
      setError(validation.message);
      return;
    }
    saveProfile(validation.input);
    bumpRevision();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setEditing(false);
    setDraft(null);
    setError(null);
  };

  const confirmReset = () => {
    Alert.alert(
      'Apagar todos os dados?',
      'O perfil e os treinos ficam apagados deste telemóvel. Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar tudo',
          style: 'destructive',
          onPress: () => {
            clearAllData();
            bumpRevision();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            router.replace('/onboarding');
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>Perfil local · dados só neste telemóvel</Text>
      </View>

      {editing && draft ? (
        <Card style={{ gap: spacing.lg }}>
          <Text style={styles.cardTitle}>Editar perfil</Text>
          <ProfileFields draft={draft} onChange={setDraft} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Guardar alterações" icon="checkmark" onPress={save} />
          <Button label="Cancelar" variant="ghost" onPress={cancelEditing} />
        </Card>
      ) : (
        <>
          <Card style={styles.profileCard}>
            <View style={styles.profileTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initial}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.name}>{profile.name}</Text>
                {goal ? (
                  <View style={styles.goalRow}>
                    <Chip label={goal.label} selected color={colors.primary} />
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.infoGrid}>
              <Info label="Peso" value={`${profile.bodyweightKg} kg`} />
              <Info label="Altura" value={profile.heightCm ? `${profile.heightCm} cm` : '—'} />
              <Info label="Treinos/semana" value={`${profile.weeklyTarget}x`} />
              <Info label="Rank" value={`${rank.current.name}`} accent={rank.current.color} />
            </View>

            <Button label="Editar perfil" icon="create-outline" variant="secondary" onPress={startEditing} />
          </Card>

          <View style={styles.statsRow}>
            <StatTile label="XP total" value={`${stats.totalXp}`} accent={colors.primary} />
            <StatTile label="Treinos" value={`${stats.totalSessions}`} />
            <StatTile label="Volume" value={formatKg(stats.totalVolumeKg)} />
          </View>
        </>
      )}

      <View>
        <SectionTitle title="Ranks" />
        <Card style={styles.rankList}>
          {RANKS.map((item, index) => {
            const unlocked = stats.totalXp >= item.minXp;
            const current = item.id === rank.current.id;

            return (
              <View
                key={item.id}
                style={[
                  styles.rankRow,
                  index < RANKS.length - 1 && styles.rankRowBorder,
                  current && { backgroundColor: `${item.color}12` },
                ]}
              >
                <View
                  style={[
                    styles.rankIcon,
                    {
                      borderColor: unlocked ? item.color : colors.border,
                      backgroundColor: current ? item.color : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name={unlocked ? (current ? 'shield-checkmark' : 'shield') : 'lock-closed'}
                    size={current ? 15 : 13}
                    color={current ? '#1A1405' : unlocked ? item.color : colors.textDim}
                  />
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <Text
                    style={[
                      styles.rankName,
                      { color: unlocked ? colors.text : colors.textDim },
                    ]}
                  >
                    {item.name}
                    <Text style={styles.rankMetal}> · {item.metal}</Text>
                  </Text>
                  <Text style={styles.rankTagline}>{item.tagline}</Text>
                </View>
                <Text style={[styles.rankXp, current && { color: item.color }]}>
                  {item.minXp} XP
                </Text>
              </View>
            );
          })}
        </Card>
      </View>

      <Card style={{ gap: spacing.sm }}>
        <View style={styles.aboutRow}>
          <Ionicons name="phone-portrait-outline" size={18} color={colors.info} />
          <Text style={styles.aboutTitle}>Local-first</Text>
        </View>
        <Text style={styles.aboutBody}>
          A versão atual não tem login nem servidor. Quando o loop de jogo estiver validado,
          podemos adicionar cloud, contas e comparação com amigos reais.
        </Text>
        <Text style={styles.version}>Forja 1.0.0</Text>
      </Card>

      <Button label="Apagar todos os dados" variant="danger" icon="trash-outline" onPress={confirmReset} />
    </Screen>
  );
}

function Info({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, accent ? { color: accent } : null]}>{value}</Text>
    </View>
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
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  profileCard: {
    gap: spacing.lg,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
  },
  name: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  goalRow: {
    flexDirection: 'row',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  infoItem: {
    width: '46%',
    gap: 2,
  },
  infoLabel: {
    color: colors.textDim,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rankList: {
    padding: 0,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rankRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  rankIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankName: {
    fontSize: 13,
    fontWeight: '700',
  },
  rankMetal: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  rankTagline: {
    color: colors.textDim,
    fontSize: 10,
  },
  rankXp: {
    color: colors.textDim,
    fontSize: 10,
    fontWeight: '700',
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  aboutTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  aboutBody: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  version: {
    color: colors.textDim,
    fontSize: 10,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
