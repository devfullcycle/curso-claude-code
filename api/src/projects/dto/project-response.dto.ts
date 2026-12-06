import { ApiProperty } from '@nestjs/swagger';

export class ProjectResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Trilha' })
  name: string;

  @ApiProperty({ example: 'TRL' })
  key: string;

  @ApiProperty({ example: '' })
  description: string;

  @ApiProperty()
  archived: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
