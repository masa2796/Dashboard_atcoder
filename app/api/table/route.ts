import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const limit = Number(searchParams.get("limit") ?? 50);
  const userId = searchParams.get("userId") ?? "demo";

  const contests = await prisma.contest.findMany({
    where: {
      type,
      OR: q
        ? [
            { contest_id: { contains: q, mode: "insensitive" } },
            { title: { contains: q, mode: "insensitive" } }
          ]
        : undefined
    },
    orderBy: { start_time: "desc" },
    take: limit,
    include: {
      problems: {
        orderBy: { index: "asc" },
        include: {
          records: {
            where: { user_id: userId },
            select: { study_status: true, tags: true }
          },
          submissions: {
            where: { user_id: userId },
            select: { result: true, last_submitted_at: true }
          }
        }
      }
    }
  });

  const filtered = contests.map((contest) => ({
    contestId: contest.contest_id,
    title: contest.title,
    startTime: contest.start_time.toISOString(),
    type: contest.type,
    problems: contest.problems
      .map((p) => {
        const record = p.records[0];
        const submission = p.submissions[0];
        return {
          problemId: p.problem_id,
          index: p.index,
          title: p.title,
          url: p.url,
          difficulty: p.difficulty ?? undefined,
          studyStatus: record?.study_status,
          tags: record?.tags ?? [],
          submissionResult: submission?.result,
          lastSubmittedAt: submission?.last_submitted_at?.toISOString()
        };
      })
      .filter((p) => {
        if (!status) return true;
        if (status === "NEEDS_REVIEW") return p.studyStatus === "NEEDS_REVIEW";
        if (status === "NOT_STARTED") return p.studyStatus === "NOT_STARTED";
        return true;
      })
  }));

  return NextResponse.json({ contests: filtered });
}
