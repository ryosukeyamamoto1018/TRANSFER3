# 認証・ユーザー管理機能 - 実装方針

**作成日**: 2025年12月26日  
**最終更新**: 2025年12月26日  
**ステータス**: 設計中

---

## 📋 目次

1. [技術スタック詳細](#技術スタック詳細)
2. [Clerk統合](#clerk統合)
3. [企業コード管理](#企業コード管理)
4. [ユーザー登録フロー](#ユーザー登録フロー)
5. [認証フロー](#認証フロー)
6. [権限管理](#権限管理)
7. [API設計](#api設計)
8. [UI実装](#ui実装)

---

## 技術スタック詳細

### Clerk Free Plan 詳細

```yaml
プラン: Free
月額料金: $0
MAU制限: 10,000 MAU（月間アクティブユーザー）
機能制限: なし（Free Planでも全機能利用可能）

含まれる機能:
  - Email/Password認証
  - セッション管理
  - プロフィール管理（User Metadata）
  - Webhook（user.created, user.updated等）
  - パスワードリセット
  - 標準UIコンポーネント（<SignIn />, <SignUp />）
  - カスタマイズ可能なUIテーマ

将来追加可能な機能（Free Planでも利用可）:
  - 二要素認証（2FA）
  - Google/Microsoft OAuth
  - 多言語対応
```

### インフラ構成

```
┌─────────────────────────────────────────┐
│   Vercel (Next.js App)                  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │   Clerk Component                 │  │
│  │   <SignIn /> <SignUp />           │  │
│  └───────────────┬───────────────────┘  │
│                  │                      │
│                  │ Clerk SDK            │
│                  ▼                      │
│  ┌───────────────────────────────────┐  │
│  │   API Routes                      │  │
│  │   /api/webhooks/clerk             │  │
│  │   /api/auth/profile               │  │
│  │   /api/company/verify-code        │  │
│  └───────────────┬───────────────────┘  │
└────────────────┬─┴───────────────────────┘
                 │
                 │ Webhook / API Call
                 ▼
       ┌─────────────────────┐
       │   Clerk Dashboard   │
       │                     │
       │ - ユーザー管理      │
       │ - Webhook設定       │
       │ - テーマ設定        │
       └─────────────────────┘
                 │
                 │ Webhook
                 ▼
       ┌─────────────────────┐
       │   Supabase          │
       │   (PostgreSQL)      │
       │                     │
       │ - users テーブル    │
       │ - companies テーブル│
       └─────────────────────┘
```

---

## Clerk統合

### 1. Clerkプロジェクト作成

#### セットアップ手順

```bash
# 1. Clerk アカウント作成
# https://clerk.com/ でサインアップ

# 2. 新規アプリケーション作成
# Dashboard > Applications > Create Application
# - Name: TRANSFER
# - Authentication: Email + Password
# - Region: Japan (tokyo)

# 3. API Keys取得
# Dashboard > API Keys
# - Publishable Key: pk_test_xxxxx
# - Secret Key: sk_test_xxxxx
```

#### 環境変数設定

```env
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# リダイレクトURL
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Webhook
CLERK_WEBHOOK_SECRET=whsec_xxxxx
```

### 2. Clerk SDK インストール

```bash
pnpm add @clerk/nextjs
```

#### アプリケーション設定

```typescript
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs'

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="ja">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
```

#### ミドルウェア設定（認証保護）

```typescript
// middleware.ts
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  // 認証不要なパス
  publicRoutes: ["/", "/login", "/register"],
  
  // 認証後のリダイレクト
  afterAuth(auth, req, evt) {
    // 未ログインの場合
    if (!auth.userId && !auth.isPublicRoute) {
      return redirectToSignIn({ returnBackUrl: req.url });
    }
    
    // ロール別リダイレクト
    if (auth.userId) {
      const role = await getUserRole(auth.userId);
      
      if (role === "HR" && !req.url.includes("/hr")) {
        return redirect("/dashboard/hr");
      }
      if (role === "ADMIN" && !req.url.includes("/admin")) {
        return redirect("/dashboard/admin");
      }
    }
  },
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

### 3. Webhook設定（DB自動登録）

#### Webhook エンドポイント

```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { db } from '@/lib/prisma'

export async function POST(req: Request) {
  // Webhook署名検証
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET
  const headerPayload = headers()
  const svix_id = headerPayload.get("svix-id")
  const svix_timestamp = headerPayload.get("svix-timestamp")
  const svix_signature = headerPayload.get("svix-signature")

  const body = await req.json()
  const wh = new Webhook(WEBHOOK_SECRET)
  
  try {
    const evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    })

    const eventType = evt.type

    // ユーザー作成時
    if (eventType === "user.created") {
      const { id, email_addresses, unsafe_metadata } = evt.data
      
      // 企業コードから企業IDを取得
      const companyCode = unsafe_metadata.companyCode
      const company = await db.company.findUnique({
        where: { code: companyCode }
      })
      
      if (!company) {
        return new Response("Invalid company code", { status: 400 })
      }
      
      // DB にユーザー登録
      await db.user.create({
        data: {
          id: id,  // ClerkのユーザーIDを主キーとして使用
          email: email_addresses[0].email_address,
          name: "",  // プロフィール設定で入力
          nameKana: "",
          companyId: company.id,
          role: "USER",  // デフォルトはUSER
        }
      })
      
      // 企業コード使用回数を更新
      await db.company.update({
        where: { id: company.id },
        data: { codeUsage: { increment: 1 } }
      })
    }

    // ユーザー更新時（プロフィール設定完了時）
    if (eventType === "user.updated") {
      const { id, unsafe_metadata } = evt.data
      
      if (unsafe_metadata.name) {
        await db.user.update({
          where: { id },
          data: {
            name: unsafe_metadata.name,
            nameKana: unsafe_metadata.nameKana,
            department: unsafe_metadata.department,
            photoUrl: unsafe_metadata.photoUrl,
          }
        })
      }
    }

    return new Response("Webhook processed", { status: 200 })
  } catch (err) {
    console.error("Webhook error:", err)
    return new Response("Webhook error", { status: 400 })
  }
}
```

#### Clerk Dashboard での Webhook 設定

```
1. Dashboard > Webhooks > Add Endpoint
2. Endpoint URL: https://your-app.vercel.app/api/webhooks/clerk
3. Subscribe to events:
   - user.created
   - user.updated
4. Secret Key をコピー → 環境変数に設定
```

---

## 企業コード管理

### 企業コードの仕様

```typescript
interface CompanyCode {
  format: string;        // 例: "ACME-2026-A3F7"
  structure: {
    companyPrefix: string;  // 企業名の略称（4文字）
    year: string;           // 契約年（4桁）
    random: string;         // ランダム文字列（4桁、英数字）
  };
  validation: {
    usage: number;      // 現在の使用回数
    limit: number;      // 使用回数上限
    expires: Date | null;  // 有効期限（オプション）
    isActive: boolean;  // 有効/無効フラグ
  };
}
```

### 企業コード生成アルゴリズム

```typescript
// lib/company-code.ts
import { customAlphabet } from 'nanoid'

// 紛らわしい文字を除外（0/O、1/I/l 等）
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const nanoid = customAlphabet(alphabet, 4)

export function generateCompanyCode(companyName: string): string {
  // 企業名の頭文字4文字を取得（日本語の場合はローマ字変換）
  const prefix = extractPrefix(companyName).toUpperCase().slice(0, 4)
  
  // 現在の年
  const year = new Date().getFullYear()
  
  // ランダム文字列（4桁）
  const random = nanoid()
  
  return `${prefix}-${year}-${random}`
}

function extractPrefix(name: string): string {
  // ひらがな・カタカナをローマ字に変換
  const romaji = toRomaji(name)
  
  // 英数字のみ抽出
  const alphanumeric = romaji.replace(/[^A-Za-z0-9]/g, '')
  
  return alphanumeric.slice(0, 4).padEnd(4, 'X')
}
```

### 企業コード検証API

```typescript
// app/api/company/verify-code/route.ts
export async function POST(req: Request) {
  const { code } = await req.json()
  
  // 企業コードをDBで検索
  const company = await db.company.findUnique({
    where: { code }
  })
  
  // 存在チェック
  if (!company) {
    return Response.json({ valid: false, reason: "INVALID_CODE" })
  }
  
  // 有効性チェック
  if (!company.isActive) {
    return Response.json({ valid: false, reason: "INACTIVE" })
  }
  
  // 使用回数チェック
  if (company.codeUsage >= company.codeLimit) {
    return Response.json({ valid: false, reason: "LIMIT_EXCEEDED" })
  }
  
  // 有効期限チェック
  if (company.codeExpires && new Date() > company.codeExpires) {
    return Response.json({ valid: false, reason: "EXPIRED" })
  }
  
  // 検証OK
  return Response.json({
    valid: true,
    company: {
      id: company.id,
      name: company.name,
    }
  })
}
```

---

## ユーザー登録フロー

### 詳細フロー図

```
┌─────────────────┐
│ 1. 企業コード入力│
│ /register       │
└────────┬────────┘
         │
         │ POST /api/company/verify-code
         │ { code: "ACME-2026-A3F7" }
         ▼
┌─────────────────┐
│ 2. サーバー検証  │
│ (API Route)     │
│                 │
│ ✅ 有効な企業コード
│ ✅ 使用回数OK
│ ✅ 有効期限内
└────────┬────────┘
         │
         │ 企業情報を返す
         │ { valid: true, company: {...} }
         ▼
┌─────────────────┐
│ 3. Clerk登録画面│
│ <SignUp />      │
│                 │
│ ※企業コードを   │
│   unsafe_metadata│
│   に保存        │
└────────┬────────┘
         │
         │ Clerk登録API
         │ POST https://api.clerk.com/v1/users
         ▼
┌─────────────────┐
│ 4. Clerk登録成功│
└────────┬────────┘
         │
         │ Webhook発火
         │ user.created
         ▼
┌─────────────────┐
│ 5. Webhook処理  │
│ /api/webhooks/  │
│    clerk        │
│                 │
│ ✅ DB にユーザー登録
│ ✅ 企業ID紐付け
│ ✅ 使用回数+1
└────────┬────────┘
         │
         │ リダイレクト
         │ /onboarding
         ▼
┌─────────────────┐
│ 6. プロフィール  │
│    設定         │
│                 │
│ 氏名、部署、写真 │
└────────┬────────┘
         │
         │ Clerk User Metadata 更新
         │ PATCH https://api.clerk.com/v1/users/{id}
         ▼
┌─────────────────┐
│ 7. Webhook処理  │
│ user.updated    │
│                 │
│ ✅ DB更新       │
└────────┬────────┘
         │
         │ リダイレクト
         │ /dashboard
         ▼
┌─────────────────┐
│ 8. ダッシュボード│
└─────────────────┘
```

### 実装コード例

#### 企業コード入力画面

```typescript
// app/register/page.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSignUp } from "@clerk/nextjs"

export default function RegisterPage() {
  const [companyCode, setCompanyCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const { signUp } = useSignUp()

  const handleVerify = async () => {
    setLoading(true)
    setError("")

    try {
      // 企業コード検証
      const res = await fetch("/api/company/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: companyCode }),
      })

      const data = await res.json()

      if (!data.valid) {
        // エラーメッセージ表示
        const messages = {
          INVALID_CODE: "企業コードが正しくありません",
          INACTIVE: "この企業コードは無効です",
          LIMIT_EXCEEDED: "この企業コードは使用回数の上限に達しました",
          EXPIRED: "この企業コードは期限切れです",
        }
        setError(messages[data.reason] || "エラーが発生しました")
        return
      }

      // 検証成功 → Clerk登録画面へ
      // 企業コードを unsafe_metadata に保存
      await signUp.update({
        unsafeMetadata: {
          companyCode: companyCode,
        },
      })

      router.push("/register/clerk")
    } catch (err) {
      setError("エラーが発生しました。もう一度お試しください。")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>新規登録</h1>
      <p>人事担当者から受け取った企業コードを入力してください</p>
      
      <input
        type="text"
        placeholder="例: ACME-2026-A3F7"
        value={companyCode}
        onChange={(e) => setCompanyCode(e.target.value.toUpperCase())}
      />
      
      {error && <p className="text-red-500">{error}</p>}
      
      <button onClick={handleVerify} disabled={loading}>
        {loading ? "検証中..." : "次へ"}
      </button>
    </div>
  )
}
```

#### Clerk登録画面

```typescript
// app/register/clerk/page.tsx
import { SignUp } from "@clerk/nextjs"

export default function ClerkSignUpPage() {
  return (
    <div>
      <h1>アカウント作成</h1>
      <SignUp
        appearance={{
          elements: {
            formButtonPrimary: "bg-blue-600 hover:bg-blue-700",
          },
        }}
        afterSignUpUrl="/onboarding"
      />
    </div>
  )
}
```

#### プロフィール設定画面

```typescript
// app/onboarding/page.tsx
"use client"

import { useState } from "react"
import { useUser } from "@clerk/nextjs"
import { useRouter } from "next/navigation"

export default function OnboardingPage() {
  const { user } = useUser()
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    nameKana: "",
    department: "",
    photoUrl: "",
  })

  const handleSubmit = async () => {
    // Clerk User Metadata 更新
    await user.update({
      unsafeMetadata: {
        ...formData,
      },
    })

    // ダッシュボードへリダイレクト
    router.push("/dashboard")
  }

  return (
    <div>
      <h1>プロフィール設定</h1>
      
      <input
        placeholder="氏名"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      
      <input
        placeholder="氏名（ふりがな）"
        value={formData.nameKana}
        onChange={(e) => setFormData({ ...formData, nameKana: e.target.value })}
      />
      
      <input
        placeholder="部署"
        value={formData.department}
        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
      />
      
      {/* 写真アップロード */}
      
      <button onClick={handleSubmit}>完了</button>
    </div>
  )
}
```

---

## 認証フロー

### ログイン

```typescript
// app/login/page.tsx
import { SignIn } from "@clerk/nextjs"

export default function LoginPage() {
  return (
    <div>
      <h1>ログイン</h1>
      <SignIn
        appearance={{
          elements: {
            formButtonPrimary: "bg-blue-600 hover:bg-blue-700",
          },
        }}
        afterSignInUrl="/dashboard"
      />
      
      {/* 開発中のデモアカウント（MVP開発期間中のみ） */}
      {process.env.NODE_ENV === "development" && (
        <div>
          <h2>デモアカウント</h2>
          <button onClick={() => demoLogin("USER")}>
            実践者としてログイン
          </button>
          <button onClick={() => demoLogin("HR")}>
            人事としてログイン
          </button>
          <button onClick={() => demoLogin("ADMIN")}>
            管理者としてログイン
          </button>
        </div>
      )}
    </div>
  )
}
```

### ロール別リダイレクト

```typescript
// lib/auth.ts
import { currentUser } from "@clerk/nextjs"
import { db } from "@/lib/prisma"

export async function getUserRole(userId: string): Promise<"USER" | "HR" | "ADMIN"> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { role: true },
  })
  
  return user?.role || "USER"
}

export async function redirectByRole() {
  const clerkUser = await currentUser()
  
  if (!clerkUser) {
    return "/login"
  }
  
  const role = await getUserRole(clerkUser.id)
  
  switch (role) {
    case "HR":
      return "/dashboard/hr"
    case "ADMIN":
      return "/dashboard/admin"
    default:
      return "/dashboard"
  }
}
```

---

## 権限管理

### ロールベースアクセス制御（RBAC）

```typescript
// lib/permissions.ts
type Permission = 
  | "projects:read"
  | "projects:write"
  | "projects:delete"
  | "users:read"
  | "users:write"
  | "company:manage"
  | "reports:export"

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  USER: [
    "projects:read",
    "projects:write",
  ],
  HR: [
    "projects:read",
    "users:read",
    "reports:export",
  ],
  ADMIN: [
    "projects:read",
    "projects:write",
    "projects:delete",
    "users:read",
    "users:write",
    "company:manage",
    "reports:export",
  ],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission)
}

