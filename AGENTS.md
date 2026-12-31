# AGENTS.md

## Estado atual
- App funcional em Expo + React Native (TypeScript), local-first: um único perfil local guardado em SQLite. Sem login, sem servidor, sem cloud.
- Repositório git: https://github.com/GamerAndre13/GymApp (branch `main`); não existe CI. Já existe suite de testes automatizados (Vitest) para domínio, repositórios e migrações.
- Validado por `test`, `typecheck`, `lint` e bundle Android. Ainda não correu num telemóvel real a partir deste ambiente (sem `adb`/emulador).
- v1 alinhada no código: 3 tabs (nutrição escondida), marca **Forja** e bónus de consistência semanal implementados.
- Catálogo curado de 115 exercícios de ginásio em pt-PT, com equipamento e pesquisa por sinónimos ingleses; sem imagens. BD na versão 3.

## Stack
- Expo SDK 58 · React Native 0.88 · React 19.3 · TypeScript 6 (strict).
- Expo Router (file-based routing) com grupos de rotas.
- `expo-sqlite` com API síncrona (`openDatabaseSync`, `getAllSync`, `runSync`, `withTransactionSync`).
- `zustand` apenas para o contador de revisão que invalida as queries.
- `react-native-svg` para o radar muscular, `expo-linear-gradient` para os cartões de rank, `expo-haptics` para feedback tátil.
- **Web não é target.** A app assume Android/iOS via Expo Go.

## Comandos
```bash
npm install                              # instalar dependências
npm start                                # arrancar o Metro/Expo (mostra QR para o Expo Go)
npm run android                           # abrir num dispositivo/emulador Android ligado
npm test                                  # correr a suite de testes (Vitest)
npx vitest run tests/domain/xp.test.ts    # correr um único ficheiro de testes
npm run test:watch                        # testes em modo watch
npm run typecheck                         # tsc --noEmit
npm run lint                              # expo lint (ESLint 9 + eslint-config-expo)
npx expo export --platform android        # valida que o bundle Android compila
npx expo install --check                  # confirma versões compatíveis com o SDK
npx expo-doctor                           # 20 verificações de config e dependências
```
Os testes correm em Node (24) com `node:sqlite` em memória; não precisam de emulador nem de Expo Go.

## Pré-requisitos
- Node 24 (funciona com qualquer versão suportada pelo Expo SDK 58) e npm.
- Telemóvel com a app **Expo Go** atualizada, na mesma rede Wi-Fi que o PC.
- Não é preciso Xcode nem Android Studio para desenvolver/testar com Expo Go.
- `react-dom` está fixado em `19.3.0` (exato). Não subir para `19.3.1`: essa versão exige `react@^19.3.1` e o projeto usa `react@19.3.0`, o que parte o `npm install`/`expo lint`.
- Antes deste pin, instalar dependências obrigava a `--legacy-peer-deps`. Agora `npm install` normal funciona.

## Entrypoints e arquitetura
- `package.json` → `"main": "expo-router/entry"` (não existe `App.tsx`).
- `app/_layout.tsx` → root Stack, SafeAreaProvider, splash screen e chamada a `initDb()` no arranque.
- `app/(tabs)/_layout.tsx` → gate de perfil: sem perfil redireciona para `/onboarding`; define as 3 tabs visíveis (Hoje, Treino, Perfil). A rota `nutrition` existe mas está escondida com `href: null`.
- Rotas: `app/onboarding.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/workout.tsx`, `app/(tabs)/profile.tsx`, `app/session/[id].tsx`, `app/session-summary/[id].tsx`, `app/+not-found.tsx`; `app/(tabs)/nutrition.tsx` existe mas não está acessível na v1.

Camadas:
- `src/db/` → `schema.ts` (DDL), `index.ts` (migrações por `PRAGMA user_version`, seed em upsert, PRAGMAs WAL + foreign keys), `seed.ts` (catálogo curado de 115 exercícios em pt-PT).
- `src/data/` → todo o acesso SQL: `profile.ts`, `workouts.ts`, `nutrition.ts`. Devolvem tipos de domínio já mapeados.
- `src/domain/` → regras puras de jogo: `ranks.ts` (10 ranks + progressão), `xp.ts` (XP de treino, bónus de consistência, PRs por 1RM estimado Epley), `nutrition.ts` (metas por peso/objetivo, tipos de refeição — v2), `gymbro.ts` (rival bot), `catalog.ts` (pesquisa e etiquetas de equipamento), `muscles.ts`, `dates.ts`, `types.ts`.
- `src/store/revision.ts` → `useDbQuery(query, key?)` + `bumpRevision()`.
- `src/ui/` → `components.tsx` (Screen, Card, Button, Field, Chip, ProgressBar, StatTile…) e `MuscleRadar.tsx`.
- `src/components/ProfileFields.tsx` → formulário de perfil partilhado entre onboarding e perfil, com validação.
- `src/actions/startWorkout.ts` → cria/retoma sessão e navega.
- `src/theme.ts` → cores, espaçamentos e raios.
- `tests/` → `domain/` (XP, ranks, datas, GymBro, catálogo), `data/` (perfil, treinos, consistência), `db/` (migrações, seed); `mocks/expo-sqlite.ts` implementa a API síncrona sobre `node:sqlite` em memória e `mocks/expo-crypto.ts` usa `node:crypto`. `vitest.config.mts` faz os aliases e `tsconfig.json` inclui `types: ["node"]` para os testes.

