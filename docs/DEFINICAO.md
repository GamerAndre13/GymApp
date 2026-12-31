# Definição do produto

Documento vivo. Só avança para código o que aqui estiver marcado como **fechado**.

## 1. Visão

Uma app de ginásio que transforma o treino numa progressão de jogo: cada série dá XP, o XP sobe de rank, e a consistência semanal é o que separa quem treina de quem só aparece.

Não é um registo de treinos com pontos. É um jogo cujo conteúdo é o treino real.

## 2. Público e contexto

- Pessoa que já vai ao ginásio (ou quer começar) e gosta de progressão visível.
- Uso principal: telemóvel, dentro do ginásio, entre séries. Tem de ser rápido e legível.
- Mercado inicial: Portugal, UI em pt-PT.

## 3. Estado das decisões

| Tema | Decisão | Estado |
| --- | --- | --- |
| Stack | Expo + React Native + TypeScript | Fechado |
| Modelo de dados | Local-first, SQLite, um perfil | Fechado |
| Contas/cloud | Fora da v1 | Fechado |
| Nutrição | Fora da v1; volta na v2 com XP | Fechado |
| GymBro | Bot local, apresentado de forma discreta | Fechado |
| XP | Treino + consistência semanal | Fechado |
| Marca | Forja, laranja-brasa `#FF6B35` | Fechado |
| Catálogo | 115 exercícios pt-PT, sem imagens | Fechado |
| Publicação | Fora da v1 | Fechado |

## 4. Âmbito da v1

### Dentro
- Perfil local (nome, peso, altura, objetivo, treinos/semana).
- Treino ao vivo: escolher exercícios de um catálogo de 115 em pt-PT, registar séries (kg × reps), cronómetro.
- Fim de treino: volume, séries, PRs, XP ganho, eventual subida de rank.
- 10 ranks com limiares progressivos.
- Consistência semanal: treinos feitos vs. meta, streak de semanas.
- Dashboard com rank, progresso, stats e últimos treinos.
- GymBro como alvo semanal local, marcado como bot.
- Histórico de treinos e perfil editável.
- Apagar todos os dados.

### Fora (v1)
- Nutrição (ecrã desligado; código mantido para a v2).
- Contas, login, cloud, sincronização.
- Amigos reais, feed, rankings entre pessoas.
- Base de dados de alimentos, código de barras, wearables.
- Notificações e lembretes.
- Exportação/backup.
- Publicação nas lojas.

## 5. Loop de jogo (v1)

1. O utilizador cumpre os treinos da semana.
2. Cada treino dá XP consoante o trabalho realizado.
3. Ao fechar a meta semanal, o XP dessa semana recebe um bónus de consistência.
4. O XP acumulado sobe o rank.
5. O rank e a streak são o motivo para voltar na semana seguinte.

### XP de treino
Fórmula atual (implementada e testada):

```
xp = max(1, round(volumeKg / 250) + séries * 3 + min(PRs * 15, 60))
```

- Volume = soma de `peso × reps` de todas as séries.
- PR = melhor 1RM estimado (Epley) por exercício, face a treinos anteriores.
- Um treino sem séries não pode terminar.

### Consistência (implementado e testado)
- Semana de segunda a domingo, com base na hora em que o treino termina.
- Bónus: se `treinosFeitos >= metaSemanal`, **+15%** do XP ganho nessa semana.
- O bónus é recalculado a partir do histórico, por isso apagar um treino ajusta o XP e o rank.
- A meta semanal fica registada em cada treino terminado. Semanas fechadas usam a meta do último treino dessa semana; a semana atual usa a meta atual do perfil. Mudar a meta não reescreve bónus passados.
- Não cumprir a meta **não retira XP**; apenas quebra a streak.
- A streak conta semanas consecutivas com a meta cumprida. A semana atual só conta quando a meta já está fechada; enquanto decorre é ignorada (não zera a streak).

### Ranks
Rookie (Cobre) → Challenger (Bronze) → Contender (Ferro) → Fighter (Aço) → Warrior (Prata) → Elite (Ouro) → Champion (Platina) → Legend (Safira) → Mythic (Rubi) → Titan (Diamante).

Limiares atuais: 0 · 150 · 450 · 1000 · 1800 · 3000 · 4800 · 7200 · 10500 · 15000 XP.
**A recalibrar** depois de medir quanto XP um utilizador real ganha por semana com o bónus de consistência.

## 6. Catálogo de exercícios (v1)