// 使用例
export async function canEditProject(userId: string, projectId: string): Promise<boolean> {
  const user = await db.user.findUnique({ where: { id: userId } })
  const project = await db.project.findUnique({ where: { id: projectId } })
  
  // 自分のプロジェクトは編集可能
  if (project.userId === userId) {
    return true
  }
  
  // 管理者は全プロジェクト編集可能
  if (hasPermission(user.role, "projects:delete")) {
    return true
  }
  
  return false
}
```

---

## API設計

### エンドポイント一覧

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/webhooks/clerk` | POST | Clerk Webhook受信 | Webhook署名 |
| `/api/company/verify-code` | POST | 企業コード検証 | 不要 |
| `/api/auth/profile` | GET | プロフィール取得 | 必要 |
| `/api/auth/profile` | PATCH | プロフィール更新 | 必要 |
| `/api/admin/companies` | GET | 企業一覧取得 | ADMIN |
| `/api/admin/companies` | POST | 企業登録 | ADMIN |
| `/api/admin/companies/:id/code` | POST | 企業コード生成 | ADMIN |
| `/api/admin/companies/:id/code` | DELETE | 企業コード無効化 | ADMIN |

---

## UI実装

### Clerk標準コンポーネントのカスタマイズ

```typescript
// app/login/page.tsx
import { SignIn } from "@clerk/nextjs"

export default function LoginPage() {
  return (
    <SignIn
      appearance={{
        elements: {
          // ボタンのスタイル
          formButtonPrimary: 
            "bg-blue-600 hover:bg-blue-700 text-white font-semibold",
          
          // カードのスタイル
          card: "shadow-xl",
          
          // フォームフィールド
          formFieldInput: 
            "border-gray-300 focus:border-blue-500",
        },
        layout: {
          socialButtonsPlacement: "bottom",
          socialButtonsVariant: "iconButton",
        },
      }}
    />
  )
}
```

