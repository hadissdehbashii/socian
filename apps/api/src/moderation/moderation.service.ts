import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async block(userId: string, username: string) {
    const target = await this.prisma.profile.findUnique({ where: { username: username.toLowerCase() } });
    if (!target) throw new NotFoundException("No member with that name.");
    if (target.userId === userId) throw new BadRequestException("You cannot block yourself.");
    await this.prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId: userId, blockedId: target.userId } },
      create: { blockerId: userId, blockedId: target.userId },
      update: {},
    });
    return { ok: true };
  }

  async unblock(userId: string, username: string) {
    const target = await this.prisma.profile.findUnique({ where: { username: username.toLowerCase() } });
    if (!target) throw new NotFoundException("No member with that name.");
    await this.prisma.block.deleteMany({
      where: { blockerId: userId, blockedId: target.userId },
    });
    return { ok: true };
  }

  async listBlocks(userId: string) {
    const rows = await this.prisma.block.findMany({
      where: { blockerId: userId },
      include: { blocked: { include: { profile: true } } },
    });
    return rows.map((r) => ({
      username: r.blocked.profile?.username,
      displayName: r.blocked.profile?.displayName,
    }));
  }

  async report(userId: string, username: string, reason: string, details?: string) {
    const target = await this.prisma.profile.findUnique({ where: { username: username.toLowerCase() } });
    if (!target) throw new NotFoundException("No member with that name.");
    if (target.userId === userId) throw new BadRequestException("You cannot report yourself.");
    await this.prisma.report.create({
      data: {
        reporterId: userId,
        subjectUserId: target.userId,
        reason,
        details: details ?? "",
      },
    });
    return { ok: true };
  }
}
