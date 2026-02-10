import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean up existing data
  await prisma.submissionSummary.deleteMany();
  await prisma.studyRecord.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.contest.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const user = await prisma.user.create({
    data: {
      user_id: "demo",
      display_name: "Demo User"
    }
  });

  // Create sample contests
  const contests = await Promise.all([
    prisma.contest.create({
      data: {
        contest_id: "ABC300",
        title: "AtCoder Beginner Contest 300",
        start_time: new Date("2023-06-03T21:00:00Z"),
        type: "ABC"
      }
    }),
    prisma.contest.create({
      data: {
        contest_id: "ABC299",
        title: "AtCoder Beginner Contest 299",
        start_time: new Date("2023-05-27T21:00:00Z"),
        type: "ABC"
      }
    }),
    prisma.contest.create({
      data: {
        contest_id: "ARC155",
        title: "AtCoder Regular Contest 155",
        start_time: new Date("2023-05-20T21:00:00Z"),
        type: "ARC"
      }
    })
  ]);

  // Create problems for ABC300
  const problems = await Promise.all([
    prisma.problem.create({
      data: {
        problem_id: "ABC300_A",
        contest_id: "ABC300",
        index: "A",
        title: "Confusing Atrophy",
        url: "https://atcoder.jp/contests/abc300/tasks/abc300_a",
        difficulty: 100
      }
    }),
    prisma.problem.create({
      data: {
        problem_id: "ABC300_B",
        contest_id: "ABC300",
        index: "B",
        title: "Shorter Lines",
        url: "https://atcoder.jp/contests/abc300/tasks/abc300_b",
        difficulty: 300
      }
    }),
    prisma.problem.create({
      data: {
        problem_id: "ABC300_C",
        contest_id: "ABC300",
        index: "C",
        title: "Cross",
        url: "https://atcoder.jp/contests/abc300/tasks/abc300_c",
        difficulty: 500
      }
    }),
    prisma.problem.create({
      data: {
        problem_id: "ABC299_A",
        contest_id: "ABC299",
        index: "A",
        title: "Swap Odd and Even",
        url: "https://atcoder.jp/contests/abc299/tasks/abc299_a",
        difficulty: 100
      }
    }),
    prisma.problem.create({
      data: {
        problem_id: "ABC299_B",
        contest_id: "ABC299",
        index: "B",
        title: "Bouquet",
        url: "https://atcoder.jp/contests/abc299/tasks/abc299_b",
        difficulty: 300
      }
    }),
    prisma.problem.create({
      data: {
        problem_id: "ARC155_A",
        contest_id: "ARC155",
        index: "A",
        title: "Example",
        url: "https://atcoder.jp/contests/arc155/tasks/arc155_a",
        difficulty: 500
      }
    })
  ]);

  // Create study records
  await prisma.studyRecord.create({
    data: {
      user_id: "demo",
      problem_id: "ABC300_A",
      study_status: "SOLVED",
      memo: "Easy problem, solved in 5 minutes",
      tags: JSON.stringify(["easy", "implementation"]),
      time_spent_min: 5
    }
  });

  await prisma.studyRecord.create({
    data: {
      user_id: "demo",
      problem_id: "ABC300_B",
      study_status: "NEEDS_REVIEW",
      memo: "Need to review this problem",
      tags: JSON.stringify(["medium", "greedy"]),
      time_spent_min: 30
    }
  });

  await prisma.studyRecord.create({
    data: {
      user_id: "demo",
      problem_id: "ABC299_A",
      study_status: "IN_PROGRESS",
      memo: "Currently working on this",
      tags: JSON.stringify(["easy"]),
      time_spent_min: 10
    }
  });

  // Create submission records
  await prisma.submissionSummary.create({
    data: {
      user_id: "demo",
      problem_id: "ABC300_A",
      result: "AC",
      last_submitted_at: new Date("2023-06-03T21:30:00Z"),
      last_language: "C++"
    }
  });

  await prisma.submissionSummary.create({
    data: {
      user_id: "demo",
      problem_id: "ABC300_B",
      result: "WA",
      last_submitted_at: new Date("2023-06-03T22:00:00Z"),
      last_language: "C++"
    }
  });

  console.log("✅ Seed data created successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
