/**
 * Creates the account that store reviewers use, as admin of its own small tournament, and
 * prints a random password once. Run again to get a new password:
 *
 *   docker compose exec api node dist/scripts/reviewer.js
 */
import { NestFactory } from '@nestjs/core';
import { randomBytes } from 'crypto';
import { AppModule } from '../app.module';
import { hashPassword } from '../auth/password';
import { generateRoundRobin } from '../fixtures/round-robin';
import { PrismaService } from '../prisma/prisma.service';

const EMAIL = 'revisor@torneapp.app';
const TOURNAMENT = 'Copa de Revisión';
const TEAMS = [
  'Atlético Norte',
  'Deportivo Sur',
  'Unión Centro',
  'Real Occidente',
];
const PLAYERS = [
  'Andrés Rojas',
  'Camilo Díaz',
  'Julián Mora',
  'Sergio Peña',
  'Óscar León',
];

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  const prisma = app.get(PrismaService);
  try {
    const password = randomBytes(9).toString('base64url');
    const passwordHash = await hashPassword(password);
    const now = new Date();
    const user = await prisma.user.upsert({
      where: { email: EMAIL },
      create: {
        email: EMAIL,
        name: 'Revisor',
        passwordHash,
        emailVerifiedAt: now,
        termsAcceptedAt: now,
      },
      update: { passwordHash, suspendedAt: null },
    });
    const existing = await prisma.membership.findFirst({
      where: { userId: user.id, role: 'ADMIN', status: 'ACTIVE' },
    });
    if (!existing) {
      const tournament = await prisma.tournament.create({
        data: {
          name: TOURNAMENT,
          status: 'ACTIVE',
          memberships: {
            create: { userId: user.id, role: 'ADMIN', status: 'ACTIVE' },
          },
        },
      });
      const teams: { id: string }[] = [];
      for (const name of TEAMS) {
        teams.push(
          await prisma.team.create({
            data: {
              name,
              tournamentId: tournament.id,
              players: {
                create: PLAYERS.map((player, i) => ({
                  name: player,
                  number: i + 1,
                })),
              },
            },
          }),
        );
      }
      await prisma.match.createMany({
        data: generateRoundRobin(teams.map((t) => t.id)).map((pairing) => ({
          ...pairing,
          tournamentId: tournament.id,
        })),
      });
    }
    console.log(`Email: ${EMAIL}\nPassword: ${password}`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
