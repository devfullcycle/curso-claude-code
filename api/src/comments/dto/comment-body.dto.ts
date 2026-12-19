import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength } from 'class-validator';

/** Payload to create or edit a comment. */
export class CommentBodyDto {
  @ApiProperty({
    example: 'Reproduced on staging, see the logs above.',
    description: 'Markdown, stored as sent (not trimmed: indentation matters).',
    maxLength: 10000,
  })
  @IsString()
  @Matches(/\S/, { message: 'body must not be blank' })
  @MaxLength(10000)
  body: string;
}
