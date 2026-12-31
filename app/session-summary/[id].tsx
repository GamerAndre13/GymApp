import { Alert, StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { deleteSession, getSessionSummaryData } from '@/src/data/workouts';
import { formatDuration, formatKg } from '@/src/domain/dates';
import { bumpRevision, useDbQuery } from '@/src/store/revision';
import { colors, radius, spacing } from '@/src/theme';
import { Button, Card, Screen, StatTile } from '@/src/ui/components';

export default function SessionSummaryScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const data = useDbQuery(() => (id ? getSessionSummaryData(id) : null), id);

  if (!id || !data) {
    return <Redirect href="/(tabs)/workout" />;
  }

  const { session, exerciseCount, setCount, rankAfter, weekConsistencyXp, weeklyTarget } = data;

  if (!session.finishedAt) {
    return <Redirect href={`/session/${id}`} />;
  }

  const rankUp = session.rankBefore !== null && session.rankBefore !== rankAfter.id;

  const confirmDelete = () => {
    Alert.alert(
      'Apagar este treino?',
      'O XP e o volume deste treino desaparecem do teu histórico.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => {
            deleteSession(id);
            bumpRevision();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            router.replace('/(tabs)/workout');
          },
        },
      ],
    );
  };

  return (
    <Screen contentStyle={{ gap: spacing.lg }}>
      <View style={styles.topBadge}>
        <Ionicons name="checkmark-circle" size={18} color={colors.success} />
        <Text style={styles.topBadgeText}>TREINO CONCLUÍDO</Text>
      </View>

      <LinearGradient
        colors={[rankAfter.gradient[0], rankAfter.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { borderColor: `${rankAfter.color}55` }]}
      >
        <Text style={styles.eyebrow}>XP DO TREINO</Text>
        <Text style={[styles.xp, { color: rankAfter.color }]}>+{session.xpAwarded} XP</Text>
        <Text style={styles.heroSub}>
          {rankUp ? `Subiste para ${rankAfter.name}!` : `Continuas em ${rankAfter.name}`}
        </Text>

        <View style={styles.rankPill}>
          <Ionicons name="shield" size={18} color={rankAfter.color} />
          <Text style={styles.rankPillText}>
            {rankAfter.name} · {rankAfter.metal}
          </Text>
        </View>
      </LinearGradient>

      {rankUp ? (
        <Card style={styles.rankUpCard}>
          <Ionicons name="trending-up" size={20} color={rankAfter.color} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rankUpTitle}>Novo rank desbloqueado</Text>
            <Text style={styles.rankUpBody}>
              {rankAfter.name} — {rankAfter.tagline}
            </Text>
          </View>
        </Card>
      ) : null}

      <View style={styles.statsRow}>
        <StatTile label="Volume" value={formatKg(session.totalVolumeKg)} />
        <StatTile label="Séries" value={`${setCount}`} hint={`${exerciseCount} exercícios`} />
        <StatTile
          label="Duração"
          value={formatDuration(session.startedAt, session.finishedAt)}
        />
      </View>

      {session.prCount > 0 ? (
        <Card style={styles.prCard}>
          <View style={styles.prIcon}>
            <Ionicons name="trophy" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.prTitle}>
              {session.prCount === 1 ? 'Novo recorde pessoal' : `${session.prCount} novos recordes`}
            </Text>
            <Text style={styles.prBody}>
              Estimados por 1RM. Continua a progredir — é assim que se sobe de rank.
            </Text>
          </View>
        </Card>
      ) : null}

      {weekConsistencyXp > 0 ? (
        <Card style={styles.prCard}>
          <View style={styles.prIcon}>
            <Ionicons name="flash" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.prTitle}>Bónus de consistência</Text>
            <Text style={styles.prBody}>
              Cumpriste {weeklyTarget} treinos esta semana. +{weekConsistencyXp} XP extra, já
              incluídos no rank.
            </Text>
          </View>
        </Card>
      ) : null}

      <Card style={{ gap: spacing.xs }}>
        <Text style={styles.noteTitle}>Como foi calculado</Text>
        <Text style={styles.noteBody}>
          Volume total ({formatKg(session.totalVolumeKg)}) + {setCount} séries
          {session.prCount > 0 ? ` + ${session.prCount} PR` : ''}
          {weekConsistencyXp > 0 ? ` + ${weekConsistencyXp} XP de consistência` : ''}. O XP só conta
          quando o treino termina.
        </Text>
      </Card>

      <Button
        label="Voltar ao início"
        icon="home"
        onPress={() => router.replace('/(tabs)')}
      />
      <Button
        label="Ver histórico"
        icon="time-outline"
        variant="secondary"
        onPress={() => router.replace('/(tabs)/workout')}
      />
      <Button label="Apagar treino" icon="trash-outline" variant="danger" onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  topBadgeText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  hero: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  xp: {
    fontSize: 52,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  heroSub: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  rankPillText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  rankUpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    backgroundColor: 'rgba(255, 107, 53, 0.07)',
  },
  rankUpTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  rankUpBody: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  prCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderColor: 'rgba(255, 107, 53, 0.3)',
  },
  prIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  prBody: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  noteTitle: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  noteBody: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
