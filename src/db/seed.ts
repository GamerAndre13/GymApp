import type { Equipment, MuscleGroup } from '../domain/types';

export interface SeedExercise {
  id: string;
  name: string;
  /** Nome em inglês, só para pesquisa. */
  nameEn: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  compound: boolean;
}

/**
 * Catálogo curado em pt-PT para ginásio.
 *
 * A seleção, os nomes ingleses e o equipamento foram cruzados com o dataset
 * aberto `hasaneyldrm/exercises-dataset` (metadados MIT) e com os nomes do
 * `bryllim/workout-guide` (MIT). Não incluímos imagens/GIFs de nenhum dos dois:
 * os media do primeiro são © Gym visual e os do segundo exigem atribuição
 * CC BY-SA. As instruções são nossas e ficam na UI, não nesta tabela.
 *
 * Regra: nunca reutilizar um `id` para outro exercício — o histórico referencia
 * estes ids. Para acrescentar, usar um id novo.
 */
export const SEED_EXERCISES: SeedExercise[] = [
  // Peito
  { id: 'supino-reto', name: 'Supino reto com barra', nameEn: 'Barbell bench press', muscleGroup: 'chest', equipment: 'barra', compound: true },
  { id: 'supino-inclinado', name: 'Supino inclinado com barra', nameEn: 'Incline barbell bench press', muscleGroup: 'chest', equipment: 'barra', compound: true },
  { id: 'supino-halteres', name: 'Supino com halteres', nameEn: 'Dumbbell bench press', muscleGroup: 'chest', equipment: 'halteres', compound: true },
  { id: 'supino-declinado', name: 'Supino declinado com barra', nameEn: 'Barbell decline bench press', muscleGroup: 'chest', equipment: 'barra', compound: true },
  { id: 'supino-inclinado-halteres', name: 'Supino inclinado com halteres', nameEn: 'Incline dumbbell press', muscleGroup: 'chest', equipment: 'halteres', compound: true },
  { id: 'supino-maquina', name: 'Supino na máquina', nameEn: 'Chest press machine', muscleGroup: 'chest', equipment: 'maquina', compound: true },
  { id: 'supino-smith', name: 'Supino na Smith machine', nameEn: 'Smith machine bench press', muscleGroup: 'chest', equipment: 'maquina', compound: true },
  { id: 'crucifixo', name: 'Crucifixo', nameEn: 'Dumbbell fly', muscleGroup: 'chest', equipment: 'halteres', compound: false },
  { id: 'crucifixo-inclinado', name: 'Crucifixo inclinado', nameEn: 'Incline dumbbell fly', muscleGroup: 'chest', equipment: 'halteres', compound: false },
  { id: 'crossover-cabo', name: 'Crossover na polia', nameEn: 'Cable crossover', muscleGroup: 'chest', equipment: 'cabo', compound: false },
  { id: 'crossover-baixo', name: 'Crossover baixo na polia', nameEn: 'Cable low fly', muscleGroup: 'chest', equipment: 'cabo', compound: false },
  { id: 'peck-deck', name: 'Peck deck', nameEn: 'Pec deck fly', muscleGroup: 'chest', equipment: 'maquina', compound: false },
  { id: 'flexoes', name: 'Flexões', nameEn: 'Push-up', muscleGroup: 'chest', equipment: 'peso-corporal', compound: true },
  { id: 'flexao-pes-elevados', name: 'Flexões com pés elevados', nameEn: 'Decline push-up', muscleGroup: 'chest', equipment: 'peso-corporal', compound: true },

  // Costas
  { id: 'barra-fixa', name: 'Barra fixa', nameEn: 'Pull-up', muscleGroup: 'back', equipment: 'peso-corporal', compound: true },
  { id: 'barra-fixa-supinada', name: 'Barra fixa supinada', nameEn: 'Chin-up', muscleGroup: 'back', equipment: 'peso-corporal', compound: true },
  { id: 'barra-fixa-assistida', name: 'Barra fixa assistida', nameEn: 'Assisted pull-up', muscleGroup: 'back', equipment: 'maquina', compound: true },
  { id: 'lat-pulldown', name: 'Puxada na lat machine', nameEn: 'Lat pulldown', muscleGroup: 'back', equipment: 'cabo', compound: true },
  { id: 'pulldown-pegada-neutra', name: 'Puxada com pegada neutra', nameEn: 'Neutral grip lat pulldown', muscleGroup: 'back', equipment: 'cabo', compound: true },
  { id: 'puxada-unilateral', name: 'Puxada unilateral na polia', nameEn: 'Single arm lat pulldown', muscleGroup: 'back', equipment: 'cabo', compound: true },
  { id: 'remada-barra', name: 'Remada curvada com barra', nameEn: 'Barbell bent over row', muscleGroup: 'back', equipment: 'barra', compound: true },
  { id: 'remada-cavalo', name: 'Remada cavalo', nameEn: 'T-bar row', muscleGroup: 'back', equipment: 'barra', compound: true },
  { id: 'remada-sentado', name: 'Remada sentado', nameEn: 'Seated cable row', muscleGroup: 'back', equipment: 'cabo', compound: true },
  { id: 'remada-unilateral', name: 'Remada unilateral com haltere', nameEn: 'Dumbbell bent over row', muscleGroup: 'back', equipment: 'halteres', compound: true },
  { id: 'remada-unilateral-cabo', name: 'Remada unilateral na polia', nameEn: 'Cable one arm bent over row', muscleGroup: 'back', equipment: 'cabo', compound: true },
  { id: 'remada-invertida', name: 'Remada invertida', nameEn: 'Inverted row', muscleGroup: 'back', equipment: 'peso-corporal', compound: true },
  { id: 'remada-landmine', name: 'Remada landmine', nameEn: 'Landmine row', muscleGroup: 'back', equipment: 'barra', compound: true },
  { id: 'pullover', name: 'Pullover', nameEn: 'Dumbbell pullover', muscleGroup: 'back', equipment: 'halteres', compound: false },
  { id: 'pullover-cabo', name: 'Pullover na polia', nameEn: 'Cable pullover', muscleGroup: 'back', equipment: 'cabo', compound: false },
  { id: 'face-pull', name: 'Face pull', nameEn: 'Face pull', muscleGroup: 'back', equipment: 'cabo', compound: false },
  { id: 'hiperextensao', name: 'Hiperextensão', nameEn: 'Lever back extension', muscleGroup: 'back', equipment: 'maquina', compound: false },
  { id: 'encolhimento-barra', name: 'Encolhimento com barra', nameEn: 'Barbell shrug', muscleGroup: 'back', equipment: 'barra', compound: false },
  { id: 'encolhimento-halteres', name: 'Encolhimento com halteres', nameEn: 'Dumbbell shrug', muscleGroup: 'back', equipment: 'halteres', compound: false },

  // Ombros
  { id: 'press-militar', name: 'Press militar', nameEn: 'Barbell overhead press', muscleGroup: 'shoulders', equipment: 'barra', compound: true },
  { id: 'desenvolvimento-halteres', name: 'Desenvolvimento com halteres', nameEn: 'Dumbbell shoulder press', muscleGroup: 'shoulders', equipment: 'halteres', compound: true },
  { id: 'desenvolvimento-arnold', name: 'Desenvolvimento Arnold', nameEn: 'Dumbbell Arnold press', muscleGroup: 'shoulders', equipment: 'halteres', compound: true },
  { id: 'desenvolvimento-maquina', name: 'Desenvolvimento na máquina', nameEn: 'Shoulder press machine', muscleGroup: 'shoulders', equipment: 'maquina', compound: true },
  { id: 'press-ombro-smith', name: 'Press de ombros na Smith machine', nameEn: 'Smith machine shoulder press', muscleGroup: 'shoulders', equipment: 'maquina', compound: true },
  { id: 'elevacao-lateral', name: 'Elevação lateral', nameEn: 'Dumbbell lateral raise', muscleGroup: 'shoulders', equipment: 'halteres', compound: false },
  { id: 'elevacao-lateral-cabo', name: 'Elevação lateral na polia', nameEn: 'Cable lateral raise', muscleGroup: 'shoulders', equipment: 'cabo', compound: false },
  { id: 'elevacao-lateral-maquina', name: 'Elevação lateral na máquina', nameEn: 'Lever seated lateral raise', muscleGroup: 'shoulders', equipment: 'maquina', compound: false },
  { id: 'elevacao-lateral-inclinado', name: 'Elevação lateral inclinado', nameEn: 'Dumbbell incline one arm lateral raise', muscleGroup: 'shoulders', equipment: 'halteres', compound: false },
  { id: 'elevacao-frontal', name: 'Elevação frontal', nameEn: 'Dumbbell front raise', muscleGroup: 'shoulders', equipment: 'halteres', compound: false },
  { id: 'elevacao-frontal-cabo', name: 'Elevação frontal na polia', nameEn: 'Cable front raise', muscleGroup: 'shoulders', equipment: 'cabo', compound: false },
  { id: 'reverse-fly', name: 'Crucifixo inverso', nameEn: 'Dumbbell reverse fly', muscleGroup: 'shoulders', equipment: 'halteres', compound: false },
  { id: 'crucifixo-inverso-maquina', name: 'Crucifixo inverso na máquina', nameEn: 'Lever seated reverse fly', muscleGroup: 'shoulders', equipment: 'maquina', compound: false },

  // Braços
  { id: 'curl-barra', name: 'Curl com barra', nameEn: 'Barbell curl', muscleGroup: 'arms', equipment: 'barra', compound: false },
  { id: 'curl-barra-ez', name: 'Curl com barra EZ', nameEn: 'EZ barbell curl', muscleGroup: 'arms', equipment: 'barra', compound: false },
  { id: 'curl-halteres', name: 'Curl com halteres', nameEn: 'Dumbbell biceps curl', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'curl-martelo', name: 'Curl martelo', nameEn: 'Hammer curl', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'curl-inclinado', name: 'Curl inclinado com halteres', nameEn: 'Incline dumbbell biceps curl', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'curl-concentrado', name: 'Curl concentrado', nameEn: 'Concentration curl', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'curl-cabo', name: 'Curl na polia', nameEn: 'Cable curl', muscleGroup: 'arms', equipment: 'cabo', compound: false },
  { id: 'curl-inverso', name: 'Curl inverso com barra', nameEn: 'Reverse barbell curl', muscleGroup: 'arms', equipment: 'barra', compound: false },
  { id: 'curl-punho', name: 'Curl de punho com barra', nameEn: 'Barbell wrist curl', muscleGroup: 'arms', equipment: 'barra', compound: false },
  { id: 'extensao-punho', name: 'Extensão de punho com haltere', nameEn: 'Dumbbell wrist extension', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'triceps-corda', name: 'Tríceps na corda', nameEn: 'Cable rope pushdown', muscleGroup: 'arms', equipment: 'cabo', compound: false },
  { id: 'triceps-pulley-unilateral', name: 'Tríceps unilateral na polia', nameEn: 'Cable one arm tricep pushdown', muscleGroup: 'arms', equipment: 'cabo', compound: false },
  { id: 'triceps-testa', name: 'Tríceps testa', nameEn: 'Barbell lying triceps extension', muscleGroup: 'arms', equipment: 'barra', compound: false },
  { id: 'triceps-frances', name: 'Tríceps francês com haltere', nameEn: 'Dumbbell overhead triceps extension', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'triceps-cabo-overhead', name: 'Tríceps overhead na polia', nameEn: 'Cable overhead triceps extension', muscleGroup: 'arms', equipment: 'cabo', compound: false },
  { id: 'triceps-kickback', name: 'Tríceps kickback', nameEn: 'Dumbbell kickback', muscleGroup: 'arms', equipment: 'halteres', compound: false },
  { id: 'triceps-maquina', name: 'Tríceps na máquina', nameEn: 'Triceps dip machine', muscleGroup: 'arms', equipment: 'maquina', compound: true },
  { id: 'triceps-banco', name: 'Tríceps no banco', nameEn: 'Bench dip', muscleGroup: 'arms', equipment: 'peso-corporal', compound: true },
  { id: 'mergulho', name: 'Mergulho nas paralelas', nameEn: 'Parallel bar dip', muscleGroup: 'arms', equipment: 'peso-corporal', compound: true },

  // Pernas
  { id: 'agachamento', name: 'Agachamento livre', nameEn: 'Barbell full squat', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'agachamento-frontal', name: 'Agachamento frontal', nameEn: 'Barbell front squat', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'agachamento-smith', name: 'Agachamento na Smith machine', nameEn: 'Smith machine squat', muscleGroup: 'legs', equipment: 'maquina', compound: true },
  { id: 'agachamento-hack', name: 'Hack squat', nameEn: 'Sled hack squat', muscleGroup: 'legs', equipment: 'maquina', compound: true },
  { id: 'agachamento-bulgaro', name: 'Agachamento búlgaro', nameEn: 'Dumbbell Bulgarian split squat', muscleGroup: 'legs', equipment: 'halteres', compound: true },
  { id: 'agachamento-sumos', name: 'Agachamento sumo', nameEn: 'Barbell sumo squat', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'agachamento-goblet', name: 'Agachamento goblet', nameEn: 'Goblet squat', muscleGroup: 'legs', equipment: 'halteres', compound: true },
  { id: 'leg-press', name: 'Leg press', nameEn: 'Leg press', muscleGroup: 'legs', equipment: 'maquina', compound: true },
  { id: 'leg-press-unilateral', name: 'Leg press unilateral', nameEn: 'Sled 45 degrees one leg press', muscleGroup: 'legs', equipment: 'maquina', compound: true },
  { id: 'extensao-pernas', name: 'Extensão de pernas', nameEn: 'Leg extension', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'flexao-pernas', name: 'Flexão de pernas', nameEn: 'Lying leg curl', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'flexao-pernas-sentado', name: 'Flexão de pernas sentado', nameEn: 'Lever seated leg curl', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'afundo', name: 'Afundo', nameEn: 'Dumbbell lunge', muscleGroup: 'legs', equipment: 'halteres', compound: true },
  { id: 'afundo-caminhando', name: 'Afundo caminhando', nameEn: 'Dumbbell walking lunge', muscleGroup: 'legs', equipment: 'halteres', compound: true },
  { id: 'passo-lateral', name: 'Passo lateral', nameEn: 'Barbell lateral lunge', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'stiff', name: 'Stiff com barra', nameEn: 'Barbell stiff leg deadlift', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'stiff-halteres', name: 'Stiff com halteres', nameEn: 'Dumbbell stiff leg deadlift', muscleGroup: 'legs', equipment: 'halteres', compound: true },
  { id: 'levantamento-terra', name: 'Levantamento terra', nameEn: 'Barbell deadlift', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'terra-sumos', name: 'Levantamento terra sumo', nameEn: 'Barbell sumo deadlift', muscleGroup: 'legs', equipment: 'barra', compound: true },
  { id: 'adducao', name: 'Adução na máquina', nameEn: 'Lever seated hip adduction', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'gemeos', name: 'Elevação de gémeos', nameEn: 'Standing calf raise', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'gemeos-sentado', name: 'Elevação de gémeos sentado', nameEn: 'Seated calf raise', muscleGroup: 'legs', equipment: 'maquina', compound: false },
  { id: 'gemeos-leg-press', name: 'Elevação de gémeos no leg press', nameEn: 'Sled calf press on leg press', muscleGroup: 'legs', equipment: 'maquina', compound: false },

  // Glúteos
  { id: 'hip-thrust', name: 'Hip thrust', nameEn: 'Barbell hip thrust', muscleGroup: 'glutes', equipment: 'barra', compound: true },
  { id: 'hip-thrust-maquina', name: 'Hip thrust na máquina', nameEn: 'Hip thrust machine', muscleGroup: 'glutes', equipment: 'maquina', compound: true },
  { id: 'glute-bridge', name: 'Ponte de glúteos', nameEn: 'Glute bridge', muscleGroup: 'glutes', equipment: 'peso-corporal', compound: false },
  { id: 'ponte-unilateral', name: 'Ponte de glúteos unilateral', nameEn: 'Single leg glute bridge', muscleGroup: 'glutes', equipment: 'peso-corporal', compound: false },
  { id: 'abducao', name: 'Abdução na máquina', nameEn: 'Hip abduction machine', muscleGroup: 'glutes', equipment: 'maquina', compound: false },
  { id: 'abducao-cabo', name: 'Abdução na polia', nameEn: 'Cable hip abduction', muscleGroup: 'glutes', equipment: 'cabo', compound: false },
  { id: 'abducao-elastico', name: 'Abdução com elástico', nameEn: 'Resistance band seated hip abduction', muscleGroup: 'glutes', equipment: 'elastico', compound: false },
  { id: 'coice-cabo', name: 'Coice na polia', nameEn: 'Cable kickback', muscleGroup: 'glutes', equipment: 'cabo', compound: false },
  { id: 'coice-maquina', name: 'Coice na máquina', nameEn: 'Glute kickback machine', muscleGroup: 'glutes', equipment: 'maquina', compound: false },
  { id: 'glute-ham-raise', name: 'Glute ham raise', nameEn: 'Glute ham raise', muscleGroup: 'glutes', equipment: 'maquina', compound: false },
  { id: 'bom-dia', name: 'Bom dia com barra', nameEn: 'Barbell good morning', muscleGroup: 'glutes', equipment: 'barra', compound: true },

  // Core
  { id: 'prancha', name: 'Prancha', nameEn: 'Front plank', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'prancha-lateral', name: 'Prancha lateral', nameEn: 'Side plank', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'crunch', name: 'Crunch', nameEn: 'Crunch', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'crunch-bicicleta', name: 'Crunch bicicleta', nameEn: 'Bicycle crunch', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'crunch-cabo', name: 'Crunch na polia', nameEn: 'Cable kneeling crunch', muscleGroup: 'core', equipment: 'cabo', compound: false },
  { id: 'abdominal-maquina', name: 'Abdominal na máquina', nameEn: 'Lever seated crunch', muscleGroup: 'core', equipment: 'maquina', compound: false },
  { id: 'elevacao-pernas', name: 'Elevação de pernas', nameEn: 'Lying leg raise', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'elevacao-pernas-suspenso', name: 'Elevação de pernas suspenso', nameEn: 'Hanging leg raise', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'elevacao-joelhos', name: 'Elevação de joelhos suspenso', nameEn: 'Hanging knee raise', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'russian-twist', name: 'Russian twist', nameEn: 'Russian twist', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'ab-wheel', name: 'Roda abdominal', nameEn: 'Ab wheel rollout', muscleGroup: 'core', equipment: 'outro', compound: false },
  { id: 'dead-bug', name: 'Dead bug', nameEn: 'Dead bug', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'bird-dog', name: 'Bird dog', nameEn: 'Bird dog', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
  { id: 'pallof-press', name: 'Pallof press', nameEn: 'Pallof press', muscleGroup: 'core', equipment: 'cabo', compound: false },
  { id: 'rotacao-cabo', name: 'Rotação na polia', nameEn: 'Cable woodchopper', muscleGroup: 'core', equipment: 'cabo', compound: false },
  { id: 'mountain-climber', name: 'Mountain climber', nameEn: 'Mountain climber', muscleGroup: 'core', equipment: 'peso-corporal', compound: false },
];
