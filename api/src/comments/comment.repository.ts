import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const commentWithAuthor = {
  include: { author: { select: { id: true, name: true } } },
} satisfies Prisma.CommentDefaultArgs;

export type CommentWithAuthor = Prisma.CommentGetPayload<
  typeof commentWithAuthor
>;

export interface CreateCommentData {
  issueId: string;
  authorId: string;
  body: string;
}

@Injectable()
export class CommentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async issueExists(issueId: string): Promise<boolean> {
    const issue = await this.prisma.issue.findUnique({
      where: { id: issueId },
      select: { id: true },
    });
    return issue !== null;
  }

  findByIssue(issueId: string): Promise<CommentWithAuthor[]> {
    return this.prisma.comment.findMany({
      where: { issueId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      ...commentWithAuthor,
    });
  }

  findById(id: string): Promise<CommentWithAuthor | null> {
    return this.prisma.comment.findUnique({
      where: { id },
      ...commentWithAuthor,
    });
  }

  create(data: CreateCommentData): Promise<CommentWithAuthor> {
    return this.prisma.comment.create({ data, ...commentWithAuthor });
  }

  updateBody(id: string, body: string): Promise<CommentWithAuthor> {
    return this.prisma.comment.update({
      where: { id },
      data: { body },
      ...commentWithAuthor,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.comment.delete({ where: { id } });
  }
}
