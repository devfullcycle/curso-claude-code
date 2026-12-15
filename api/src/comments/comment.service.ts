import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type CommentWithAuthor,
  CommentRepository,
} from './comment.repository.js';

@Injectable()
export class CommentService {
  constructor(private readonly commentRepository: CommentRepository) {}

  async findByIssue(issueId: string): Promise<CommentWithAuthor[]> {
    await this.ensureIssueExists(issueId);
    return this.commentRepository.findByIssue(issueId);
  }

  async create(
    issueId: string,
    authorId: string,
    body: string,
  ): Promise<CommentWithAuthor> {
    await this.ensureIssueExists(issueId);
    return this.commentRepository.create({ issueId, authorId, body });
  }

  async update(
    id: string,
    userId: string,
    body: string,
  ): Promise<CommentWithAuthor> {
    await this.findOwned(id, userId);
    return this.commentRepository.updateBody(id, body);
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.findOwned(id, userId);
    await this.commentRepository.delete(id);
  }

  private async ensureIssueExists(issueId: string): Promise<void> {
    if (!(await this.commentRepository.issueExists(issueId))) {
      throw new NotFoundException(`Issue "${issueId}" not found`);
    }
  }

  /** Only the author can edit or delete a comment (product brief, item 15). */
  private async findOwned(
    id: string,
    userId: string,
  ): Promise<CommentWithAuthor> {
    const comment = await this.commentRepository.findById(id);
    if (!comment) {
      throw new NotFoundException(`Comment "${id}" not found`);
    }
    if (comment.authorId !== userId) {
      throw new ForbiddenException('Only the author can change this comment');
    }
    return comment;
  }
}
