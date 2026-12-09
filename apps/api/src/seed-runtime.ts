import { QUESTIONS, TIM_LIST } from "@socion/domain";
import * as argon2 from "argon2";
import { randomBytes } from "node:crypto";
import type { PrismaService } from "./prisma/prisma.service";

const BIOS: Record<string, { name: string; username: string; bio: string; interests: string[]; languages: string[] }> = {
  ILE: {
    name: "Nia Okonkwo",
    username: "nia_ile",
    bio: "I collect unfinished theories the way some people collect mugs. Currently trying to explain information metabolism to my climbing gym.",
    interests: ["systems", "climbing", "science fiction"],
    languages: ["English"],
  },
  SEI: {
    name: "Marek Voss",
    username: "marek_sei",
    bio: "I cook for people I like and disappear when the playlist gets aggressive. Looking for conversations that do not require a whiteboard.",
    interests: ["cooking", "jazz", "ceramics"],
    languages: ["English", "German"],
  },
  ESE: {
    name: "Priya Raman",
    username: "priya_ese",
    bio: "I host dinners that run too long on purpose. Interested in how groups actually feel, not how they describe themselves.",
    interests: ["hosting", "choir", "community gardens"],
    languages: ["English", "Tamil"],
  },
  LII: {
    name: "Eli Navarro",
    username: "eli_lii",
    bio: "I will quietly rewrite your argument until it is consistent. Then I will go home. Sample member — not a real person.",
    interests: ["mathematics", "chess", "archives"],
    languages: ["English", "Spanish"],
  },
  SLE: {
    name: "Tomasz Kade",
    username: "tomasz_sle",
    bio: "I notice who is actually in charge of a room. Training for a long hike and a short temper.",
    interests: ["martial arts", "logistics", "history"],
    languages: ["English", "Polish"],
  },
  IEI: {
    name: "Sofia El-Sayed",
    username: "sofia_iei",
    bio: "I keep a notebook of moods that have not happened yet. Happy to talk about time without calling it productivity.",
    interests: ["poetry", "film", "walks at dusk"],
    languages: ["English", "Arabic"],
  },
  EIE: {
    name: "Jonah Price",
    username: "jonah_eie",
    bio: "I care about the plot of a group. If we are going to feel something, we might as well know why.",
    interests: ["theatre", "rhetoric", "organizing"],
    languages: ["English"],
  },
  LSI: {
    name: "Hana Berg",
    username: "hana_lsi",
    bio: "I like rules that still work when someone is shouting. Sample member written for the directory.",
    interests: ["procedure", "architecture", "fencing"],
    languages: ["English", "Swedish"],
  },
  SEE: {
    name: "Camila Duarte",
    username: "camila_see",
    bio: "I remember who showed up. Looking for people who mean their loyalties and can say so without a speech.",
    interests: ["politics", "dance", "small business"],
    languages: ["English", "Portuguese"],
  },
  ILI: {
    name: "Owen Park",
    username: "owen_ili",
    bio: "I will tell you when a plan has already failed. It is meant as a kindness.",
    interests: ["markets", "history of technology", "long novels"],
    languages: ["English", "Korean"],
  },
  LIE: {
    name: "Rita Solano",
    username: "rita_lie",
    bio: "I like ventures that have a date attached. Conversations about 'someday' make me itch.",
    interests: ["startups", "endurance sport", "travel logistics"],
    languages: ["English", "Italian"],
  },
  ESI: {
    name: "Daniel Cho",
    username: "daniel_esi",
    bio: "I keep a short list of people I would cross a city for. Everyone else can wait.",
    interests: ["photography", "family history", "boxing"],
    languages: ["English"],
  },
  IEE: {
    name: "Leah Brooks",
    username: "leah_iee",
    bio: "I collect almost-friends and odd talents. If you are in the middle of becoming someone, I want to hear it.",
    interests: ["counseling", "folk music", "languages"],
    languages: ["English", "French"],
  },
  SLI: {
    name: "Yusuf Demir",
    username: "yusuf_sli",
    bio: "I repair things until they feel honest. Talk is fine if we can also use our hands.",
    interests: ["woodworking", "motorcycles", "trail cooking"],
    languages: ["English", "Turkish"],
  },
  LSE: {
    name: "Claire Nguyen",
    username: "claire_lse",
    bio: "I make schedules that include lunch. If your process hurts people, it is a bad process.",
    interests: ["operations", "gardening", "choral singing"],
    languages: ["English", "Vietnamese"],
  },
  EII: {
    name: "Isaac Moreau",
    username: "isaac_eii",
    bio: "I am trying to be decent in a way that still has teeth. Sample member for Socion.",
    interests: ["ethics", "literature", "quiet travel"],
    languages: ["English", "French"],
  },
};

export async function seedQuestionsAndDemo(prisma: PrismaService) {
  for (const [index, q] of QUESTIONS.entries()) {
    await prisma.question.upsert({
      where: { id: q.id },
      create: {
        id: q.id,
        body: q.prompt,
        kind: q.kind,
        sort: index,
        options: {
          create: q.options.map((o, i) => ({
            id: o.id,
            label: o.label,
            sort: i,
            evidence: o.evidence,
          })),
        },
      },
      update: { body: q.prompt, kind: q.kind, sort: index, active: true },
    });
  }

  const allowSampleDirectory = process.env.SEED_DEMO_PROFILES !== "false";

  const demoUsers = await prisma.user.findMany({
    where: { profile: { isDemo: true } },
    select: { id: true },
  });
  if (demoUsers.length > 0) {
    const lockedHash = await argon2.hash(randomBytes(32).toString("hex"));
    await prisma.user.updateMany({
      where: { id: { in: demoUsers.map((user) => user.id) } },
      data: { passwordHash: lockedHash },
    });
  }

  if (!allowSampleDirectory) return;
  const existing = await prisma.profile.count({ where: { isDemo: true } });
  if (existing >= 16) return;

  const sampleHash = await argon2.hash(randomBytes(32).toString("hex"));
  for (const tim of TIM_LIST) {
    const demo = BIOS[tim.code];
    const email = `${demo.username}@demo.socion`;
    const found = await prisma.user.findUnique({ where: { email } });
    if (found) continue;
    await prisma.user.create({
      data: {
        email,
        passwordHash: sampleHash,
        dateOfBirth: new Date("1994-04-12"),
        emailVerifiedAt: null,
        profile: {
          create: {
            username: demo.username,
            displayName: demo.name,
            bio: demo.bio,
            typeCode: tim.code,
            typeSource: "self",
            typeConfirmedAt: new Date(),
            interests: demo.interests,
            languages: demo.languages,
            intentions: ["friendship", "intellectual"],
            favoriteElements: [tim.leading, tim.creative],
            isDemo: true,
            privacy: { create: {} },
          },
        },
      },
    });
  }
}
