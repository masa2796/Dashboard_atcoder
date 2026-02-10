import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const {
    userId = "demo",
    problemId,
    studyStatus,
    memo = "",
    tags = [],
    timeSpentMin,
    stuckReason,
    nextReviewDate
  } = body;

  if (!problemId || !studyStatus) {
    return NextResponse.json({ error: "problemId and studyStatus are required" }, { status: 400 });
  }

  const record = await prisma.studyRecord.upsert({
    where: { user_id_problem_id: { user_id: userId, problem_id: problemId } },
    update: {
      study_status: studyStatus,
      memo,
      tags: JSON.stringify(Array.isArray(tags) ? tags : []),
      time_spent_min: timeSpentMin,
      stuck_reason: stuckReason,
      next_review_date: nextReviewDate ? new Date(nextReviewDate) : null
    },
    create: {
      user_id: userId,
      problem_id: problemId,
      study_status: studyStatus,
      memo,
      tags: JSON.stringify(Array.isArray(tags) ? tags : []),
      time_spent_min: timeSpentMin,
      stuck_reason: stuckReason,
      next_review_date: nextReviewDate ? new Date(nextReviewDate) : null
    }
  });

  return NextResponse.json(record);
}
