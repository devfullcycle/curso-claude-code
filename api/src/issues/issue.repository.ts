import { Injectable } from '@nestjs/common';
import type { IssuePriority, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface IssueFilters {
  stateId?: string;
  priority?: IssuePriority;
  assigneeId?: string;
  labelId?: string;
  search?: string;
}

/** Only the relation fields the list response uses. */
const issueListInclude = {
  state: { select: { id: true, name: true, category: true, position: true } },
  assignee: { select: { id: true, name: true } },
  labels: {
    select: { id: true, name: true, color: true },
    orderBy: { name: 'asc' },
  },
} satisfies Prisma.IssueInclude;

export type IssueListItem = Prisma.IssueGetPayload<{
  include: typeof issueListInclude;
}>;

/**
 * Prisma turns `contains` into ILIKE without escaping, so `%` and `_` in the
 * user's text would act as wildcards. Backslash is Postgres' default escape.
 */
function escapeLikePattern(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}

@Injectable()
export class IssueRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Newest first. */
  findByProject(
    projectId: string,
    filters: IssueFilters,
  ): Promise<IssueListItem[]> {
    return this.prisma.issue.findMany({
      where: {
        projectId,
        stateId: filters.stateId,
        priority: filters.priority,
        assigneeId: filters.assigneeId,
        labels: filters.labelId ? { some: { id: filters.labelId } } : undefined,
        title: filters.search
          ? { contains: escapeLikePattern(filters.search), mode: 'insensitive' }
          : undefined,
      },
      include: issueListInclude,
      orderBy: { number: 'desc' },
    });
  }
}
