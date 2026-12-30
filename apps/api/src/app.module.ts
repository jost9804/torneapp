import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { AccessModule } from './access/access.module';
import { AccountModule } from './account/account.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { ClientThrottlerGuard } from './client-throttler.guard';
import { ClubsModule } from './clubs/clubs.module';
import { FixturesModule } from './fixtures/fixtures.module';
import { MatchesModule } from './matches/matches.module';
import { MembershipsModule } from './memberships/memberships.module';
import { ModerationModule } from './moderation/moderation.module';
import { PlayersModule } from './players/players.module';
import { PrismaModule } from './prisma/prisma.module';
import { StandingsModule } from './standings/standings.module';
import { TeamsModule } from './teams/teams.module';
import { TournamentsModule } from './tournaments/tournaments.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Generous default for people sharing a connection; sign-in routes set tighter ones
    ThrottlerModule.forRoot([{ limit: 300, ttl: 60_000 }]),
    PrismaModule,
    AuthModule,
    AccessModule,
    MembershipsModule,
    TournamentsModule,
    ClubsModule,
    TeamsModule,
    PlayersModule,
    FixturesModule,
    MatchesModule,
    StandingsModule,
    AccountModule,
    ModerationModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ClientThrottlerGuard }],
})
export class AppModule {}
