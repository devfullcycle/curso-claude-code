import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { Mock } from 'vitest';
import type {
  CommentRepository,
  CommentWithAuthor,
} from './comment.repository.js';
import { CommentService } from './comment.service.js';

const makeComment = (
  overrides: Partial<CommentWithAuthor> = {},
): CommentWithAuthor => ({
  id: 'c1',
  issueId: 'i1',
  authorId: 'author',
  author: { id: 'author', name: 'Ana' },
  body: 'Hello',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  ...overrides,
});

describe('CommentService', () => {
  let repo: {
    issueExists: Mock<CommentRepository['issueExists']>;
    findByIssue: Mock<CommentRepository['findByIssue']>;
    findById: Mock<CommentRepository['findById']>;
    create: Mock<CommentRepository['create']>;
    updateBody: Mock<CommentRepository['updateBody']>;
    delete: Mock<CommentRepository['delete']>;
  };
  let service: CommentService;

  beforeEach(() => {
    vi.resetAllMocks();
    repo = {
      issueExists: vi.fn(),
      findByIssue: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      updateBody: vi.fn(),
      delete: vi.fn(),
    };
    service = new CommentService(repo as unknown as CommentRepository);
  });

  describe('findByIssue', () => {
    it('returns the comments of an existing issue', async () => {
      const comments = [makeComment()];
      repo.issueExists.mockResolvedValue(true);
      repo.findByIssue.mockResolvedValue(comments);

      const result = await service.findByIssue('i1');

      expect(result).toBe(comments);
    });

    it('throws 404 when the issue does not exist', async () => {
      repo.issueExists.mockResolvedValue(false);

      const result = service.findByIssue('missing');

      await expect(result).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates the comment with the current user as author', async () => {
      repo.issueExists.mockResolvedValue(true);
      repo.create.mockResolvedValue(makeComment());

      await service.create('i1', 'author', 'Hello');

      expect(repo.create).toHaveBeenCalledWith({
        issueId: 'i1',
        authorId: 'author',
        body: 'Hello',
      });
    });

    it('throws 404 and creates nothing when the issue does not exist', async () => {
      repo.issueExists.mockResolvedValue(false);

      const result = service.create('missing', 'author', 'Hello');

      await expect(result).rejects.toBeInstanceOf(NotFoundException);
      expect(repo.create).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('lets the author edit the comment', async () => {
      const edited = makeComment({ body: 'Edited' });
      repo.findById.mockResolvedValue(makeComment());
      repo.updateBody.mockResolvedValue(edited);

      const result = await service.update('c1', 'author', 'Edited');

      expect(result).toBe(edited);
    });

    it('forbids anyone else from editing it', async () => {
      repo.findById.mockResolvedValue(makeComment());

      const result = service.update('c1', 'someone-else', 'Edited');

      await expect(result).rejects.toBeInstanceOf(ForbiddenException);
      expect(repo.updateBody).not.toHaveBeenCalled();
    });

    it('throws 404 when the comment does not exist', async () => {
      repo.findById.mockResolvedValue(null);

      const result = service.update('missing', 'author', 'Edited');

      await expect(result).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('delete', () => {
    it('lets the author delete the comment', async () => {
      repo.findById.mockResolvedValue(makeComment());

      await service.delete('c1', 'author');

      expect(repo.delete).toHaveBeenCalledWith('c1');
    });

    it('forbids anyone else from deleting it', async () => {
      repo.findById.mockResolvedValue(makeComment());

      const result = service.delete('c1', 'someone-else');

      await expect(result).rejects.toBeInstanceOf(ForbiddenException);
      expect(repo.delete).not.toHaveBeenCalled();
    });

    it('throws 404 when the comment does not exist', async () => {
      repo.findById.mockResolvedValue(null);

      const result = service.delete('missing', 'author');

      await expect(result).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
