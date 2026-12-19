import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type {
  Label,
  Project,
  User,
  WorkflowState,
} from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const PROJECT_KEY = 'ISSE';
const EMAILS = ['issues-ana@example.com', 'issues-bia@example.com'];

describe('Issues (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let auth: string;
  let ana: User;
  let bia: User;
  let project: Project;
  let states: WorkflowState[];
  let bug: Label;
  let frontend: Label;

  const list = (query: Record<string, string> = {}) =>
    request(app.getHttpServer())
      .get(`/projects/${PROJECT_KEY}/issues`)
      .query(query)
      .set('Authorization', auth);

  const identifiers = (body: { identifier: string }[]) =>
    body.map((issue) => issue.identifier);

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);

    await prisma.project.deleteMany({ where: { key: PROJECT_KEY } });
    await prisma.user.deleteMany({ where: { email: { in: EMAILS } } });

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Ana', email: EMAILS[0], password: 'password123' })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: EMAILS[0], password: 'password123' })
      .expect(200);
    auth = `Bearer ${login.body.accessToken}`;
    ana = await prisma.user.findUniqueOrThrow({ where: { email: EMAILS[0] } });
    bia = await prisma.user.create({
      data: { name: 'Bia', email: EMAILS[1], passwordHash: 'x:y' },
    });

    // Created through the API so the default workflow comes from the real code path.
    const created = await request(app.getHttpServer())
      .post('/projects')
      .set('Authorization', auth)
      .send({ name: 'Issues', key: PROJECT_KEY })
      .expect(201);
    project = await prisma.project.findUniqueOrThrow({
      where: { id: created.body.id },
    });
    states = await prisma.workflowState.findMany({
      where: { projectId: project.id },
      orderBy: { position: 'asc' },
    });
    bug = await prisma.label.create({
      data: { projectId: project.id, name: 'bug', color: '#ef4444' },
    });
    frontend = await prisma.label.create({
      data: { projectId: project.id, name: 'frontend', color: '#3b82f6' },
    });

    const [backlog, , inProgress, , done] = states;
    const issues = [
      {
        title: 'Login breaks on Safari',
        stateId: backlog.id,
        priority: 'HIGH' as const,
        assigneeId: ana.id,
        labels: [bug, frontend],
      },
      {
        title: 'Add dark mode',
        stateId: inProgress.id,
        priority: 'LOW' as const,
        assigneeId: bia.id,
        labels: [frontend],
      },
      {
        title: 'Fix login timeout',
        stateId: done.id,
        priority: 'HIGH' as const,
        assigneeId: null,
        labels: [bug],
      },
    ];
    for (const [index, issue] of issues.entries()) {
      await prisma.issue.create({
        data: {
          projectId: project.id,
          number: index + 1,
          title: issue.title,
          stateId: issue.stateId,
          priority: issue.priority,
          assigneeId: issue.assigneeId,
          labels: { connect: issue.labels.map(({ id }) => ({ id })) },
        },
      });
    }
  });

  afterAll(async () => {
    await prisma.project.deleteMany({ where: { key: PROJECT_KEY } });
    await prisma.user.deleteMany({ where: { email: { in: EMAILS } } });
    await app.close();
  });

  describe('GET /projects/:key/issues', () => {
    it('rejects requests without a token', async () => {
      const req = request(app.getHttpServer()).get(
        `/projects/${PROJECT_KEY}/issues`,
      );

      await req.expect(401);
    });

    it('lists every issue newest first, with state, assignee and labels', async () => {
      const res = await list().expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-3', 'ISSE-2', 'ISSE-1']);
      expect(res.body[2]).toMatchObject({
        identifier: 'ISSE-1',
        number: 1,
        title: 'Login breaks on Safari',
        priority: 'HIGH',
        state: { name: 'Backlog', category: 'UNSTARTED', position: 0 },
        assignee: { id: ana.id, name: 'Ana' },
        labels: [
          { name: 'bug', color: '#ef4444' },
          { name: 'frontend', color: '#3b82f6' },
        ],
        completedAt: null,
      });
      expect(res.body[0].assignee).toBeNull();
    });

    it('filters by status', async () => {
      const res = await list({ stateId: states[2].id }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-2']);
    });

    it('filters by priority', async () => {
      const res = await list({ priority: 'HIGH' }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-3', 'ISSE-1']);
    });

    it('filters by assignee', async () => {
      const res = await list({ assigneeId: bia.id }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-2']);
    });

    it('filters by label', async () => {
      const res = await list({ labelId: bug.id }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-3', 'ISSE-1']);
    });

    it('searches the title case-insensitively', async () => {
      const res = await list({ search: '  LOGIN ' }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-3', 'ISSE-1']);
    });

    it('combines filters with AND', async () => {
      const res = await list({
        priority: 'HIGH',
        labelId: bug.id,
        assigneeId: ana.id,
      }).expect(200);

      expect(identifiers(res.body)).toEqual(['ISSE-1']);
    });

    it.each([
      ['an unknown priority', { priority: 'CRITICAL' }],
      ['a non-uuid status', { stateId: 'backlog' }],
      ['an unknown parameter', { sort: 'title' }],
    ])('returns 400 for %s', async (_, query) => {
      await list(query).expect(400);
    });

    it('returns 404 for an unknown project', async () => {
      const req = request(app.getHttpServer())
        .get('/projects/NOPE/issues')
        .set('Authorization', auth);

      await req.expect(404);
    });
  });

  describe('search with LIKE wildcard characters', () => {
    beforeAll(async () => {
      await prisma.issue.createMany({
        data: [
          { title: 'Fix user_id bug', number: 101 },
          { title: 'Fix userXid bug', number: 102 },
          { title: 'Raise limit to 50%', number: 103 },
          { title: 'Raise limit to 500', number: 104 },
        ].map((issue) => ({
          ...issue,
          projectId: project.id,
          stateId: states[0].id,
        })),
      });
    });

    afterAll(async () => {
      await prisma.issue.deleteMany({
        where: { projectId: project.id, number: { gte: 101 } },
      });
    });

    it.each([
      ['_', 'user_id', ['ISSE-101']],
      ['%', '50%', ['ISSE-103']],
    ])('matches %s literally', async (_, search, expected) => {
      const res = await list({ search }).expect(200);

      expect(identifiers(res.body)).toEqual(expected);
    });
  });

  describe('project options for the filters', () => {
    it('returns the project by key', async () => {
      const res = await request(app.getHttpServer())
        .get(`/projects/${PROJECT_KEY}`)
        .set('Authorization', auth)
        .expect(200);

      expect(res.body).toEqual({
        id: project.id,
        name: 'Issues',
        key: PROJECT_KEY,
        description: '',
        archived: false,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
    });

    it('returns the default workflow states in order', async () => {
      const res = await request(app.getHttpServer())
        .get(`/projects/${PROJECT_KEY}/workflow-states`)
        .set('Authorization', auth)
        .expect(200);

      expect(
        res.body.map((s: { name: string; category: string }) => [
          s.name,
          s.category,
        ]),
      ).toEqual([
        ['Backlog', 'UNSTARTED'],
        ['A fazer', 'UNSTARTED'],
        ['Em andamento', 'STARTED'],
        ['Em revisão', 'STARTED'],
        ['Concluída', 'COMPLETED'],
        ['Cancelada', 'CANCELED'],
      ]);
    });

    it('returns the labels ordered by name', async () => {
      const res = await request(app.getHttpServer())
        .get(`/projects/${PROJECT_KEY}/labels`)
        .set('Authorization', auth)
        .expect(200);

      expect(res.body).toEqual([
        { id: bug.id, name: 'bug', color: '#ef4444' },
        { id: frontend.id, name: 'frontend', color: '#3b82f6' },
      ]);
    });

    it('lists users without exposing email or password hash', async () => {
      const res = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', auth)
        .expect(200);

      expect(res.body).toEqual(
        expect.arrayContaining([
          { id: ana.id, name: 'Ana' },
          { id: bia.id, name: 'Bia' },
        ]),
      );
      expect(Object.keys(res.body[0]).sort()).toEqual(['id', 'name']);
    });

    it.each(['', '/workflow-states', '/labels'])(
      'returns 404 for an unknown project on "%s"',
      async (suffix) => {
        const req = request(app.getHttpServer())
          .get(`/projects/NOPE${suffix}`)
          .set('Authorization', auth);

        await req.expect(404);
      },
    );
  });
});
