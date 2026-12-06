import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Projects (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let auth: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);

    await prisma.user.deleteMany({ where: { email: 'projects@example.com' } });
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Tester',
        email: 'projects@example.com',
        password: 'password123',
      })
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'projects@example.com', password: 'password123' })
      .expect(200);
    auth = `Bearer ${login.body.accessToken}`;
  });

  beforeEach(async () => {
    await prisma.project.deleteMany();
  });

  afterAll(async () => {
    await prisma.project.deleteMany();
    await prisma.user.deleteMany({ where: { email: 'projects@example.com' } });
    await app.close();
  });

  describe('authentication', () => {
    it('rejects requests without a token', async () => {
      await request(app.getHttpServer()).get('/projects').expect(401);
    });
  });

  describe('POST /projects', () => {
    it('creates a project and persists it', async () => {
      const res = await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: '  Trilha  ', key: 'TRL', description: 'Learning paths' })
        .expect(201);

      expect(res.body).toMatchObject({
        id: expect.any(String),
        name: 'Trilha',
        key: 'TRL',
        description: 'Learning paths',
        archived: false,
      });

      const stored = await prisma.project.findUnique({ where: { key: 'TRL' } });
      expect(stored).toMatchObject({ id: res.body.id, name: 'Trilha' });
    });

    it('defaults description to an empty string', async () => {
      const res = await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Pagamentos', key: 'PAG' })
        .expect(201);

      expect(res.body.description).toBe('');
    });

    it.each(['PA', 'ABCDE'])('accepts key %s', async (key) => {
      await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Project', key })
        .expect(201);
    });

    it.each([
      ['too short', 'A'],
      ['too long', 'ABCDEF'],
      ['lowercase', 'trl'],
      ['digits', 'TR1'],
      ['accented', 'ÇÃO'],
      ['not a string', 123],
    ])('rejects a key that is %s', async (_, key) => {
      await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Project', key })
        .expect(400);

      expect(await prisma.project.count()).toBe(0);
    });

    it.each([
      ['missing', {}],
      ['blank', { name: '   ' }],
      ['too long', { name: 'x'.repeat(101) }],
    ])('rejects a name that is %s', async (_, body) => {
      await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ key: 'TRL', ...body })
        .expect(400);
    });

    it('rejects unknown fields such as archived', async () => {
      await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Trilha', key: 'TRL', archived: true })
        .expect(400);
    });

    it('returns 409 when the key already exists', async () => {
      await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Trilha', key: 'TRL' })
        .expect(201);

      const res = await request(app.getHttpServer())
        .post('/projects')
        .set('Authorization', auth)
        .send({ name: 'Another', key: 'TRL' })
        .expect(409);

      expect(res.body.message).toContain('TRL');
      expect(await prisma.project.count()).toBe(1);
    });
  });

  describe('GET /projects', () => {
    it('returns an empty list when there are no projects', async () => {
      const res = await request(app.getHttpServer())
        .get('/projects')
        .set('Authorization', auth)
        .expect(200);

      expect(res.body).toEqual([]);
    });

    it('lists non-archived projects ordered by name', async () => {
      await prisma.project.createMany({
        data: [
          { name: 'Pagamentos', key: 'PAG' },
          { name: 'Antigo', key: 'OLD', archived: true },
          { name: 'Checkout', key: 'CHK' },
        ],
      });

      const res = await request(app.getHttpServer())
        .get('/projects')
        .set('Authorization', auth)
        .expect(200);

      expect(res.body.map((p: { key: string }) => p.key)).toEqual([
        'CHK',
        'PAG',
      ]);
    });
  });
});
