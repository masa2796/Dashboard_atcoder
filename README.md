# AtCoder Study Dashboard (MVP)

AtCoder のコンテスト/問題ごとの学習進捗を管理するためのダッシュボードです。  
コンテスト追加、問題追加（A〜Ex の空セルから追加）、学習記録の保存に対応しています。

## 主な機能

- Contest 一覧表示（タイプ・検索・ステータスでフィルタ）
- Contest の追加
- テーブルセルクリックで学習記録を登録/更新
- 空セル（A〜Ex）クリックで問題を新規作成して記録保存
- StudyRecord の削除（`DELETE /api/record/[problemId]`）

## 技術スタック

- Next.js 14 (App Router)
- React 18
- TypeScript
- Prisma
- SQLite（デフォルト）
- TanStack Query

## セットアップ

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

## 開発サーバー起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開いてください。

## スクリプト

- `npm run dev`: 開発サーバー起動
- `npm run build`: 本番ビルド
- `npm run start`: 本番サーバー起動
- `npm run lint`: ESLint 実行
- `npm run prisma:generate`: Prisma Client 生成
- `npm run prisma:migrate`: Prisma マイグレーション実行
- `npm run seed`: サンプルデータ投入

## 環境変数

`.env.example`:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="replace-with-random-32-characters"
NEXTAUTH_URL="http://localhost:3000"
```

## API エンドポイント

### `GET /api/table`

コンテスト/問題テーブルを取得します。

主なクエリ:

- `type` (例: `ABC`, `ARC`, `AGC`, `AHC`, `OTHER`)
- `q` (contest id / タイトル検索)
- `status` (`NEEDS_REVIEW` / `NOT_STARTED`)
- `limit` (デフォルト 50)
- `userId` (未指定時 `demo`)

### `POST /api/contest`

Contest を作成します。

```json
{
  "contestId": "ABC400",
  "title": "AtCoder Beginner Contest 400",
  "type": "ABC",
  "startTime": "2026-02-10T12:00:00.000Z"
}
```

### `POST /api/problem`

Problem を作成/更新（upsert）します。

```json
{
  "contestId": "ABC400",
  "index": "A",
  "title": "Sample Problem",
  "url": "https://atcoder.jp/contests/abc400/tasks/abc400_a"
}
```

`url` 未指定時は AtCoder 形式の URL を自動生成します。

### `POST /api/record`

学習記録（StudyRecord）を upsert します。

```json
{
  "userId": "demo",
  "problemId": "ABC400_A",
  "studyStatus": "IN_PROGRESS",
  "memo": "メモ",
  "tags": ["dp"],
  "timeSpentMin": 15,
  "nextReviewDate": null
}
```

### `DELETE /api/record/[problemId]`

指定問題の `demo` ユーザーの StudyRecord を削除します。

## ディレクトリ構成（主要部分）

```text
app/
  api/
    contest/route.ts
    problem/route.ts
    record/route.ts
    record/[problemId]/route.ts
    table/route.ts
  page.tsx
components/
  table-grid.tsx
  record-drawer.tsx
lib/
  db.ts
  api.ts
  types.ts
prisma/
  schema.prisma
scripts/
  seed.ts
```

## メモ

- 現在ユーザースコープは簡略化され、未指定時 `demo` を利用します。
- SQLite を利用しているため、`DATABASE_URL` を変更すれば他DBへ移行可能です（Prisma 設定変更は必要）。
