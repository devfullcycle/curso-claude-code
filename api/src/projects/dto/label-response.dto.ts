import { ApiProperty } from '@nestjs/swagger';

export class LabelResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'bug' })
  name: string;

  @ApiProperty({ example: '#ef4444', description: 'Hex color' })
  color: string;
}
