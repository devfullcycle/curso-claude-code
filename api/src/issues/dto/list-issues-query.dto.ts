import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { IssuePriority } from '../../generated/prisma/client.js';
import { trim } from '../../common/transforms.js';

/** Filters for the project issue list (product brief, item 8). All optional, combined with AND. */
export class ListIssuesQueryDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Workflow state id' })
  @IsOptional()
  @IsUUID()
  stateId?: string;

  @ApiPropertyOptional({ enum: IssuePriority, enumName: 'IssuePriority' })
  @IsOptional()
  @IsEnum(IssuePriority)
  priority?: IssuePriority;

  @ApiPropertyOptional({ format: 'uuid', description: 'Assignee user id' })
  @IsOptional()
  @IsUUID()
  assigneeId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Label id' })
  @IsOptional()
  @IsUUID()
  labelId?: string;

  @ApiPropertyOptional({
    description: 'Case-insensitive text search in the title',
    maxLength: 200,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  search?: string;
}
