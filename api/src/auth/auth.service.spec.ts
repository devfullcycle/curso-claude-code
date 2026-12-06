import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { User } from '../generated/prisma/client.js';
import {
  UserEmailAlreadyExistsError,
  type UserRepository,
} from '../users/user.repository.js';
import { AuthService } from './auth.service.js';
import { hashPassword, verifyPassword } from './password-hasher.js';

describe('password hasher', () => {
  it('verifies the right password and rejects others', async () => {
    const hash = await hashPassword('secret-pass');
    expect(hash).not.toContain('secret-pass');
    expect(await verifyPassword('secret-pass', hash)).toBe(true);
    expect(await verifyPassword('wrong-pass', hash)).toBe(false);
  });

  it('uses a different salt each time', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });

  it('rejects malformed stored values', async () => {
    expect(await verifyPassword('x', 'garbage')).toBe(false);
  });
});

describe('AuthService', () => {
  const repo = {
    create: vi.fn(),
    findByEmail: vi.fn(),
    findById: vi.fn(),
  };
  const jwt = { signAsync: vi.fn() };
  let service: AuthService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new AuthService(
      repo as unknown as UserRepository,
      jwt as unknown as JwtService,
    );
  });

  it('stores a hash, never the plain password', async () => {
    repo.create.mockImplementation((data: { passwordHash: string }) => data);
    await service.register({
      name: 'Ana',
      email: 'a@b.co',
      password: 'password1',
    });
    const arg = repo.create.mock.calls[0]![0] as { passwordHash: string };
    expect(arg.passwordHash).not.toBe('password1');
    expect(await verifyPassword('password1', arg.passwordHash)).toBe(true);
  });

  it('maps duplicate email to 409', async () => {
    repo.create.mockRejectedValue(new UserEmailAlreadyExistsError('a@b.co'));
    await expect(
      service.register({ name: 'Ana', email: 'a@b.co', password: 'password1' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns a token for valid credentials', async () => {
    const passwordHash = await hashPassword('password1');
    repo.findByEmail.mockResolvedValue({ id: 'u1', passwordHash } as User);
    jwt.signAsync.mockResolvedValue('tok');
    await expect(
      service.login({ email: 'a@b.co', password: 'password1' }),
    ).resolves.toEqual({ accessToken: 'tok' });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'u1' });
  });

  it('gives the same 401 for wrong password and unknown email', async () => {
    const passwordHash = await hashPassword('password1');
    repo.findByEmail.mockResolvedValueOnce({ id: 'u1', passwordHash } as User);
    const wrong = await service
      .login({ email: 'a@b.co', password: 'nope' })
      .catch((e: unknown) => e);
    repo.findByEmail.mockResolvedValueOnce(null);
    const unknown = await service
      .login({ email: 'x@b.co', password: 'nope' })
      .catch((e: unknown) => e);
    expect(wrong).toBeInstanceOf(UnauthorizedException);
    expect(unknown).toBeInstanceOf(UnauthorizedException);
    expect((wrong as Error).message).toBe((unknown as Error).message);
  });
});
