import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { startWorkoutAndOpen } from '@/src/actions/startWorkout';
import {
  getActiveSession,
  getMuscleVolume,
  getRecentSessions,
  getWorkoutStats,
} from '@/src/data/workouts';
import { getProfile } from '@/src/data/profile';
import {
  formatDateLong,
  formatDateShort,
  formatDuration,
  formatKg,
  formatTime,
  greeting,
} from '@/src/domain/dates';
import { gymBroWeeklyTarget, duelStatus } from '@/src/domain/gymbro';
import { MUSCLE_GROUPS } from '@/src/domain/muscles';
import { getRankProgress } from '@/src/domain/ranks';
import { useDbQuery } from '@/src/store/revision';
import { colors, radius, spacing } from '@/src/theme';
import {
  Button,
  Card,
  EmptyState,
  ProgressBar,
  Screen,
  SectionTitle,
  StatTile,
} from '@/src/ui/components';
import { MuscleRadar } from '@/src/ui/MuscleRadar';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function DashboardScreen() {
  const profile = useDbQuery(getProfile);
  const stats = useDbQuery(getWorkoutStats);
  const muscleVolume = useDbQuery(() => getMuscleVolume(30));
  const activeSession = useDbQuery(getActiveSession);
  const recentSessions = useDbQuery(() => getRecentSessions(3));

  if (!profile) {
    return null;
  }

  const rank = getRankProgress(stats.totalXp);
  const gymBroTarget = gymBroWeeklyTarget(stats.lastWeekVolumeKg, profile.weeklyTarget);
  const duelo = duelStatus(stats.volumeThisWeekKg, gymBroTarget);
  const duelColor =
    duelo === 'ahead' ? colors.success : duelo === 'behind' ? colors.danger : colors.info;
  const duelLabel =
    duelo === 'ahead' ? 'Vais à frente' : duelo === 'behind' ? 'Atrás do GymBro' : 'Empate';
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const totalMuscleVolume = Object.values(muscleVolume).reduce((total, value) => total + value, 0);
  const topMuscle = [...MUSCLE_GROUPS].sort(
    (a, b) => (muscleVolume[b.id] ?? 0) - (muscleVolume[a.id] ?? 0),
  )[0];
  const remainingWorkouts = Math.max(0, profile.weeklyTarget - stats.sessionsThisWeek);
  const consistencyMet = stats.sessionsThisWeek >= profile.weeklyTarget;

  return (
    <Screen>
      <View style={styles.brandRow}>
        <View style={styles.logo}>
          <Ionicons name="shield" size={16} color={colors.primary} />
        </View>
        <Text style={styles.brand}>FORJA</Text>
        <View style={styles.season}>
          <Text style={styles.seasonText}>TEMPORADA 1</Text>
        </View>
      </View>

      <View style={styles.header}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.date}>{formatDateLong()}</Text>
          <Text style={styles.greeting}>
            {greeting()}, {firstName}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/profile')} style={styles.avatar}>
          <Text style={styles.avatarText}>{firstName.slice(0, 1).toUpperCase()}</Text>
        </Pressable>
      </View>

      <LinearGradient
        colors={[rank.current.gradient[0], rank.current.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.rankCard, { borderColor: `${rank.current.color}55` }]}
      >
        <View style={styles.rankTop}>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={styles.rankLabelRow}>
              <Text style={styles.eyebrow}>RANK ATUAL</Text>
              <View style={[styles.dot, { backgroundColor: rank.current.color }]} />
            </View>
            <Text style={styles.rankName}>
              {rank.current.name}
              <Text style={styles.rankMetal}> · {rank.current.metal}</Text>
            </Text>
            <Text style={styles.rankTagline}>{rank.current.tagline}</Text>
          </View>
          <View
            style={[
              styles.emblem,
              {
                borderColor: `${rank.current.color}66`,
                backgroundColor: `${rank.current.color}18`,
              },
            ]}
          >
            <Ionicons name="shield" size={30} color={rank.current.color} />
            <Text style={[styles.emblemMetal, { color: rank.current.color }]}>
              {rank.current.metal.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={{ gap: 6, marginTop: spacing.lg }}>
          <ProgressBar
            value={rank.progress}
            color={rank.current.color}
            trackColor="rgba(255,255,255,0.08)"
          />
          <View style={styles.rowBetween}>
            <Text style={styles.rankXp}>{stats.totalXp} XP</Text>
            <Text style={styles.rankNext}>
              {rank.next ? `Faltam ${rank.xpToNext} XP para ${rank.next.name}` : 'Rank máximo'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {activeSession ? (
        <Card onPress={() => router.push(`/session/${activeSession.id}`)} style={styles.activeCard}>
          <View style={styles.activeRow}>
            <View style={styles.pulse} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeTitle}>Treino em curso</Text>
              <Text style={styles.activeSub}>
                Continuar · {formatDuration(activeSession.startedAt)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </View>
        </Card>
      ) : (
        <Button label="Começar treino" icon="flash" onPress={startWorkoutAndOpen} />
      )}

      <View style={styles.statsRow}>
        <StatTile
          label="Treinos"
          value={`${stats.sessionsThisWeek}/${profile.weeklyTarget}`}
          hint="esta semana"
          accent={consistencyMet ? colors.success : colors.text}
        />
        <StatTile label="Volume" value={formatKg(stats.volumeThisWeekKg)} hint="esta semana" />
        <StatTile
          label="Streak"
          value={`${stats.streakWeeks}`}
          hint={stats.streakWeeks === 1 ? 'semana seguida' : 'semanas seguidas'}
          accent={stats.streakWeeks > 0 ? colors.primary : colors.text}
        />
      </View>

      <Card style={{ gap: spacing.md }}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Consistência</Text>
          <Text style={styles.cardSub}>
            {stats.sessionsThisWeek} de {profile.weeklyTarget} treinos
          </Text>
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((label, index) => {
            const done = (stats.weekDays[index] ?? 0) > 0;
            return (
              <View key={label} style={styles.weekDay}>
                <View style={[styles.weekBar, done && styles.weekBarDone]} />
                <Text style={[styles.weekLabel, done && { color: colors.primary }]}>{label}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.cardSub}>
            {consistencyMet
              ? 'Meta semanal cumprida'
              : `Faltam ${remainingWorkouts} ${remainingWorkouts === 1 ? 'treino' : 'treinos'}`}
          </Text>
          {consistencyMet ? (
            <View style={styles.bonusPill}>
              <Ionicons name="flash" size={11} color={colors.primary} />
              <Text style={styles.bonusPillText}>+{stats.weekConsistencyXp} XP</Text>
            </View>
          ) : (
            <Text style={styles.bonusHint}>bónus +15%</Text>
          )}
        </View>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <Text style={styles.cardTitle}>Duelo GymBro</Text>
            <View style={styles.botTag}>
              <Text style={styles.botTagText}>BOT</Text>
            </View>
          </View>
          <Text style={[styles.duelStatus, { color: duelColor }]}>{duelLabel}</Text>
        </View>
        <Text style={styles.cardSub}>Semana atual · rival adaptativo</Text>
        <ProgressBar
          value={gymBroTarget > 0 ? stats.volumeThisWeekKg / gymBroTarget : 0}
          color={duelColor}
        />
        <View style={styles.rowBetween}>
          <Text style={styles.duelValue}>Tu · {formatKg(stats.volumeThisWeekKg)}</Text>
          <Text style={styles.duelTarget}>GymBro · {formatKg(gymBroTarget)}</Text>
        </View>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Equilíbrio muscular</Text>
          <Text style={styles.cardSub}>últimos 30 dias</Text>
        </View>
        <MuscleRadar values={muscleVolume} />
        <View style={styles.rowBetween}>
          <Text style={styles.radarHint}>
            {totalMuscleVolume > 0 && topMuscle
              ? `Mais trabalhado: ${topMuscle.label}`
              : 'Ainda sem volume registado'}
          </Text>
          <Text style={styles.radarHint}>{formatKg(totalMuscleVolume)} total</Text>
        </View>
      </Card>

      <View>
        <SectionTitle
          title="Últimos treinos"
          action="Ver todos"
          onAction={() => router.push('/(tabs)/workout')}
        />
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          {recentSessions.length === 0 ? (
            <Card>
              <EmptyState
                icon="barbell-outline"
                title="Ainda não há treinos"
                body="O primeiro treino dá o pontapé de saída na tua progressão."
              />
            </Card>
          ) : (
            recentSessions.map((session) => (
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
                <Text style={styles.sessionXp}>+{session.xpAwarded} XP</Text>
              </Card>
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
  },
  season: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seasonText: {
    color: colors.textMuted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  date: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  greeting: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  rankCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  rankTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  rankLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  rankName: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  rankMetal: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
  rankTagline: {
    color: colors.textMuted,
    fontSize: 13,
  },
  emblem: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  emblemMetal: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  rankXp: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  rankNext: {
    color: colors.textMuted,
    fontSize: 11,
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
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  cardSub: {
    color: colors.textMuted,
    fontSize: 12,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 6,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  weekBar: {
    width: '100%',
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
  },
  weekBarDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  weekLabel: {
    color: colors.textDim,
    fontSize: 8,
    fontWeight: '700',
  },
  bonusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.32)',
  },
  bonusPillText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  bonusHint: {
    color: colors.textDim,
    fontSize: 10,
    fontWeight: '700',
  },
  botTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botTagText: {
    color: colors.textDim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  duelStatus: {
    fontSize: 12,
    fontWeight: '800',
  },
  duelValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  duelTarget: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  radarHint: {
    color: colors.textMuted,
    fontSize: 11,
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
});
