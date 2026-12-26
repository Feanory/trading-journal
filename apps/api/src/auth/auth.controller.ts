import {
  Body,
  Controller,
  HttpCode,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
  type ChangePasswordDto,
  changePasswordSchema,
} from './auth.schema.js';
import { ThrottlerGuard, Throttle, minutes } from '@nestjs/throttler';
import { type AuthUser } from './auth.types.js';

@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('register')
  register(@Body({ schema: registerSchema }) body: RegisterDto) {
    return this.auth.register(body);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  login(@Body({ schema: loginSchema }) body: LoginDto) {
    return this.auth.login(body);
  }

  @Patch('password')
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body({ schema: changePasswordSchema }) body: ChangePasswordDto,
  ) {
    return this.auth.changePassword(user, body);
  }
}
