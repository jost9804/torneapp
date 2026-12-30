import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.guard';
import type { ReportTarget } from '../generated/prisma/client';
import { MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/report.dto';

@Injectable()
export class ModerationService {
  private readonly logger = new Logger(ModerationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /** Anyone may report, signed in or not: tournaments are readable without an account. */
  async report(user: AuthUser | undefined, dto: CreateReportDto) {
    const targetName = await this.nameOf(dto.targetType, dto.targetId);
    // A token can outlive its account
    const reporter = user
      ? await this.prisma.user.findUnique({
          where: { id: user.id },
          select: { id: true },
        })
      : null;
    const report = await this.prisma.report.create({
      data: {
        targetType: dto.targetType,
        targetId: dto.targetId,
        targetName,
        reason: dto.reason,
        details: dto.details?.trim() || null,
        reporterId: reporter?.id,
      },
    });
    // Saved either way; the email only makes the review faster
    await this.mail.sendReport(report).catch((error: unknown) => {
      this.logger.error(`Report ${report.id} not emailed: ${String(error)}`);
    });
  }

  async block(blockerId: string, blockedId: string) {
    if (blockerId === blockedId) {
      throw new BadRequestException('No puedes bloquearte a ti mismo');
    }
    await this.nameOf('USER', blockedId);
    await this.prisma.userBlock.upsert({
      where: { blockerId_blockedId: { blockerId, blockedId } },
      create: { blockerId, blockedId },
      update: {},
    });
  }

  async unblock(blockerId: string, blockedId: string) {
    await this.prisma.userBlock.deleteMany({ where: { blockerId, blockedId } });
  }

  async blocked(blockerId: string) {
    const rows = await this.prisma.userBlock.findMany({
      where: { blockerId },
      orderBy: { createdAt: 'desc' },
      select: {
        blocked: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
    return rows.map((row) => row.blocked);
  }

  private async nameOf(type: ReportTarget, id: string) {
    const args = { where: { id }, select: { name: true } } as const;
    const target =
      type === 'TOURNAMENT'
        ? await this.prisma.tournament.findUnique(args)
        : type === 'CLUB'
          ? await this.prisma.club.findUnique(args)
          : await this.prisma.user.findUnique(args);
    if (!target) throw new NotFoundException('Este contenido ya no existe');
    return target.name;
  }
}
