"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { projectGenres, learningOutcomes } from "@/lib/mock-data"
import { X } from "lucide-react"

interface ProjectFormData {
  title: string
  genre: string
  customGenre: string
  background: string
  problemAnalysis: string
  solution: string
  monthlyGoal: string
  loTags: string[]
  visibility: "public" | "private"
}

export function ProjectForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<ProjectFormData>({
    title: "",
    genre: "",
    customGenre: "",
    background: "",
    problemAnalysis: "",
    solution: "",
    monthlyGoal: "",
    loTags: [],
    visibility: "public",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    setTimeout(() => {
      // In production, this would create the project in the database first
      setIsLoading(false)
      router.push(`/dashboard/projects/proj-1`)
    }, 1000)
  }

  const handleChange = (field: keyof ProjectFormData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleLOTag = (loId: string) => {
    setFormData((prev) => ({
      ...prev,
      loTags: prev.loTags.includes(loId) ? prev.loTags.filter((id) => id !== loId) : [...prev.loTags, loId],
    }))
  }

  const removeLOTag = (loId: string) => {
    setFormData((prev) => ({
      ...prev,
      loTags: prev.loTags.filter((id) => id !== loId),
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Step 1: 基本情報 */}
      <Card>
        <CardHeader>
          <CardTitle>ステップ1: 基本情報</CardTitle>
          <CardDescription>プロジェクトの概要を設定します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">プロジェクト名 *</Label>
            <Input
              id="title"
              placeholder="例: 優秀な人材獲得のための採用戦略"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              required
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground">50文字以内推奨</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="genre">ジャンル *</Label>
            <Select value={formData.genre} onValueChange={(value) => handleChange("genre", value)}>
              <SelectTrigger id="genre">
                <SelectValue placeholder="ジャンルを選択" />
              </SelectTrigger>
              <SelectContent>
                {projectGenres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formData.genre === "その他" && (
              <Input
                placeholder="ジャンルを入力（20文字以内）"
                value={formData.customGenre}
                onChange={(e) => handleChange("customGenre", e.target.value)}
                maxLength={20}
              />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="visibility">公開設定（基本的に公開でお願いします）</Label>
            <Select
              value={formData.visibility}
              onValueChange={(value: "public" | "private") => handleChange("visibility", value)}
            >
              <SelectTrigger id="visibility">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">公開（同企業・同期に公開）</SelectItem>
                <SelectItem value="private">非公開（自分のみ）</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="background">前提・背景情報 *</Label>
            <Textarea
              id="background"
              placeholder="初見の人に共有すべき情報（組織状況、過去の経緯、制約条件など）を記入してください"
              value={formData.background}
              onChange={(e) => handleChange("background", e.target.value)}
              required
              rows={5}
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground">1000文字以内</p>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: 課題分析 */}
      <Card>
        <CardHeader>
          <CardTitle>ステップ2: 課題分析</CardTitle>
          <CardDescription>課題を特定・定義します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="problemAnalysis">課題分析 *</Label>
            <Textarea
              id="problemAnalysis"
              placeholder="何が課題なのか？理想と現実のギャップは？根本原因は？"
              value={formData.problemAnalysis}
              onChange={(e) => handleChange("problemAnalysis", e.target.value)}
              required
              rows={8}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">2000文字以内</p>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: 打ち手提案 */}
      <Card>
        <CardHeader>
          <CardTitle>ステップ3: 打ち手提案</CardTitle>
          <CardDescription>具体的なアクションプランを設定します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="solution">打ち手提案 *</Label>
            <Textarea
              id="solution"
              placeholder="具体的なアクションプランと実行方法を記入してください"
              value={formData.solution}
              onChange={(e) => handleChange("solution", e.target.value)}
              required
              rows={8}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">2000文字以内</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="monthlyGoal">今月の取り組み目標 *</Label>
            <Textarea
              id="monthlyGoal"
              placeholder="この1ヶ月で実践可能な具体的な取り組みを記入してください"
              value={formData.monthlyGoal}
              onChange={(e) => handleChange("monthlyGoal", e.target.value)}
              required
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">500文字以内</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ステップ4: 活用するLO</CardTitle>
          <CardDescription>このプロジェクトで活用するLOを選択します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>活用するLO</Label>
            <div className="flex flex-wrap gap-2">
              {learningOutcomes.map((lo) => (
                <Badge
                  key={lo.id}
                  variant={formData.loTags.includes(lo.id) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleLOTag(lo.id)}
                  title={lo.description}
                >
                  {lo.tag}
                </Badge>
              ))}
            </div>
            {formData.loTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-sm text-muted-foreground">選択中:</span>
                {formData.loTags.map((loId) => {
                  const lo = learningOutcomes.find((l) => l.id === loId)
                  return (
                    <Badge key={loId} variant="default">
                      {lo?.tag}
                      <button type="button" onClick={() => removeLOTag(loId)} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()} className="bg-transparent">
          キャンセル
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "作成中..." : "プロジェクトを作成"}
        </Button>
      </div>
    </form>
  )
}
