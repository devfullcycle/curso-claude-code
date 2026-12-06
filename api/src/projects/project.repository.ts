import { Injectable } from '@nestjs/common';
import { Prisma, type Project } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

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

  async create(data: CreateProjectData): Promise<Project> {
    try {
      return await this.prisma.project.create({ data });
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
}
