import { ApiProperty } from '@nestjs/swagger';

/** Public view of a user, e.g. as an issue assignee. */
export class UserSummaryResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Ana Souza' })
  name: string;
}
