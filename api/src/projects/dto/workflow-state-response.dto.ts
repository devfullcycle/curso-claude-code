import { ApiProperty } from '@nestjs/swagger';
import { WorkflowStateCategory } from '../../generated/prisma/client.js';

export class WorkflowStateResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Em andamento' })
  name: string;

  @ApiProperty({
    enum: WorkflowStateCategory,
    enumName: 'WorkflowStateCategory',
  })
  category: WorkflowStateCategory;

  @ApiProperty({
    type: 'integer',
    example: 2,
    description: 'Order inside the workflow',
  })
  position: number;
}
