# プロジェクト管理機能 - 実装方針・技術詳細

**作成日**: 2025年12月31日  
**最終更新**: 2025年12月31日  
**ステータス**: 設計中

---

## 📋 目次

1. [技術スタック](#技術スタック)
2. [API設計](#api設計)
3. [データベース設計](#データベース設計)
4. [UI/UXガイドライン](#uiuxガイドライン)
5. [パフォーマンス要件](#パフォーマンス要件)
6. [エラーハンドリング](#エラーハンドリング)

---

## 技術スタック

### フロントエンド

| 技術 | 用途 | 備考 |
|------|------|------|
| **Next.js 16 (App Router)** | フレームワーク | React Server Components優先 |
| **TypeScript** | 型システム | 型安全性、開発効率 |
| **Tailwind CSS** | スタイリング | レスポンシブ対応 |
| **Shadcn/ui** | UIコンポーネント | カード、フォーム、ダイアログ |
| **React Hook Form** | フォーム管理 | バリデーション統合 |
| **Zod** | バリデーション | TypeScript統合 |

### バックエンド

| 技術 | 用途 | 備考 |
|------|------|------|
| **Next.js API Routes** | API | フルスタック開発 |
| **Supabase PostgreSQL** | データベース | Row Level Security |
| **Prisma** | ORM | 型安全、マイグレーション |

### 外部サービス（将来実装）

| サービス | 用途 | MVP |
|---------|------|-----|
| **OpenAI API (GPT-4o mini)** | AIサマリ自動生成 | ❌ MVP後 |

---

## API設計

### RESTful API エンドポイント

#### プロジェクト（CRUD）

```typescript
// プロジェクト一覧取得
GET    /api/projects
Query Parameters:
  - userId?: string           // ユーザーID（自分のプロジェクトのみ）
  - companyId?: string        // 企業ID（同企業のプロジェクト）
  - status?: "IN_PROGRESS" | "COMPLETED"
  - visibility?: "PUBLIC" | "PRIVATE"
  - genre?: string            // ジャンルで絞り込み
  - search?: string           // プロジェクト名・オーナー名で検索
  - sortBy?: "updatedAt" | "createdAt"
  - order?: "desc" | "asc"
  - page?: number
  - limit?: number

Response:
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "uuid",
        "title": "プロジェクト名",
        "genre": "採用・人材獲得",
        "status": "IN_PROGRESS",
        "visibility": "PUBLIC",
        "user": {
          "id": "uuid",
          "name": "田中 健太"
        },
        "loTags": ["system-thinking", "problem-analysis"],
        "isCompleted": false,
        "updatedAt": "2026-01-15T10:00:00Z",
        "practiceRecordsCount": 3,
        "commentsCount": 5
      }
    ],
    "pagination": {
      "total": 30,
      "page": 1,
      "limit": 20,
      "totalPages": 2
    }
  }
}
```

```typescript
// プロジェクト作成
POST   /api/projects
Body:
{
  "title": "プロジェクト名",
  "genre": "採用・人材獲得",
  "background": "前提・背景情報...",
  "problemAnalysis": "課題分析...",
  "solution": "打ち手提案...",
  "monthlyGoal": "月次目標...",
  "loTags": ["system-thinking", "problem-analysis"],
  "visibility": "PUBLIC"
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "プロジェクト名",
    ...
  }
}
```

```typescript
// プロジェクト詳細取得
GET    /api/projects/:id

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "プロジェクト名",
    "genre": "採用・人材獲得",
    "status": "IN_PROGRESS",
    "visibility": "PUBLIC",
    "background": "前提・背景情報...",
    "problemAnalysis": "課題分析...",
    "solution": "打ち手提案...",
    "monthlyGoal": "月次目標...",
    "loTags": ["system-thinking", "problem-analysis"],
    "isCompleted": false,
    "completedAt": null,
    "user": {
      "id": "uuid",
      "name": "田中 健太",
      "photoUrl": "https://..."
    },
    "practiceRecords": [
      {
        "id": "uuid",
        "sessionDate": "2026-01-15T10:00:00Z",
        "isCompleted": true,
        ...
      }
    ],
    "history": [
      {
        "id": "uuid",
        "changedField": "problemAnalysis",
        "oldValue": "旧い課題分析...",
        "newValue": "新しい課題分析...",
        "changeReason": "フィードバックを受けて修正",
        "changedAt": "2026-01-15T10:00:00Z"
      }
    ],
    "createdAt": "2026-01-01T10:00:00Z",
    "updatedAt": "2026-01-15T10:00:00Z"
  }
}
```

```typescript
// プロジェクト更新
PUT    /api/projects/:id
Body:
{
  "title"?: "プロジェクト名",
  "genre"?: "採用・人材獲得",
  "background"?: "前提・背景情報...",
  "problemAnalysis"?: "課題分析...",
  "solution"?: "打ち手提案...",
  "monthlyGoal"?: "月次目標...",
  "loTags"?: ["system-thinking"],
  "visibility"?: "PRIVATE",
  "changeReason"?: "変更理由..."  // 課題分析・打ち手を変更する場合は必須
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

```typescript
// プロジェクト削除
DELETE /api/projects/:id

Response:
{
  "success": true,
  "message": "プロジェクトを削除しました"
}
```

#### プロジェクト完了・再開

```typescript
// プロジェクト完了
POST   /api/projects/:id/complete

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "isCompleted": true,
    "completedAt": "2026-06-01T10:00:00Z"
  }
}
```

```typescript
// プロジェクト再開
POST   /api/projects/:id/reopen

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "isCompleted": false,
    "completedAt": null
  }
}
```

#### 変更履歴

```typescript
// 変更履歴取得
GET    /api/projects/:id/history

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "changedField": "problemAnalysis",
      "oldValue": "旧い課題分析...",
      "newValue": "新しい課題分析...",
      "changeReason": "フィードバックを受けて修正",
      "changedBy": "user_xxx",
      "changedAt": "2026-01-15T10:00:00Z"
    }
  ]
}
```

#### 実践記録（CRUD）

```typescript
// 実践記録一覧取得
GET    /api/projects/:projectId/practices

