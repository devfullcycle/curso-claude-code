import { Injectable } from '@nestjs/common';
import {
  Prisma,
  type Label,
  type Project,
  type WorkflowState,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DEFAULT_WORKFLOW_STATES } from './default-workflow-states.js';

export class ProjectKeyAlreadyExistsError extends Error {
  constructor(readonly key: string) {
    super(`Project key "${key}" already exists`);
  }
}

export interface CreateProjectData {
  name: string;
  key: string;
  description?: string;
}

@Injectable()
export class ProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Creates the project together with its default workflow states. */
  async create(data: CreateProjectData): Promise<Project> {
    try {
      return await this.prisma.project.create({
        data: {
          ...data,
          workflowStates: {
            create: DEFAULT_WORKFLOW_STATES.map((state, position) => ({
              ...state,
              position,
            })),
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ProjectKeyAlreadyExistsError(data.key);
      }
      throw error;
    }
  }

  findAllActive(): Promise<Project[]> {
    return this.prisma.project.findMany({
      where: { archived: false },
      orderBy: { name: 'asc' },
    });
  }

  /** Includes archived projects: their issues stay reachable (brief, item 3). */
  findByKey(key: string): Promise<Project | null> {
    return this.prisma.project.findUnique({ where: { key } });
  }

  findWorkflowStates(projectId: string): Promise<WorkflowState[]> {
    return this.prisma.workflowState.findMany({
      where: { projectId },
      orderBy: { position: 'asc' },
    });
  }

  findLabels(projectId: string): Promise<Label[]> {
    return this.prisma.label.findMany({
      where: { projectId },
      orderBy: { name: 'asc' },
    });
  }
}
