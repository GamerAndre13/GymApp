import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initDb } from '@/src/db';
import { colors } from '@/src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignorar: em dev o splash pode já ter sido escondido.
});

try {
  initDb();
} catch (error) {
  console.error('Falha ao iniciar a base de dados local:', error);
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignorar.
    });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="session/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen
          name="session-summary/[id]"
          options={{ animation: 'fade', gestureEnabled: false }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
