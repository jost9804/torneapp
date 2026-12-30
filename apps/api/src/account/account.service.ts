import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { verifyPassword } from '../auth/password';
import type { Prisma } from '../generated/prisma/client';
import { deleteImage, releaseImage } from '../images/images';
import { PrismaService } from '../prisma/prisma.service';
import { TournamentsService } from '../tournaments/tournaments.service';

type Db = PrismaService | Prisma.TransactionClient;

@Injectable()
export class AccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tournaments: TournamentsService,
  ) {}

  /** What disappears with the account, shown before the user confirms. */
  async deletionPreview(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    if (!user) throw new NotFoundException('La cuenta ya no existe');
    const [tournaments, clubs] = await Promise.all([
      this.soleAdminTournaments(this.prisma, userId),
      this.ownedClubs(this.prisma, userId),
    ]);
    return {
      needsPassword: user.passwordHash !== null,
      tournaments,
      clubs: clubs
        .filter((club) => club.members.length === 0)
        .map(({ id, name }) => ({ id, name })),
    };
  }

  /** Deletes the account after checking the password, when it has one. */
  async remove(userId: string, password: string | undefined) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    if (!user) throw new NotFoundException('La cuenta ya no existe');
    if (
      user.passwordHash &&
      !(await verifyPassword(password ?? '', user.passwordHash))
    ) {
      // 403, not 401: the session is fine, the confirmation isn't
      throw new ForbiddenException('La contraseña no es correcta');
    }
    await this.destroy(userId);
  }

  /**
   * Removes the user, the tournaments nobody else administers and the teams nobody else
   * manages. A team with another admin passes to the one who has held the role longest.
   */
  async destroy(userId: string) {
    const files = await this.prisma.$transaction(async (tx) => {
      // One at a time: a transaction runs on a single connection
      const removed: Awaited<ReturnType<TournamentsService['deleteRecord']>>[] =
        [];
      for (const { id } of await this.soleAdminTournaments(tx, userId)) {
        removed.push(await this.tournaments.deleteRecord(tx, id));
      }
      const crests: (string | null)[] = [];
      for (const club of await this.ownedClubs(tx, userId)) {
        const heir = club.members[0];
        if (heir) {
          await tx.clubMember.update({
            where: { id: heir.id },
            data: { role: 'OWNER' },
          });
        } else {
          // Entries in other people's tournaments stay, without the link to the team
          crests.push(
            (await tx.club.delete({ where: { id: club.id } })).crestUrl,
          );
        }
      }
      const user = await tx.user.delete({ where: { id: userId } });
      return { removed, crests, avatarUrl: user.avatarUrl };
    });

    // Files go last: a rolled-back transaction must not leave broken pictures
    await Promise.all(
      files.removed.map((t) => this.tournaments.deleteFiles(t)),
    );
    await Promise.all(
      files.crests.map((path) => releaseImage(this.prisma, path)),
    );
    await deleteImage(files.avatarUrl);
  }

  private soleAdminTournaments(db: Db, userId: string) {
    return db.tournament.findMany({
      where: {
        memberships: { some: { userId, role: 'ADMIN', status: 'ACTIVE' } },
        NOT: {
          memberships: {
            some: { userId: { not: userId }, role: 'ADMIN', status: 'ACTIVE' },
          },
        },
      },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  /** `members` holds the other admins, the longest-serving first. */
  private ownedClubs(db: Db, userId: string) {
    return db.club.findMany({
      where: { members: { some: { userId, role: 'OWNER' } } },
      select: {
        id: true,
        name: true,
        members: {
          where: { role: 'ADMIN', userId: { not: userId } },
          orderBy: { createdAt: 'asc' },
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }
}
