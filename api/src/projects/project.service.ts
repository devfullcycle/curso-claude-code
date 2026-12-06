import { ConflictException, Injectable } from '@nestjs/common';
import type { Project } from '../generated/prisma/client.js';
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
}
