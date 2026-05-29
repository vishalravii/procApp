# 課題要件チェックリスト

[スキルチェック課題 - Webアプリケーション（業務アプリ A）](https://app.notion.com/p/Web-2e7a3b3792838006a66bf171f344532f)

## 基本要件

| 要件 | 状態 | 実装 |
|------|------|------|
| 一般社員: 申請作成（タイトル + 金額） | ✅ | `POST /api/items` + 新規申請モーダル |
| 一般社員: 自分の申請一覧のみ | ✅ | API `userId` フィルタ + フロント表示 |
| 管理者: 全社員の申請一覧 | ✅ | `GET /api/items`（管理者は全件） |
| 管理者: 承認 / 却下 | ✅ | `PATCH /api/items/:id/approve` / `reject` |
| データ: タイトル・金額・申請日・ステータス・申請者 | ✅ | DB + API シリアライザ + UI |
| ロール切替 | ✅ | JWT ログイン + 管理者画面のデモロール切替 |

## 深掘り（設計・ビジネスロジック + テスト + UI/UX）

| 項目 | 状態 | 実装 |
|------|------|------|
| 金額別承認ルート（1段階 / 3段階） | ✅ | `backend/src/domain/approval.ts` |
| バリデーション（日本語メッセージ） | ✅ | `backend/src/domain/validation.ts` |
| 状態遷移・409 InvalidStateError | ✅ | `backend/src/domain/status.ts` |
| API 認可（JWT + requireRole） | ✅ | `backend/middleware/auth.js` |
| バックエンド単体・結合テスト | ✅ | `backend/tests/`（39 件） |
| 却下理由 UI（必須入力・詳細表示） | ✅ | `ReviewActionModal.tsx` |
| UI 状態可視化・一括操作 | ✅ | `AdminTable`, `BulkActionBar`, `StatusPill` |
| Playwright E2E | ✅ | `e2e/procurement.spec.ts` |

## 環境再現性

| 項目 | 状態 | 実装 |
|------|------|------|
| README セットアップ手順 | ✅ | ルート `README.md` |
| `.env.example` | ✅ | ルート / `backend` / `frontend` |
| DB スキーマ再現 | ✅ | Sequelize `sync` + `init-db` |
| 初期データ（1コマンド） | ✅ | `npm run init-db` → `seed.js` |
| Docker 起動 | ✅ | `docker compose up --build` |
