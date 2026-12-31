import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { createSession } from '@/src/data/workouts';
import { bumpRevision } from '@/src/store/revision';

export function startWorkoutAndOpen() {
  const id = createSession();
  bumpRevision();
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  router.push(`/session/${id}`);
}
