import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { JwtAuth } from './jwt.provider.js';
import { ThrottlerModule, minutes } from '@nestjs/throttler';

@Module({
  imports: [
    UsersModule,
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 20 }]),
    AuthenticationModule.forRoot({
      accessToken: { key: process.env.JWT_SECRET!, ttl: '1h' },
      refreshToken: false,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth],
})
export class AuthModule {}
