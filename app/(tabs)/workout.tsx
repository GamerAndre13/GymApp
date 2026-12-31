import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { startWorkoutAndOpen } from '@/src/actions/startWorkout';
import { getActiveSession, getRecentSessions, getWorkoutStats } from '@/src/data/workouts';
import { formatDateShort, formatDuration, formatKg, formatTime } from '@/src/domain/dates';
import { useDbQuery } from '@/src/store/revision';
import { colors, spacing } from '@/src/theme';
import { Button, Card, EmptyState, Screen, SectionTitle, StatTile } from '@/src/ui/components';

export default function WorkoutScreen() {
  const activeSession = useDbQuery(getActiveSession);
  const stats = useDbQuery(getWorkoutStats);
  const sessions = useDbQuery(() => getRecentSessions(20));

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Treino</Text>
        <Text style={styles.subtitle}>Regista. Progride. Sobe de rank.</Text>
      </View>

      {activeSession ? (
        <>
          <Card
            onPress={() => router.push(`/session/${activeSession.id}`)}
            style={styles.activeCard}
          >
            <View style={styles.activeRow}>
              <View style={styles.pulse} />
              <View style={{ flex: 1 }}>
                <Text style={styles.activeTitle}>Treino em curso</Text>
                <Text style={styles.activeSub}>
                  {formatDuration(activeSession.startedAt)} · continua de onde paraste
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.primary} />
            </View>
          </Card>
          <Button label="Continuar treino" icon="play" onPress={startWorkoutAndOpen} />
        </>
      ) : (
        <Button label="Começar treino" icon="flash" onPress={startWorkoutAndOpen} />
      )}

      <View style={styles.statsRow}>
        <StatTile label="Treinos" value={`${stats.totalSessions}`} hint="no total" />
        <StatTile label="Volume" value={formatKg(stats.totalVolumeKg)} hint="no total" />
        <StatTile label="XP" value={`${stats.totalXp}`} hint="acumulado" accent={colors.primary} />
      </View>

      <View>
        <SectionTitle title="Histórico" />
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          {sessions.length === 0 ? (
            <Card>
              <EmptyState
                icon="barbell-outline"
                title="Sem treinos ainda"
                body="Começa o primeiro treino para ganhares XP e desbloqueares ranks."
              />
            </Card>
          ) : (
            sessions.map((session) => (
              <Card
                key={session.id}
                onPress={() => router.push(`/session-summary/${session.id}`)}
                style={styles.sessionRow}
              >
                <View style={styles.sessionIcon}>
                  <Ionicons name="barbell-outline" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.sessionTitle}>
                    {formatDateShort(session.finishedAt ?? session.startedAt)} ·{' '}
                    {formatTime(session.finishedAt ?? session.startedAt)}
                  </Text>
                  <Text style={styles.sessionMeta}>
                    {session.exerciseCount} exercícios · {session.setCount} séries ·{' '}
                    {formatKg(session.totalVolumeKg)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text style={styles.sessionXp}>+{session.xpAwarded} XP</Text>
                  {session.prCount > 0 ? (
                    <Text style={styles.prBadge}>{session.prCount} PR</Text>
                  ) : null}
                </View>
              </Card>
            ))
          )}
        </View>
      </View>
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
  },
  activeCard: {
    borderColor: 'rgba(255, 107, 53, 0.35)',
    backgroundColor: 'rgba(255, 107, 53, 0.08)',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  activeTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  activeSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  sessionMeta: {
    color: colors.textMuted,
    fontSize: 11,
  },
  sessionXp: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  prBadge: {
    color: colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
});
