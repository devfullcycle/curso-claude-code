import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const AUTHOR_EMAIL = 'comments-author@example.com';
const OTHER_EMAIL = 'comments-other@example.com';
const PROJECT_KEY = 'CMT';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

describe('Comments (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let authorAuth: string;
  let otherAuth: string;
  let authorId: string;
  let otherId: string;
  let issueId: string;

  const registerAndLogin = async (
    name: string,
    email: string,
  ): Promise<{ id: string; auth: string }> => {
    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name, email, password: 'password123' })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'password123' })
      .expect(200);
    return {
      id: register.body.id,
      auth: `Bearer ${login.body.accessToken}`,
    };
  };

  const cleanUp = async (): Promise<void> => {
    await prisma.project.deleteMany({ where: { key: PROJECT_KEY } });
    await prisma.comment.deleteMany({
      where: { author: { email: { in: [AUTHOR_EMAIL, OTHER_EMAIL] } } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: [AUTHOR_EMAIL, OTHER_EMAIL] } },
    });
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);

    await cleanUp();
    const author = await registerAndLogin('Ana', AUTHOR_EMAIL);
    const other = await registerAndLogin('Bruno', OTHER_EMAIL);
    authorId = author.id;
    authorAuth = author.auth;
    otherId = other.id;
    otherAuth = other.auth;
  });

  beforeEach(async () => {
    await prisma.project.deleteMany({ where: { key: PROJECT_KEY } });
    const project = await prisma.project.create({
      data: {
        name: 'Comments',
        key: PROJECT_KEY,
        workflowStates: {
          create: { name: 'Backlog', category: 'UNSTARTED', position: 0 },
        },
      },
      include: { workflowStates: true },
    });
    const issue = await prisma.issue.create({
      data: {
        projectId: project.id,
        stateId: project.workflowStates[0].id,
        number: 1,
        title: 'Login breaks',
      },
    });
    issueId = issue.id;
  });

  afterAll(async () => {
    await cleanUp();
    await app.close();
  });

  const seedComment = (author: string, body = 'First!') =>
    prisma.comment.create({ data: { issueId, authorId: author, body } });

  describe('authentication', () => {
    it('rejects requests without a token', async () => {
      await request(app.getHttpServer())
        .get(`/issues/${issueId}/comments`)
        .expect(401);
    });
  });

  describe('POST /issues/:issueId/comments', () => {
    it('creates a comment authored by the current user', async () => {
      const res = await request(app.getHttpServer())
        .post(`/issues/${issueId}/comments`)
        .set('Authorization', authorAuth)
        .send({ body: '    const x = 1;\n\nLooks like a **race**' })
        .expect(201);

      expect(res.body).toMatchObject({
        id: expect.any(String),
        issueId,
        authorId,
        author: { id: authorId, name: 'Ana' },
        body: '    const x = 1;\n\nLooks like a **race**',
      });
      const stored = await prisma.comment.findUnique({
        where: { id: res.body.id },
      });
      expect(stored).toMatchObject({ issueId, authorId });
    });

    it.each([
      ['missing', {}],
      ['blank', { body: '   ' }],
      ['not a string', { body: 42 }],
      ['too long', { body: 'x'.repeat(10001) }],
    ])('rejects a body that is %s', async (_, payload) => {
      await request(app.getHttpServer())
        .post(`/issues/${issueId}/comments`)
        .set('Authorization', authorAuth)
        .send(payload)
        .expect(400);

      expect(await prisma.comment.count({ where: { issueId } })).toBe(0);
    });

    it('rejects an authorId in the payload', async () => {
      await request(app.getHttpServer())
        .post(`/issues/${issueId}/comments`)
        .set('Authorization', authorAuth)
        .send({ body: 'Hi', authorId: otherId })
        .expect(400);
    });

    it('returns 404 when the issue does not exist', async () => {
      await request(app.getHttpServer())
        .post(`/issues/${MISSING_ID}/comments`)
        .set('Authorization', authorAuth)
        .send({ body: 'Hi' })
        .expect(404);
    });

    it('returns 400 when the issue id is not a UUID', async () => {
      await request(app.getHttpServer())
        .post('/issues/not-a-uuid/comments')
        .set('Authorization', authorAuth)
        .send({ body: 'Hi' })
        .expect(400);
    });
  });

  describe('GET /issues/:issueId/comments', () => {
    it('lists the comments of the issue oldest first, with their authors', async () => {
      await prisma.comment.createMany({
        data: [
          {
            issueId,
            authorId: otherId,
            body: 'second',
            createdAt: new Date('2026-01-02T00:00:00Z'),
          },
          {
            issueId,
            authorId,
            body: 'first',
            createdAt: new Date('2026-01-01T00:00:00Z'),
          },
        ],
      });

      const res = await request(app.getHttpServer())
        .get(`/issues/${issueId}/comments`)
        .set('Authorization', otherAuth)
        .expect(200);

      expect(res.body).toMatchObject([
        { body: 'first', author: { id: authorId, name: 'Ana' } },
        { body: 'second', author: { id: otherId, name: 'Bruno' } },
      ]);
    });

    it('returns an empty list for an issue without comments', async () => {
      const res = await request(app.getHttpServer())
        .get(`/issues/${issueId}/comments`)
        .set('Authorization', authorAuth)
        .expect(200);

      expect(res.body).toEqual([]);
    });

    it('returns 404 when the issue does not exist', async () => {
      await request(app.getHttpServer())
        .get(`/issues/${MISSING_ID}/comments`)
        .set('Authorization', authorAuth)
        .expect(404);
    });
  });

  describe('PATCH /comments/:id', () => {
    it('lets the author edit the comment', async () => {
      const comment = await seedComment(authorId);

      const res = await request(app.getHttpServer())
        .patch(`/comments/${comment.id}`)
        .set('Authorization', authorAuth)
        .send({ body: 'Edited' })
        .expect(200);

      expect(res.body).toMatchObject({ id: comment.id, body: 'Edited' });
      const stored = await prisma.comment.findUnique({
        where: { id: comment.id },
      });
      expect(stored?.body).toBe('Edited');
    });

    it('returns 403 and keeps the comment when someone else edits it', async () => {
      const comment = await seedComment(authorId);

      await request(app.getHttpServer())
        .patch(`/comments/${comment.id}`)
        .set('Authorization', otherAuth)
        .send({ body: 'Hijacked' })
        .expect(403);

      const stored = await prisma.comment.findUnique({
        where: { id: comment.id },
      });
      expect(stored?.body).toBe('First!');
    });

    it('rejects a blank body', async () => {
      const comment = await seedComment(authorId);

      await request(app.getHttpServer())
        .patch(`/comments/${comment.id}`)
        .set('Authorization', authorAuth)
        .send({ body: '  ' })
        .expect(400);
    });

    it('returns 404 when the comment does not exist', async () => {
      await request(app.getHttpServer())
        .patch(`/comments/${MISSING_ID}`)
        .set('Authorization', authorAuth)
        .send({ body: 'Edited' })
        .expect(404);
    });
  });

  describe('DELETE /comments/:id', () => {
    it('lets the author delete the comment', async () => {
      const comment = await seedComment(authorId);

      await request(app.getHttpServer())
        .delete(`/comments/${comment.id}`)
        .set('Authorization', authorAuth)
        .expect(204);

      expect(
        await prisma.comment.findUnique({ where: { id: comment.id } }),
      ).toBeNull();
    });

    it('returns 403 and keeps the comment when someone else deletes it', async () => {
      const comment = await seedComment(authorId);

      await request(app.getHttpServer())
        .delete(`/comments/${comment.id}`)
        .set('Authorization', otherAuth)
        .expect(403);

      expect(
        await prisma.comment.findUnique({ where: { id: comment.id } }),
      ).not.toBeNull();
    });

    it('returns 404 when the comment does not exist', async () => {
      await request(app.getHttpServer())
        .delete(`/comments/${MISSING_ID}`)
        .set('Authorization', authorAuth)
        .expect(404);
    });
  });
});
