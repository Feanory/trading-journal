import { Controller, Get, Query } from '@nestjs/common';
import { StatsService } from './stats.service.js';
import {
  type StatsQuery,
  statsSchema,
} from './stats.schema.js';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('/summary')
  getSummary(@Query({ schema: statsSchema }) query: StatsQuery) {
    return this.statsService.getSummary(query);
  }
}
