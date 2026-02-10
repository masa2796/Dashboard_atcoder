import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export async function POST(request: Request) {
  const body = await request.json();

  const contestId = String(body?.contestId ?? "").trim().toUpperCase();
  const index = String(body?.index ?? "").trim();
  const title = String(body?.title ?? "").trim();
  const urlInput = String(body?.url ?? "").trim();

  if (!contestId || !index || !title) {
    return NextResponse.json(
      { error: "contestId, index, title are required" },
      { status: 400 }
    );
  }

  const contest = await prisma.contest.findUnique({
    where: { contest_id: contestId },
    select: { contest_id: true }
  });

  if (!contest) {
    return NextResponse.json({ error: "Contest not found" }, { status: 404 });
  }

  const normalizedIndex = index.toUpperCase();
  const contestIdLower = contestId.toLowerCase();
  const indexLower = normalizedIndex.toLowerCase();
  const problemId = `${contestId}_${normalizedIndex}`;
  const url =
    urlInput ||
    `https://atcoder.jp/contests/${contestIdLower}/tasks/${contestIdLower}_${indexLower}`;

  try {
    const problem = await prisma.problem.upsert({
      where: { problem_id: problemId },
      update: {
        title,
        url,
        index: normalizedIndex
      },
      create: {
        problem_id: problemId,
        contest_id: contestId,
        index: normalizedIndex,
        title,
        url
      }
    });

    return NextResponse.json({
      problemId: problem.problem_id,
      contestId: problem.contest_id,
      index: problem.index,
      title: problem.title,
      url: problem.url
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Problem ID already exists" }, { status: 409 });
    }
    console.error("Failed to create problem:", error);
    return NextResponse.json({ error: "Failed to create problem" }, { status: 500 });
  }
}
