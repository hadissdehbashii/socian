import { Injectable, NotFoundException } from "@nestjs/common";
import { QUADRA_INFO, TIMS, relationOf, type TimCode } from "@socion/domain";
import { Prisma, type PrivacyLevel } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

function visible<T>(value: T, level: PrivacyLevel, isOwner: boolean): T | null {
  if (isOwner) return value;
  if (level === "private") return null;
  return value;
}

@Injectable()
export class DiscoveryService {
  constructor(private readonly prisma: PrismaService) {}

  private async blockedSet(userId: string) {
    const rows = await this.prisma.block.findMany({
      where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
    });
    const ids = new Set<string>();
    for (const row of rows) {
      ids.add(row.blockerId === userId ? row.blockedId : row.blockerId);
    }
    return ids;
  }

  async list(
    viewerId: string,
    query: { type?: string; quadra?: string; interest?: string; q?: string },
  ) {
    const blocked = await this.blockedSet(viewerId);
    const where: Prisma.ProfileWhereInput = {
      userId: { notIn: [...blocked] },
      user: { deletedAt: null },
    };
    if (query.type) where.typeCode = query.type.toUpperCase();
    if (query.quadra && query.quadra in QUADRA_INFO) {
      where.typeCode = { in: QUADRA_INFO[query.quadra as keyof typeof QUADRA_INFO].types };
    }
    if (query.interest) where.interests = { has: query.interest };
    if (query.q) {
      where.OR = [
        { username: { contains: query.q, mode: "insensitive" } },
        { displayName: { contains: query.q, mode: "insensitive" } },
      ];
    }
    const profiles = await this.prisma.profile.findMany({
      where,
      include: { privacy: true, user: { select: { id: true } } },
      orderBy: { updatedAt: "desc" },
      take: 60,
    });
    const viewer = await this.prisma.profile.findUnique({ where: { userId: viewerId } });
    return profiles.map((p) => this.project(p, viewer?.typeCode ?? null, p.userId === viewerId));
  }

  async one(viewerId: string, username: string) {
    const blocked = await this.blockedSet(viewerId);
    const profile = await this.prisma.profile.findUnique({
      where: { username: username.toLowerCase() },
      include: { privacy: true, user: true },
    });
    if (!profile || profile.user.deletedAt) throw new NotFoundException("No member with that name.");
    if (blocked.has(profile.userId)) throw new NotFoundException("No member with that name.");
    const viewer = await this.prisma.profile.findUnique({ where: { userId: viewerId } });
    return this.project(profile, viewer?.typeCode ?? null, profile.userId === viewerId);
  }

  async relation(viewerId: string, username: string) {
    const viewer = await this.prisma.profile.findUnique({ where: { userId: viewerId } });
    const other = await this.one(viewerId, username);
    if (!viewer?.typeCode || !other.typeCode) {
      return {
        available: false,
        message: "Both people need a type on their profile before an intertype reading exists.",
      };
    }
    const info = relationOf(viewer.typeCode as TimCode, other.typeCode as TimCode);
    const sharedInterests = (other.interests ?? []).filter((i) => viewer.interests.includes(i));
    return {
      available: true,
      from: viewer.typeCode,
      to: other.typeCode,
      relation: info,
      sharedInterests,
      note:
        "Intertype relations describe information interaction in classical Model A. They are not a prediction of friendship, romance, or conflict in real life.",
    };
  }

  private project(
    p: {
      username: string;
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      typeCode: string | null;
      typeSource: string;
      languages: string[];
      interests: string[];
      intentions: string[];
      favoriteElements: string[];
      isDemo: boolean;
      privacy: {
        type: PrivacyLevel;
        bio: PrivacyLevel;
        interests: PrivacyLevel;
        languages: PrivacyLevel;
        intentions: PrivacyLevel;
      } | null;
    },
    viewerType: string | null,
    isOwner: boolean,
  ) {
    const priv = p.privacy;
    const typeCode = visible(p.typeCode, priv?.type ?? "public", isOwner);
    const tim = typeCode && TIMS[typeCode as TimCode] ? TIMS[typeCode as TimCode] : null;
    const intentions = visible(
      p.intentions.filter((i) => i !== "romance"),
      priv?.intentions ?? "public",
      isOwner,
    );
    return {
      username: p.username,
      displayName: p.displayName,
      isDemo: p.isDemo,
      isOwner,
      bio: visible(p.bio, priv?.bio ?? "public", isOwner),
      typeCode,
      typeSource: isOwner ? p.typeSource : undefined,
      typeMeta: tim
        ? {
            name: tim.name,
            western: tim.western,
            nickname: tim.nickname,
            quadra: tim.quadra,
            leading: tim.leading,
            creative: tim.creative,
          }
        : null,
      languages: visible(p.languages, priv?.languages ?? "public", isOwner) ?? [],
      interests: visible(p.interests, priv?.interests ?? "public", isOwner) ?? [],
      intentions: intentions ?? [],
      favoriteElements: isOwner ? p.favoriteElements : p.favoriteElements,
      relationKind:
        viewerType && typeCode ? relationOf(viewerType as TimCode, typeCode as TimCode).kind : null,
    };
  }
}
