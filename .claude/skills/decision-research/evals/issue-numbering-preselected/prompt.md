---
tags: [skill-creator]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, WebSearch, WebFetch, ToolSearch]
---

vou começar o módulo de issues no api. a ideia é: model Issue no prisma com projectId, number, title, description, stateId, priority, assigneeId. o identificador é a key do projeto + number (PAG-7). o POST /projects/:key/issues cria a issue no primeiro estado "não iniciada". dá pra apagar issue. ah e o time é pequeno mas às vezes duas pessoas criam issue no mesmo projeto ao mesmo tempo.

faz um research disso, mas pesquisa só a parte de como gerar o number sequencial da issue, o resto já tá decidido
