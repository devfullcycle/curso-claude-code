---
name: decision-research
description: Turn a piece of context (a plan, a feature description, an issue, a pasted spec or a file path) into researched technical decisions. Extract the hard decisions hidden in it, ask the user which ones to research, then research each one on the web, compare exactly three viable alternatives and recommend one for this project, writing one document per decision to docs/research/. Use it whenever the user wants to research options, compare libraries or approaches, find the hard decisions in a plan, or asks "which X should we use", even if they only say "pesquisa as opções pra isso", "quais decisões difíceis tem aqui?", "qual lib usar pro drag and drop?", "faz um research disso", "compara alternativas pra X" or "research this before we build it". Not for implementing the feature, writing an implementation plan, or quick factual questions with one obvious answer.
disable-model-invocation: true
user-invocable: true
---

# Decision research

Take the context the user gives you, find the decisions in it that are genuinely hard, let the user pick which ones to research, and for each one produce a short, sourced document that compares three alternatives and recommends one for **this** project. The documents live in `docs/research/` so the team can link them from plans, issues and pull requests.

The value of this skill is the recommendation being grounded in the project's real constraints and in current sources. A generic "it depends" comparison, or one written from memory, is what the user would get without it.

## Language

Talk to the user in their language. Write the documents in **English**: the project's `CLAUDE.md` says docs are written in English, and the research files are docs.

## Workflow

### 1. Gather the context

Read what the user passed: pasted text, a file (often under `docs/plans/`), an issue, or a feature described in the chat. Then read the project facts that constrain every decision:

- `CLAUDE.md` and any workspace `CLAUDE.md` (stack, conventions, rules such as "Postgres only in Docker").
- `docs/product-brief.md` (domain rules, team size, what is out of scope).
- The `package.json` of each workspace, for the **exact versions** in use. The stack here is newer than your training data, so compatibility claims ("supports React 19") have to be checked against current sources, never assumed.
- Code that already touches the area, if any (a quick `grep` or `ls` is enough), so you don't recommend something that contradicts what's built.

If the context is too thin to find any decision (for example just "the board"), ask one short question about what's being built before going on.

### 2. Extract the hard decisions

A decision is worth researching when it is:

- **A real trade-off**: two or more reasonable options with different costs, not one option with obvious strawmen.
- **Costly to reverse**: it shapes the data model, a public API, a dependency many files will import, or a behaviour users rely on.
- **Not already settled by the project.** The framework choices in `CLAUDE.md` (NestJS, Prisma, PostgreSQL, Next.js, shadcn, npm workspaces) are decided; don't reopen them. Items the product brief lists under "out of scope" or "later" don't need research now unless the user asks.

For each candidate write a one-line title and a one-line "why it's hard" that names the tension (e.g. *Issue number sequencing: numbers must never repeat, even after deletes, and two people can create issues in the same project at the same moment*). Aim for the 3 to 7 that matter most; leave out small choices a developer makes in passing (naming, folder layout, which icon).

### 3. Ask the user which ones to research

If the user already said which items to research ("só a parte de numeração"), skip the question and go on with those.

Otherwise show the candidates and ask. Use `AskUserQuestion` with `multiSelect: true` when it's available: each question holds 2 to 4 options and a call holds at most 4 questions, so with more than 4 candidates split them into themed questions (e.g. "Data" and "UI"). The option label is the short title and the description is the "why it's hard" line. The user can add a decision of their own through "Other"; treat it as a candidate like the rest. Without `AskUserQuestion`, list the candidates numbered and ask the user to reply with the numbers, then stop and wait.

Don't start researching before the user has chosen: web research is the slow, expensive part, and spending it on decisions the user doesn't care about is the main way this skill wastes their time.

### 4. Research each chosen decision

Before researching, check `docs/research/` for a document on the same decision. If one exists, tell the user and update it (add a `Revised:` date and say what changed) rather than writing a duplicate, unless they want a fresh one.

For each decision:

1. **Find the candidates.** Search the web for how others solve this with the same stack. `WebSearch` may be a deferred tool: load it with `ToolSearch` (`select:WebSearch`) first. Read primary sources (official docs, changelogs, release notes, GitHub repos) with `WebFetch`, or the `web-fetch` agent if you have no `WebFetch`. Blog posts are fine for finding options but weak as evidence.
2. **Pick exactly three alternatives.** All three must be ones a sensible team could choose; a strawman only makes the recommendation look better than it is. "Build it ourselves" or "the simplest thing in the stack we already have" is a fair alternative when it's genuinely viable.
3. **Check each against the project.** Compatibility with the exact versions from `package.json`, maintenance health (last release, open issues, license), how it fits the existing code and conventions (e.g. strict TypeScript without `any`, Postgres in Docker), and the domain rules from the brief that bear on it.
4. **Recommend one.** Tie the reason to specific project facts (a rule number from the brief, a version, the team size, something in the code), not to general popularity. Say what would make you choose differently, so the reader knows when to revisit it.

When there are several decisions and you can spawn subagents, you may research them in parallel, one subagent per decision, giving each the project facts from step 1 and the template below. Review what comes back before writing: you own the recommendation.

Record every URL you actually used, with the date you read it.

### 5. Write one document per decision

Path: `docs/research/YYYY-MM-DD-<slug>.md`, with today's date and a short kebab-case slug of the decision (`2026-12-15-issue-number-sequencing.md`). Create `docs/research/` if it doesn't exist.

Use this structure:

```markdown
# <Decision title>

- **Date:** YYYY-MM-DD
- **Status:** Proposed
- **Context:** <where the decision came from: a file path, an issue, or "conversation">

## Context

<What is being built, and why this decision has to be made now. 2 to 5 sentences.>

## Decision drivers

<Bullets: the project constraints that decide this, each traceable to a source in the repo
(brief rule, CLAUDE.md, package.json version, existing code).>

## Alternatives

### A. <Name>

<How it works and what adopting it here would look like (a few lines, a snippet if it helps).>

- **Pros:** ...
- **Cons:** ...
- **Fit with this project:** versions, maintenance, license, conventions.

### B. <Name>
...

### C. <Name>
...

## Comparison

| Driver | A | B | C |
|---|---|---|---|
| <each decision driver> | ... | ... | ... |

## Recommendation

**<Chosen alternative>.** <Why, in terms of the drivers above. What the first step to adopt it is.>

### What would change this recommendation

<The conditions under which another alternative becomes the better choice.>

## Sources

- <Title>, <URL> (accessed YYYY-MM-DD)
```

Keep each document readable in a few minutes: the point is a decision the team can act on, not a survey.

### 6. Report back

In the user's language, list each file written with its one-line recommendation, and mention anything you couldn't verify (a version you couldn't confirm, a source that was down). The status stays `Proposed` until the user decides; if they accept or reject a recommendation, update the status (`Accepted` or `Rejected`) in the document.

Don't commit the documents on your own. Offer to, following the repo's commit conventions (one commit per research document, staged by path).