### 開発中のデモログイン機能

```typescript
// components/auth/demo-login.tsx
"use client"

import { useSignIn } from "@clerk/nextjs"

const DEMO_ACCOUNTS = {
  USER: { email: "participant@demo.com", password: "demo123" },
  HR: { email: "hr@demo.com", password: "demo123" },
  ADMIN: { email: "admin@demo.com", password: "demo123" },
}

export function DemoLogin() {
  const { signIn } = useSignIn()

  const handleDemoLogin = async (role: keyof typeof DEMO_ACCOUNTS) => {
    const { email, password } = DEMO_ACCOUNTS[role]
    
    await signIn.create({
      identifier: email,
      password,
    })
  }

  // 本番環境では表示しない
  if (process.env.NODE_ENV === "production") {
    return null
  }

  return (
    <div className="border-t pt-4 mt-4">
      <h3>デモアカウント（開発用）</h3>
      <div className="space-y-2">
        <button onClick={() => handleDemoLogin("USER")}>
          実践者としてログイン
        </button>
        <button onClick={() => handleDemoLogin("HR")}>
          人事としてログイン
        </button>
        <button onClick={() => handleDemoLogin("ADMIN")}>
          管理者としてログイン
        </button>
      </div>
    </div>
  )
}
```

---

## 次のステップ

1. [セキュリティ要件](./security.md) を確認
2. [実装状況](./status.md) で進捗を追跡
3. Clerkプロジェクト作成・Webhook設定
4. 企業コード管理機能実装

---

**© 2025 Hue-ish / TRANSFER Project. All rights reserved.**

