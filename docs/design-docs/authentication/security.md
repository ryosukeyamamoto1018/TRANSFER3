# 認証・ユーザー管理機能 - セキュリティ要件

**作成日**: 2025年12月26日  
**最終更新**: 2025年12月26日  
**ステータス**: 設計中

---

## 📋 目次

1. [セキュリティ方針](#セキュリティ方針)
2. [企業コード招待制](#企業コード招待制)
3. [認証セキュリティ](#認証セキュリティ)
4. [データ保護](#データ保護)
5. [脆弱性対策](#脆弱性対策)
6. [監査ログ](#監査ログ)
7. [プライバシー保護](#プライバシー保護)

---

## セキュリティ方針

### 基本原則

| 原則 | 説明 |
|------|------|
| **最小権限の原則** | ユーザーは必要最小限の権限のみを持つ |
| **多層防御** | 複数のセキュリティレイヤーで保護 |
| **ゼロトラスト** | 全てのアクセスを検証し、信頼しない |
| **データ最小化** | 必要最小限の個人情報のみを収集 |
| **透明性** | ユーザーに対してセキュリティポリシーを明示 |

### セキュリティ目標

```
🎯 情報流出の防止
   - 不正なユーザーの登録を防止
   - 企業間のデータ分離を徹底
   - 認証情報の漏洩を防止

🎯 ケアレスミスの防止
   - 手動入力を最小化
   - 自動検証・自動チェックを徹底
   - エラーの早期検出

🎯 コンプライアンス遵守
   - 個人情報保護法
   - GDPR（将来的な海外展開に備える）
   - プライム上場企業のセキュリティ基準
```

---

## 企業コード招待制

### 1. 企業コード生成のセキュリティ

#### 生成アルゴリズム

```typescript
// 企業コード形式: [PREFIX]-[YEAR]-[RANDOM]
// 例: ACME-2026-A3F7

interface CompanyCodeSecurity {
  // ランダム性の確保
  randomness: {
    length: 4,                    // 4桁のランダム文字列
    alphabet: string,             // 紛らわしい文字を除外
    collisionProbability: number, // 衝突確率: 約0.000001%
  },
  
  // 推測攻撃への対策
  bruteForceProtection: {
    searchSpace: 32^4,  // 約1百万通り
    rateLimiting: true,  // レート制限（1分間に5回まで）
    accountLockout: true, // 10回失敗でIP一時ブロック
  },
  
  // 漏洩時の対策
  revokeability: {
    instantRevoke: true,  // 即座に無効化可能
    auditLog: true,       // 使用履歴の記録
  },
}
```

#### 紛らわしい文字の除外

```typescript
// 人間が読み間違えやすい文字を除外
const EXCLUDED_CHARS = [
  '0', 'O', // ゼロとオー
  '1', 'I', 'l', // イチとアイとエル
  '8', 'B', // ハチとビー
]

// 使用する文字セット
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
// → 32文字（2^5、計算しやすい）
```

### 2. 企業コード検証のセキュリティ

#### 検証フロー

```
┌─────────────────┐
│ 1. 入力値検証    │
│ - 形式チェック   │
│ - 不正文字除外   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. レート制限    │
│ - IP単位: 5回/分 │
│ - 10回失敗で     │
│   一時ブロック   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. DB検証       │
│ ✅ 存在チェック  │
│ ✅ 有効性チェック│
│ ✅ 使用回数チェック│
│ ✅ 有効期限チェック│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 4. 監査ログ記録  │
│ - 検証成功/失敗  │
│ - IPアドレス    │
│ - タイムスタンプ │
└─────────────────┘
```

#### レート制限の実装

```typescript
// lib/rate-limit.ts
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"), // 5回/分
  analytics: true,
})

export async function checkRateLimit(ip: string): Promise<boolean> {
  const { success } = await ratelimit.limit(ip)
  return success
}
```

#### 検証APIのセキュリティ実装

```typescript
// app/api/company/verify-code/route.ts
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  
  // 1. レート制限チェック
  const canProceed = await checkRateLimit(ip)
  if (!canProceed) {
    return Response.json(
      { valid: false, reason: "RATE_LIMIT_EXCEEDED" },
      { status: 429 }
    )
  }
  
  const { code } = await req.json()
  
  // 2. 入力値検証
  if (!isValidCodeFormat(code)) {
    await logFailedAttempt(ip, code, "INVALID_FORMAT")
    return Response.json({ valid: false, reason: "INVALID_FORMAT" })
  }
  
  // 3. DB検証
  const company = await db.company.findUnique({
    where: { code }
  })
  
  if (!company) {
    await logFailedAttempt(ip, code, "NOT_FOUND")
    return Response.json({ valid: false, reason: "INVALID_CODE" })
  }
  
  // 4. 各種チェック
  if (!company.isActive) {
    await logFailedAttempt(ip, code, "INACTIVE")
    return Response.json({ valid: false, reason: "INACTIVE" })
  }
  
  if (company.codeUsage >= company.codeLimit) {
    await logFailedAttempt(ip, code, "LIMIT_EXCEEDED")
    return Response.json({ valid: false, reason: "LIMIT_EXCEEDED" })
  }
  
  if (company.codeExpires && new Date() > company.codeExpires) {
    await logFailedAttempt(ip, code, "EXPIRED")
    return Response.json({ valid: false, reason: "EXPIRED" })
  }
  
  // 5. 成功ログ記録
  await logSuccessfulVerification(ip, code, company.id)
  
  return Response.json({
    valid: true,
    company: {
      id: company.id,
      name: company.name,
    }
  })
}
```

### 3. 使用回数制限

```typescript
// 企業コード作成時に上限を設定
await db.company.create({
  data: {
    name: "株式会社ACME",
    code: "ACME-2026-A3F7",
    codeLimit: 30,        // 契約人数分
    codeUsage: 0,         // 初期値
    codeExpires: null,    // 有効期限なし（オプション）
    isActive: true,
  }
})

// ユーザー登録時に使用回数を増やす（Webhook内）
await db.company.update({
  where: { id: company.id },
  data: {
    codeUsage: { increment: 1 },
  }
})
```

### 4. 有効期限設定（オプション）

```typescript
// 有効期限付き企業コード（例: 30日後に失効）
const expiresAt = new Date()
expiresAt.setDate(expiresAt.getDate() + 30)

await db.company.update({
  where: { id: company.id },
  data: { codeExpires: expiresAt }
})
```

### 5. 即座に無効化

```typescript
// 管理者が企業コードを無効化
export async function revokeCompanyCode(companyId: string, adminId: string) {
  await db.company.update({
    where: { id: companyId },
    data: { isActive: false }
  })
  
  // 監査ログに記録
  await db.auditLog.create({
    data: {
      action: "REVOKE_COMPANY_CODE",
      performedBy: adminId,
      targetId: companyId,
      timestamp: new Date(),
    }
  })
}
```

---

## 認証セキュリティ

### 1. Clerkのセキュリティ機能

Clerkは業界標準のセキュリティ機能を提供しています：

| 機能 | 説明 |
|------|------|
| **HTTPS必須** | 全通信をTLS 1.2以上で暗号化 |
| **パスワードハッシュ化** | bcrypt による強力なハッシュ化 |
| **セッション管理** | JWT（JSON Web Token）による安全なセッション |
| **CSRF保護** | Cross-Site Request Forgery 対策 |
| **XSS保護** | Content Security Policy (CSP) 設定 |
| **ブルートフォース対策** | ログイン試行回数制限 |

### 2. パスワードポリシー

```typescript
// Clerk Dashboard で設定
passwordPolicy: {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecialChar: false, // MVP段階では不要
}
```

### 3. セッション管理

```typescript
// Clerkのセッション設定
sessionSettings: {
  tokenLifetime: 900,        // 15分（900秒）
  refreshTokenLifetime: 2592000,  // 30日
  inactivityTimeout: 900,    // 15分間操作なしでログアウト
}
```

### 4. 将来実装：二要素認証（2FA）

```typescript
// MVP後に実装
// Clerk Dashboard > User Authentication > Two-factor authentication
twoFactorAuth: {
  enabled: false,  // MVP段階では無効
  methods: ["SMS", "TOTP"],  // 将来実装時
  required: false,  // 管理者のみ必須にする等
}
```

---

## データ保護

### 1. データ暗号化

| データ種別 | 保管場所 | 暗号化方式 |
|-----------|---------|----------|
| **認証情報** | Clerk | bcrypt（パスワードハッシュ化） |
| **個人情報** | Supabase | AES-256（at-rest encryption） |
| **通信** | HTTPS | TLS 1.2以上 |

### 2. 個人情報の最小化（PII最小化）

```typescript
// 必要最小限の個人情報のみ収集
interface UserProfile {
  required: {
    email: string,       // 必須（認証に必要）
    name: string,        // 必須（表示に必要）
  },
  optional: {
    nameKana: string,    // オプション
    department: string,  // オプション
    photoUrl: string,    // オプション
  },
  notCollected: {
    // 以下は収集しない
    birthDate: never,
    address: never,
    phoneNumber: never,
    socialSecurityNumber: never,
  },
}
```

### 3. 企業間データ分離（マルチテナント）

```typescript
// Supabase Row Level Security (RLS) で実装
-- ユーザーは自分の企業のデータのみ閲覧可能
CREATE POLICY "Users can only see their company's data"
ON users FOR SELECT
USING (company_id = current_setting('app.current_company_id')::uuid);

-- プロジェクトも同様
CREATE POLICY "Users can only see their company's projects"
ON projects FOR SELECT
USING (
  user_id IN (
    SELECT id FROM users WHERE company_id = current_setting('app.current_company_id')::uuid
  )
);
```

### 4. 退職者データの取り扱い

```typescript
// 退職者のアカウント無効化（将来実装）
export async function deactivateUser(userId: string) {
  // 1. Clerk でアカウント無効化
  await clerkClient.users.updateUser(userId, { banned: true })
  
  // 2. DB でステータス更新
  await db.user.update({
    where: { id: userId },
    data: {
      isActive: false,
      deactivatedAt: new Date(),
    }
  })
  
  // 3. 30日後に個人情報を匿名化
  scheduleAnonymization(userId, 30)
  
  // 4. 90日後に完全削除
  scheduleDeletion(userId, 90)
}
```

---

## 脆弱性対策

### 1. OWASP Top 10 対策

| 脆弱性 | 対策 | 実装 |
|--------|------|------|
| **A01: アクセス制御の不備** | RBAC、RLS | Clerk + Supabase RLS |
| **A02: 暗号化の失敗** | HTTPS、AES-256 | TLS 1.2以上、at-rest encryption |
| **A03: インジェクション** | パラメータ化クエリ | Prisma ORM |
| **A04: 安全でない設計** | セキュアコーディング | レビュー・テスト |
| **A05: セキュリティ設定ミス** | デフォルト設定の変更 | Clerk設定、環境変数管理 |
| **A06: 脆弱なコンポーネント** | 依存関係の定期更新 | Dependabot |
| **A07: 認証の失敗** | Clerk標準機能 | 多層防御 |
| **A08: データ整合性の失敗** | 署名検証 | Webhook署名検証 |
| **A09: ログとモニタリングの不備** | 監査ログ | Sentry、独自ログ |
| **A10: SSRF** | URL検証 | 外部URL呼び出し時に検証 |

### 2. XSS（Cross-Site Scripting）対策

```typescript
// React は自動的にエスケープするが、dangerouslySetInnerHTML は使わない

// ❌ Bad
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ Good
<div>{userInput}</div>

// Content Security Policy (CSP) 設定
// next.config.js
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data:;
  font-src 'self';
  connect-src 'self' https://api.clerk.com;
`
```

### 3. CSRF（Cross-Site Request Forgery）対策

```typescript
// Clerk は標準で CSRF トークンを発行
// Next.js の API Routes も CSRF 保護あり

// 追加でカスタムトークン検証（必要に応じて）
export async function POST(req: Request) {
  const csrfToken = req.headers.get("x-csrf-token")
  
  if (!isValidCsrfToken(csrfToken)) {
    return Response.json({ error: "Invalid CSRF token" }, { status: 403 })
  }
  
  // 処理続行
}
```

### 4. SQLインジェクション対策

```typescript
// Prisma ORM はパラメータ化クエリを使用（安全）

// ❌ Bad: 生のSQL（脆弱）
db.$executeRaw`SELECT * FROM users WHERE email = '${userInput}'`

// ✅ Good: パラメータ化クエリ
db.user.findUnique({ where: { email: userInput } })
```

---

## 監査ログ

### 1. 記録すべきイベント

| カテゴリ | イベント | 記録内容 |
|---------|---------|---------|
| **認証** | ログイン成功/失敗 | ユーザーID、IP、タイムスタンプ |
| **認証** | パスワードリセット | ユーザーID、IP、タイムスタンプ |
| **認証** | アカウント作成 | ユーザーID、企業コード、IP |
| **企業コード** | 検証成功/失敗 | 企業コード、IP、理由 |
| **企業コード** | 生成 | 管理者ID、企業ID、タイムスタンプ |
| **企業コード** | 無効化 | 管理者ID、企業ID、理由 |
| **権限** | ロール変更 | 管理者ID、対象ユーザーID、変更内容 |
| **データ** | 個人情報変更 | ユーザーID、変更項目 |

### 2. 監査ログのデータモデル

```prisma
model AuditLog {
  id            String   @id @default(uuid())
  
  // イベント情報
  eventType     String   // "LOGIN", "COMPANY_CODE_VERIFY", etc.
  eventCategory String   // "AUTH", "COMPANY_CODE", "PERMISSION", etc.
  eventStatus   String   // "SUCCESS", "FAILURE"
  
  // アクター（実行者）
  actorId       String?  // ユーザーID（ログイン前はnull）
  actorIp       String
  actorUserAgent String?
  
  // ターゲット
  targetId      String?  // 対象のリソースID
  targetType    String?  // "USER", "COMPANY", "PROJECT", etc.
  
  // 詳細
  details       Json?    // 追加の詳細情報
  reason        String?  // 失敗理由等
  
  createdAt     DateTime @default(now())
  
  @@index([eventType])
  @@index([eventCategory])
  @@index([actorId])
  @@index([createdAt])
}
```

### 3. 監査ログの保存期間

| ログ種別 | 保存期間 | 理由 |
|---------|---------|------|
| **認証ログ** | 1年間 | セキュリティインシデント調査 |
| **企業コードログ** | 3年間 | 契約管理、不正利用調査 |
| **管理者操作ログ** | 3年間 | コンプライアンス、監査対応 |
| **エラーログ** | 1年間 | 障害調査、パフォーマンス改善 |

---

## プライバシー保護

### 1. 個人情報保護法対応

```typescript
// ユーザーの同意取得
interface PrivacyConsent {
  termsOfService: boolean,      // 利用規約への同意
  privacyPolicy: boolean,       // プライバシーポリシーへの同意
  dataProcessing: boolean,      // データ処理への同意
  consentDate: Date,
}

// 同意記録をDBに保存
await db.userConsent.create({
  data: {
    userId,
    termsOfService: true,
    privacyPolicy: true,
    dataProcessing: true,
    consentDate: new Date(),
  }
})
```

### 2. データポータビリティ（将来実装）

```typescript
// ユーザーが自分のデータをダウンロード可能
export async function exportUserData(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } })
  const projects = await db.project.findMany({ where: { userId } })
  const feedbacks = await db.feedback.findMany({ where: { feedbackerId: userId } })
  
  return {
    profile: user,
    projects,
    feedbacks,
    exportDate: new Date(),
  }
}
```

### 3. 削除権（忘れられる権利）

```typescript
// ユーザーのデータ完全削除（将来実装）
export async function deleteUserData(userId: string) {
  // 1. Clerkでアカウント削除
  await clerkClient.users.deleteUser(userId)
  
  // 2. DBから完全削除
  await db.user.delete({ where: { id: userId } })
  
  // 3. 関連データも削除（カスケード削除）
  // Prisma Schema で onDelete: Cascade 設定
}
```

---

## セキュリティチェックリスト

### MVP リリース前チェック

- [ ] Clerk プロジェクト設定完了
- [ ] Webhook 署名検証実装
- [ ] 企業コード検証のレート制限実装
- [ ] HTTPS 通信必須化
- [ ] 環境変数の安全な管理（.env.local、Vercel Secrets）
- [ ] CSP（Content Security Policy）設定
- [ ] Supabase RLS（Row Level Security）設定
- [ ] 監査ログ実装
- [ ] エラーハンドリング実装
- [ ] セキュリティテスト実施

### 本番運用前チェック

- [ ] セキュリティ監査実施
- [ ] 脆弱性診断実施
- [ ] プライバシーポリシー公開
- [ ] 利用規約公開
- [ ] インシデント対応手順書作成
- [ ] バックアップ・リストア手順確認
- [ ] 監視・アラート設定

---

## 次のステップ

1. [実装状況](./status.md) で進捗を追跡
2. セキュリティテスト計画作成
3. インシデント対応手順書作成（本番前）

---

**© 2025 Hue-ish / TRANSFER Project. All rights reserved.**

