import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UsersService } from '../users/users.service.js';
import type {
  ChangePasswordDto,
  LoginDto,
  RegisterDto,
} from './auth.schema.js';
import { AuthUser } from './auth.types.js';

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

  async changePassword(
    { id, email }: AuthUser,
    { currentPassword, newPassword }: ChangePasswordDto,
  ) {
    const found = await this.users.findCredentials(email);

    const valid = await this.passwordHasher.verify(
      currentPassword,
      found?.passwordHash,
    );

    if (!found) throw new UnauthorizedException('Invalid email or password');
    if (!valid) {
      throw new BadRequestException('Current password is incorrect');
    }

    return this.users.updatePassword(
      id,
      await this.passwordHasher.hash(newPassword),
    );
  }
}