- **115 exercícios de ginásio** curados em pt-PT, sem imagens nem GIFs.
- Cada exercício tem: nome pt-PT (mostrado), nome inglês (só para pesquisa), grupo muscular, equipamento e se é composto.
- Pesquisa tolerante a acentos e a ordem das palavras; aceita o nome inglês como sinónimo ("bench", "lateral raise") e o equipamento ("halteres", "polia").
- Equipamento: barra, halteres, máquina, polia, peso corporal, kettlebell, elástico ou outro. É mostrado no seletor e no cartão do exercício.
- Os ids do catálogo são estáveis: o histórico referencia-os, por isso um id nunca muda de significado. Exercícios novos usam ids novos.
- O seed corre em cada arranque como upsert: instalações antigas recebem os metadados novos sem perder exercícios customizados nem histórico.
- **Fonte dos metadados:** seleção, nomes ingleses e equipamento foram cruzados com `hasaneyldrm/exercises-dataset` (metadados MIT) e `bryllim/workout-guide` (MIT). As instruções são escritas por nós.
- **Licenças:** não incluímos media de nenhuma das fontes. As imagens/GIFs do `exercises-dataset` são © Gym visual e exigem licença própria; os SVGs do `workout-guide` exigem atribuição CC BY-SA. Se um dia entrarem imagens, a licença e a atribuição têm de ser resolvidas antes.

## 7. Nutrição (v2)

- Registo manual por refeição: nome, calorias, proteína.
- Metas estimadas por peso e objetivo, com aviso de que não é aconselhamento médico.
- XP de nutrição (a definir na v2): bater a meta de proteína ou fechar o dia dentro da meta de calorias.
- Não entra na v1 para não diluir o loop principal.

## 8. GymBro (v1)

- Rival automático, calculado a partir do volume da semana anterior.
- Apresentado com etiqueta `BOT` e linguagem que não sugira uma pessoa real.
- Serve para dar um alvo semanal, não para simular social.
- Comparação real entre pessoas só quando existirem contas.

## 9. Dados e privacidade

- Tudo fica no SQLite do telemóvel.
- Apagar todos os dados disponível no perfil, com confirmação.
- Sem telemetria nem analytics na v1.
- Sem exportação na v1 (avaliar backup antes de publicar).

## 10. Plataformas

- Android e iOS via Expo Go durante o desenvolvimento.
- Web não é suportada (SQLite nativo).
- Publicação nas lojas fica para depois de validar o loop.

## 11. Stack

- Expo SDK 58, React Native, TypeScript, Expo Router.
- SQLite síncrono (`expo-sqlite`), sem camada de rede.
- Estado de UI mínimo: revisão de queries com `zustand`.

## 12. Identidade

**Forja** — ferro, aço e trabalho. Acento laranja-brasa `#FF6B35` sobre preto/cinza.

- Nome curto, português, ligado ao esforço de "forjar" o físico.
- O laranja é usado só em acentos: CTA, progresso, dados ativos. O resto continua neutro.
- Os ranks mantêm as cores dos metais; o laranja não substitui o dourado de Elite/Champion.
- Referência visual aprovada: `docs/comparar-marcas.html` (coluna FORJA).

Alternativa descartada: **Liga** + dourado `#F2C14E` — alinhava com os metais, mas era menos distintivo e mais próximo do que já existe no mercado.

## 13. Como sabemos que a v1 funciona

Teste com o utilizador durante 2–4 semanas:

- Consegue registar um treino em menos de 30 segundos por exercício.
- Volta à app sem ser lembrado.
- O rank sobe a um ritmo que se sente justo (nem trivial nem desmotivante).
- Consegue explicar o loop a outra pessoa em 10 segundos.

Se falhar aqui, não vale a pena adicionar cloud ou social.

### Verificação automática
- `npm test` corre a suite Vitest sobre um SQLite em memória (`node:sqlite`).
- Cobre: fórmula de XP e PRs, limiares dos 10 ranks, semanas/streak, bónus de consistência, meta semanal por semana, perfil, ciclo de treino, catálogo/pesquisa e migração v1 → v3.
- Continua a faltar validação num telemóvel real (onboarding → 3 treinos numa semana → bónus/streak → resumo → perfil).

## 14. Roadmap

1. **v1** — loop de treino + consistência + ranks, local.
2. **v1.1** — afinar XP/limiares com dados reais de uso.
3. **v2** — nutrição com XP.
4. **v3** — contas e cloud.
5. **v4** — GymBro real, amigos e rankings.
6. **v5** — publicação nas lojas.

## 15. Perguntas em aberto

- O bónus de consistência deve ser % do XP ou valor fixo?
- Faz sentido haver streak ou é pressão extra desnecessária?
- O onboarding deve pedir altura e objetivo, ou só o essencial?
