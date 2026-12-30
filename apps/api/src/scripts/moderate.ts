/**
 * Moderation from the server's terminal:
 *
 *   docker compose exec api node dist/scripts/moderate.js list
 *   docker compose exec api node dist/scripts/moderate.js resolve <reportId>
 *   docker compose exec api node dist/scripts/moderate.js remove-tournament <tournamentId>
 *   docker compose exec api node dist/scripts/moderate.js clear-club <clubId>
 *   docker compose exec api node dist/scripts/moderate.js suspend <userId>
 *   docker compose exec api node dist/scripts/moderate.js restore <userId>
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { releaseImage } from '../images/images';
import { PrismaService } from '../prisma/prisma.service';
import { TournamentsService } from '../tournaments/tournaments.service';

async function main() {
  const [command, id] = process.argv.slice(2);
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  const prisma = app.get(PrismaService);
  try {
    if (command === 'list') {
      const reports = await prisma.report.findMany({
        where: { resolvedAt: null },
        orderBy: { createdAt: 'asc' },
        include: { reporter: { select: { name: true, email: true } } },
      });
      for (const r of reports) {
        console.log(
          `${r.id}  ${r.createdAt.toISOString()}  ${r.reason}  ${r.targetType} "${r.targetName}" (${r.targetId})` +
            `\n    from ${r.reporter?.email ?? 'anonymous'}: ${r.details ?? '-'}`,
        );
      }
      console.log(`${reports.length} pending`);
      return;
    }
    if (!id) throw new Error('Missing id. See the header of this script.');
    switch (command) {
      case 'resolve':
        await prisma.report.update({
          where: { id },
          data: { resolvedAt: new Date() },
        });
        break;
      case 'remove-tournament': {
        const tournaments = app.get(TournamentsService);
        await tournaments.deleteFiles(
          await tournaments.deleteRecord(prisma, id),
        );
        break;
      }
      case 'clear-club': {
        // The team keeps its history; the offending name and crest go everywhere
        const club = await prisma.club.findUniqueOrThrow({ where: { id } });
        const name = `Equipo ${id.slice(0, 4)}`;
        await prisma.$transaction([
          prisma.club.update({ where: { id }, data: { name, crestUrl: null } }),
          prisma.team.updateMany({
            where: { clubId: id },
            data: { name, crestUrl: null },
          }),
        ]);
        await releaseImage(prisma, club.crestUrl);
        break;
      }
      case 'suspend':
      case 'restore':
        await prisma.user.update({
          where: { id },
          data: { suspendedAt: command === 'suspend' ? new Date() : null },
        });
        break;
      default:
        throw new Error(`Unknown command: ${command}`);
    }
    console.log(`${command} ${id}: done`);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
