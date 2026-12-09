import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import {
  applyAnswer,
  emptyState,
  pickNextQuestion,
  publicQuestion,
  questionById,
  snapshotFromState,
  TIMS,
  type EngineState,
} from "@socion/domain";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AssessmentService {
  constructor(private readonly prisma: PrismaService) {}

  private replay(responses: { questionId: string; optionId: string }[]): EngineState {
    let state = emptyState();
    for (const r of responses) {
      state = applyAnswer(state, r.questionId, r.optionId);
    }
    return state;
  }

  async start(userId: string) {
    const open = await this.prisma.assessmentSession.findFirst({
      where: { userId, status: "in_progress" },
      include: { responses: { orderBy: { createdAt: "asc" } } },
    });
    if (open) return this.view(userId, open.id);

    const session = await this.prisma.assessmentSession.create({
      data: { userId, posterior: emptyState().posterior },
    });
    const nextId = pickNextQuestion(emptyState());
    const question = nextId ? questionById(nextId) : undefined;
    return {
      sessionId: session.id,
      status: session.status,
      asked: 0,
      question: question ? publicQuestion(question) : null,
      done: !question,
    };
  }

  async view(userId: string, sessionId: string) {
    const session = await this.prisma.assessmentSession.findFirst({
      where: { id: sessionId, userId },
      include: { responses: { orderBy: { createdAt: "asc" } }, result: true },
    });
    if (!session) throw new NotFoundException("Assessment not found.");
    const state = this.replay(session.responses);
    const snap = snapshotFromState(state, session.responses);
    const question = snap.nextQuestionId ? questionById(snap.nextQuestionId) : undefined;
    return {
      sessionId: session.id,
      status: session.status,
      asked: session.responses.length,
      question: session.status === "completed" ? null : question ? publicQuestion(question) : null,
      done: session.status === "completed" || snap.shouldStop,
      preview:
        session.responses.length >= 6
          ? { topType: snap.topType, displayConfidence: snap.displayConfidence }
          : null,
    };
  }

  async next(userId: string, sessionId: string) {
    return this.view(userId, sessionId);
  }

  async answer(
    userId: string,
    sessionId: string,
    questionId: string,
    optionId: string,
    latencyMs?: number,
  ) {
    const session = await this.prisma.assessmentSession.findFirst({
      where: { id: sessionId, userId },
      include: { responses: { orderBy: { createdAt: "asc" } } },
    });
    if (!session) throw new NotFoundException("Assessment not found.");
    if (session.status !== "in_progress") {
      throw new BadRequestException("This assessment is already finished.");
    }
    const q = questionById(questionId);
    if (!q || !q.options.some((o) => o.id === optionId)) {
      throw new BadRequestException("Unknown question or option.");
    }
    const state = this.replay(session.responses);
    const expected = pickNextQuestion(state);
    if (expected && expected !== questionId && !session.responses.some((r) => r.questionId === questionId)) {
      throw new BadRequestException("Answer the current question first.");
    }
    await this.prisma.assessmentResponse.upsert({
      where: { sessionId_questionId: { sessionId, questionId } },
      create: { sessionId, questionId, optionId, latencyMs },
      update: { optionId, latencyMs },
    });
    const nextState = applyAnswer(state, questionId, optionId);
    await this.prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        currentIndex: session.responses.length + 1,
        posterior: nextState.posterior,
        candidateTypes: Object.entries(nextState.posterior)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([k]) => k),
      },
    });
    return this.view(userId, sessionId);
  }

  async complete(userId: string, sessionId: string) {
    const session = await this.prisma.assessmentSession.findFirst({
      where: { id: sessionId, userId },
      include: { responses: { orderBy: { createdAt: "asc" } }, result: true },
    });
    if (!session) throw new NotFoundException("Assessment not found.");
    if (session.result) return this.result(userId, sessionId);
    if (session.responses.length < 8) {
      throw new BadRequestException("Answer more items before finishing.");
    }
    const state = this.replay(session.responses);
    const snap = snapshotFromState(state, session.responses);
    await this.prisma.$transaction([
      this.prisma.assessmentResult.create({
        data: {
          sessionId,
          topType: snap.topType,
          alternatives: snap.alternatives,
          confidence: snap.confidence,
          displayConfidence: snap.displayConfidence,
          elementScores: snap.elementScores,
          dichotomyScores: snap.dichotomyScores,
          evidence: snap.evidence,
          contradictions: snap.contradictions,
          rawPosterior: snap.posterior,
        },
      }),
      this.prisma.assessmentSession.update({
        where: { id: sessionId },
        data: { status: "completed", completedAt: new Date(), posterior: snap.posterior },
      }),
    ]);
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (profile && profile.typeSource === "unset") {
      await this.prisma.profile.update({
        where: { userId },
        data: { typeCode: snap.topType, typeSource: "assessment" },
      });
    }
    return this.result(userId, sessionId);
  }

  async result(userId: string, sessionId: string) {
    const session = await this.prisma.assessmentSession.findFirst({
      where: { id: sessionId, userId },
      include: { result: true },
    });
    if (!session?.result) throw new NotFoundException("Result is not ready yet.");
    const r = session.result;
    return {
      sessionId,
      topType: r.topType,
      type: TIMS[r.topType as keyof typeof TIMS] ?? null,
      alternatives: r.alternatives,
      confidence: r.confidence,
      displayConfidence: r.displayConfidence,
      elementScores: r.elementScores,
      dichotomyScores: r.dichotomyScores,
      evidence: r.evidence,
      contradictions: r.contradictions,
      posterior: r.rawPosterior,
      disclaimer:
        "This is an educational model of information metabolism, not a diagnosis. Short questionnaires cannot determine type with certainty. Treat the ranking as a hypothesis to explore.",
    };
  }

  async history(userId: string) {
    const sessions = await this.prisma.assessmentSession.findMany({
      where: { userId, status: "completed" },
      include: { result: true },
      orderBy: { completedAt: "desc" },
      take: 20,
    });
    return sessions.map((s) => ({
      sessionId: s.id,
      completedAt: s.completedAt,
      topType: s.result?.topType ?? null,
      displayConfidence: s.result?.displayConfidence ?? null,
    }));
  }
}
