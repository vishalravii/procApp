# Procu — 備品購入申請アプリケーション

社内向け **備品購入申請** のフルスタックプロトタイプです。  
[スキルチェック課題（業務アプリ A）](https://app.notion.com/p/Web-2e7a3b3792838006a66bf171f344532f) の要件を満たします。

要件との対応一覧は [REQUIREMENTS.md](./REQUIREMENTS.md) を参照してください。

---

## 技術スタックと選定理由

| 層 | 採用技術 | 選定理由 |
|----|----------|----------|
| フロント | React 19 + TypeScript + Vite | コンポーネント設計・型安全・高速 HMR |
| スタイル | カスタム CSS（DM Sans / DM Mono） | 課題 UI を一貫したデザインシステムで再現 |
| バック | Node.js 20+ / Express 5 / TypeScript（API 層） | 軽量 REST・採点者が `clone` 後すぐ起動可能 |
| DB | SQLite + Sequelize | 追加インストール不要・スキーマは `sync` + シードで再現 |
| 認証 | JWT（Bearer） | ロールベース API 認可を明示的に実装 |
| テスト | Vitest + Supertest（バックエンド） | ドメインロジック単体 + 実 DB 結合テスト |
| インフラ | Docker Compose（任意） | ローカルと同じ構成をコンテナで再現 |

---

## クイックスタート（採点者向け）

**前提:** Node.js **20 以上**、npm 9 以上

```bash
git clone <リポジトリURL>
cd stateapprovals

# 1. 依存関係
npm run install:all

# 2. 環境変数
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. DB 初期化（初回 / スキーマ変更時）
npm run init-db
# 完全リセット: npm run init-db:force

# 4. API + フロント同時起動
npm run dev
```

| URL | 内容 |
|-----|------|
| http://localhost:5173 | フロント（ログイン画面） |
| http://localhost:5000/health | API ヘルスチェック |

### デモアカウント（`init-db` で投入）

| ロール | メール | パスワード |
|--------|--------|------------|
| 一般社員 | `employee@company.com` | `emp123` |
| 管理者 | `admin@company.com` | `admin123` |

### 動作確認の流れ

1. 社員でログイン →「新規申請」でタイトル・金額を入力 → 一覧に **申請中** で表示
2. ログアウト → 管理者でログイン → 全件一覧 → **承認** または **却下**
3. 再度社員でログイン → ステータスが **承認済み / 却下** に更新されていること

---

## Docker で起動（任意）

Node を入れずに試す場合:

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

- フロント: http://localhost:5173  
- API: http://localhost:5000/health  
- DB は Docker ボリューム `procu-db` に永続化  

停止・ボリューム削除: `npm run docker:down`

---

## テストの実行

```bash
# バックエンド（単体 + Supertest 結合・インメモリ SQLite）— 39 tests
npm test

# フロント（ユーティリティ単体）— Vitest
cd frontend && npm test

# E2E（Playwright — 実ブラウザ + 実 API + SQLite）
npm run test:e2e
# UI モード: npm run test:e2e:ui

# すべて
npm run test:full
```

| 層 | 内容 |
|----|------|
| バックエンド単体 | 承認ルート・バリデーション・状態遷移 |
| バックエンド結合 | Supertest（DB モックなし） |
| フロント単体 | 金額表示・却下理由バリデーション |
| E2E | 申請作成 → 承認 / 却下（理由入力）→ 社員が確認 |

初回 E2E はブラウザと OS 依存ライブラリのインストールが必要です:

```bash
npx playwright install --with-deps chromium
npm run test:e2e
```

（GitHub Actions では `.github/workflows/test.yml` で自動実行されます。）

---

## 深掘りした領域

**設計・ビジネスロジック・テスト** と **UI/UX** の **両方** を同等に深掘りしています。

### A. 設計・ビジネスロジック + テスト（バックエンド）

| モジュール | 内容 |
|------------|------|
| `backend/src/domain/approval.ts` | 金額 **¥100,000 未満 → 1-stage**、**以上 → 3-stage** |
| `backend/src/domain/validation.ts` | 件名必須・1円以上・上限（日本語エラー） |
| `backend/src/domain/status.ts` | `pending` のみ承認/却下可 → **409 InvalidStateError** |
| `backend/tests/` | Vitest + Supertest（39 件、インメモリ SQLite） |

- JWT + `requireRole` による API 認可  
- 社員 `GET` はサーバー側 `userId` フィルタ  

### B. UI/UX・フロントエンド

| 項目 | 内容 |
|------|------|
| デザインシステム | DM Sans / カード・テーブル・モーダル・一括バー |
| 状態の可視化 | `StatusPill`、管理者フィルタ、統計行 |
| **却下理由 UI** | `ReviewActionModal` — 却下時は理由 **必須**（500 文字）、承認は任意コメント |
| 操作導線 | 一覧・詳細・一括操作から同一モーダルで監査可能な記録 |
| ロール切替 | `RoleToggle`（デモ用 JWT 再ログイン） |
| E2E | Playwright で申請〜承認/却下〜理由表示まで検証 |

関連ファイル: `frontend/src/components/ReviewActionModal.tsx`, `frontend/src/utils/reviewNote.ts`, `e2e/procurement.spec.ts`

---

## データモデル

```
Users
  id (UUID PK), email, name, initials, department
  passwordHash, role (employee | admin), isActive

ItemRequests
  id (UUID PK), title, amount (DECIMAL)
  status (pending | approved | rejected)
  requestDate, userId → Users.id
  applicantName, applicantEmail
  category, priority, description
  approvalRoute, approvalNotes, approvedBy, approvedAt
  createdAt, updatedAt (Sequelize timestamps)
```

**関係:** User 1 — N ItemRequest  

**初期データ:** `backend/seed.js`（`npm run init-db` で投入。既存データがある場合はユーザーのみ同期し、申請は空 DB のときのみサンプル 5 件）

---

## API 一覧

ベース URL: `http://localhost:5000`（開発時フロントは Vite プロキシ `/api` → `:5000`）

| Method | Path | 認可 | 説明 |
|--------|------|------|------|
| POST | `/api/auth/login` | 公開 | ログイン → JWT |
| GET | `/api/auth/me` | JWT | プロフィール |
| GET | `/api/auth/users` | 管理者 | ユーザー一覧 |
| GET | `/api/items` | JWT | 申請一覧（社員=自分のみ、管理者=全件） |
| GET | `/api/items/:id` | JWT | 申請詳細 |
| POST | `/api/items` | 社員 | 申請作成 |
| PATCH | `/api/items/:id/approve` | 管理者 | 承認 |
| PATCH | `/api/items/:id/reject` | 管理者 | 却下（`reviewNote` 任意） |

`/api/requests` は `/api/items` と同一ルーターのエイリアスです。

**クエリ（管理者）:** `?status=pending|approved|rejected`、`?requesterId=<UUID>`

---

## プロジェクト構成

```
stateapprovals/
├── README.md
├── REQUIREMENTS.md          # 要件チェックリスト
├── docker-compose.yml
├── package.json             # dev / init-db / test / docker
├── backend/
│   ├── src/
│   │   ├── server.ts        # 起動（本番・開発）
│   │   ├── app.ts           # Express ファクトリ（テスト用）
│   │   ├── domain/          # ビジネスロジック
│   │   ├── routes/requests.ts
│   │   └── serializers/
│   ├── models/              # Sequelize
│   ├── middleware/auth.js
│   ├── routes/auth.js
│   ├── seed.js / initDb.js
│   └── tests/               # Vitest + Supertest
└── frontend/
    └── src/
        ├── pages/           # Login, Employee, Admin
        ├── components/
        ├── hooks/
        ├── services/        # api.js, mappers.ts
        └── domain/approval.ts  # フロント表示用ルール
```

---

## 環境変数

| ファイル | 変数 | 説明 |
|----------|------|------|
| `backend/.env` | `PORT` | API ポート（既定 5000） |
| | `JWT_SECRET` | 署名鍵（本番は必ず変更） |
| | `CORS_ORIGIN` | フロント URL（例 `http://localhost:5173`） |
| | `DB_STORAGE` | SQLite パス（省略時 `backend/database.sqlite`） |
| | `DB_FORCE` / `DB_ALTER` | スキーマ同期モード |
| `frontend/.env` | `VITE_API_BASE_URL` | API ベース（既定 `/api` = プロキシ） |

---

## トラブルシュート

| 症状 | 対処 |
|------|------|
| ログインできない | `npm run init-db`。`backend/.env` の `JWT_SECRET` を確認 |
| 一覧が空 / 承認できない | API が起動しているか（`curl localhost:5000/health`） |
| 古い DB スキーマ | `npm run init-db:force` または `rm backend/database.sqlite` 後に `init-db` |
| CORS エラー | `CORS_ORIGIN=http://localhost:5173` |
| Docker で API に繋がらない | `docker compose logs api`、ヘルスチェック待ち後に web 起動 |

---

## 作業時間（目安）

約 **12〜14 時間**（設計・バックエンドテスト・フロント UI・Docker・README）

## 妥協点 / 今後やりたいこと

- メール通知・多段階承認の実ワークフロー連携は未実装（ルート表示のみ）
- 本番向け refresh token・監査ログエクスポートは未実装
- Docker フロントは開発サーバー構成（本番は `npm run build` + 静的配信を想定）

---

## ライセンス

スキルチェック提出用。
