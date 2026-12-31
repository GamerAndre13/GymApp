import { useMemo } from 'react';
import { create } from 'zustand';

interface RevisionState {
  revision: number;
  bump: () => void;
}

export const useRevision = create<RevisionState>((set) => ({
  revision: 0,
  bump: () => set((state) => ({ revision: state.revision + 1 })),
}));

export function bumpRevision() {
  useRevision.getState().bump();
}

/**
 * Consulta síncrona à SQLite que volta a correr sempre que há uma escrita.
 * Chamar `bumpRevision()` depois de cada mutação.
 * `key` serve para queries que dependem de um id de rota.
 */
export function useDbQuery<T>(query: () => T, key?: string | number): T {
  const revision = useRevision((state) => state.revision);
  // A query é intencionalmente reavaliada só quando a revisão (ou a key) muda.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => query(), [revision, key]);
}
