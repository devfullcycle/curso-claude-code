import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { Mock } from 'vitest';
import type { User } from '../generated/prisma/client.js';
import {
  UserEmailAlreadyExistsError,
  type UserRepository,
} from '../users/user.repository.js';
import { AuthService } from './auth.service.js';
import { hashPassword, verifyPassword } from './password-hasher.js';

const INVALID_CREDENTIALS = new UnauthorizedException(
  'Invalid email or password',
);

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'u1',
  name: 'Ana',
  email: 'a@b.co',
  passwordHash: 'salt:hash',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  ...overrides,
});

describe('password hasher', () => {
  describe('hashPassword', () => {
    it('does not contain the plain password', async () => {
      const password = 'secret-pass';

      const hash = await hashPassword(password);

      expect(hash).not.toContain(password);
    });

    it('uses a different salt each time', async () => {
      const first = await hashPassword('same');

      const second = await hashPassword('same');

      expect(second).not.toBe(first);
    });
  });

  describe('verifyPassword', () => {
    let hash: string;

    beforeEach(async () => {
      hash = await hashPassword('secret-pass');
    });

    it('accepts the right password', async () => {
      const result = await verifyPassword('secret-pass', hash);

      expect(result).toBe(true);
    });

    it('rejects a wrong password', async () => {
      const result = await verifyPassword('wrong-pass', hash);

      expect(result).toBe(false);
    });

    it('rejects a malformed stored value', async () => {
      const result = await verifyPassword('secret-pass', 'garbage');

      expect(result).toBe(false);
    });
  });
});

describe('AuthService', () => {
  let repo: {
    create: Mock<UserRepository['create']>;
    findByEmail: Mock<UserRepository['findByEmail']>;
    findById: Mock<UserRepository['findById']>;
  };
  let jwt: { signAsync: Mock<() => Promise<string>> };
  let service: AuthService;

  beforeEach(() => {
    repo = { create: vi.fn(), findByEmail: vi.fn(), findById: vi.fn() };
    jwt = { signAsync: vi.fn() };
    service = new AuthService(
      repo as unknown as UserRepository,
      jwt as unknown as JwtService,
    );
  });

  describe('register', () => {
    const dto = { name: 'Ana', email: 'a@b.co', password: 'password1' };

    it('stores a hash of the password, never the plain password', async () => {
      repo.create.mockImplementation(async (data) => makeUser(data));

      await service.register(dto);

      const { passwordHash } = repo.create.mock.calls[0]![0];
      expect(passwordHash).not.toBe(dto.password);
      expect(await verifyPassword(dto.password, passwordHash)).toBe(true);
    });

    it('returns the created user', async () => {
      const user = makeUser();
      repo.create.mockResolvedValue(user);

      const result = await service.register(dto);

      expect(result).toBe(user);
    });

    it('maps a duplicate email to 409', async () => {
      repo.create.mockRejectedValue(new UserEmailAlreadyExistsError(dto.email));

      const result = service.register(dto);

      await expect(result).rejects.toBeInstanceOf(ConflictException);
    });

    it('rethrows unexpected repository errors', async () => {
      const error = new Error('connection lost');
      repo.create.mockRejectedValue(error);

      const result = service.register(dto);

      await expect(result).rejects.toBe(error);
    });
  });

  describe('login', () => {
    const dto = { email: 'a@b.co', password: 'password1' };
    let passwordHash: string;

    beforeEach(async () => {
      passwordHash = await hashPassword(dto.password);
    });

    it('returns a token signed with the user id for valid credentials', async () => {
      repo.findByEmail.mockResolvedValue(makeUser({ id: 'u1', passwordHash }));
      jwt.signAsync.mockResolvedValue('tok');

      const result = await service.login(dto);

      expect(result).toEqual({ accessToken: 'tok' });
      expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'u1' });
    });

    // Both failures must be indistinguishable, so they assert the same error.
    it('rejects a wrong password with the generic 401', async () => {
      repo.findByEmail.mockResolvedValue(makeUser({ passwordHash }));

      const result = service.login({ ...dto, password: 'nope' });

      await expect(result).rejects.toThrow(INVALID_CREDENTIALS);
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('rejects an unknown email with the generic 401', async () => {
      repo.findByEmail.mockResolvedValue(null);

      const result = service.login(dto);

      await expect(result).rejects.toThrow(INVALID_CREDENTIALS);
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });
  });

  describe('getProfile', () => {
    it('returns the user', async () => {
      const user = makeUser();
      repo.findById.mockResolvedValue(user);

      const result = await service.getProfile(user.id);

      expect(result).toBe(user);
    });

    it('rejects with 401 when the user no longer exists', async () => {
      repo.findById.mockResolvedValue(null);

      const result = service.getProfile('missing');

      await expect(result).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
