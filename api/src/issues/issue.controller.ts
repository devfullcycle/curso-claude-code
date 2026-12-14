import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  toLabelResponse,
  toWorkflowStateResponse,
} from '../projects/project.mappers.js';
import { IssueListItemResponseDto } from './dto/issue-list-item-response.dto.js';
import { ListIssuesQueryDto } from './dto/list-issues-query.dto.js';
import type { IssueListItem } from './issue.repository.js';
import { IssueService } from './issue.service.js';

@ApiTags('issues')
@ApiBearerAuth()
@Controller('projects/:key/issues')
export class IssueController {
  constructor(private readonly issueService: IssueService) {}

  @Get()
  @ApiParam({ name: 'key', example: 'TRL' })
  @ApiOkResponse({ type: IssueListItemResponseDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Invalid filter' })
  @ApiNotFoundResponse({ description: 'Project not found' })
  async list(
    @Param('key') key: string,
    @Query() query: ListIssuesQueryDto,
  ): Promise<IssueListItemResponseDto[]> {
    const { projectKey, issues } = await this.issueService.listByProject(
      key,
      query,
    );
    return issues.map((issue) => toListItemResponse(projectKey, issue));
  }
}

function toListItemResponse(
  projectKey: string,
  issue: IssueListItem,
): IssueListItemResponseDto {
  return {
    id: issue.id,
    identifier: `${projectKey}-${issue.number}`,
    number: issue.number,
    title: issue.title,
    priority: issue.priority,
    state: toWorkflowStateResponse(issue.state),
    assignee: issue.assignee,
    labels: issue.labels.map(toLabelResponse),
    completedAt: issue.completedAt,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
  };
}
