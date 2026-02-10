"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchTable } from "../lib/api";
import { ContestRow, ProblemCell } from "../lib/types";
import { RecordDrawer, RecordSavePayload } from "./record-drawer";

type Props = {
  contestType?: string;
  search?: string;
  status?: string;
};

function cellColor(cell: ProblemCell): string {
  if (cell.studyStatus === "NEEDS_REVIEW") return "#fbbf24";
  if (cell.submissionResult === "AC") return "#34d399";
  if (cell.submissionResult) return "#fcd34d";
  return "#e2e8f0";
}

export function TableGrid({ contestType, search, status }: Props) {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{
    contestId: string;
    problemId?: string;
    title: string;
    url?: string;
    index: string;
  } | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["table", contestType, search, status],
    queryFn: () =>
      fetchTable({
        type: contestType,
        q: search,
        status
      })
  });

  const saveCell = async (payload: RecordSavePayload) => {
    if (!selectedCell) return;

    let problemId = selectedCell.problemId;
    if (!problemId) {
      const createResponse = await fetch("/api/problem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contestId: selectedCell.contestId,
          index: selectedCell.index,
          title: payload.problemTitle,
          url: payload.problemUrl
        })
      });
      if (!createResponse.ok) {
        const error = await createResponse.json();
        throw new Error(error?.error ?? "Failed to create problem");
      }
      const created = await createResponse.json();
      problemId = created.problemId;
    }

    const recordResponse = await fetch("/api/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problemId,
        studyStatus: payload.status,
        memo: payload.memo,
        tags: payload.tags,
        timeSpentMin: payload.timeSpent,
        nextReviewDate: payload.nextReview || null
      })
    });
    if (!recordResponse.ok) {
      const error = await recordResponse.json();
      throw new Error(error?.error ?? "Failed to save record");
    }
  };

  const contests = data?.contests ?? [];

  const columns = useMemo(
    () => ["Contest", "A", "B", "C", "D", "E", "F", "G", "Ex"],
    []
  );

  if (isLoading) return <div>Loading table…</div>;
  if (error) return <div>Failed to load table.</div>;

  return (
    <div className="table-shell">
      <div className="table-head">
        {columns.map((col) => (
          <div key={col} className="th">
            {col}
          </div>
        ))}
      </div>
      <div className="table-body">
        {contests.map((contest: ContestRow) => (
          <div key={contest.contestId} className="tr">
            <div className="td contest-col">
              <div className="contest-id">{contest.contestId}</div>
              <div className="contest-title">{contest.title}</div>
            </div>
            {columns.slice(1).map((col) => {
              const cell =
                contest.problems.find((p) => p.index.toUpperCase() === col.toUpperCase()) ??
                null;
              if (!cell) {
                return (
                  <div
                    key={col}
                    className="td empty clickable-empty"
                    onClick={() => {
                      setSelectedCell({
                        contestId: contest.contestId,
                        problemId: undefined,
                        title: "",
                        url: "",
                        index: col
                      });
                      setDrawerOpen(true);
                    }}
                  >
                    <div className="empty-label">+</div>
                  </div>
                );
              }
              return (
                <div
                  key={col}
                  className="td cell"
                  style={{ background: cellColor(cell) }}
                  title={cell.title}
                  onClick={() => {
                    setSelectedCell({
                      contestId: contest.contestId,
                      problemId: cell.problemId,
                      title: cell.title,
                      url: cell.url,
                      index: cell.index
                    });
                    setDrawerOpen(true);
                  }}
                >
                  <div className="cell-index">{cell.index}</div>
                  <div className="cell-title">{cell.title}</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <style jsx>{`
        .table-shell {
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          overflow: hidden;
          background: #ffffff;
        }
        .table-head,
        .tr {
          display: grid;
          grid-template-columns: 180px repeat(${columns.length - 1}, 1fr);
          align-items: stretch;
        }
        .table-head {
          position: sticky;
          top: 0;
          z-index: 2;
          background: #f1f5f9;
          border-bottom: 1px solid #cbd5e1;
        }
        .th {
          padding: 10px;
          font-weight: 600;
          text-align: center;
          color: #334155;
          border-right: 1px solid #cbd5e1;
        }
        .table-body {
          max-height: 70vh;
          overflow: auto;
        }
        .tr:nth-child(even) .td {
          background: #f8fafc;
        }
        .td {
          padding: 10px;
          border-right: 1px solid #e2e8f0;
          border-bottom: 1px solid #e2e8f0;
          min-height: 60px;
        }
        .contest-col {
          position: sticky;
          left: 0;
          background: #f8fafc;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .contest-id {
          font-weight: 700;
          color: #0f172a;
        }
        .contest-title {
          color: #64748b;
          font-size: 12px;
        }
        .cell {
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 6px;
          color: #0f172a;
          font-weight: 600;
        }
        .cell-index {
          font-size: 12px;
          opacity: 0.9;
        }
        .cell-title {
          font-size: 12px;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .empty {
          background: #f8fafc;
        }
        .clickable-empty {
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .empty-label {
          font-size: 20px;
          color: #94a3b8;
          line-height: 1;
        }
      `}</style>

      <RecordDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedCell(null);
        }}
        problemTitle={selectedCell ? `${selectedCell.index}. ${selectedCell.title}` : ""}
        problemIndex={selectedCell?.index}
        problemUrl={selectedCell?.url}
        contestId={selectedCell?.contestId}
        problemId={selectedCell?.problemId}
        allowProblemInput={!selectedCell?.problemId}
        onSave={async (payload) => {
          try {
            await saveCell(payload);
            queryClient.invalidateQueries({ queryKey: ["table"] });
            setDrawerOpen(false);
            setSelectedCell(null);
          } catch (error) {
            console.error("Failed to save record:", error);
          }
        }}
      />
    </div>
  );
}
