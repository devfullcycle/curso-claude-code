import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Label,
  Project,
  WorkflowState,
} from '../generated/prisma/client.js';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import {
  ProjectKeyAlreadyExistsError,
  ProjectRepository,
} from './project.repository.js';

@Injectable()
export class ProjectService {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async create(dto: CreateProjectDto): Promise<Project> {
    try {
      return await this.projectRepository.create({
        name: dto.name,
        key: dto.key,
        description: dto.description,
      });
    } catch (error) {
      if (error instanceof ProjectKeyAlreadyExistsError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  /** Archived projects are hidden from the main list (product brief, item 3). */
  findAll(): Promise<Project[]> {
    return this.projectRepository.findAllActive();
  }

  /** Throws 404 when no project has this key. */
  async getByKey(key: string): Promise<Project> {
    const project = await this.projectRepository.findByKey(key);
    if (!project) {
      throw new NotFoundException(`Project "${key}" not found`);
    }
    return project;
  }

  async findWorkflowStates(key: string): Promise<WorkflowState[]> {
    const project = await this.getByKey(key);
    return this.projectRepository.findWorkflowStates(project.id);
  }

  async findLabels(key: string): Promise<Label[]> {
    const project = await this.getByKey(key);
    return this.projectRepository.findLabels(project.id);
  }
}
