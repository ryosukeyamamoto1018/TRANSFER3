# TRANSFER - アーキテクチャ & 設計方針詳細

**Version**: 1.0.0  
**Last Updated**: 2025年12月26日

## 目次

1. [技術スタック詳細](#技術スタック詳細)
2. [アーキテクチャ設計](#アーキテクチャ設計)
3. [データモデル設計](#データモデル設計)
4. [API設計](#api設計)
5. [AI統合設計](#ai統合設計)
6. [音声入力設計](#音声入力設計)
7. [セキュリティ設計](#セキュリティ設計)
8. [UI/UXポリシー](#uiuxポリシー)
9. [パフォーマンス最適化](#パフォーマンス最適化)
10. [開発ガイドライン](#開発ガイドライン)

---

## 技術スタック詳細

### フロントエンド

| 技術 | バージョン | 用途 | 選定理由 |
|------|----------|------|---------|
| **Next.js** | 16.0.10 | フレームワーク | App Router、SSR/SSG、Vercel最適化、Cursorとの相性◎ |
| **React** | 19.2.0 | UIライブラリ | Server Components、最新機能、エコシステム |
| **TypeScript** | ^5 | 型システム | 型安全性、開発効率、バグ削減 |
| **Tailwind CSS** | ^4.1.9 | スタイリング | カスタマイズ性、Cursorが得意、レスポンシブ |
| **Shadcn/ui** | - | UIコンポーネント | Radix UI ベース、カスタマイズ可能、アクセシビリティ |
| **Lucide React** | ^0.454.0 | アイコン | 軽量、一貫性、Tree-shaking |
| **Zod** | 3.25.76 | バリデーション | TypeScript統合、型安全なバリデーション |
| **React Hook Form** | ^7.60.0 | フォーム管理 | パフォーマンス、バリデーション統合 |

### バックエンド（予定）

| 技術 | 用途 | 選定理由 |
|------|------|---------|
| **Next.js API Routes** | API | フルスタック開発、型共有、デプロイ一体化 |
| **Supabase** | BaaS | PostgreSQL、Auth、Storage統合、Row Level Security |
| **Prisma** | ORM | 型安全、マイグレーション、開発効率 |

### AI・外部サービス

| サービス | 用途 | コスト見積もり |
|---------|------|--------------|
| **OpenAI API (GPT-4o mini)** | AIレポート生成、フィードバック評価 | $50〜$200/月（100名想定） |
| **OpenAI Whisper** | 音声認識（確定処理） | $3/月（100名想定、1人10分発言） |
| **Web Speech API** | 音声認識（リアルタイム表示） | 無料（ブラウザAPI） |

### インフラ

| サービス | プラン | 月額コスト | 用途 |
|---------|-------|----------|------|
| **Vercel** | Hobby → Pro | $0〜$20 | ホスティング、自動デプロイ、Edge Network |
| **Supabase** | Free → Pro | $0〜$25 | DB、Auth、Storage |
| **Cursor Pro** | - | $20 | AI駆動開発環境 |
| **SendGrid** | Free tier | $0〜$15 | メール通知（月100通まで無料） |
| **Sentry** | 開発者無料枠 | $0 | エラー監視 |
| **合計** | - | **$70〜$280/月** | **目標: $100/月以内（初期）** |

---

## アーキテクチャ設計

### システム全体構成

```
                           ┌───────────────────────────────────┐
                           │   Users (Browser)                 │
                           │  - Chrome / Firefox / Safari      │
                           │  - PC / Tablet / Mobile           │
                           └─────────────┬─────────────────────┘
                                         │ HTTPS
                                         ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Vercel Edge Network                          │
│                         (CDN + Global Distribution)                  │
└────────────────────────────┬─────────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Next.js 16 App (Vercel Hosting)                   │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │                      App Router (RSC)                            │ │
│ │  ┌────────────────────┐          ┌─────────────────────────┐    │ │
│ │  │  Pages (RSC)       │          │  Client Components      │    │ │
│ │  │  - dashboard/      │◄────────►│  - 音声入力             │    │ │
│ │  │  - projects/       │          │  - インタラクティブUI   │    │ │
│ │  │  - sessions/       │          │  - フォーム             │    │ │
│ │  └────────────────────┘          └─────────────────────────┘    │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │                   API Routes / Server Actions                    │ │
│ │  - /api/auth/*           - 認証処理                             │ │
│ │  - /api/projects/*       - プロジェクトCRUD                      │ │
│ │  - /api/sessions/*       - セッション管理                        │ │
│ │  - /api/feedback/*       - フィードバック記録                    │ │
│ │  - /api/ai/evaluate/*    - AI評価リクエスト                      │ │
│ │  - /api/voice/transcribe/* - 音声認識                           │ │
│ └──────────────────────────────────────────────────────────────────┘ │
└────────────┬───────────────────────┬───────────────┬─────────────────┘
             │                       │               │
             ▼                       ▼               ▼
    ┌────────────────┐     ┌──────────────────┐  ┌─────────────────┐
    │   Supabase     │     │   OpenAI API     │  │  External       │
    │  ┌──────────┐  │     │  ┌────────────┐  │  │  Services       │
    │  │PostgreSQL│  │     │  │ GPT-4o     │  │  │  - SendGrid     │
    │  │  (DB)    │  │     │  │ mini       │  │  │  - Sentry       │
    │  └──────────┘  │     │  └────────────┘  │  └─────────────────┘
    │  ┌──────────┐  │     │  ┌────────────┐  │
    │  │  Auth    │  │     │  │  Whisper   │  │
    │  └──────────┘  │     │  │  API       │  │
    │  ┌──────────┐  │     │  └────────────┘  │
    │  │ Storage  │  │     │                   │
    │  └──────────┘  │     └───────────────────┘
    └────────────────┘
```

### アプリケーション層設計

#### 1. Presentation Layer (フロントエンド)

**React Server Components (RSC) 優先**

- **Server Components**: データフェッチ、初期レンダリング
- **Client Components**: インタラクション、状態管理、Web API使用

```typescript
// app/dashboard/projects/page.tsx (Server Component)
export default async function ProjectsPage() {
  const projects = await getProjects(); // Server-side fetch
  return <ProjectList projects={projects} />;
}

// components/projects/project-list.tsx (Client Component)
"use client"
export function ProjectList({ projects }) {
  const [filter, setFilter] = useState("");
  // クライアント側インタラクション
}
```

#### 2. API Layer

**Next.js API Routes + Server Actions**

- `/api/*`: REST API エンドポイント
- Server Actions: フォーム送信、ミューテーション

```typescript
// app/api/projects/route.ts
export async function GET(request: Request) {
  const projects = await db.project.findMany();
  return Response.json(projects);
}

// Server Action例
export async function createProject(formData: FormData) {
  "use server"
  const data = await db.project.create({ data: {...} });
  revalidatePath("/dashboard/projects");
  return data;
}
```

#### 3. Business Logic Layer

**lib/ 配下に配置**

```
lib/
├── db/
│   ├── projects.ts      # プロジェクト関連ロジック
│   ├── sessions.ts      # セッション関連ロジック
│   └── feedback.ts      # フィードバック関連ロジック
├── ai/
│   ├── evaluate.ts      # AI評価ロジック
│   └── transcribe.ts    # 音声認識ロジック
├── auth/
│   └── session.ts       # 認証ロジック
└── utils.ts             # 共通ユーティリティ
```

#### 4. Data Access Layer

**Prisma ORM**

```typescript
// lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const db = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```

---

## データモデル設計

### ER図（概念レベル）

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│   User      │1     *│   Project    │1     *│  Practice   │
│             │◄──────│              │◄──────│  Record     │
│ - id        │       │ - id         │       │ - id        │
│ - email     │       │ - userId     │       │ - projectId │
│ - name      │       │ - title      │       │ - sessionDate│
│ - role      │       │ - genre      │       │ - content   │
│ - companyId │       │ - status     │       └─────────────┘
└─────────────┘       │ - visibility │
      │               │ - background │
      │               │ - problem    │
      │               │ - solution   │
      │1              └──────────────┘
      │                      │1
      │                      │
      │                     *│
      │               ┌──────────────┐
      │               │  Comment     │
      │              *│              │
      └───────────────│ - id         │
                      │ - userId     │
                      │ - projectId  │
                      │ - content    │
                      │ - isFeedback │
                      │ - parentId   │
                      └──────────────┘

┌──────────────┐      ┌──────────────┐       ┌─────────────┐
│   Session    │1    *│  Feedback    │      *│  AIReport   │
│              │◄─────│              │◄──────│             │
│ - id         │      │ - id         │       │ - id        │
│ - date       │      │ - sessionId  │       │ - feedbackId│
│ - type       │      │ - userId     │       │ - scores    │
│ - status     │      │ - projectId  │       │ - insights  │
└──────────────┘      │ - content    │       │ - suggestions│
                      └──────────────┘       └─────────────┘

┌──────────────┐
│  Company     │
│              │
│ - id         │
│ - name       │
│ - code       │
└──────────────┘
```

### 主要テーブル設計（Prisma Schema）

#### User（ユーザー）

```prisma
model User {
  id          String   @id @default(uuid())
  email       String   @unique
  password    String   // ハッシュ化
  name        String
  nameKana    String
  companyId   String
  company     Company  @relation(fields: [companyId], references: [id])
  role        Role     @default(USER)
  
  photoUrl    String?
  department  String?
  
  projects    Project[]
  comments    Comment[]
  feedbacks   Feedback[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([companyId])
  @@index([email])
}

enum Role {
  USER      // 実践者
  HR        // 人事
  ADMIN     // 管理者
}
```

#### Company（企業）

```prisma
model Company {
  id          String   @id @default(uuid())
  name        String
  code        String   @unique  // 招待コード
  
  users       User[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([code])
}
```

#### Project（マイプロジェクト）

```prisma
model Project {
  id              String   @id @default(uuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  
  title           String
  genre           String
  status          ProjectStatus @default(IN_PROGRESS)
  visibility      Visibility    @default(PUBLIC)
  
  background      String   @db.Text
  problemAnalysis String   @db.Text
  solution        String   @db.Text
  monthlyGoal     String   @db.Text
  
  loTags          String[]  // LO ID配列
  
  isCompleted     Boolean  @default(false)
  completedAt     DateTime?
  
  practiceRecords PracticeRecord[]
  comments        Comment[]
  history         ProjectHistory[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([userId])
  @@index([status])
  @@index([visibility])
  @@index([genre])
}

enum ProjectStatus {
  IN_PROGRESS
  COMPLETED
}

enum Visibility {
  PUBLIC
  PRIVATE
}
```

#### PracticeRecord（実践記録）

```prisma
model PracticeRecord {
  id              String   @id @default(uuid())
  projectId       String
  project         Project  @relation(fields: [projectId], references: [id])
  userId          String
  
  sessionDate     DateTime
  
  // セッション前（実践記録）
  whatDidYouDo    String   @db.Text
  whatDidYouLearn String   @db.Text
  whatToConsider  String   @db.Text
  
  // セッション後（振り返り）
  updatedProblem  String?  @db.Text
  updatedSolution String?  @db.Text
  nextMonthGoal   String?  @db.Text
  sessionInsights String?  @db.Text
  feedbackComments String? @db.Text
  
  isCompleted     Boolean  @default(false)
  hasSessionReport Boolean @default(false)
  
  feedbacks       Feedback[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([projectId])
  @@index([userId])
  @@index([sessionDate])
}
```

#### Feedback（フィードバック - セッション中）

```prisma
model Feedback {
  id              String   @id @default(uuid())
  practiceRecordId String
  practiceRecord  PracticeRecord @relation(fields: [practiceRecordId], references: [id])
  
  sessionId       String?
  feedbackerId    String
  feedbacker      User     @relation(fields: [feedbackerId], references: [id])
  
  content         String   @db.Text
  
  aiReport        AIReport?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([practiceRecordId])
  @@index([feedbackerId])
  @@index([sessionId])
}
```

#### Comment（掲示板コメント）

```prisma
model Comment {
  id              String   @id @default(uuid())
  projectId       String
  project         Project  @relation(fields: [projectId], references: [id])
  
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  
  content         String   @db.Text
  isFeedback      Boolean  @default(false)  // 貢献度カウント対象
  
  parentId        String?
  parent          Comment? @relation("CommentReplies", fields: [parentId], references: [id])
  replies         Comment[] @relation("CommentReplies")
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([projectId])
  @@index([userId])
  @@index([parentId])
}
```

#### AIReport（AI評価レポート）

```prisma
model AIReport {
  id              String   @id @default(uuid())
  feedbackId      String   @unique
  feedback        Feedback @relation(fields: [feedbackId], references: [id])
  
  // 4観点×4レベル評価
  loExpansionScore       Int  // 1-4: LO観点の広げ
  uncertaintyAwarenessScore Int  // 1-4: 不確実性と仮説の自覚
  feasibilityScore       Int  // 1-4: 実践可能性の設計
  assertivenessnScore    Int  // 1-4: アサーティブな伝え方
  
  totalScore      Float    // 平均スコア
  
  // 詳細コメント（JSON）
  detailedInsights Json    // 各観点の裏付け、改善提案
  
  // 公開範囲
  visibility      ReportVisibility @default(FULL_TO_OWNER)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([feedbackId])
}

enum ReportVisibility {
  FULL_TO_OWNER      // フルレポートは本人のみ
  QUALITATIVE_PUBLIC // 定性コメントは全員閲覧可
}
```

#### Session（セッション）

```prisma
model Session {
  id          String   @id @default(uuid())
  date        DateTime
  time        String
  type        SessionType
  status      SessionStatus @default(UPCOMING)
  
  zoomUrl     String
  participants Int      @default(0)
  
  feedbacks   Feedback[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([date])
  @@index([status])
}

enum SessionType {
  PLANNING
  PRACTICE
}

enum SessionStatus {
  UPCOMING
  COMPLETED
}
```

---

## API設計

### RESTful API エンドポイント（予定）

#### 認証

```
POST   /api/auth/register       # 新規登録
POST   /api/auth/login          # ログイン
POST   /api/auth/logout         # ログアウト
GET    /api/auth/me             # 現在のユーザー情報取得
```

#### プロジェクト

```
GET    /api/projects            # プロジェクト一覧取得
POST   /api/projects            # プロジェクト作成
GET    /api/projects/:id        # プロジェクト詳細取得
PUT    /api/projects/:id        # プロジェクト更新
DELETE /api/projects/:id        # プロジェクト削除

GET    /api/projects/:id/history # 変更履歴取得
```

#### 実践記録

```
GET    /api/projects/:id/practices        # 実践記録一覧
POST   /api/projects/:id/practices        # 実践記録作成
GET    /api/practices/:id                 # 実践記録詳細
PUT    /api/practices/:id                 # 実践記録更新
```

#### フィードバック（セッション中）

```
POST   /api/practices/:id/feedbacks       # フィードバック作成
GET    /api/practices/:id/feedbacks       # フィードバック一覧
PUT    /api/feedbacks/:id                 # フィードバック更新
```

#### コメント（掲示板）

```
GET    /api/projects/:id/comments         # コメント一覧
POST   /api/projects/:id/comments         # コメント投稿
PUT    /api/comments/:id                  # コメント更新
DELETE /api/comments/:id                  # コメント削除
```

#### AI評価

```
POST   /api/ai/evaluate                   # AI評価リクエスト
GET    /api/ai/reports/:feedbackId        # AIレポート取得
```

#### 音声認識

```
POST   /api/voice/transcribe              # 音声をテキストに変換
```

#### セッション

```
GET    /api/sessions                      # セッション一覧
GET    /api/sessions/:id                  # セッション詳細
POST   /api/sessions/:id/attendance       # 出欠登録
```

#### 人事管理

```
GET    /api/hr/dashboard                  # 人事ダッシュボードデータ
GET    /api/hr/users                      # ユーザー一覧（集計データ）
GET    /api/hr/export                     # レポートエクスポート
```

### API レスポンス形式

#### 成功レスポンス

```json
{
  "success": true,
  "data": { ... },
  "message": "操作が成功しました"
}
```

#### エラーレスポンス

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力値が不正です",
    "details": [
      {
        "field": "title",
        "message": "タイトルは必須です"
      }
    ]
  }
}
```

---

## AI統合設計

### AI評価フロー

```
1. セッション後、バックグラウンドで自動実行

2. データ収集
   - 発表者の実践記録（前提、課題、打ち手、実践内容、気づき）
   - フィードバック提供者のフィードバック内容

3. OpenAI API（GPT-4o mini）にリクエスト
   - プロンプト: 4観点×4レベル評価基準（ルーブリック）
   - 期待するレスポンス: JSON形式（スコア + 詳細コメント）

4. レポート生成
   - 各観点のスコア（Lv1〜Lv4）
   - 評価の裏付け
   - 次のレベルに進むための具体的な示唆

5. データベースに保存（AIReportテーブル）

6. 通知送信（メール・アプリ内通知）
```

### プロンプト設計（概要）

```typescript
const evaluationPrompt = `
あなたはリーダーシップフィードバックの評価専門家です。

【発表者の実践記録】
背景: ${practiceRecord.background}
課題: ${practiceRecord.problem}
打ち手: ${practiceRecord.solution}
実践内容: ${practiceRecord.whatDidYouDo}
気づき: ${practiceRecord.whatDidYouLearn}

【フィードバック提供者のフィードバック】
${feedback.content}

【評価基準（4観点×4レベル）】
1. LO観点の広げ（Lv1: 単一視点 〜 Lv4: 多角的視点）
2. 不確実性と仮説の自覚（Lv1: 断定的 〜 Lv4: 仮説明示）
3. 実践可能性の設計（Lv1: 抽象的 〜 Lv4: 具体的アクション）
4. アサーティブな伝え方（Lv1: 批判的 〜 Lv4: 建設的）

【期待する出力形式】
{
  "loExpansionScore": 1-4,
  "loExpansionReason": "評価の裏付け",
  "loExpansionNextStep": "次のレベルに進むための示唆",
  "loExpansionExample": "具体例",
  ...（他の観点も同様）
  "totalScore": 平均スコア
}

以上の内容を評価し、JSON形式で回答してください。
`;
```

### コスト最適化

- **プロンプトの簡潔化**: 不要な説明を削減
- **キャッシュ活用**: 評価基準部分をキャッシュ
- **バッチ処理**: セッション後にまとめて処理
- **トークン使用量監視**: Vercel Analyticsで監視

**目標**: 1レポート生成あたり$0.15〜0.30以内

---

## 音声入力設計

### ハイブリッド方式

**Web Speech API（リアルタイム表示） + OpenAI Whisper API（確定処理）**

### 実装フロー

```
1. ユーザーが「音声入力開始」ボタンをクリック

2. Web Speech APIで録音開始
   - ブラウザのgetUserMedia()でマイク取得
   - リアルタイムで文字起こし（interim結果）
   - 画面にリアルタイム表示

3. 同時にローカルで音声をバッファリング
   - MediaRecorderで音声データを保存（一時的）
   - 音声データは保存せず、メモリに保持のみ

4. ユーザーが「確定」ボタンをクリック

5. バッファリングした音声データをサーバーに送信

6. サーバー側でWhisper APIに転送
   - モデル: gpt-4o-mini-transcribe
   - 言語: ja-JP

7. Whisper APIから確定テキスト取得

8. Web Speech APIの仮表示を確定テキストで置換

9. ユーザーが手動編集可能
   - フィラー語（"えーっと"等）の削除・保持を選択
   - 誤認識の修正

10. 「保存」ボタンでデータベースに保存
```

### コスト見積もり

```
Whisper API: $0.003 / minute (gpt-4o-mini-transcribe)

1人が1回のセッションで10分発言
→ $0.03/人/セッション

月1回セッション × 100名
→ $3/月（非常に低コスト）
```

### エラーハンドリング

| エラー | 対応 |
|--------|------|
| マイクアクセス拒否 | 「マイクの使用を許可してください」案内、ブラウザ設定リンク |
| Zoomがマイク占有 | 「Zoomをブラウザ版に切り替えてください」案内 |
| 音声認識失敗 | 「もう一度お試しください」表示、手入力への切替促し |
| ネットワークエラー | Web Speech APIの仮表示をそのまま使用（品質は劣る） |

### セキュリティ

- **音声データは保存しない**: テキスト化後は即時削除
- **HTTPS通信必須**: 音声データ送信時は暗号化
- **APIキー管理**: サーバー側で管理（クライアント露出なし）

---

## セキュリティ設計

### 認証・認可

#### 認証方式

- **メールアドレス + パスワード**
- **企業コード招待制**: 不正登録防止
- **JWT管理**: アクセストークン（15分有効） + リフレッシュトークン

#### パスワードポリシー

- 8文字以上
- 英数字・記号含む
- ハッシュ化: bcrypt（Supabase Auth標準）

#### ロールベースアクセス制御（RBAC）

| ロール | 権限 |
|--------|------|
| **USER** | 自分のプロジェクト・実践記録の作成・編集、同企業内プロジェクトの閲覧・コメント |
| **HR** | 企業内全データの閲覧（匿名化）、集計データのエクスポート |
| **ADMIN** | 全データの管理、企業・ユーザーの作成・削除 |

### データ保護

#### 暗号化

| 対象 | 方式 |
|------|------|
| 通信 | HTTPS (TLS 1.2以上) |
| DB内個人情報 | AES-256暗号化 |
| パスワード | bcrypt ハッシュ化 |

#### PII最小化

- 氏名・所属は必須最小限のみ収集
- 表示時はマスキング（人事管理画面）
- 音声データは保存しない（テキストのみ）

#### データ保持期間

| データ種別 | 保持期間 |
|-----------|---------|
| 実践記録・フィードバック | 1年間 → アーカイブ化 |
| 退職者データ | 30日後匿名化 → 90日後完全削除 |
| 監査ログ | 1〜3年間 |

### 脆弱性対策

| 脅威 | 対策 |
|------|------|
| CSRF攻撃 | CSRFトークン検証（Next.js標準） |
| XSS攻撃 | 入力値サニタイゼーション、出力エスケープ |
| SQLインジェクション | Prisma ORM（パラメータ化クエリ） |
| 不正ログイン | ログイン試行回数制限（5回/15分） |

### 監査ログ

| 項目 | 記録内容 | 保存期間 |
|------|---------|---------|
| ユーザー操作ログ | ログイン/ログアウト、CRUD操作 | 1年間 |
| 管理者操作ログ | 管理画面アクセス、データエクスポート | 3年間 |
| エラーログ | システムエラー、API失敗 | 1年間 |

---

## UI/UXポリシー

### デザインコンセプト

**「Unframe Growth - 思考をほどき、成長を更新し続ける」**

### デザイン原則

1. **シンプル・ミニマル**: 複雑な情報を整理して提示
2. **レスポンシブ**: PC / タブレット / スマホに対応
3. **アクセシビリティ**: WCAG 2.1 AA準拠
4. **一貫性**: Shadcn/ui コンポーネントで統一

### カラーパレット

| 用途 | 色 |
|------|---|
| Primary | Blue系（信頼感） |
| Secondary | Indigo系（知性） |
| Success | Green系（成長） |
| Warning | Amber系（注意） |
| Danger | Red系（エラー） |
| Neutral | Gray系（背景・テキスト） |

### タイポグラフィ

- **フォント**: システムフォント（Noto Sans JP fallback）
- **見出し**: 太字、大きめ
- **本文**: 読みやすい行間（1.6〜1.8）

### コンポーネント設計

#### カード型UI

- プロジェクト一覧: グリッドレイアウト（PC: 3カラム、タブレット: 2カラム、スマホ: 1カラム）
- ホバー効果: 影の強調
- クリック可能性: カーソル変化

#### フォーム

- ラベル明示
- エラーメッセージはリアルタイム表示
- 送信ボタンは視覚的に強調

#### モバイルファースト

- タッチ操作: ボタンサイズ44px×44px以上
- スワイプ・ピンチ: 適切なハンドリング

---

## パフォーマンス最適化

### Next.js最適化

| 手法 | 説明 |
|------|------|
| **App Router** | React Server Components で初期レンダリング高速化 |
| **Static Generation** | 静的ページは事前生成 |
| **Incremental Static Regeneration** | 動的ページも部分的にキャッシュ |
| **Image Optimization** | next/image で自動最適化（WebP、遅延読み込み） |
| **Code Splitting** | 動的インポートで必要なコードのみ読み込み |

### 目標値

| 指標 | 目標 |
|------|------|
| **画面表示速度** | 主要画面3秒以内 |
| **API レスポンス** | 通常1秒以内 |
| **AI処理** | 10分以内（非同期） |
| **音声入力確定** | 3秒以内 |
| **同時接続数** | 初期30名、最大100名 |

### データベース最適化

- **インデックス**: 頻繁に検索されるカラムにインデックス設定
- **接続プール**: Supabase接続プール機能
- **クエリ最適化**: N+1問題の回避、JOIN最適化

---

## 開発ガイドライン

### コーディング規約

#### TypeScript

```typescript
// ✅ Good: interfaceをtypeより優先
interface User {
  id: string;
  name: string;
}

// ❌ Bad: enumは使わず、mapを使用
// enum Role { USER, HR, ADMIN }
const RoleMap = {
  USER: 'user',
  HR: 'hr',
  ADMIN: 'admin',
} as const;
```

#### React

```typescript
// ✅ Good: 純粋関数には"function"キーワード
export function MyComponent() {
  return <div>...</div>;
}

// ✅ Good: 名前付きエクスポート優先
export function Button() { ... }

// ❌ Bad: デフォルトエクスポートは避ける
// export default function Button() { ... }
```

#### 命名規則

| 対象 | 規則 | 例 |
|------|------|---|
| ディレクトリ | ダッシュ付き小文字 | `auth-wizard` |
| コンポーネント | PascalCase | `ProjectList` |
| 関数 | camelCase | `getProjectById` |
| 定数 | UPPER_SNAKE_CASE | `MAX_FILE_SIZE` |
| 変数 | camelCase | `isLoading` |

### ディレクトリ構造

```
src/
├── app/                    # App Router
│   ├── (auth)/             # 認証グループ
│   │   ├── login/
│   │   └── register/
│   └── (dashboard)/        # ダッシュボードグループ
│       ├── dashboard/
│       ├── projects/
│       └── sessions/
├── components/             # コンポーネント
│   ├── ui/                 # Shadcn/ui
│   ├── auth/
│   ├── projects/
│   └── sessions/
├── lib/                    # ビジネスロジック
│   ├── db/
│   ├── ai/
│   └── auth/
├── hooks/                  # カスタムフック
└── types/                  # 型定義
```

### テスト戦略

| テスト種別 | ツール | カバレッジ目標 |
|-----------|-------|--------------|
| ユニットテスト | Jest + React Testing Library | 80%以上 |
| E2Eテスト | Playwright | 主要シナリオ |
| 型チェック | TypeScript | 100% |
| Linting | ESLint + Prettier | 100% |

### CI/CD

```
GitHub Actions

┌─────────────────────┐
│  PR作成             │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  自動テスト実行     │
│  - Lint             │
│  - 型チェック       │
│  - ユニットテスト   │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  レビュー           │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  マージ             │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Vercelに自動デプロイ│
└─────────────────────┘
```

### モニタリング

| ツール | 用途 |
|--------|------|
| **Vercel Analytics** | パフォーマンス監視（Core Web Vitals） |
| **Sentry** | エラー監視、スタックトレース |
| **Supabase Dashboard** | DB負荷、クエリ性能 |
| **OpenAI Usage Dashboard** | API使用量、コスト監視 |

---

## 付録

### 用語集

| 用語 | 説明 |
|------|------|
| **LO (Learning Outcome)** | 学習成果。Managing Complexityで学ぶ18のリーダーシップスキル |
| **定着** | 学んだことを現場で継続的に使い、他者に応用できる状態 |
| **フィードバック品質スコア** | 4観点×4レベル（LO観点の広げ、不確実性と仮説の自覚、実践可能性の設計、アサーティブな伝え方） |
| **定着レベル** | 5段階ルーブリック（Lv1: 未定着 〜 Lv5: 教導・展開） |
| **ピアフィードバック** | 同じ受講者同士で行うフィードバック |
| **マイプロジェクト** | 3〜6ヶ月で取り組む中長期的な現場課題 |

### 参考資料

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Shadcn/ui Documentation](https://ui.shadcn.com/)
- [Vercel Documentation](https://vercel.com/docs)

---

**© 2025 Hue-ish / TRANSFER Project. All rights reserved.**

