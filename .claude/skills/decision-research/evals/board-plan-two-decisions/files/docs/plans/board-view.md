# Board view

Goal: implement requirement 9 of the product brief. A project page gets a "Board" tab that shows issues in one column per workflow state, in the project's state order, and the user moves an issue to another column by dragging it.

## Scope

- `web/`: new route `/projects/[key]/board`. One column per workflow state, cards show identifier (`PAG-7`), title, priority icon and assignee avatar.
- Drag a card to another column to change its status. Drag a card up or down inside a column to reorder it; the order must persist and be the same for everyone on the team.
- Keyboard users must be able to move cards too (accessibility).
- Optimistic update: the card moves immediately and rolls back if the API call fails.
- `api/`: `PATCH /issues/:id/move` with the target state and the card's new position in the column.

## Open points

- We need a drag-and-drop library for React that works with the versions in `web/package.json` (React 19, Next.js App Router) and supports keyboard dragging.
- We need a way to store the manual order of cards inside a column. Moving one card should not rewrite the position of every other card in the column.
- Columns could get long (a busy backlog has a few hundred issues); we may need virtualization later.
