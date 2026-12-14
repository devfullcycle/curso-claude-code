import type {
  Label,
  Project,
  WorkflowState,
} from '../generated/prisma/client.js';
import type { LabelResponseDto } from './dto/label-response.dto.js';
import type { ProjectResponseDto } from './dto/project-response.dto.js';
import type { WorkflowStateResponseDto } from './dto/workflow-state-response.dto.js';

// Explicit field lists keep internal columns (e.g. issueCounter) out of responses.

export function toProjectResponse(project: Project): ProjectResponseDto {
  return {
    id: project.id,
    name: project.name,
    key: project.key,
    description: project.description,
    archived: project.archived,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

export function toWorkflowStateResponse(
  state: Pick<WorkflowState, 'id' | 'name' | 'category' | 'position'>,
): WorkflowStateResponseDto {
  return {
    id: state.id,
    name: state.name,
    category: state.category,
    position: state.position,
  };
}

export function toLabelResponse(
  label: Pick<Label, 'id' | 'name' | 'color'>,
): LabelResponseDto {
  return { id: label.id, name: label.name, color: label.color };
}
