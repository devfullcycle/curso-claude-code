Vamos criar o esqueleto dos projetos dado que temos o @product-brief.md como escopo do projeto, ainda sem nenhuma funcionalidade do produto. Nesta etapa, só confira e proponha: nada instalado nem criado no projeto (testar as CLIs numa pasta temporária pode).

Stack:
- api/: NestJS, Prisma (Postgres) e Swagger em /docs, na porta 3001;
- web/: Next.js (App Router), Tailwind e shadcn/ui, na porta 3000;
- Postgres 17 no docker compose: dev na 5432 e teste na 5433;
- npm em cada pasta, sem workspaces.

Confira antes de propor:
- as opções do nest new e do create-next-app: framework de testes e de lint padrão


Entregue: as dúvidas do brief que afetam o esqueleto, a estrutura, as versões e os comandos, com o motivo de cada escolha, e o que ficar em aberto.
