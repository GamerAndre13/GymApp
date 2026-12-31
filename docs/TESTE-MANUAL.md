# Teste manual no telemóvel (v1)

Checklist para validar a Forja num telemóvel real com **Expo Go**. Os testes
automáticos (`npm test`) cobrem o domínio e a base de dados; esta lista cobre o
que só se sente no aparelho: navegação, teclado, persistência e legibilidade.

## Preparação

1. `npm install`
2. `npm test` — deve passar tudo (50 testes).
3. `npm start`
4. No telemóvel, abrir o QR code no **Expo Go**. PC e telemóvel na mesma rede Wi-Fi.
5. Se não ligar: `npx expo start --tunnel`.

> Para começar do zero: Perfil → "Apagar todos os dados". Os exercícios da
> biblioteca mantêm-se.

## 1. Onboarding

- [ ] A app abre no onboarding (não há perfil).
- [ ] Nome vazio bloqueia com mensagem clara.
- [ ] Peso e altura aceitam vírgula (`80,5`) e não aceitam texto.
- [ ] Objetivo e treinos/semana selecionam com feedback tátil.
- [ ] "Começar a treinar" entra nas tabs Hoje / Treino / Perfil.
- [ ] Só existem 3 tabs (nutrição não aparece).

## 2. Dashboard inicial

- [ ] Rank **Rookie (Cobre)**, 0 XP, streak 0.
- [ ] Cartão de consistência mostra `0 / 3` treinos e a meta semanal.
- [ ] GymBro aparece marcado como `BOT` com um alvo semanal.
- [ ] Radar muscular vazio (ou sem dados) sem quebrar o layout.

## 3. Primeiro treino

- [ ] Treino → "Começar treino" abre a sessão com cronómetro a contar.
- [ ] O seletor mostra o catálogo (~115 exercícios) e o equipamento de cada um.
- [ ] Pesquisar `bench` encontra "Supino reto com barra"; `halteres` filtra por equipamento.
- [ ] Adicionar "Supino reto com barra" e registar `100 kg × 10 reps`.
- [ ] A 2.ª série mantém o peso e limpa as reps (registar é rápido).
- [ ] Registar uma 2.ª série de `100 kg × 8 reps`.
- [ ] Terminar treino mostra o resumo: ~28 XP, 1 800 kg de volume, 2 séries, 1 PR.
- [ ] O treino desaparece do estado ativo e aparece no histórico.
- [ ] Voltar ao dashboard: XP total = XP do treino; streak ainda 0; `1 / 3` treinos.

> Valores esperados com 100×10 + 100×8: 1 800 kg → 7 XP, 2 séries → 6 XP,
> PR → 15 XP = **28 XP**.

## 4. Consistência semanal

- [ ] Fazer mais dois treinos na mesma semana (podem ser curtos, mas com pelo menos 1 série).
- [ ] No 2.º e 3.º treinos o mesmo exercício **já não conta PR** (XP mais baixo).
- [ ] No 3.º treino o resumo mostra o cartão de **bónus de consistência**.
- [ ] Dashboard: barra `3 / 3`, streak **1**, XP total = XP dos treinos + 15% da semana.
- [ ] O bónus aparece separado do XP de treino.

> Exemplo dos testes: 22 + 7 + 7 = 36 XP de treino → **+5 XP** de bónus → 41 XP.

## 5. Persistência

- [ ] Fechar a app por completo e reabrir: perfil, treinos, XP e streak continuam iguais.
- [ ] Rodar o telemóvel / mudar de tab e voltar: nada fica dessincronizado.

## 6. Perfil e metas

- [ ] Perfil mostra os dados guardados, a escada dos 10 ranks e as estatísticas.
- [ ] Editar o nome/peso com vírgula e guardar: dashboard atualiza.
- [ ] Mudar a meta semanal de 3 para 4:
  - [ ] A semana atual deixa de dar bónus (só tem 3 treinos).
  - [ ] As semanas passadas mantêm o bónus que já tinham.
  - [ ] A streak de semanas fechadas mantém-se.
- [ ] Voltar a pôr a meta em 3: o bónus da semana atual reaparece.

## 7. Histórico e apagar

- [ ] Apagar um treino do histórico e confirmar: XP, bónus, streak e volume recalculam.
- [ ] "Apagar todos os dados" pede confirmação e volta ao onboarding.
- [ ] Depois de apagar, a biblioteca de exercícios continua disponível.
- [ ] Tentar terminar um treino sem séries: a app bloqueia com mensagem.

## 8. Qualidade no ginásio

- [ ] Texto legível à distância de um braço, mesmo com luz forte.
- [ ] Botões principais alcançáveis com o polegar.
- [ ] Teclado numérico abre no peso/reps e não tapa o botão de registar.
- [ ] Registar uma série leva menos de ~10 segundos.
- [ ] Feedback tátil nos momentos-chave (guardar, terminar, PR).

## O que reportar

- Passo, ecrã e o que esperavas vs. o que aconteceu.
- Se o XP/ritmo de rank parecer injusto, dizer em que semana e com que volume.
- Se o bónus de 15% souber a pouco ou a muito.
