# プロジェクト管理機能 - セキュリティ要件

**作成日**: 2025年12月31日  
**最終更新**: 2025年12月31日  
**ステータス**: 設計中

---

## 📋 目次

1. [アクセス制御](#アクセス制御)
2. [データ保護](#データ保護)
3. [プライバシー配慮](#プライバシー配慮)
4. [入力値検証](#入力値検証)
5. [監査ログ](#監査ログ)
6. [脆弱性対策](#脆弱性対策)

---

## アクセス制御

### 権限管理（RBAC）

#### ロール別アクセス権限

| 操作 | USER（実践者） | HR（人事） | ADMIN（管理者） |
|------|---------------|-----------|----------------|
| **自分のプロジェクト作成** | ✅ | ✅ | ✅ |
| **自分のプロジェクト編集** | ✅ | ✅ | ✅ |
| **自分のプロジェクト削除** | ✅ | ✅ | ✅ |
| **同企業・公開プロジェクト閲覧** | ✅ | ✅ | ✅ |
| **他人のプロジェクト編集** | ❌ | ❌ | ✅ |
| **他人のプロジェクト削除** | ❌ | ❌ | ✅ |
| **非公開プロジェクト閲覧** | ❌（本人のみ） | ❌ | ✅ |
| **他社のプロジェクト閲覧** | ❌ | ❌ | ✅ |

#### API レベルでのアクセス制御

```typescript
// lib/permissions.ts
export function canEditProject(user: User, project: Project): boolean {
  // 管理者は常に編集可能
  if (user.role === "ADMIN") return true
  
  // オーナーのみ編集可能
  return project.userId === user.id
}

export function canViewProject(user: User, project: Project): boolean {
  // 管理者は常に閲覧可能
  if (user.role === "ADMIN") return true
  
  // 非公開プロジェクトはオーナーのみ閲覧可能
  if (project.visibility === "PRIVATE") {
    return project.userId === user.id
  }
  
  // 公開プロジェクトは同企業のみ閲覧可能
  return user.companyId === project.user.companyId
}

export function canDeleteProject(user: User, project: Project): boolean {
  // 管理者は常に削除可能
  if (user.role === "ADMIN") return true
  
  // オーナーのみ削除可能
  return project.userId === user.id
}
```

```typescript
// app/api/projects/[id]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser()
  if (!user) {
    return Response.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "ログインが必要です" } },
      { status: 401 }
    )
  }

  const project = await db.project.findUnique({
    where: { id: params.id },
    include: { user: true }
  })

  if (!project) {
    return Response.json(
      { success: false, error: { code: "NOT_FOUND", message: "プロジェクトが見つかりません" } },
      { status: 404 }
    )
  }

  if (!canViewProject(user, project)) {
    return Response.json(
      { success: false, error: { code: "FORBIDDEN", message: "このプロジェクトを閲覧する権限がありません" } },
      { status: 403 }
    )
  }

  return Response.json({ success: true, data: project })
}
```

### データベースレベルでのアクセス制御（Supabase RLS）

```sql
-- プロジェクトテーブルの Row Level Security (RLS) 設定

-- 閲覧権限: 公開プロジェクトは同企業全員、非公開は本人のみ
CREATE POLICY "プロジェクト閲覧権限"
ON projects FOR SELECT
USING (
  auth.uid() = user_id  -- 自分のプロジェクト
  OR (
    visibility = 'PUBLIC' AND
    user_id IN (
      SELECT id FROM users WHERE company_id = (
        SELECT company_id FROM users WHERE id = auth.uid()
      )
    )
  )  -- 同企業の公開プロジェクト
  OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
  )  -- 管理者は全て閲覧可能
);

-- 作成権限: 認証済みユーザーのみ
CREATE POLICY "プロジェクト作成権限"
ON projects FOR INSERT
WITH CHECK (
  auth.uid() = user_id
);

-- 更新権限: オーナーまたは管理者のみ
CREATE POLICY "プロジェクト更新権限"
ON projects FOR UPDATE
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
  )
);

-- 削除権限: オーナーまたは管理者のみ
CREATE POLICY "プロジェクト削除権限"
ON projects FOR DELETE
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
  )
);
```

---

## データ保護

### 暗号化

| 対象 | 方式 | 説明 |
|------|------|------|
| **通信** | HTTPS (TLS 1.2以上) | 全API通信を暗号化 |
| **DB内機密情報** | AES-256 | 必要に応じて暗号化（将来実装） |
| **APIキー** | 環境変数 | `.env.local` で管理、Vercel Secrets設定 |

### データ保持期間

| データ種別 | 保持期間 | 削除・アーカイブ |
|-----------|---------|-----------------|
| **プロジェクト** | 1年間 | 1年後アーカイブ化 |
| **実践記録** | 1年間 | 1年後アーカイブ化 |
| **変更履歴** | 1年間 | 1年後アーカイブ化 |
| **退職者データ** | 30日後匿名化 → 90日後完全削除 | 個人情報保護法対応 |

### バックアップ

- **データベース**: Supabase自動バックアップ（日次、7日間保存）
- **ポイントインタイムリカバリ**: Supabase標準機能（Pro Plan）

---

## プライバシー配慮

### PII（個人識別情報）最小化

#### 収集するPII

- プロジェクトオーナー名（表示用）
- プロジェクト内容（課題分析、打ち手等）

#### 収集しないPII

- 住所、電話番号
- 銀行口座情報
- マイナンバー

### 機密情報の自動検知（将来実装）

```typescript
// lib/pii-detection.ts（将来実装）
export function detectPII(text: string): {
  hasPII: boolean;
  detectedTypes: string[];
  suggestions: string[];
} {
  // OpenAI APIまたは正規表現で機密情報を検知
  // - メールアドレス
  // - 電話番号
  // - 特定の企業名・製品名
  // - 人名
  
  // 検知結果を返す
  return {
    hasPII: true,
    detectedTypes: ["email", "phone"],
    suggestions: [
      "メールアドレスが含まれています。マスキングを推奨します。"
    ]
  }
}
```

### 公開範囲の明示

- **公開プロジェクト**: 同企業・現在アクティブな全受講者が閲覧可能
- **非公開プロジェクト**: 本人のみ閲覧可能

#### UI上での明示

```typescript
// components/projects/visibility-badge.tsx
export function VisibilityBadge({ visibility }: { visibility: "PUBLIC" | "PRIVATE" }) {
  if (visibility === "PUBLIC") {
    return (
      <Badge variant="secondary" className="flex items-center gap-1">
        <Globe className="h-3 w-3" />
        公開（同企業内）
      </Badge>
    )
  }
  
  return (
    <Badge variant="outline" className="flex items-center gap-1">
      <Lock className="h-3 w-3" />
      非公開
    </Badge>
  )
}
```

---

## 入力値検証

### バリデーションルール

#### プロジェクト作成・編集

```typescript
// lib/validations/project.ts
import { z } from "zod"

export const projectSchema = z.object({
  title: z.string()
    .min(1, "プロジェクト名は必須です")
    .max(50, "プロジェクト名は50文字以内で入力してください"),
  
  genre: z.string()
    .min(1, "ジャンルは必須です")
    .max(20, "ジャンルは20文字以内で入力してください"),
  
  background: z.string()
    .min(1, "前提・背景情報は必須です")
    .max(1000, "前提・背景情報は1000文字以内で入力してください"),
  
  problemAnalysis: z.string()
    .min(1, "課題分析は必須です")
    .max(2000, "課題分析は2000文字以内で入力してください"),
  
  solution: z.string()
    .min(1, "打ち手提案は必須です")
    .max(2000, "打ち手提案は2000文字以内で入力してください"),
  
  monthlyGoal: z.string()
    .min(1, "月次目標は必須です")
    .max(500, "月次目標は500文字以内で入力してください"),
  
  loTags: z.array(z.string()),
  
  visibility: z.enum(["PUBLIC", "PRIVATE"]),
})

export type ProjectInput = z.infer<typeof projectSchema>
```

#### 実践記録作成・編集

```typescript
// lib/validations/practice-record.ts
export const practiceRecordSchema = z.object({
  sessionDate: z.date(),
  
  whatDidYouDo: z.string()
    .min(1, "実践内容は必須です")
    .max(1500, "実践内容は1500文字以内で入力してください"),
  
  whatDidYouLearn: z.string()
    .min(1, "気づきは必須です")
    .max(1500, "気づきは1500文字以内で入力してください"),
  
  whatToConsider: z.string()
    .min(1, "検討事項は必須です")
    .max(1000, "検討事項は1000文字以内で入力してください"),
  
  loTags: z.array(z.string()),
})
```

### サニタイゼーション

```typescript
// lib/sanitize.ts
import DOMPurify from "isomorphic-dompurify"

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [], // HTMLタグを全て除去
    ALLOWED_ATTR: []
  })
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, " ") // 連続する空白を1つに
    .slice(0, 10000) // 最大文字数制限
}
```

---

## 監査ログ

### 記録対象の操作

| 操作 | ログレベル | 記録内容 |
|------|----------|---------|
| **プロジェクト作成** | INFO | ユーザーID、プロジェクトID、作成日時 |
| **プロジェクト更新** | INFO | ユーザーID、プロジェクトID、変更フィールド、更新日時 |
| **プロジェクト削除** | WARNING | ユーザーID、プロジェクトID、削除日時 |
| **プロジェクト完了** | INFO | ユーザーID、プロジェクトID、完了日時 |
| **実践記録作成** | INFO | ユーザーID、実践記録ID、作成日時 |
| **不正アクセス試行** | ERROR | ユーザーID、アクセス先URL、エラー内容、試行日時 |

### 実装例

```typescript
// lib/audit-log.ts
export async function logAudit({
  userId,
  action,
  resourceType,
  resourceId,
  details
}: AuditLogInput) {
  await db.auditLog.create({
    data: {
      userId,
      action, // "CREATE" | "UPDATE" | "DELETE" | "VIEW"
      resourceType, // "PROJECT" | "PRACTICE_RECORD"
      resourceId,
      details: JSON.stringify(details),
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
      createdAt: new Date()
    }
  })
}
```

```typescript
// 使用例
await logAudit({
  userId: user.id,
  action: "CREATE",
  resourceType: "PROJECT",
  resourceId: project.id,
  details: {
    title: project.title,
    genre: project.genre,
    visibility: project.visibility
  }
})
```

---

## 脆弱性対策

### CSRF（Cross-Site Request Forgery）対策

- **Next.js標準機能**: CSRFトークン自動検証
- **Same-Site Cookie**: Cookieの`SameSite`属性を`Lax`に設定

### XSS（Cross-Site Scripting）対策

```typescript
// ❌ Bad: ユーザー入力をそのまま表示
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ Good: React が自動的にエスケープ
<div>{userInput}</div>

// ✅ Good: DOMPurify でサニタイズ
<div dangerouslySetInnerHTML={{ __html: sanitizeHtml(userInput) }} />
```

### SQLインジェクション対策

- **Prisma ORM使用**: パラメータ化クエリで自動的に防御

```typescript
// ✅ Good: Prisma は自動的にエスケープ
const projects = await db.project.findMany({
  where: {
    title: {
      contains: searchQuery  // 自動的にエスケープ
    }
  }
})
```

### レート制限

```typescript
// lib/rate-limit.ts
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "10 s"), // 10秒間に10リクエストまで
})

export async function checkRateLimit(userId: string) {
  const { success, remaining, reset } = await ratelimit.limit(userId)
  
  if (!success) {
    throw new Error("レート制限に達しました。しばらくしてから再試行してください。")
  }
  
  return { remaining, reset }
}
```

### Content Security Policy (CSP)

```typescript
// next.config.js
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https:;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader.replace(/\n/g, ''),
          },
        ],
      },
    ]
  },
}
```

---

## セキュリティチェックリスト

### 開発時

- [ ] 入力値バリデーション実装（Zod）
- [ ] サニタイゼーション実装（DOMPurify）
- [ ] アクセス制御実装（RBAC）
- [ ] エラーハンドリング統一
- [ ] 環境変数の安全な管理（`.env.local`、Vercel Secrets）

### レビュー時

- [ ] コードレビュー（セキュリティ観点）
- [ ] APIエンドポイントの権限チェック
- [ ] SQL クエリの確認（Prisma使用）
- [ ] ユーザー入力の処理確認

### リリース前

- [ ] セキュリティテスト実施
- [ ] 脆弱性スキャン（Snyk、npm audit）
- [ ] ペネトレーションテスト（必要に応じて）
- [ ] CSP設定確認

### 本番運用時

- [ ] 監査ログ定期確認
- [ ] アクセスログ異常検知
- [ ] 依存パッケージの定期更新
- [ ] セキュリティパッチ適用

---

## インシデント対応

### セキュリティインシデント発生時の手順

1. **検知**: 監査ログ・エラーログ・ユーザー報告
2. **初動対応**: 
   - 被害範囲の特定
   - 緊急停止（必要に応じて）
   - ログの保全
3. **調査**: 
   - 原因の特定
   - 影響範囲の確認
   - 再発防止策の検討
4. **対応**: 
   - 脆弱性修正
   - パッチ適用
   - ユーザーへの通知（必要に応じて）
5. **事後対応**: 
   - インシデントレポート作成
   - 再発防止策の実施
   - 監視強化

---

## 次のステップ

1. [実装状況](./status.md) で進捗を追跡
2. セキュリティテスト計画作成
3. 実装開始

---

**© 2025 Hue-ish / TRANSFER Project. All rights reserved.**

