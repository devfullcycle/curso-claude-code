import { Injectable } from '@nestjs/common';
import { ProjectService } from '../projects/project.service.js';
import {
  type IssueFilters,
  type IssueListItem,
  IssueRepository,
} from './issue.repository.js';

@Injectable()
export class IssueService {
  constructor(
    private readonly issueRepository: IssueRepository,
    private readonly projectService: ProjectService,
  ) {}

  /** Throws 404 when the project does not exist. */
  async listByProject(
    projectKey: string,
    filters: IssueFilters,
  ): Promise<{ projectKey: string; issues: IssueListItem[] }> {
    const project = await this.projectService.getByKey(projectKey);
    const issues = await this.issueRepository.findByProject(
      project.id,
      filters,
    );
    return { projectKey: project.key, issues };
  }
}
