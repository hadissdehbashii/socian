import { Injectable, NotFoundException } from "@nestjs/common";
import { TIMS } from "@socion/domain";
import type { PatchMeInput } from "@socion/types";
import { PrismaService } from "../prisma/prisma.service";
import { AssessmentService } from "../assessment/assessment.service";

@Injectable()
export class MeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly assessments: AssessmentService,
  ) {}

  async get(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: { include: { privacy: true } } },
    });
    if (!user?.profile) throw new NotFoundException("Profile missing.");
    const p = user.profile;
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      emailVerified: Boolean(user.emailVerifiedAt),
      dateOfBirth: user.dateOfBirth,
      username: p.username,
      displayName: p.displayName,
      bio: p.bio,
      avatarUrl: p.avatarUrl,
      typeCode: p.typeCode,
      typeSource: p.typeSource,
      typeConfirmedAt: p.typeConfirmedAt,
      typeMeta: p.typeCode && TIMS[p.typeCode as keyof typeof TIMS] ? TIMS[p.typeCode as keyof typeof TIMS] : null,
      languages: p.languages,
      interests: p.interests,
      intentions: p.intentions.filter((i) => i !== "romance"),
      favoriteElements: p.favoriteElements,
      privacy: p.privacy,
    };
  }

  async patch(userId: string, input: PatchMeInput) {
    const data: Record<string, unknown> = {};
    if (input.displayName !== undefined) data.displayName = input.displayName;
    if (input.bio !== undefined) data.bio = input.bio;
    if (input.languages) data.languages = input.languages;
    if (input.interests) data.interests = input.interests;
    if (input.intentions) data.intentions = input.intentions;
    if (input.favoriteElements) data.favoriteElements = input.favoriteElements;
    if (input.typeCode !== undefined) {
      data.typeCode = input.typeCode;
      data.typeSource = input.typeCode ? (input.typeSource ?? "self") : "unset";
      data.typeConfirmedAt = input.typeCode ? new Date() : null;
    } else if (input.typeSource === "assessment") {
      data.typeSource = "assessment";
      data.typeConfirmedAt = new Date();
    }
    await this.prisma.profile.update({ where: { userId }, data });
    return this.get(userId);
  }

  async patchPrivacy(userId: string, input: Record<string, string>) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException("Profile missing.");
    await this.prisma.profilePrivacy.upsert({
      where: { profileId: profile.id },
      create: { profileId: profile.id, ...input },
      update: input,
    });
    return this.get(userId);
  }

  async exportAll(userId: string) {
    const me = await this.get(userId);
    const history = await this.assessments.history(userId);
    return { exportedAt: new Date().toISOString(), me, assessments: history };
  }

  async deleteAccount(userId: string) {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.emailToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          deletedAt: now,
          email: `deleted-${userId}@invalid.local`,
          passwordHash: "deleted",
        },
      }),
      this.prisma.profile.update({
        where: { userId },
        data: {
          displayName: "Deleted member",
          bio: "",
          typeCode: null,
          interests: [],
          languages: [],
          intentions: [],
        },
      }),
    ]);
    return { ok: true };
  }
}
