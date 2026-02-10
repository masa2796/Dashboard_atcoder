"use client";

import { useEffect, useState } from "react";
import { StudyStatus } from "../lib/types";

export type RecordSavePayload = {
  status: StudyStatus;
  memo: string;
  tags: string[];
  timeSpent: number | null;
  nextReview: string;
  problemTitle?: string;
  problemUrl?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  problemTitle?: string;
  problemIndex?: string;
  problemUrl?: string;
  contestId?: string;
  problemId?: string;
  allowProblemInput?: boolean;
  onSave?: (payload: RecordSavePayload) => void;
};

const statusOptions: { value: StudyStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "未着手" },
  { value: "IN_PROGRESS", label: "着手中" },
  { value: "SOLVED", label: "解けた" },
  { value: "LEARNED", label: "解説理解" },
  { value: "NEEDS_REVIEW", label: "要復習" }
];

export function RecordDrawer({
  open,
  onClose,
  problemTitle,
  problemIndex,
  problemUrl,
  contestId,
  problemId,
  allowProblemInput,
  onSave
}: Props) {
  const [status, setStatus] = useState<StudyStatus>("NOT_STARTED");
  const [memo, setMemo] = useState("");
  const [tags, setTags] = useState<string>("");
  const [timeSpent, setTimeSpent] = useState<number | "">("");
  const [nextReview, setNextReview] = useState("");
  const [editableTitle, setEditableTitle] = useState("");
  const [editableUrl, setEditableUrl] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatus("NOT_STARTED");
    setMemo("");
    setTags("");
    setTimeSpent("");
    setNextReview("");
    setEditableTitle(problemTitle ?? "");
    setEditableUrl(problemUrl ?? "");
    setLocalError(null);
  }, [open, problemTitle, problemUrl, problemId]);

  if (!open) return null;

  return (
    <div className="drawer">
      <div className="drawer-header">
        <div>
          <div className="eyebrow">{contestId}</div>
          <h3>{allowProblemInput ? `${problemIndex ?? ""} 問題を追加` : problemTitle}</h3>
        </div>
        <button onClick={onClose}>×</button>
      </div>
      <div className="drawer-body">
        {allowProblemInput ? (
          <>
            <label className="field">
              <span>問題タイトル</span>
              <input
                value={editableTitle}
                onChange={(e) => setEditableTitle(e.target.value)}
                placeholder="問題名を入力"
              />
            </label>
            <label className="field">
              <span>問題URL（任意）</span>
              <input
                value={editableUrl}
                onChange={(e) => setEditableUrl(e.target.value)}
                placeholder="https://atcoder.jp/..."
              />
            </label>
          </>
        ) : null}
        <label className="field">
          <span>学習ステータス</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as StudyStatus)}>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>メモ</span>
          <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={5} />
        </label>

        <label className="field">
          <span>タグ（カンマ区切り）</span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="DP, グラフ" />
        </label>

        <label className="field">
          <span>かかった時間（分）</span>
          <input
            type="number"
            value={timeSpent}
            onChange={(e) => setTimeSpent(e.target.value === "" ? "" : Number(e.target.value))}
            min={0}
          />
        </label>

        <label className="field">
          <span>次回復習日</span>
          <input type="date" value={nextReview} onChange={(e) => setNextReview(e.target.value)} />
        </label>
      </div>
      <div className="drawer-footer">
        {localError ? <p className="error">{localError}</p> : null}
        <div className="footer-actions">
          <button
            className="primary"
            onClick={() => {
              if (allowProblemInput && !editableTitle.trim()) {
                setLocalError("問題タイトルは必須です。");
                return;
              }
              setLocalError(null);
              onSave?.({
                status,
                memo,
                tags: tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
                timeSpent: timeSpent === "" ? null : timeSpent,
                nextReview,
                problemTitle: editableTitle.trim() || undefined,
                problemUrl: editableUrl.trim() || undefined
              });
            }}
          >
            保存
          </button>
          <button onClick={onClose}>閉じる</button>
        </div>
      </div>
      <style jsx>{`
        .drawer {
          position: fixed;
          top: 0;
          right: 0;
          width: 360px;
          height: 100vh;
          background: #ffffff;
          border-left: 1px solid #cbd5e1;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow: -8px 0 24px rgba(15, 23, 42, 0.12);
        }
        .drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .eyebrow {
          font-size: 12px;
          color: #64748b;
        }
        h3 {
          margin: 2px 0 0;
        }
        .drawer-body {
          flex: 1;
          overflow: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          color: #334155;
        }
        input,
        select,
        textarea {
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          color: #0f172a;
          padding: 10px;
        }
        .drawer-footer {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .footer-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }
        .error {
          margin: 0;
          color: #b91c1c;
          font-size: 13px;
        }
        button {
          background: #f1f5f9;
          color: #1e293b;
          border: 1px solid #cbd5e1;
          padding: 10px 14px;
          border-radius: 8px;
          cursor: pointer;
        }
        .primary {
          background: #2563eb;
          border-color: #2563eb;
          color: #f8fafc;
        }
      `}</style>
    </div>
  );
}
