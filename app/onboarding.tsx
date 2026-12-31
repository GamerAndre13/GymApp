import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

import { getProfile, saveProfile } from '@/src/data/profile';
import { bumpRevision, useDbQuery } from '@/src/store/revision';
import { colors, radius, spacing } from '@/src/theme';
import { Button, Card, Screen } from '@/src/ui/components';
import {
  EMPTY_DRAFT,
  ProfileFields,
  validateProfileDraft,
  type ProfileDraft,
} from '@/src/components/ProfileFields';

export default function OnboardingScreen() {
  const profile = useDbQuery(getProfile);
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);

  if (profile) {
    return <Redirect href="/(tabs)" />;
  }

  const start = () => {
    const validation = validateProfileDraft(draft);
    if (!validation.ok) {
      setError(validation.message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }

    saveProfile(validation.input);
    bumpRevision();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.replace('/(tabs)');
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.brandRow}>
        <View style={styles.logo}>
          <Ionicons name="barbell" size={22} color={colors.primary} />
        </View>
        <Text style={styles.brand}>FORJA</Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>TEMPORADA 1</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.title}>Treina. Sobe de rank. Repete.</Text>
        <Text style={styles.subtitle}>
          Transforma cada série num passo da tua progressão. Sem contas, sem cloud: os teus dados
          ficam só neste telemóvel.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Text style={styles.formTitle}>Cria o teu perfil local</Text>
        <Text style={styles.formSubtitle}>
          Usamos estes dados para calcular XP e metas de treino.
        </Text>
        <ProfileFields draft={draft} onChange={setDraft} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>

      <Button label="Começar a treinar" icon="flash" onPress={start} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingTop: spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 107, 53, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  tag: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  hero: {
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  formCard: {
    gap: spacing.lg,
  },
  formTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  formSubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: -spacing.sm,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
