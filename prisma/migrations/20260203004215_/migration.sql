-- CreateTable
CREATE TABLE "Contest" (
    "contest_id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "start_time" DATETIME NOT NULL,
    "type" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Problem" (
    "problem_id" TEXT NOT NULL PRIMARY KEY,
    "contest_id" TEXT NOT NULL,
    "index" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "difficulty" INTEGER,
    CONSTRAINT "Problem_contest_id_fkey" FOREIGN KEY ("contest_id") REFERENCES "Contest" ("contest_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "User" (
    "user_id" TEXT NOT NULL PRIMARY KEY,
    "display_name" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SubmissionSummary" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" TEXT NOT NULL,
    "problem_id" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "last_submitted_at" DATETIME,
    "last_language" TEXT,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "SubmissionSummary_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SubmissionSummary_problem_id_fkey" FOREIGN KEY ("problem_id") REFERENCES "Problem" ("problem_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StudyRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" TEXT NOT NULL,
    "problem_id" TEXT NOT NULL,
    "study_status" TEXT NOT NULL,
    "memo" TEXT NOT NULL DEFAULT '',
    "tags" TEXT NOT NULL DEFAULT '[]',
    "time_spent_min" INTEGER,
    "stuck_reason" TEXT,
    "next_review_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "StudyRecord_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StudyRecord_problem_id_fkey" FOREIGN KEY ("problem_id") REFERENCES "Problem" ("problem_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "SubmissionSummary_user_id_problem_id_key" ON "SubmissionSummary"("user_id", "problem_id");

-- CreateIndex
CREATE UNIQUE INDEX "StudyRecord_user_id_problem_id_key" ON "StudyRecord"("user_id", "problem_id");
