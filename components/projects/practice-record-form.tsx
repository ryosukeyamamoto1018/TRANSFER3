"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Project } from "@/lib/mock-data"
import { ArrowLeft, Save } from "lucide-react"

interface PracticeRecordFormProps {
  project: Project
}

interface FormData {
  whatDidYouDo: string
  whatDidYouLearn: string
  whatToConsider: string
}

export function PracticeRecordForm({ project }: PracticeRecordFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    whatDidYouDo: "",
    whatDidYouLearn: "",
    whatToConsider: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Mock save - in real app, call API
    setTimeout(() => {
      setIsLoading(false)
      router.push(`/dashboard/projects/${project.id}`)
    }, 1000)
  }

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Project Context */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">{project.title}</CardTitle>
          <CardDescription>今月の目標: {project.monthlyGoal}</CardDescription>
        </CardHeader>
      </Card>

      {/* What Did You Do */}
      <Card>
        <CardHeader>
          <CardTitle>今月実践したこと *</CardTitle>
          <CardDescription>今月実施した具体的なアクションを記録してください</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="実施した内容を具体的に記入してください（例: カジュアル面談を5件実施し、候補者からのフィードバックを収集しました）"
            value={formData.whatDidYouDo}
            onChange={(e) => handleChange("whatDidYouDo", e.target.value)}
            required
            rows={6}
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground mt-2">1000文字以内</p>
        </CardContent>
      </Card>

      {/* What Did You Learn */}
      <Card>
        <CardHeader>
          <CardTitle>実践して気づいたこと *</CardTitle>
          <CardDescription>実践を通じて学んだこと、発見したことを記録してください</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="実践から得られた気づきや学びを記入してください（例: 候補者との早期接点が重要だと実感しました）"
            value={formData.whatDidYouLearn}
            onChange={(e) => handleChange("whatDidYouLearn", e.target.value)}
            required
            rows={6}
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground mt-2">1000文字以内</p>
        </CardContent>
      </Card>

      {/* What to Consider */}
      <Card>
        <CardHeader>
          <CardTitle>もう少し検討したいところ *</CardTitle>
          <CardDescription>課題や改善の余地があると感じた点を記録してください</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="さらに検討が必要な点や課題を記入してください（例: 面談担当者の負担軽減策が必要です）"
            value={formData.whatToConsider}
            onChange={(e) => handleChange("whatToConsider", e.target.value)}
            required
            rows={6}
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground mt-2">1000文字以内</p>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          戻る
        </Button>
        <Button type="submit" disabled={isLoading}>
          <Save className="h-4 w-4 mr-2" />
          {isLoading ? "保存中..." : "保存して完了"}
        </Button>
      </div>
    </form>
  )
}
