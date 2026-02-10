import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";

export async function DELETE(
  _request: Request,
  { params }: { params: { problemId: string } }
) {
  const { problemId } = params;
  if (!problemId) return NextResponse.json({ error: "problemId required" }, { status: 400 });

  // Note: user scoping is simplified to demo user.
  await prisma.studyRecord.deleteMany({
    where: { problem_id: problemId, user_id: "demo" }
  });

  return NextResponse.json({ ok: true });
}
