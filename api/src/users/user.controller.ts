import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserSummaryResponseDto } from './dto/user-summary-response.dto.js';
import { UserService } from './user.service.js';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOkResponse({ type: UserSummaryResponseDto, isArray: true })
  findAll(): Promise<UserSummaryResponseDto[]> {
    return this.userService.findAll();
  }
}
