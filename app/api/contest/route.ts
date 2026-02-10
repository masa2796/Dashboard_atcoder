import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const contestId = String(body?.contestId ?? "").trim().toUpperCase();
  const title = String(body?.title ?? "").trim();
  const type = String(body?.type ?? "").trim().toUpperCase() || "OTHER";
  const startTimeRaw = body?.startTime;

  if (!contestId || !title || !startTimeRaw) {
    return NextResponse.json(
      { error: "contestId, title, startTime are required" },
      { status: 400 }
    );
  }

  const startTime = new Date(startTimeRaw);
  if (Number.isNaN(startTime.getTime())) {
    return NextResponse.json({ error: "Invalid startTime" }, { status: 400 });
  }

  try {
    const contest = await prisma.contest.create({
      data: {
        contest_id: contestId,
        title,
        type,
        start_time: startTime
      }
    });

    return NextResponse.json({
      contestId: contest.contest_id,
      title: contest.title,
      type: contest.type,
      startTime: contest.start_time.toISOString()
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Contest ID already exists" }, { status: 409 });
    }
    console.error("Failed to create contest:", error);
    return NextResponse.json({ error: "Failed to create contest" }, { status: 500 });
  }
}
