"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { ProgressSection, type ProgressStep } from "./progress-section"

export interface DashboardProgress {
  projectCreated: boolean
  practiceGoalSet: boolean
  practiceRecordWritten: boolean
  sessionAttended: boolean
  feedbackGiven: boolean
  feedbackReceived: boolean
}

function buildProjectSteps(progress: DashboardProgress): ProgressStep[] {
  return [
    {
      id: "project-create",
      label: "プロジェクトを作成する",
      completed: progress.projectCreated,
      active: !progress.projectCreated,
      href: "/dashboard/projects/new",
    },
    {
      id: "practice-goal",
      label: "今月の実践目標を設定する",
      completed: progress.practiceGoalSet,
      active: progress.projectCreated && !progress.practiceGoalSet,
      href: "/dashboard/projects",
    },
    {
      id: "practice-record",
      label: "実践記録を書く",
      completed: progress.practiceRecordWritten,
      active: progress.practiceGoalSet && !progress.practiceRecordWritten,
      href: "/dashboard/projects",
    },
    {
      id: "session-attend",
      label: "セッションに参加する",
      completed: progress.sessionAttended,
      active: progress.practiceRecordWritten && !progress.sessionAttended,
      href: "/dashboard/sessions",
    },
  ]
}

function buildFeedbackSteps(progress: DashboardProgress): ProgressStep[] {
  return [
    {
      id: "feedback-give",
      label: "他のメンバーにフィードバックする",
      completed: progress.feedbackGiven,
      active: !progress.feedbackGiven,
      href: "/dashboard/board",
    },
    {
      id: "feedback-receive",
      label: "フィードバックを確認する",
      completed: progress.feedbackReceived,
      active: progress.feedbackGiven && !progress.feedbackReceived,
      href: "/dashboard/projects",
    },
  ]
}

export function DashboardHome() {
  const [progress, setProgress] = useState<DashboardProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/dashboard/progress")
      .then((res) => res.json())
      .then((data: DashboardProgress) => {
        setProgress(data)
        setIsLoading(false)
      })
      .catch(() => {
        setIsLoading(false)
      })
  }, [])

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (!progress) {
    return <DashboardError />
  }

  const projectSteps = buildProjectSteps(progress)
  const feedbackSteps = buildFeedbackSteps(progress)

  const projectAllCompleted = projectSteps.every((s) => s.completed)
  const feedbackAllCompleted = feedbackSteps.every((s) => s.completed)
  const hasActiveTask =
    projectSteps.some((s) => s.active) || feedbackSteps.some((s) => s.active)

  return (
    <div className="max-w-2xl mx-auto space-y-8 px-4 py-6">
      <DashboardHeader />

      <TodoCard
        projectSteps={projectSteps}
        feedbackSteps={feedbackSteps}
        projectAllCompleted={projectAllCompleted}
        feedbackAllCompleted={feedbackAllCompleted}
        hasActiveTask={hasActiveTask}
      />

      {projectAllCompleted && feedbackAllCompleted && <CompletionCard />}
    </div>
  )
}

function DashboardHeader() {
  return (
    <div>
      <h1 className="text-3xl font-bold">ホーム</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        現在の進捗状況と、今やるべきことを確認できます
      </p>
    </div>
  )
}

interface TodoCardProps {
  projectSteps: ProgressStep[]
  feedbackSteps: ProgressStep[]
  projectAllCompleted: boolean
  feedbackAllCompleted: boolean
  hasActiveTask: boolean
}

function TodoCard({
  projectSteps,
  feedbackSteps,
  projectAllCompleted,
  feedbackAllCompleted,
  hasActiveTask,
}: TodoCardProps) {
  return (
    <Card className="border-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <span>やること</span>
          </CardTitle>
          {hasActiveTask ? (
            <Badge className="bg-primary/10 text-primary border-primary/20 text-xs font-medium">
              アクション必要
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="bg-green-100 text-green-700 text-xs"
            >
              すべて完了
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <ProgressSection
          title="マイプロジェクト進捗"
          steps={projectSteps}
          allCompleted={projectAllCompleted}
        />

        <ProgressSection
          title="マイフィードバック進捗"
          steps={feedbackSteps}
          allCompleted={feedbackAllCompleted}
        />
      </CardContent>
    </Card>
  )
}

function CompletionCard() {
  return (
    <Card className="bg-muted/30 border-dashed">
      <CardContent className="py-5 text-center space-y-3">
        <CheckCircle2 className="h-8 w-8 mx-auto text-green-600" />
        <div>
          <p className="font-medium text-sm">
            現在のタスクはすべて完了しています
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            他のメンバーのプロジェクトにフィードバックやコメントをしてみましょう
          </p>
        </div>
        <Button variant="link" asChild className="mt-1">
          <Link href="/dashboard/board">
            掲示板を見る
            <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-pulse px-4 py-6">
      <div className="h-8 bg-muted rounded w-1/3" />
      <div className="h-4 bg-muted rounded w-1/2" />
      <div className="h-48 bg-muted rounded-xl" />
      <div className="h-40 bg-muted rounded-xl" />
    </div>
  )
}

function DashboardError() {
  return (
    <div className="max-w-2xl mx-auto text-center py-16 text-muted-foreground px-4">
      データの取得に失敗しました。ページを再読み込みしてください。
    </div>
  )
}
