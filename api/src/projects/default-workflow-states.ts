import { WorkflowStateCategory } from '../generated/prisma/client.js';

/**
 * Workflow every new project starts with (product brief, "Status").
 * The `create_issues` migration backfilled existing projects with a snapshot of it.
 */
export const DEFAULT_WORKFLOW_STATES: ReadonlyArray<{
  name: string;
  category: WorkflowStateCategory;
}> = [
  { name: 'Backlog', category: WorkflowStateCategory.UNSTARTED },
  { name: 'A fazer', category: WorkflowStateCategory.UNSTARTED },
  { name: 'Em andamento', category: WorkflowStateCategory.STARTED },
  { name: 'Em revisão', category: WorkflowStateCategory.STARTED },
  { name: 'Concluída', category: WorkflowStateCategory.COMPLETED },
  { name: 'Cancelada', category: WorkflowStateCategory.CANCELED },
];
