# Fire Crest — guia para agentes e colaboradores

RPG tático (TypeScript + Phaser 3 + Vite). Os textos do jogo e a documentação são em **português do Brasil**.

## Regras do projeto

- **Diagramas sempre atualizados.** Toda mudança em `src/` deve vir acompanhada de `npm run diagrams` (o hook de pre-commit faz isso automaticamente). A CI falha se `docs/diagrams/` estiver desatualizado. Nunca edite `docs/diagrams/*` à mão.
- **Entidades do modelo de dados** ficam em `src/data/types.ts` e são marcadas com `/** @entity Descrição */` para aparecer no diagrama ER. Referências a outras entidades usam `Ref<X>`.
- **Camadas** (verificadas por `npm run lint:arch`): `core/`, `data/` e `save/` são puros — sem Phaser, sem `render/` e sem `scenes/`. `data/` não importa `core/`. `render/` não importa `scenes/`.
- **Balanceamento:** ao mexer em atributos, armas ou fases, rode `SIM_REPORT=1 npx vitest run tests/sim-report.test.ts --silent=false` e compare o relatório.
- **Atalhos de dev:** `?stage=c1s4&seed=42` na URL abre uma fase direto com RNG fixo; `&fog=1` abre a mesma fase na Névoa do Cinzento.
- A lógica de jogo nova vai em `core/`, com teste em `tests/`. As cenas só traduzem entrada → comandos → visualização.
- O conteúdo (classes, armas, personagens, fases, diálogos) é dado em `src/data/`, não código.
- Ao concluir um marco, atualize o roadmap em `docs/DESIGN.md`.

## Fluxo de trabalho

Cada melhoria segue: **plano aprovado → issue → testes → código → testes → PR → code review automatizado → aprovação**.

- Uma issue por melhoria, com critérios de aceite. Um branch `claude/issue-<n>-<slug>` e um PR para o `main`, com "Closes #n" (template em `.github/pull_request_template.md`). A palavra-chave fica em inglês porque o GitHub só fecha a issue no merge com `Closes`, `Fixes` ou `Resolves`; "Fecha #n" não fecha nada.
- Os testes novos vêm num commit anterior ao código.
- O workflow `.github/workflows/claude-review.yml` revisa cada PR. Os achados são corrigidos com novos commits.
- Quem aprova e faz o merge é o dono do repositório.

## Commits e o gráfico de contribuições

- O GitHub coloca cada commit no gráfico de contribuições (e no *streak*) pelo **fuso gravado no próprio commit**. Commits com fuso UTC feitos à noite no Brasil caem no dia seguinte.
- Por isso, commite sempre no horário de Brasília: `TZ=America/Sao_Paulo git commit ...`. Isso vale também para ambientes na nuvem, que rodam em UTC.
- Autor: `Pitossomos <pitossomo@gmail.com>`, o e-mail ligado à conta do GitHub.

## Antes de commitar

```bash
npm run typecheck && npm test && npm run lint:arch && npm run diagrams
```

Para mudanças visuais, rode também `npm run dev` + `npm run e2e`. A CI roda o mesmo smoke test (job `e2e`) em todo PR. As capturas ficam no artefato `e2e-shots` do run, também quando ele falha. Um passo instável se corrige na espera do script; nunca se pula.
