# Forja

App de treino gamificado: registas séries, acumulas XP, sobes de rank e comparas o teu volume semanal com um GymBro. A consistência semanal dá XP extra.

Versão **local-first**: não há contas nem servidor. Todos os dados ficam na base de dados SQLite do telemóvel.

## Stack

Expo SDK 58 · React Native · TypeScript · Expo Router · SQLite (`expo-sqlite`) · Vitest

## Correr no telemóvel

1. Instala **Node.js 24** (necessário para os testes usarem `node:sqlite`) e a app **Expo Go** no telemóvel (App Store / Play Store).
2. No PC, dentro desta pasta:
   ```bash
   npm install
   npm start
   ```
3. Passa o QR code que aparece no terminal:
   - **Android**: lê o QR com a app Expo Go.
   - **iOS**: lê o QR com a câmara e abre em Expo Go.
4. O telemóvel tem de estar na **mesma rede Wi-Fi** que o PC. Se não ligar, corre `npx expo start --tunnel`.

## O que testar

Checklist detalhada (com valores esperados): [`docs/TESTE-MANUAL.md`](docs/TESTE-MANUAL.md).

1. **Onboarding** — criar perfil (nome, peso, altura, objetivo, treinos/semana).
2. **Hoje** — dashboard com rank, XP, streak, barra de consistência da semana e duelo com o GymBro (marcado `BOT`).
3. **Treino** — "Começar treino" → adicionar exercícios (pesquisa por nome, inglês ou equipamento) → registar séries → "Terminar treino".
4. **Resumo** — XP ganho, volume, PRs, eventual subida de rank e, se fechaste a meta semanal, o bónus de consistência.
5. **Consistência** — repetir treinos até à meta semanal e confirmar que o dashboard mostra o bónus (+15% do XP da semana) e que o XP total sobe.
6. **Perfil** — editar dados, ver a escada dos 10 ranks e apagar tudo.

> A nutrição está fora da v1: o ecrã existe no código mas a rota está escondida (`href: null`). Volta na v2.

## Comandos úteis

```bash
npm test                           # suite de testes (Vitest + SQLite em memória)
npx vitest run tests/domain/xp.test.ts  # um único ficheiro de testes
npm run typecheck                  # verificação de tipos
npm run lint                       # ESLint
npx expo export --platform android # confirmar que o bundle compila
npx expo-doctor                    # 20 verificações de config e dependências
```

Os testes não precisam de telemóvel nem de emulador: cobrem as regras de XP/ranks/datas, a consistência semanal, o catálogo de exercícios, o perfil, o ciclo de treino e a migração v1 → v3.

## Estrutura

- `app/` — ecrãs e rotas (Expo Router)
- `src/db/` — schema, migrações e catálogo curado de 115 exercícios
- `src/data/` — acesso a SQLite
- `src/domain/` — regras de XP, consistência, ranks, GymBro e pesquisa do catálogo
- `src/ui/` — componentes visuais e radar muscular
- `tests/` — testes automatizados e mocks de `expo-sqlite`/`expo-crypto`
- `docs/DEFINICAO.md` — definição do produto e âmbito da v1
- `Referencias/` — capturas de ecrã de referência

## Notas

- O XP total vem sempre de `getXpBreakdown()` (XP dos treinos + bónus de consistência por semana). Apagar treinos ajusta o XP e o rank sozinho.
- Semana de segunda a domingo. Cumprir a meta dá +15% do XP dessa semana; falhar não retira XP.
- A meta semanal fica guardada em cada treino terminado: mudar a meta hoje não reescreve o bónus de semanas passadas (a semana atual segue a meta atual).
- O GymBro é um rival automático local (bot), não uma pessoa real.
- O catálogo tem 115 exercícios de ginásio em pt-PT, sem imagens. A pesquisa aceita o nome inglês e o equipamento (por exemplo "bench" ou "halteres"). Os metadados vêm de fontes MIT; nenhum media dessas fontes é incluído.
- As metas de calorias e proteína (v2) serão estimativas a partir do peso e do objetivo, não aconselhamento médico.
- Ainda não há versão web nem build publicada nas lojas.
