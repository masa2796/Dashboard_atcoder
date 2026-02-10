export type StudyStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SOLVED"
  | "LEARNED"
  | "NEEDS_REVIEW";

export type SubmissionResult = "AC" | "WA" | "TLE" | "MLE" | "RE" | "CE" | "UNKNOWN";

export type ProblemCell = {
  problemId: string;
  index: string;
  title: string;
  url: string;
  difficulty?: number;
  submissionResult?: SubmissionResult;
  studyStatus?: StudyStatus;
  tags?: string[];
};

export type ContestRow = {
  contestId: string;
  title: string;
  startTime: string;
  type: string;
  problems: ProblemCell[];
};

export type TableResponse = {
  contests: ContestRow[];
};
