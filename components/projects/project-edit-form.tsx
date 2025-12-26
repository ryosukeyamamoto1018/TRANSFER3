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
import { projectGenres, learningOutcomes, type Project } from "@/lib/mock-data"
import { X } from "lucide-react"

interface ProjectEditFormProps {
  project: Project
}

export function ProjectEditForm({ project }: ProjectEditFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: project.title,
    genre: project.genre,
    customGenre: "",
    background: project.background,
    problemAnalysis: project.problemAnalysis,
    solution: project.solution,
    monthlyGoal: project.monthlyGoal,
    loTags: project.loTags,
    visibility: project.visibility,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    setTimeout(() => {
      setIsLoading(false)
      router.push(`/dashboard/projects/${project.id}`)
    }, 1000)
  }

  const handleChange = (field: string, value: string | string[]) => {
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
      <Card>
        <CardHeader>
          <CardTitle>基本情報</CardTitle>
          <CardDescription>プロジェクトの概要を更新します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">プロジェクト名 *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              required
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="genre">ジャンル *</Label>
            <Select value={formData.genre} onValueChange={(value) => handleChange("genre", value)}>
              <SelectTrigger id="genre">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {projectGenres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="visibility">公開設定</Label>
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
              value={formData.background}
              onChange={(e) => handleChange("background", e.target.value)}
              required
              rows={5}
              maxLength={1000}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>課題分析</CardTitle>
          <CardDescription>LOを活用して課題を特定・定義します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="problemAnalysis">課題分析 *</Label>
            <Textarea
              id="problemAnalysis"
              value={formData.problemAnalysis}
              onChange={(e) => handleChange("problemAnalysis", e.target.value)}
              required
              rows={8}
              maxLength={2000}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>解決策</CardTitle>
          <CardDescription>具体的なアクションプランを設定します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="solution">解決策 *</Label>
            <Textarea
              id="solution"
              value={formData.solution}
              onChange={(e) => handleChange("solution", e.target.value)}
              required
              rows={8}
              maxLength={2000}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>このプロジェクトで活用するLO</CardTitle>
          <CardDescription>プロジェクト全体で活用するラーニング・アウトカムを選択します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>関連するLO（複数選択可）</Label>
            <div className="flex flex-wrap gap-2">
              {learningOutcomes.map((lo) => (
                <Badge
                  key={lo.id}
                  variant={formData.loTags.includes(lo.id) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/20 transition-colors"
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
                      <button type="button" onClick={() => removeLOTag(loId)} className="ml-1 hover:text-destructive">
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

      <Card>
        <CardHeader>
          <CardTitle>今月の取り組み目標</CardTitle>
          <CardDescription>今月達成したい目標を設定します</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="monthlyGoal">今月の取り組み目標 *</Label>
            <Textarea
              id="monthlyGoal"
              value={formData.monthlyGoal}
              onChange={(e) => handleChange("monthlyGoal", e.target.value)}
              required
              rows={4}
              maxLength={500}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()} className="bg-transparent">
          キャンセル
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "更新中..." : "プロジェクトを更新"}
        </Button>
      </div>
    </form>
  )
}
