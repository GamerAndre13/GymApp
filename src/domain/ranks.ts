export interface Rank {
  id: string;
  name: string;
  metal: string;
  tagline: string;
  minXp: number;
  color: string;
  gradient: readonly [string, string];
}

export const RANKS: Rank[] = [
  {
    id: 'rookie',
    name: 'Rookie',
    metal: 'Cobre',
    tagline: 'A jornada começa',
    minXp: 0,
    color: '#C77B4A',
    gradient: ['#3A2418', '#151821'],
  },
  {
    id: 'challenger',
    name: 'Challenger',
    metal: 'Bronze',
    tagline: 'Entras no jogo',
    minXp: 150,
    color: '#CD7F32',
    gradient: ['#3D2915', '#151821'],
  },
  {
    id: 'contender',
    name: 'Contender',
    metal: 'Ferro',
    tagline: 'A provar o que vales',
    minXp: 450,
    color: '#8D99AE',
    gradient: ['#2A2E36', '#151821'],
  },
  {
    id: 'fighter',
    name: 'Fighter',
    metal: 'Aço',
    tagline: 'A empurrar os limites',
    minXp: 1000,
    color: '#9FB3C8',
    gradient: ['#2C333D', '#151821'],
  },
  {
    id: 'warrior',
    name: 'Warrior',
    metal: 'Prata',
    tagline: 'A lutar pela consistência',
    minXp: 1800,
    color: '#CBD5E1',
    gradient: ['#333944', '#151821'],
  },
  {
    id: 'elite',
    name: 'Elite',
    metal: 'Ouro',
    tagline: 'Entre os melhores',
    minXp: 3000,
    color: '#F2C14E',
    gradient: ['#4A3A15', '#151821'],
  },
  {
    id: 'champion',
    name: 'Champion',
    metal: 'Platina',
    tagline: 'Um verdadeiro vencedor',
    minXp: 4800,
    color: '#7FE7DC',
    gradient: ['#1E3D3A', '#151821'],
  },
  {
    id: 'legend',
    name: 'Legend',
    metal: 'Safira',
    tagline: 'Uma força imparável',
    minXp: 7200,
    color: '#4C6FFF',
    gradient: ['#1B2450', '#151821'],
  },
  {
    id: 'mythic',
    name: 'Mythic',
    metal: 'Rubi',
    tagline: 'Além da competição',
    minXp: 10500,
    color: '#E6395A',
    gradient: ['#461522', '#151821'],
  },
  {
    id: 'titan',
    name: 'Titan',
    metal: 'Diamante',
    tagline: 'O competidor supremo',
    minXp: 15000,
    color: '#A7E8FF',
    gradient: ['#1F3A44', '#151821'],
  },
];

export function getRank(xp: number): Rank {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.minXp) {
      current = rank;
    } else {
      break;
    }
  }
  return current;
}

export interface RankProgress {
  current: Rank;
  next: Rank | null;
  /** 0..1 dentro do rank atual. */
  progress: number;
  xpInto: number;
  xpToNext: number;
  totalXp: number;
}

export function getRankProgress(totalXp: number): RankProgress {
  const current = getRank(totalXp);
  const next = RANKS.find((rank) => rank.minXp > current.minXp) ?? null;

  if (!next) {
    return {
      current,
      next: null,
      progress: 1,
      xpInto: totalXp - current.minXp,
      xpToNext: 0,
      totalXp,
    };
  }

  const span = next.minXp - current.minXp;
  const xpInto = Math.max(0, totalXp - current.minXp);

  return {
    current,
    next,
    progress: Math.min(1, xpInto / span),
    xpInto,
    xpToNext: Math.max(0, next.minXp - totalXp),
    totalXp,
  };
}
