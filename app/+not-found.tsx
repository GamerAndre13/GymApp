import { StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing } from '@/src/theme';
import { Screen } from '@/src/ui/components';

export default function NotFoundScreen() {
  return (
    <Screen contentStyle={styles.content}>
      <Ionicons name="map-outline" size={40} color={colors.primary} />
      <Text style={styles.title}>Página não encontrada</Text>
      <Text style={styles.body}>Este ecrã não existe ou foi movido.</Text>
      <Link href="/(tabs)" style={styles.link}>
        <Text style={styles.linkText}>Voltar ao início</Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  body: {
    color: colors.textMuted,
    fontSize: 13,
  },
  link: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  linkText: {
    color: '#1A1405',
    fontSize: 14,
    fontWeight: '800',
  },
});
