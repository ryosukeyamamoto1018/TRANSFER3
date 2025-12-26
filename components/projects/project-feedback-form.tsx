"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Project } from "@/lib/mock-data"
import { learningOutcomes } from "@/lib/mock-data"

interface ProjectFeedbackFormProps {
  project: Project
}

export function ProjectFeedbackForm({ project }: ProjectFeedbackFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    comment: "",
    suggestion: "",
    encouragement: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    setTimeout(() => {
      setIsLoading(false)
      router.push(`/dashboard/projects/${project.id}`)
    }, 1000)
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const selectedLOs = learningOutcomes.filter((lo) => project.loTags.includes(lo.id))

  return (
    <div className="space-y-6">
      {/* Project Preview */}
      <Card>
        <CardHeader>
          <CardTitle>{project.title}</CardTitle>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline">{project.genre}</Badge>
            {selectedLOs.map((lo) => (
              <Badge key={lo.id} variant="outline">
                {lo.tag}
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">課題分析</p>
            <p className="text-sm text-muted-foreground line-clamp-3">{project.problemAnalysis}</p>
          </div>
          <div>
            <p className="text-sm font-medium mb-1">打ち手提案</p>
            <p className="text-sm text-muted-foreground line-clamp-3">{project.solution}</p>
          </div>
        </CardContent>
      </Card>

      {/* Feedback Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>フィードバック内容</CardTitle>
            <CardDescription>建設的なフィードバックを心がけましょう</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comment">コメント *</Label>
              <Textarea
                id="comment"
                placeholder="この取り組みについてどう思いますか？印象に残った点など"
                value={formData.comment}
                onChange={(e) => handleChange("comment", e.target.value)}
                required
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">500文字以内</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="suggestion">提案・アドバイス</Label>
              <Textarea
                id="suggestion"
                placeholder="さらに良くするためのアイデアや、試してみると良いことなど"
                value={formData.suggestion}
                onChange={(e) => handleChange("suggestion", e.target.value)}
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground">500文字以内</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="encouragement">励まし・応援メッセージ</Label>
              <Textarea
                id="encouragement"
                placeholder="励ましの言葉や応援メッセージ"
                value={formData.encouragement}
                onChange={(e) => handleChange("encouragement", e.target.value)}
                rows={3}
                maxLength={300}
              />
              <p className="text-xs text-muted-foreground">300文字以内</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()} className="bg-transparent">
            キャンセル
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "送信中..." : "フィードバックを送信"}
          </Button>
        </div>
      </form>
    </div>
  )
}
