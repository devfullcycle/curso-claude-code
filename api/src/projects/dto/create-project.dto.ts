import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateProjectDto {
  @ApiProperty({ example: 'Trilha', maxLength: 100 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'TRL',
    pattern: '^[A-Z]{2,5}$',
    description: '2 to 5 uppercase letters. Unique and immutable.',
  })
  @IsString()
  @Matches(/^[A-Z]{2,5}$/, {
    message: 'key must be 2 to 5 uppercase letters (A-Z)',
  })
  key: string;

  @ApiPropertyOptional({ example: 'Learning paths front', maxLength: 2000 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  description?: string;
}
