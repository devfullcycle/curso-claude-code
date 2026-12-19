import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { CommentWithAuthor } from './comment.repository.js';
import { CommentService } from './comment.service.js';
import { CommentBodyDto } from './dto/comment-body.dto.js';
import { CommentResponseDto } from './dto/comment-response.dto.js';

@ApiTags('comments')
@ApiBearerAuth()
@Controller()
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get('issues/:issueId/comments')
  @ApiOkResponse({ type: CommentResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'Issue not found' })
  findByIssue(
    @Param('issueId', ParseUUIDPipe) issueId: string,
  ): Promise<CommentWithAuthor[]> {
    return this.commentService.findByIssue(issueId);
  }

  @Post('issues/:issueId/comments')
  @ApiCreatedResponse({ type: CommentResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiNotFoundResponse({ description: 'Issue not found' })
  create(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CommentBodyDto,
  ): Promise<CommentWithAuthor> {
    return this.commentService.create(issueId, user.id, dto.body);
  }

  @Patch('comments/:id')
  @ApiOkResponse({ type: CommentResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid payload' })
  @ApiForbiddenResponse({ description: 'Not the author of the comment' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CommentBodyDto,
  ): Promise<CommentWithAuthor> {
    return this.commentService.update(id, user.id, dto.body);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'Not the author of the comment' })
  @ApiNotFoundResponse({ description: 'Comment not found' })
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    return this.commentService.delete(id, user.id);
  }
}
