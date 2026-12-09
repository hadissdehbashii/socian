import { Injectable, NotFoundException } from "@nestjs/common";
import { QUADRA_INFO, TIMS, relationOf, type TimCode } from "@socion/domain";
import { Prisma, type PrivacyLevel } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { fieldVisible } from "./privacy";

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
    const interest = query.interest?.trim().slice(0, 40);
    const q = query.q?.trim().slice(0, 40);
    if (interest) where.interests = { has: interest };
    if (q) {
      where.OR = [
        { username: { contains: q, mode: "insensitive" } },
        { displayName: { contains: q, mode: "insensitive" } },
      ];
    }
    const profiles = await this.prisma.profile.findMany({
      where,
      include: { privacy: true, user: { select: { id: true } } },
      orderBy: { updatedAt: "desc" },
      take: 60,
    });
    const viewer = await this.prisma.profile.findUnique({ where: { userId: viewerId } });
    const connected = await this.connectedUserIds(viewerId);
    return profiles.map((p) =>
      this.project(p, viewer?.typeCode ?? null, {
        isOwner: p.userId === viewerId,
        isConnection: connected.has(p.userId),
      }),
    );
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
    const connected = await this.connectedUserIds(viewerId);
    return this.project(profile, viewer?.typeCode ?? null, {
      isOwner: profile.userId === viewerId,
      isConnection: connected.has(profile.userId),
    });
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

  private async connectedUserIds(viewerId: string) {
    const rows = await this.prisma.follow.findMany({
      where: { OR: [{ followerId: viewerId }, { followingId: viewerId }] },
      select: { followerId: true, followingId: true },
    });
    const ids = new Set<string>();
    for (const row of rows) {
      ids.add(row.followerId === viewerId ? row.followingId : row.followerId);
    }
    return ids;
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
    access: { isOwner: boolean; isConnection: boolean },
  ) {
    const priv = p.privacy;
    const typeCode = fieldVisible(p.typeCode, priv?.type ?? "public", access);
    const tim = typeCode && TIMS[typeCode as TimCode] ? TIMS[typeCode as TimCode] : null;
    const intentions = fieldVisible(
      p.intentions.filter((i) => i !== "romance"),
      priv?.intentions ?? "public",
      access,
    );
    return {
      username: p.username,
      displayName: p.displayName,
      isDemo: p.isDemo,
      isOwner: access.isOwner,
      bio: fieldVisible(p.bio, priv?.bio ?? "public", access),
      typeCode,
      typeSource: access.isOwner ? p.typeSource : undefined,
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
      languages: fieldVisible(p.languages, priv?.languages ?? "public", access) ?? [],
      interests: fieldVisible(p.interests, priv?.interests ?? "public", access) ?? [],
      intentions: intentions ?? [],
      favoriteElements: access.isOwner ? p.favoriteElements : [],
      relationKind:
        viewerType && typeCode ? relationOf(viewerType as TimCode, typeCode as TimCode).kind : null,
    };
  }
}
