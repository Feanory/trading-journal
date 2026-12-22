import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.schema.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register({ email, password }: RegisterDto) {
    return this.users.create(email, await this.passwordHasher.hash(password));
  }

  async login({ email, password }: LoginDto) {
    const found = await this.users.findCredentials(email);
    // Runs even with no user, so both cases take about the same time.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!found || !valid)
      throw new UnauthorizedException('Invalid email or password');
    return this.tokens.issue(found.user.id, { method: 'password' });
  }
}