Response:
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "projectId": "uuid",
      "sessionDate": "2026-01-15T10:00:00Z",
      "whatDidYouDo": "実践内容...",
      "whatDidYouLearn": "気づき...",
      "whatToConsider": "検討事項...",
      "loTags": ["system-thinking"],
      "updatedProblem": null,
      "updatedSolution": null,
      "nextMonthGoal": null,
      "sessionInsights": null,
      "feedbackComments": null,
      "isCompleted": false,
      "createdAt": "2026-01-10T10:00:00Z",
      "updatedAt": "2026-01-10T10:00:00Z"
    }
  ]
}
```

```typescript
// 実践記録作成
POST   /api/projects/:projectId/practices
Body:
{
  "sessionDate": "2026-01-15T10:00:00Z",
  "whatDidYouDo": "実践内容...",
  "whatDidYouLearn": "気づき...",
  "whatToConsider": "検討事項...",
  "loTags": ["system-thinking", "problem-analysis"]
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

```typescript
// 実践記録詳細取得
GET    /api/practices/:id

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "projectId": "uuid",
    "project": {
      "id": "uuid",
      "title": "プロジェクト名",
      "user": {
        "id": "uuid",
        "name": "田中 健太"
      }
    },
    ...
  }
}
```

```typescript
// 実践記録更新
PUT    /api/practices/:id
Body:
{
  "whatDidYouDo"?: "実践内容...",
  "whatDidYouLearn"?: "気づき...",
  "whatToConsider"?: "検討事項...",
  "loTags"?: ["system-thinking"]
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

#### セッション振り返り

```typescript
// セッション振り返り提出
POST   /api/practices/:id/reflect
Body:
{
  "updatedProblem"?: "課題の再設定...",
  "updatedSolution"?: "打ち手の再設定...",
  "nextMonthGoal": "次月のアクション...",
  "sessionInsights": "セッションでの気づき...",
  "feedbackComments"?: "FBへのコメント...",
  "changeReason"?: "変更理由..."  // 課題・打ち手を変更する場合は必須
}

Response:
{
  "success": true,
  "data": {
    "id": "uuid",
    "isCompleted": true,
    ...
  }
}
```

---

## データベース設計

### Prisma Schema

```prisma
// プロジェクト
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
  @@index([updatedAt])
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

```prisma
// 実践記録
model PracticeRecord {
  id              String   @id @default(uuid())
  projectId       String
  project         Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  userId          String
  
  sessionDate     DateTime
  
  // セッション前（実践記録）
  whatDidYouDo    String   @db.Text
  whatDidYouLearn String   @db.Text
  whatToConsider  String   @db.Text
  loTags          String[] // 活用したLOタグ
  
  // セッション後（振り返り）
  updatedProblem  String?  @db.Text
  updatedSolution String?  @db.Text
  nextMonthGoal   String?  @db.Text
  sessionInsights String?  @db.Text
  feedbackComments String? @db.Text
  
  isCompleted     Boolean  @default(false)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([projectId])
  @@index([userId])
  @@index([sessionDate])
}
```

```prisma
// 変更履歴
model ProjectHistory {
  id            String   @id @default(uuid())
  projectId     String
  project       Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  
  changedField  String   // "problemAnalysis" | "solution" | "monthlyGoal"
  oldValue      String?  @db.Text
  newValue      String   @db.Text
  changeReason  String?  @db.Text
  
  changedBy     String   // ユーザーID
  changedAt     DateTime @default(now())
  
  @@index([projectId])
  @@index([changedAt])
}
```

### マイグレーション手順

```bash
# 1. Prisma Schema 作成・更新
# prisma/schema.prisma を編集

# 2. マイグレーションファイル生成
pnpm prisma migrate dev --name add_project_management

# 3. Prisma Client 生成
pnpm prisma generate

# 4. 本番環境にデプロイ
pnpm prisma migrate deploy
```

---

## UI/UXガイドライン

### コンポーネント構成

```
components/projects/
├── project-form.tsx              # プロジェクト作成・編集フォーム
├── project-list.tsx              # プロジェクト一覧（カード型UI）
├── project-card.tsx              # プロジェクトカード
├── project-detail.tsx            # プロジェクト詳細
├── project-search.tsx            # 検索・フィルタUI
├── practice-record-form.tsx      # 実践記録作成・編集フォーム
├── reflection-form.tsx           # セッション振り返りフォーム
└── project-history-timeline.tsx  # 変更履歴タイムライン
```

### プロジェクト作成フォーム（マルチステップ）

```typescript
// components/projects/project-form.tsx
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const projectSchema = z.object({
  title: z.string().min(1, "必須項目です").max(50, "50文字以内で入力してください"),
  genre: z.string().min(1, "必須項目です"),
  background: z.string().min(1, "必須項目です").max(1000, "1000文字以内で入力してください"),
  problemAnalysis: z.string().min(1, "必須項目です").max(2000, "2000文字以内で入力してください"),
  solution: z.string().min(1, "必須項目です").max(2000, "2000文字以内で入力してください"),
  monthlyGoal: z.string().min(1, "必須項目です").max(500, "500文字以内で入力してください"),
  loTags: z.array(z.string()),
  visibility: z.enum(["PUBLIC", "PRIVATE"])
})

export function ProjectForm() {
  const [step, setStep] = useState(1)
  const form = useForm<z.infer<typeof projectSchema>>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      visibility: "PUBLIC",
      loTags: []
    }
  })

  const onSubmit = async (data: z.infer<typeof projectSchema>) => {
    // API呼び出し
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    // ...
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* マルチステップUI */}
      {step === 1 && <Step1 form={form} />}
      {step === 2 && <Step2 form={form} />}
      {step === 3 && <Step3 form={form} />}
      {step === 4 && <Step4 form={form} />}
      
      {/* ナビゲーションボタン */}
      <div className="flex justify-between">
        {step > 1 && (
          <Button type="button" onClick={() => setStep(step - 1)}>
            戻る
          </Button>
        )}
        {step < 4 ? (
          <Button type="button" onClick={() => setStep(step + 1)}>
            次へ
          </Button>
        ) : (
          <Button type="submit">保存</Button>
        )}
      </div>
    </form>
  )
}
```

### プロジェクト一覧（カード型UI）

```typescript
// components/projects/project-list.tsx
"use client"

import { ProjectCard } from "./project-card"

interface ProjectListProps {
  projects: Project[]
}

export function ProjectList({ projects }: ProjectListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
```

```typescript
// components/projects/project-card.tsx
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/dashboard/projects/${project.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{project.title}</CardTitle>
            {project.isCompleted && (
              <Badge variant="secondary">✓ 完了</Badge>
            )}
          </div>
          <CardDescription>{project.user.name}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Badge variant="outline">{project.genre}</Badge>
            <div className="flex flex-wrap gap-1">
              {project.loTags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
            <div className="text-sm text-muted-foreground">
              最終更新: {new Date(project.updatedAt).toLocaleDateString("ja-JP")}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
```

### 検索・フィルタUI

```typescript
// components/projects/project-search.tsx
"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ProjectSearchProps {
  onSearch: (params: SearchParams) => void
}

export function ProjectSearch({ onSearch }: ProjectSearchProps) {
  const [search, setSearch] = useState("")
  const [genre, setGenre] = useState<string | null>(null)
  const [status, setStatus] = useState<"all" | "IN_PROGRESS" | "COMPLETED">("all")

  const handleSearch = () => {
    onSearch({
      search,
      genre: genre || undefined,
      status: status === "all" ? undefined : status
    })
  }

  return (
    <div className="space-y-4">
      {/* 検索バー */}
      <Input
        type="search"
        placeholder="名前・ジャンルで検索..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
      />

      {/* ジャンル選択 */}
      <Select value={genre || ""} onValueChange={setGenre}>
        <option value="">すべてのジャンル</option>
        <option value="採用・人材獲得">採用・人材獲得</option>
        <option value="組織風土改革">組織風土改革</option>
        <option value="新規事業開発">新規事業開発</option>
        <option value="業務効率化">業務効率化</option>
        <option value="クロスファンクション連携">クロスファンクション連携</option>
        <option value="部下育成">部下育成</option>
        <option value="その他">その他</option>
      </Select>

      {/* ステータスフィルタ */}
      <Tabs value={status} onValueChange={(v) => setStatus(v as any)}>
        <TabsList>
          <TabsTrigger value="all">すべて</TabsTrigger>
          <TabsTrigger value="IN_PROGRESS">進行中</TabsTrigger>
          <TabsTrigger value="COMPLETED">完了済み</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
```

---

## パフォーマンス要件

### 目標値

| 指標 | 目標 | 測定方法 |
|------|------|---------|
| **一覧表示速度** | 2秒以内 | 初回表示まで |
| **検索レスポンス** | 1秒以内 | 検索実行からレスポンス取得まで |
| **プロジェクト作成** | 3秒以内 | 保存ボタンクリックから完了まで |
| **実践記録作成** | 2秒以内 | 保存ボタンクリックから完了まで |

### 最適化手法

#### 1. データベースクエリ最適化

```typescript
// ❌ Bad: N+1問題
const projects = await db.project.findMany()
for (const project of projects) {
  const user = await db.user.findUnique({ where: { id: project.userId } })
  // ...
}

// ✅ Good: includeで一度に取得
const projects = await db.project.findMany({
  include: {
    user: {
      select: {
        id: true,
        name: true,
        photoUrl: true
      }
    },
    _count: {
      select: {
        practiceRecords: true,
        comments: true
      }
    }
  }
})
```

#### 2. ページネーション実装

```typescript
// app/api/projects/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")
  const skip = (page - 1) * limit

  const [projects, total] = await Promise.all([
    db.project.findMany({
      skip,
      take: limit,
      orderBy: { updatedAt: "desc" },
      include: { user: true }
    }),
    db.project.count()
  ])

  return Response.json({
    success: true,
    data: {
      projects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    }
  })
}
```

#### 3. React Server Components活用

```typescript
// app/dashboard/projects/page.tsx (Server Component)
export default async function ProjectsPage() {
  const projects = await getProjects() // Server-side fetch
  return <ProjectList projects={projects} />
}

// components/projects/project-list.tsx (Client Component)
"use client"
export function ProjectList({ projects }) {
  // クライアント側インタラクション
}
```

---

## エラーハンドリング

### API エラーレスポンス

```typescript
// 成功レスポンス
{
  "success": true,
  "data": { ... }
}

// エラーレスポンス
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

### エラーコード一覧

| コード | HTTP Status | 説明 | 対応 |
|--------|-------------|------|------|
| `VALIDATION_ERROR` | 400 | バリデーションエラー | フォーム入力を修正 |
| `NOT_FOUND` | 404 | リソースが見つからない | 存在確認 |
| `UNAUTHORIZED` | 401 | 認証エラー | ログイン必須 |
| `FORBIDDEN` | 403 | 権限エラー | アクセス権限なし |
| `CONFLICT` | 409 | 競合エラー | 既存データとの重複 |
| `INTERNAL_ERROR` | 500 | サーバーエラー | システム管理者に連絡 |

### フロントエンドでのエラーハンドリング

```typescript
// lib/api-client.ts
export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<{ success: true; data: T } | { success: false; error: ApiError }> {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers
      }
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error
      }
    }

    return data
  } catch (error) {
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: "ネットワークエラーが発生しました"
      }
    }
  }
}
```

```typescript
// 使用例
const result = await apiRequest<Project>("/api/projects", {
  method: "POST",
  body: JSON.stringify(formData)
})

if (!result.success) {
  toast.error(result.error.message)
  return
}

toast.success("プロジェクトを作成しました")
router.push(`/dashboard/projects/${result.data.id}`)
```

---

## 次のステップ

1. [セキュリティ要件](./security.md) を確認
2. [実装状況](./status.md) で進捗を追跡
3. 実装開始

---

**© 2025 Hue-ish / TRANSFER Project. All rights reserved.**

