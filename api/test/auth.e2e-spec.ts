import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const email = 'auth-e2e@example.com';
  const password = 'password123';

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({ where: { email } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  const register = (body: object = { name: 'Ana', email, password }) =>
    request(app.getHttpServer()).post('/auth/register').send(body);

  describe('POST /auth/register', () => {
    it('creates a user without exposing the password hash', async () => {
      const res = await register({
        name: ' Ana ',
        email: ' Auth-E2E@Example.com ',
        password,
      }).expect(201);
      expect(res.body).toMatchObject({
        id: expect.any(String),
        name: 'Ana',
        email,
      });
      expect(res.body).not.toHaveProperty('passwordHash');
      expect(res.body).not.toHaveProperty('password');
      const stored = await prisma.user.findUnique({ where: { email } });
      expect(stored?.passwordHash).not.toContain(password);
    });

    it('returns 409 for a duplicate email', async () => {
      await register().expect(201);
      await register().expect(409);
    });

    it.each([
      ['invalid email', { name: 'Ana', email: 'nope', password }],
      ['short password', { name: 'Ana', email, password: 'short' }],
      ['huge password', { name: 'Ana', email, password: 'x'.repeat(129) }],
      ['missing name', { email, password }],
    ])('rejects %s', async (_, body) => {
      await register(body).expect(400);
    });
  });

  describe('POST /auth/login', () => {
    it('returns an access token for valid credentials', async () => {
      await register().expect(201);
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);
      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it('returns 401 for a wrong password', async () => {
      await register().expect(201);
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrong-password' })
        .expect(401);
    });

    it('returns 401 for an unknown email', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(401);
    });
  });

  describe('GET /auth/me', () => {
    it('returns the current user with a valid token', async () => {
      await register().expect(201);
      const login = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password });
      const res = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${login.body.accessToken}`)
        .expect(200);
      expect(res.body).toMatchObject({ email, name: 'Ana' });
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('returns 401 without a token', async () => {
      await request(app.getHttpServer()).get('/auth/me').expect(401);
    });

    it('returns 401 with an invalid token', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer garbage')
        .expect(401);
    });
  });
});
