# FullCycle Jira · Product brief

## O problema

Times pequenos de desenvolvimento (de 3 a 15 pessoas) organizam o trabalho em planilhas, quadros genéricos ou ferramentas grandes demais para o tamanho deles. No primeiro caso falta estrutura: ninguém sabe o que está bloqueado, quem está com o quê, nem o que entra na próxima entrega. No segundo, sobra configuração: o time gasta mais tempo ajustando a ferramenta do que usando.

## A proposta

O FullCycle Jira é um gerenciador de projetos para times de software. Ele é rápido de usar, tem poucos conceitos e já vem com um fluxo que funciona sem configuração. Cada trabalho vira uma issue com um identificador curto (`TRL-42`), que o time cita em conversas, commits e pull requests.

## Quem usa

- **Dev:** abre o FullCycle Jira várias vezes por dia para ver o que é dele, mudar o status do que está fazendo e comentar.
- **Tech lead:** cria projetos, quebra o trabalho em issues, define prioridades e acompanha o que está parado.
- **Pessoa de produto:** escreve issues com contexto, acompanha o andamento e responde dúvidas nos comentários.

Todos têm o mesmo papel no sistema. Não há permissões diferentes por pessoa nesta versão.

## Conceitos

- **Projeto:** agrupa issues de uma frente de trabalho. Tem nome, uma chave de 2 a 5 letras maiúsculas (ex.: `TRL`, `PAG`) e uma descrição.
- **Issue:** uma unidade de trabalho. Tem título, descrição em Markdown, status, prioridade, responsável (opcional), labels e comentários. O identificador é a chave do projeto mais um número sequencial dentro do projeto (`PAG-7`).
- **Status:** cada projeto tem seus estados de workflow, em ordem. Todo projeto nasce com `Backlog`, `A fazer`, `Em andamento`, `Em revisão`, `Concluída` e `Cancelada`. Cada estado pertence a uma categoria: não iniciada, em andamento, concluída ou cancelada.
- **Prioridade:** sem prioridade, baixa, média, alta ou urgente.
- **Label:** etiqueta colorida, definida por projeto (ex.: `bug`, `frontend`).
- **Comentário:** texto em Markdown numa issue, com autor e data.

## O que a primeira versão precisa ter

### Conta e acesso

1. A pessoa cria conta com nome, e-mail e senha, e entra com e-mail e senha.
2. Todo mundo que tem conta vê e edita todos os projetos. Há um único espaço de trabalho.

### Projetos

3. Criar, editar e arquivar projetos. Um projeto arquivado some da lista principal, mas suas issues continuam acessíveis pelo identificador.
4. A chave do projeto é única e não muda depois de criada.
5. Gerenciar os estados de workflow do projeto: renomear, reordenar, criar e remover. Um estado só pode ser removido se nenhuma issue estiver nele.

### Issues

6. Criar uma issue informando pelo menos o título. Ela nasce no primeiro estado da categoria "não iniciada" e sem prioridade.
7. Editar título, descrição, status, prioridade, responsável e labels.
8. Ver a lista de issues de um projeto, com filtros por status, prioridade, responsável e label, e busca por texto no título.
9. Ver as issues em colunas por status (quadro) e mover uma issue de coluna arrastando.
10. Abrir uma issue pelo identificador, digitando `PAG-7` na busca ou acessando a URL direta.
11. Ver "Minhas issues": tudo o que está com a pessoa logada e não foi concluído nem cancelado.

### Comentários

12. Comentar numa issue, editar e apagar os próprios comentários.

### Regras

13. O número da issue nunca se repete dentro de um projeto, mesmo que a issue seja apagada.
14. Ao entrar num estado da categoria "concluída", a issue registra a data de conclusão. Ao sair dele, a data é apagada.
15. Só quem escreveu um comentário pode editá-lo ou apagá-lo.

## O que fica para depois

Estes itens estão no roteiro do produto, sem data:

- **Dependências entre issues:** marcar que uma issue bloqueia outra (inclusive de outro projeto), impedir a conclusão de uma issue enquanto houver uma bloqueadora que não foi concluída nem cancelada, e não deixar criar dependências circulares.
- **Ciclos:** períodos de uma ou duas semanas com um conjunto de issues; ao fechar um ciclo, o que não foi concluído passa para o próximo.
- **Sub-issues:** quebrar uma issue em partes menores.
- **Integração com o GitHub:** mover a issue de status quando um pull request que a cita é aberto ou mergeado.
- **Notificações:** avisar quando alguém atribui uma issue a você ou comenta numa issue sua.
- **Histórico de atividade:** registro de quem mudou o quê em cada issue.

## Fora de escopo

- Vários espaços de trabalho, times e permissões por papel.
- Controle de horas, orçamento e faturamento.
- Gráficos de burndown, relatórios e roadmaps visuais.
- Aplicativo para celular.
- Importação de outras ferramentas.

## Como saber que deu certo

- Um time novo cria um projeto e as primeiras issues em menos de 5 minutos, sem ler documentação.
- Abrir uma issue pelo identificador leva menos de 1 segundo.
- O time para de usar a planilha paralela.
