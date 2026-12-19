import { ApiProperty } from '@nestjs/swagger';
import { IssuePriority } from '../../generated/prisma/client.js';
import { LabelResponseDto } from '../../projects/dto/label-response.dto.js';
import { WorkflowStateResponseDto } from '../../projects/dto/workflow-state-response.dto.js';
import { UserSummaryResponseDto } from '../../users/dto/user-summary-response.dto.js';

export class IssueListItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'TRL-42', description: 'Project key + number' })
  identifier: string;

  @ApiProperty({ type: 'integer', example: 42 })
  number: number;

  @ApiProperty({ example: 'Fix login redirect' })
  title: string;

  @ApiProperty({ enum: IssuePriority, enumName: 'IssuePriority' })
  priority: IssuePriority;

  @ApiProperty({ type: WorkflowStateResponseDto })
  state: WorkflowStateResponseDto;

  @ApiProperty({ type: UserSummaryResponseDto, nullable: true })
  assignee: UserSummaryResponseDto | null;

  @ApiProperty({ type: LabelResponseDto, isArray: true })
  labels: LabelResponseDto[];

  @ApiProperty({ type: Date, nullable: true })
  completedAt: Date | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
