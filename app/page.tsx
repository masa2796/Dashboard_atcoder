"use client";

import { FormEvent, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { TableGrid } from "../components/table-grid";
import { RecordDrawer } from "../components/record-drawer";

export default function Page() {
  const queryClient = useQueryClient();
  const [contestType, setContestType] = useState<string>("ABC");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newContestId, setNewContestId] = useState("");
  const [newContestTitle, setNewContestTitle] = useState("");
  const [newContestType, setNewContestType] = useState("ABC");
  const [newContestStart, setNewContestStart] = useState("");
  const [isSubmittingContest, setIsSubmittingContest] = useState(false);
  const [contestMessage, setContestMessage] = useState<string | null>(null);
  const [contestError, setContestError] = useState<string | null>(null);

  const handleAddContest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setContestMessage(null);
    setContestError(null);

    if (!newContestId.trim() || !newContestTitle.trim() || !newContestStart) {
      setContestError("contestId / タイトル / 開始日時 は必須です。");
      return;
    }

    setIsSubmittingContest(true);
    try {
      const response = await fetch("/api/contest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contestId: newContestId.trim().toUpperCase(),
          title: newContestTitle.trim(),
          type: newContestType.trim().toUpperCase(),
          startTime: new Date(newContestStart).toISOString()
        })
      });

      const payload = await response.json();
      if (!response.ok) {
        setContestError(payload?.error ?? "Contest の追加に失敗しました。");
        return;
      }

      setContestMessage(`${payload.contestId} を追加しました。`);
      setNewContestId("");
      setNewContestTitle("");
      setNewContestStart("");
      setContestType(payload.type ?? newContestType);
      await queryClient.invalidateQueries({ queryKey: ["table"] });
    } catch (error) {
      console.error("Failed to add contest:", error);
      setContestError("Contest の追加中にエラーが発生しました。");
    } finally {
      setIsSubmittingContest(false);
    }
  };

  return (
    <div className="page">
      <h1>AtCoder 学習ダッシュボード (MVP)</h1>
      <form className="contest-form" onSubmit={handleAddContest}>
        <h2>Contest を追加</h2>
        <div className="contest-form-grid">
          <input
            placeholder="contest id (例: ABC400)"
            value={newContestId}
            onChange={(e) => setNewContestId(e.target.value)}
          />
          <input
            placeholder="タイトル"
            value={newContestTitle}
            onChange={(e) => setNewContestTitle(e.target.value)}
          />
          <select value={newContestType} onChange={(e) => setNewContestType(e.target.value)}>
            <option value="ABC">ABC</option>
            <option value="ARC">ARC</option>
            <option value="AGC">AGC</option>
            <option value="AHC">AHC</option>
            <option value="OTHER">OTHER</option>
          </select>
          <input
            type="datetime-local"
            value={newContestStart}
            onChange={(e) => setNewContestStart(e.target.value)}
          />
          <button className="submit-btn" type="submit" disabled={isSubmittingContest}>
            {isSubmittingContest ? "追加中..." : "追加"}
          </button>
        </div>
        {contestMessage ? <p className="message success">{contestMessage}</p> : null}
        {contestError ? <p className="message error">{contestError}</p> : null}
      </form>

      <div className="filters">
        <div className="chips">
          {["ABC", "ARC", "AGC", "AHC", "OTHER"].map((type) => (
            <button
              key={type}
              className={`chip ${contestType === type ? "active" : ""}`}
              onClick={() => setContestType(type)}
            >
              {type}
            </button>
          ))}
        </div>
        <input
          placeholder="contest id / 問題名"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">すべて</option>
          <option value="NEEDS_REVIEW">復習待ちのみ</option>
          <option value="NOT_STARTED">未着手のみ</option>
        </select>
      </div>

      <TableGrid contestType={contestType} search={search} status={status} />

      <RecordDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        problemTitle="ABC300 A - Example"
        contestId="ABC300"
        onSave={(payload) => {
          console.log("save", payload);
          setDrawerOpen(false);
        }}
      />

      <style jsx>{`
        h1 {
          margin: 0 0 16px;
        }
        h2 {
          margin: 0;
          font-size: 16px;
        }
        .contest-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 16px;
          padding: 12px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
        }
        .contest-form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 8px;
          align-items: center;
        }
        .submit-btn {
          background: #2563eb;
          border: 1px solid #2563eb;
          color: #f8fafc;
          border-radius: 10px;
          padding: 10px 12px;
          cursor: pointer;
        }
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .message {
          margin: 0;
          font-size: 13px;
        }
        .message.success {
          color: #047857;
        }
        .message.error {
          color: #b91c1c;
        }
        .filters {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 16px;
        }
        .chips {
          display: flex;
          gap: 8px;
        }
        .chip {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #1e293b;
          padding: 8px 12px;
          border-radius: 20px;
          cursor: pointer;
        }
        .chip.active {
          background: #2563eb;
          border-color: #2563eb;
          color: #f8fafc;
        }
        input,
        select {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 10px 12px;
          color: #0f172a;
          min-width: 180px;
        }
      `}</style>
    </div>
  );
}