## Regras a respeitar
- **Toda a mutação na BD tem de chamar `bumpRevision()`**, senão os ecrãs não atualizam (as queries são síncronas e memoizadas por revisão).
- `useDbQuery` recebe uma função inline; quando a query depende de um id de rota, passa esse id como segundo argumento (`key`).
- Só pode existir **uma sessão ativa** (`workout_sessions.finished_at IS NULL`); `createSession()` devolve a existente.
- O XP só é atribuído quando o treino termina (`finishSession`). Treinos vazios não podem terminar.
- **O XP total nunca é lido diretamente de `SUM(xp_awarded)`**: usar `getXpBreakdown()`, que soma o XP dos treinos e o bónus de consistência por semana. Assim apagar treinos é seguro.
- O bónus de consistência é dinâmico: `+15%` do XP da semana quando `treinosFeitos >= weeklyTarget` (`CONSISTENCY_BONUS_RATE` em `src/domain/xp.ts`). Não há penalização por falhar a meta.
- A meta semanal fica registada em cada treino terminado (`workout_sessions.weekly_target`). Semanas fechadas usam a meta do último treino dessa semana; a semana atual usa sempre a meta atual do perfil. Mudar a meta não reescreve bónus passados.
- Alterações a `src/domain/`, `src/data/` ou às migrações devem trazer testes em `tests/` e `npm test` tem de passar antes de fechar a tarefa.
- Migrações: acrescentar uma nova função ao array `MIGRATIONS` e nunca editar uma migração já publicada.
- A biblioteca de exercícios é seed; `clearAllData()` apaga perfil/histórico mas mantém os exercícios. O seed corre em cada arranque como upsert (`ON CONFLICT(id) DO UPDATE`), por isso atualiza metadados sem apagar histórico e **nunca toca em `is_custom`**.
- **Nunca reutilizar um `id` de exercício para outro movimento**: `session_exercises` e `workout_sets` referenciam esse id. Exercícios novos usam ids novos.
- O catálogo não tem imagens nem GIFs. As fontes de metadados são MIT (`hasaneyldrm/exercises-dataset`, `bryllim/workout-guide`), mas os media dessas fontes têm licenças próprias (© Gym visual / CC BY-SA) e não são incluídos.
- A pesquisa de exercícios usa `src/domain/catalog.ts`: sem acentos, por palavras, no nome pt-PT, no `nameEn` e no equipamento. Não duplicar lógica de normalização nos ecrãs.
- Texto de UI e documentação em **pt-PT**. Números decimais aceitam vírgula nos inputs.

## Decisões de produto (v1, aprovadas)
- A definição completa está em `docs/DEFINICAO.md`. **Atualizar esse documento antes de implementar algo que o contradiga.**
- Marca: **Forja**, acento laranja-brasa `#FF6B35` sobre tema escuro. Referência visual em `docs/comparar-marcas.html` (coluna FORJA).
- v1 tem 3 tabs: Hoje, Treino, Perfil. **Nutrição está fora da v1**: a rota existe mas está escondida (`href: null`). Volta na v2, com XP.
- XP na v1 = XP de treino + bónus semanal de consistência. Implementado: +15% do XP da semana se a meta de treinos for cumprida; não retirar XP por falhar.
- GymBro é um bot local apresentado de forma discreta (`BOT`), nunca como pessoa real.
- Fora da v1: contas, cloud, amigos reais, base de alimentos, notificações, exportação, publicação.

## Direção do produto
- Objetivo confirmado: gamificar o treino de ginásio (progressão tipo jogo), não apenas registar treinos.
- Inspiração: app Stronger (treino) + nutrição do Samsung Health.
- Ranks (10 níveis): Rookie (Cobre) → Challenger (Bronze) → Contender (Ferro) → Fighter (Aço) → Warrior (Prata) → Elite (Ouro) → Champion (Platina) → Legend (Safira) → Mythic (Rubi) → Titan (Diamante). Limiares em `src/domain/ranks.ts`.
- Social: o "GymBro" atual é um **bot local adaptativo** (marcado com `BOT`), não um utilizador real. Comparação real entre pessoas exige backend.
- Nutrição: ecrã tipo Samsung Health (refeições, tipo de refeição, calorias/proteína), previsto para a v2. As metas são estimativas por kg de peso e não são aconselhamento médico.
- Visual: **Forja** — preto/cinza/branco com acento laranja-brasa `#FF6B35`; tema escuro definido em `src/theme.ts`. Os ranks mantêm as cores dos metais.

## Referências visuais
- `Referencias/` contém três capturas de ecrã (PNG) da UI pretendida; são a fonte de verdade visual.
- Não renomear, converter nem apagar essas imagens.
- Alguns modelos não conseguem ler imagens; se for o caso, peça ao utilizador para descrever os ecrãs em vez de os ignorar.
- Checklist de validação num telemóvel real: `docs/TESTE-MANUAL.md`.

## Limitações conhecidas / próximos passos
- Sem contas, cloud, sincronização ou exportação de dados. Tudo vive no SQLite local do telemóvel.
- Sem base de dados de alimentos: a refeição é introduzida manualmente (nutrição volta na v2).
- Sem feed social, amigos reais, wearables nem notificações.
- O `GymBro` é apenas um alvo semanal calculado a partir do volume da semana anterior.
- `npm audit` reporta 12 vulnerabilidades moderadas em ferramentas (Expo CLI, ESLint). Não afetam o runtime; `npm audit fix --force` subiria versões incompatíveis com o SDK 58.
- Ao validar o loop, os próximos passos naturais são: feedback do utilizador → afinar XP/limiares → nutrição (v2) → contas/cloud → comparação real → publicação nas stores.
