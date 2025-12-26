"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"
import { Calendar, Video, FileText, Users, ArrowRight, CheckCircle2, ClipboardCheck } from "lucide-react"
import { mockProjects, mockSessions, mockPracticeRecords } from "@/lib/mock-data"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

export default function DashboardPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [goalChecked, setGoalChecked] = useState(false)
  const [sessionRsvp, setSessionRsvp] = useState<"attending" | "not-attending" | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem("user")
      if (user) {
        const parsedUser = JSON.parse(user)
        setUserId(parsedUser.id)
      }
    }
  }, [])

  useEffect(() => {
    if (userId) {
      setSessionRsvp(mockSessions.find((s) => s.userId === userId)?.attendance || null)
    }
  }, [userId])

  if (!userId) {
    return null
  }

  const userProjects = mockProjects.filter((p) => p.userId === userId)
  const upcomingSession = mockSessions
    .filter((s) => s.status === "upcoming")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
  const completedSessions = mockSessions.filter((s) => s.status === "completed")
  const latestCompletedSession =
    completedSessions.length > 0
      ? completedSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
      : null
  const isSessionToday = upcomingSession
    ? new Date(upcomingSession.date).toDateString() === new Date().toDateString()
    : false
  const recentPracticeRecords = mockPracticeRecords
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())
  const latestPracticeRecord = recentPracticeRecords[0]
  const hasRecentSessionReport =
    latestCompletedSession &&
    mockPracticeRecords.some(
      (r) =>
        r.userId === userId &&
        r.hasSessionReport &&
        new Date(r.sessionDate).getTime() >= new Date(latestCompletedSession.date).getTime(),
    )

  if (userProjects.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <Card className="max-w-xl w-full border-2">
          <CardHeader className="text-center space-y-4 pb-4">
            <CardTitle className="text-2xl font-bold">まずは取り組むテーマを設定しましょう</CardTitle>
            <CardDescription className="text-base">TRANSFERでは、1つのテーマに数ヶ月かけて取り組みます</CardDescription>
          </CardHeader>
          <CardContent className="pb-6">
            <Button className="w-full" size="lg" asChild>
              <Link href="/dashboard/projects?action=new">プロジェクトを作成する</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isSessionToday && upcomingSession) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 px-4 py-8">
        <div className="text-center mb-6">
          <Badge variant="secondary" className="bg-primary/10 text-primary font-medium mb-2">
            今日のアクション
          </Badge>
          <h1 className="text-2xl font-bold">今日はセッションの日です</h1>
        </div>

        <Card className="border-2">
          <CardHeader className="space-y-3 pb-4">
            <div className="space-y-2 text-center">
              <div className="flex items-center justify-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">
                  {new Date(upcomingSession.date).toLocaleDateString("ja-JP", {
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="text-muted-foreground">{upcomingSession.time}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-sm",
                    upcomingSession.sessionType === "planning" && "bg-blue-100 text-blue-700",
                    upcomingSession.sessionType === "practice" && "bg-purple-100 text-purple-700",
                  )}
                >
                  {upcomingSession.sessionType === "planning" ? "計画セッション" : "実践セッション"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pb-5">
            <Button className="w-full h-14 text-lg" asChild>
              <Link href={upcomingSession.zoomUrl} target="_blank">
                <Video className="h-5 w-5 mr-2" />
                セッションに参加（Zoom）
              </Link>
            </Button>
            <Button variant="outline" className="w-full h-12 bg-transparent" asChild>
              <Link href={`/dashboard/sessions/${upcomingSession.id}`}>
                <FileText className="h-4 w-4 mr-2" />
                ワークシートを開く
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-muted/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">セッション前の最終確認</CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <Button variant="outline" className="w-full bg-transparent" asChild>
              <Link href={`/dashboard/projects/${userProjects[0].id}`}>実践記録を確認・修正する</Link>
            </Button>
          </CardContent>
        </Card>

        <MonthlyFlowDiagram currentPhase="session" />
      </div>
    )
  }

  if (hasRecentSessionReport && latestCompletedSession) {
    const latestRecord = recentPracticeRecords.find(
      (r) => r.hasSessionReport && new Date(r.sessionDate).getTime() >= new Date(latestCompletedSession.date).getTime(),
    )

    const today = new Date()
    const goalDeadline = new Date(today.getFullYear(), today.getMonth() + 1, 0)

    return (
      <div className="max-w-2xl mx-auto space-y-8 px-4 py-8">
        <Card className="border-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              セッションレポートを確認しましょう
            </CardTitle>
            <CardDescription>振り返りから次の実践につなげてください</CardDescription>
          </CardHeader>
          <CardContent className="pb-5">
            <Button
              variant="outline"
              className="w-full h-12 bg-transparent hover:bg-teal-600 hover:text-white hover:border-teal-600 transition-colors"
              asChild
            >
              <Link href={`/dashboard/sessions/${latestCompletedSession.id}/report`}>
                <FileText className="h-4 w-4 mr-2" />
                レポートを見る
              </Link>
            </Button>
          </CardContent>
        </Card>

        {latestRecord?.nextMonthGoal && (
          <Card className="border-2">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5" />
                  今月の実践目標に取り組みましょう
                </CardTitle>
                <Badge variant="outline" className="text-sm">
                  期限: {goalDeadline.toLocaleDateString("ja-JP", { month: "long", day: "numeric" })}
                </Badge>
              </div>
              <CardDescription>目標を意識して実践を進めましょう</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pb-5">
              <div className="flex items-start gap-3 p-4 bg-background rounded-lg border-2 transition-colors hover:border-primary/50">
                <Checkbox
                  id="goal-check"
                  checked={goalChecked}
                  onCheckedChange={(checked) => setGoalChecked(checked === true)}
                  className="mt-1 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <label htmlFor="goal-check" className="flex-1 cursor-pointer">
                  <p className="text-base leading-relaxed">{latestRecord.nextMonthGoal}</p>
                </label>
              </div>
              <p className="text-sm text-muted-foreground text-center">実践できたらチェックをつけましょう</p>

              {goalChecked && (
                <Button className="w-full h-14 text-lg mt-4" asChild>
                  <Link href={`/dashboard/projects/${userProjects[0].id}/practice/new`}>実践記録を書く</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <MonthlyFlowDiagram currentPhase="reflection" />

        <Card className="bg-muted/30 border-dashed">
          <CardContent className="py-4 text-center space-y-3">
            <Users className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              時間があるときは、他のメンバーのプロジェクトに
              <br />
              フィードバックやコメントをしてみましょう
            </p>
            <Button variant="link" asChild className="mt-2">
              <Link href="/dashboard/projects">
                プロジェクト掲示板を見る
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 px-4 py-8">
      {upcomingSession && !isSessionToday && (
        <Card className="bg-muted/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">次回セッション</CardTitle>
              <Badge
                variant="secondary"
                className={cn(
                  "text-sm",
                  upcomingSession.sessionType === "planning" && "bg-blue-100 text-blue-700",
                  upcomingSession.sessionType === "practice" && "bg-purple-100 text-purple-700",
                )}
              >
                {upcomingSession.sessionType === "planning" ? "計画" : "実践"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pb-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-base">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {new Date(upcomingSession.date).toLocaleDateString("ja-JP", {
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="text-muted-foreground text-sm">{upcomingSession.time}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>参加予定: {upcomingSession.participants}名</span>
              </div>
            </div>

            {sessionRsvp && (
              <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">出欠: {sessionRsvp === "attending" ? "参加" : "不参加"}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSessionRsvp(null)}>
                  変更
                </Button>
              </div>
            )}
            {sessionRsvp === null && (
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setSessionRsvp("attending")}>
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  参加
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setSessionRsvp("not-attending")}
                >
                  ✕ 不参加
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <MonthlyFlowDiagram currentPhase="practice" />

      <Card className="bg-muted/30 border-dashed">
        <CardContent className="py-4 text-center space-y-3">
          <Users className="h-8 w-8 mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            実践期間中、時間があるときは
            <br />
            他のメンバーのプロジェクトにフィードバックやコメントをしてみましょう
          </p>
          <Button variant="link" asChild className="mt-2">
            <Link href="/dashboard/projects">
              プロジェクト掲示板を見る
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function MonthlyFlowDiagram({ currentPhase }: { currentPhase: "practice" | "record" | "session" | "reflection" }) {
  const phases = [
    { id: "create", label: "プロジェクト作成" },
    { id: "practice", label: "月次目標の実践" },
    { id: "record", label: "実践記録" },
    { id: "session", label: "セッション参加" },
    { id: "reflection", label: "レポート振り返り" },
    { id: "next", label: "次の実践" },
  ]

  return (
    <div className="py-8 space-y-4">
      <h3 className="text-sm font-medium text-center text-muted-foreground">毎月の流れ</h3>
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {phases.map((phase, index) => (
          <div key={phase.id} className="flex items-center gap-2">
            <div
              className={cn(
                "px-3 py-1.5 rounded-md text-sm transition-all",
                currentPhase === phase.id
                  ? "bg-primary/20 text-primary font-semibold border-2 border-primary" // Enhanced current phase visibility
                  : "bg-muted/50 text-muted-foreground",
              )}
            >
              {phase.label}
            </div>
            {index < phases.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
          </div>
        ))}
      </div>
    </div>
  )
}
