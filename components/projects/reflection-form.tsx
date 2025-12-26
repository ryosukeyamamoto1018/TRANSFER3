"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Project, PracticeRecord } from "@/lib/mock-data"
import { ArrowLeft, CheckCircle2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "lucide-react"
import { mockPracticeRecords } from "@/lib/mock-data"
import { Input } from "@/components/ui/input"

interface ReflectionFormProps {
  project: Project
  practiceRecord?: PracticeRecord
}

interface FormData {
  updatedProblemAnalysis: string
  updatedSolution: string
  nextMonthGoal: string
  nextMonthGoalDeadline: string
  sessionInsights: string
  feedbackComments: string
}

export function ReflectionForm({ project, practiceRecord }: ReflectionFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [hasChanges, setHasChanges] = useState({
    problemAnalysis: false,
    solution: false,
  })

  const getDefaultDeadline = () => {
    const nextMonth = new Date()
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0)
    return lastDay.toISOString().split("T")[0]
  }

  const [formData, setFormData] = useState<FormData>({
    updatedProblemAnalysis: project.problemAnalysis,
    updatedSolution: project.solution,
    nextMonthGoal: "",
    nextMonthGoalDeadline: getDefaultDeadline(),
    sessionInsights: "",
    feedbackComments: "",
  })

  useEffect(() => {
    const storageKey = `reflection-form-${project.id}`
    const savedData = localStorage.getItem(storageKey)
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData)
        setFormData(parsed)
        setHasChanges({
          problemAnalysis: parsed.updatedProblemAnalysis !== project.problemAnalysis,
          solution: parsed.updatedSolution !== project.solution,
        })
      } catch (e) {
        console.error("Failed to parse saved form data", e)
      }
    }
  }, [project.id, project.problemAnalysis, project.solution])

  useEffect(() => {
    const storageKey = `reflection-form-${project.id}`
    localStorage.setItem(storageKey, JSON.stringify(formData))
  }, [formData, project.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Mock save - in real app, call API
    setTimeout(() => {
      setIsLoading(false)
      const storageKey = `reflection-form-${project.id}`
      localStorage.removeItem(storageKey)

      // Redirect to session report page
      const latestPractice = mockPracticeRecords.find((r) => r.projectId === project.id)
      if (latestPractice) {
        router.push(`/dashboard/sessions/${latestPractice.sessionDate}/report`)
      } else {
        router.push(`/dashboard/projects/${project.id}`)
      }
    }, 1000)
  }

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Track if problem analysis or solution has been changed
    if (field === "updatedProblemAnalysis") {
      setHasChanges((prev) => ({ ...prev, problemAnalysis: value !== project.problemAnalysis }))
    } else if (field === "updatedSolution") {
      setHasChanges((prev) => ({ ...prev, solution: value !== project.solution }))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          フィードバックを参考に、課題分析と解決策を見直してください。変更がない場合はそのまま次のステップに進めます。
        </AlertDescription>
      </Alert>

      {/* Practice Record Reference */}
      {practiceRecord && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">今月の実施内容</CardTitle>
            <CardDescription>プロジェクトの背景と今月の実践記録</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Project Context */}
            <div className="border-b pb-4">
              <h3 className="font-semibold text-sm mb-3 text-primary">プロジェクト基本情報</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">前提・背景情報</p>
                  <p className="text-sm text-muted-foreground">{project.background}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">課題分析</p>
                  <p className="text-sm text-muted-foreground">{project.problemAnalysis}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">解決策</p>
                  <p className="text-sm text-muted-foreground">{project.solution}</p>
                </div>
              </div>
            </div>

            {/* Monthly Practice Record */}
            <div>
              <h3 className="font-semibold text-sm mb-3 text-primary">今月の実践記録</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">今月の目標</p>
                  <p className="text-sm text-muted-foreground">{project.monthlyGoal}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">取り組んだこと</p>
                  <p className="text-sm text-muted-foreground">{practiceRecord.whatDidYouDo}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">実施して気づいたこと</p>
                  <p className="text-sm text-muted-foreground">{practiceRecord.whatDidYouLearn}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">検討/相談したいところ</p>
                  <p className="text-sm text-muted-foreground">{practiceRecord.whatToConsider}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Updated Problem Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>課題分析の見直し</CardTitle>
          <CardDescription>
            フィードバックを踏まえて課題分析を更新してください（変更なしも可）
            {hasChanges.problemAnalysis && <span className="text-orange-500 ml-2">変更あり</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formData.updatedProblemAnalysis}
            onChange={(e) => handleChange("updatedProblemAnalysis", e.target.value)}
            rows={8}
            maxLength={2000}
          />
          <p className="text-xs text-muted-foreground mt-2">2000文字以内</p>
        </CardContent>
      </Card>

      {/* Updated Solution */}
      <Card>
        <CardHeader>
          <CardTitle>解決策の見直し</CardTitle>
          <CardDescription>
            フィードバックを踏まえて解決策を更新してください（変更なしも可）
            {hasChanges.solution && <span className="text-orange-500 ml-2">変更あり</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={formData.updatedSolution}
            onChange={(e) => handleChange("updatedSolution", e.target.value)}
            rows={8}
            maxLength={2000}
          />
          <p className="text-xs text-muted-foreground mt-2">2000文字以内</p>
        </CardContent>
      </Card>

      {/* Session Insights */}
      <Card>
        <CardHeader>
          <CardTitle>セッションで得られた気づき *</CardTitle>
          <CardDescription>今回のセッションで得られた気づきや学びを記録してください</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="セッションから得られた気づきを記入してください"
            value={formData.sessionInsights}
            onChange={(e) => handleChange("sessionInsights", e.target.value)}
            required
            rows={5}
            maxLength={1000}
          />
          <p className="text-xs text-muted-foreground mt-2">1000文字以内</p>
        </CardContent>
      </Card>

      {/* Next Month Goal */}
      <Card>
        <CardHeader>
          <CardTitle>次の1ヶ月の取り組み目標 *</CardTitle>
          <CardDescription>来月実践する具体的なアクションを設定してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="deadline" className="text-sm font-medium mb-2 block">
              実施期限 *
            </label>
            <Input
              id="deadline"
              type="date"
              value={formData.nextMonthGoalDeadline}
              onChange={(e) => handleChange("nextMonthGoalDeadline", e.target.value)}
              required
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div>
            <label htmlFor="goal" className="text-sm font-medium mb-2 block">
              目標内容 *
            </label>
            <Textarea
              id="goal"
              placeholder="次の1ヶ月で実践する内容を記入してください"
              value={formData.nextMonthGoal}
              onChange={(e) => handleChange("nextMonthGoal", e.target.value)}
              required
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-2">500文字以内</p>
          </div>
        </CardContent>
      </Card>

      {/* Feedback Comments */}
      <Card>
        <CardHeader>
          <CardTitle>フィードバックしてくれた人へのコメント</CardTitle>
          <CardDescription>フィードバックへの感謝や応答を記入してください（任意）</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="フィードバックへの感謝や気づきを共有してください"
            value={formData.feedbackComments}
            onChange={(e) => handleChange("feedbackComments", e.target.value)}
            rows={4}
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground mt-2">500文字以内</p>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          戻る
        </Button>
        <Button type="submit" disabled={isLoading}>
          <CheckCircle2 className="h-4 w-4 mr-2" />
          {isLoading ? "提出中..." : "提出する"}
        </Button>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>提出後も再編集が可能です</AlertDescription>
      </Alert>
    </form>
  )
}
