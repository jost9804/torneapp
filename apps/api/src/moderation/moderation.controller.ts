import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Authenticated, CurrentUser, type AuthUser } from '../auth/auth.guard';
import { CreateReportDto } from './dto/report.dto';
import { ModerationService } from './moderation.service';

@Controller()
export class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Post('reports')
  @HttpCode(204)
  @Throttle({ default: { limit: 10, ttl: 10 * 60_000 } })
  report(
    @CurrentUser() user: AuthUser | undefined,
    @Body() dto: CreateReportDto,
  ) {
    return this.moderation.report(user, dto);
  }

  @Get('blocks')
  @Authenticated()
  blocked(@CurrentUser() user: AuthUser) {
    return this.moderation.blocked(user.id);
  }

  @Put('blocks/:userId')
  @Authenticated()
  @HttpCode(204)
  block(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.moderation.block(user.id, userId);
  }

  @Delete('blocks/:userId')
  @Authenticated()
  @HttpCode(204)
  unblock(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.moderation.unblock(user.id, userId);
  }
}
