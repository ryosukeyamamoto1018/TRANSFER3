"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { demoAccounts } from "@/lib/mock-data"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    setTimeout(() => {
      const account = demoAccounts.find((acc) => acc.email === email && acc.password === password)

      if (account) {
        localStorage.setItem("user", JSON.stringify(account.user))
        setIsLoading(false)
        router.push("/dashboard")
      } else {
        setError("メールアドレスまたはパスワードが正しくありません")
        setIsLoading(false)
      }
    }, 1000)
  }

  const handleDemoLogin = (accountEmail: string, accountPassword: string) => {
    setEmail(accountEmail)
    setPassword(accountPassword)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-blue-900">デモアカウント</h3>
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-start text-left bg-transparent"
            onClick={() => handleDemoLogin("participant@demo.com", "demo123")}
          >
            <div className="flex w-full items-center justify-between">
              <span>受講者アカウント</span>
              <span className="text-xs text-muted-foreground">participant@demo.com</span>
            </div>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-start text-left bg-transparent"
            onClick={() => handleDemoLogin("hr@demo.com", "demo123")}
          >
            <div className="flex w-full items-center justify-between">
              <span>人事アカウント</span>
              <span className="text-xs text-muted-foreground">hr@demo.com</span>
            </div>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-start text-left bg-transparent"
            onClick={() => handleDemoLogin("admin@demo.com", "demo123")}
          >
            <div className="flex w-full items-center justify-between">
              <span>管理者アカウント</span>
              <span className="text-xs text-muted-foreground">admin@demo.com</span>
            </div>
          </Button>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">または</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">メールアドレス</Label>
          <Input
            id="email"
            type="email"
            placeholder="example@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">パスワード</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "ログイン中..." : "ログイン"}
        </Button>
        <div className="text-center text-sm text-muted-foreground">
          アカウントをお持ちでない方は{" "}
          <Link href="/register" className="text-primary hover:underline">
            新規登録
          </Link>
        </div>
      </form>

      <p className="text-center text-xs text-muted-foreground">将来的にClerkによるGoogleアカウント連携をサポート予定</p>
    </div>
  )
}
