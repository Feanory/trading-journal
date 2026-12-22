import { UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;

  const users = { create: vi.fn(), findCredentials: vi.fn() };
  const hasher = { hash: vi.fn(), verify: vi.fn() };
  const tokens = { issue: vi.fn() };

  const user = { id: 'user-1', email: 'denys@test.dev', createdAt: new Date() };
  const input = { email: user.email, password: 'correct-password' };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: PasswordHasher, useValue: hasher },
        { provide: TokenService, useValue: tokens },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('register saves the hash, never the password', async () => {
    hasher.hash.mockResolvedValue('hash');
    users.create.mockResolvedValue(user);

    await expect(service.register(input)).resolves.toEqual(user);
    expect(users.create).toHaveBeenCalledWith(user.email, 'hash');
  });

  it('login issues a token for the right user', async () => {
    const issued = { accessToken: 'token', expiresIn: 3600 };
    users.findCredentials.mockResolvedValue({ user, passwordHash: 'hash' });
    hasher.verify.mockResolvedValue(true);
    tokens.issue.mockResolvedValue(issued);

    await expect(service.login(input)).resolves.toEqual(issued);
    expect(hasher.verify).toHaveBeenCalledWith(input.password, 'hash');
    expect(tokens.issue).toHaveBeenCalledWith(user.id, { method: 'password' });
  });

  it('login rejects a wrong password', async () => {
    users.findCredentials.mockResolvedValue({ user, passwordHash: 'hash' });
    hasher.verify.mockResolvedValue(false);

    await expect(service.login(input)).rejects.toThrow(UnauthorizedException);
    expect(tokens.issue).not.toHaveBeenCalled();
  });

  it('login still runs the hash check for an unknown email', async () => {
    users.findCredentials.mockResolvedValue(null);
    hasher.verify.mockResolvedValue(false);

    await expect(service.login(input)).rejects.toThrow(UnauthorizedException);
    expect(hasher.verify).toHaveBeenCalledWith(input.password, undefined);
    expect(tokens.issue).not.toHaveBeenCalled();
  });
});
