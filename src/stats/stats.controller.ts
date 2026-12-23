import { Controller, Get, Query } from '@nestjs/common';
import { StatsService } from './stats.service.js';
import { type StatsQuery, statsSchema } from './stats.schema.js';
import { type AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '@nestjs/authentication';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('/summary')
  getSummary(
    @CurrentUser() user: AuthUser,
    @Query({ schema: statsSchema }) query: StatsQuery,
  ) {
    return this.statsService.getSummary(user.id, query);
  }
}
