import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { type AuthUser } from '../auth/auth.types.js';

@Controller('users')
export class UsersController {
  @Get('me')
  getCurrentUserInfo(@CurrentUser() user: AuthUser) {
    return user;
  }
}
