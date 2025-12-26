"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Project } from "@/lib/mock-data"
import { learningOutcomes, mockPracticeRecords, mockProjectHistory } from "@/lib/mock-data"
import { ArrowLeft, Edit, Calendar, History, Plus } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface ProjectDetailProps {
  project: Project
}

export function ProjectDetail({ project }: ProjectDetailProps) {
  const selectedLOs = learningOutcomes.filter((lo) => project.loTags.includes(lo.id))
  const practiceRecords = mockPracticeRecords.filter((r) => r.projectId === project.id)

  const currentUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "{}") : { id: "" }
  const isCreator = currentUser.id === project.userId

  const [showBackgroundHistory, setShowBackgroundHistory] = useState(false)
  const [showProblemHistory, setShowProblemHistory] = useState(false)
  const [showSolutionHistory, setShowSolutionHistory] = useState(false)
  const [showGoalHistory, setShowGoalHistory] = useState(false)
  const [showLOHistory, setShowLOHistory] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  const projectHistory = mockProjectHistory
    .filter((h) => h.projectId === project.id)
    .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/projects">
            <ArrowLeft className="h-4 w-4 mr-2" />
            一覧に戻る
          </Link>
        </Button>
      </div>

      {/* Project Info */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={project.status === "in-progress" ? "default" : "secondary"}>
                  {project.status === "in-progress" ? "進行中" : "完了"}
                </Badge>
                <Badge variant="outline">{project.genre}</Badge>
              </div>
              <CardTitle className="text-2xl text-balance">{project.title}</CardTitle>
              <CardDescription className="mt-2">
                作成者: {project.userName} | 更新日: {new Date(project.updatedAt).toLocaleDateString("ja-JP")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">概要</TabsTrigger>
          <TabsTrigger value="practice">実践記録</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {isCreator && (
            <div className="flex justify-end">
              <Button variant="outline" asChild>
                <Link href={`/dashboard/projects/${project.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  概要を編集
                </Link>
              </Button>
            </div>
          )}

          {/* 前提・背景情報 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>前提・背景情報</CardTitle>
                {projectHistory.some((h) => h.updatedBackground) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowBackgroundHistory(!showBackgroundHistory)}>
                    <History className="h-4 w-4 mr-2" />
                    {showBackgroundHistory ? "履歴を隠す" : "修正履歴を見る"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">最新版</p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.background}</p>
              </div>

              {showBackgroundHistory && projectHistory.some((h) => h.updatedBackground) && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-xs font-semibold text-muted-foreground">過去のバージョン</p>
                  {projectHistory
                    .filter((h) => h.updatedBackground)
                    .map((record) => (
                      <div key={record.sessionDate} className="pl-3 border-l-2 border-muted">
                        <p className="text-xs text-muted-foreground mb-1">
                          {new Date(record.sessionDate).toLocaleDateString("ja-JP")} 更新
                        </p>
                        <div className="bg-muted/30 p-3 rounded">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{record.updatedBackground}</p>
                        </div>
                      </div>
                    ))}
                  <div className="pl-3 border-l-2 border-muted">
                    <p className="text-xs text-muted-foreground mb-1">初版</p>
                    <div className="bg-muted/30 p-3 rounded">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.background}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 課題分析 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>課題分析</CardTitle>
                {projectHistory.some((h) => h.updatedProblemAnalysis) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowProblemHistory(!showProblemHistory)}>
                    <History className="h-4 w-4 mr-2" />
                    {showProblemHistory ? "履歴を隠す" : "修正履歴を見る"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">最新版</p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.problemAnalysis}</p>
              </div>

              {showProblemHistory && projectHistory.some((h) => h.updatedProblemAnalysis) && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-xs font-semibold text-muted-foreground">過去のバージョン</p>
                  {projectHistory
                    .filter((h) => h.updatedProblemAnalysis)
                    .map((record) => (
                      <div key={record.sessionDate} className="pl-3 border-l-2 border-muted">
                        <p className="text-xs text-muted-foreground mb-1">
                          {new Date(record.sessionDate).toLocaleDateString("ja-JP")} 更新
                        </p>
                        <div className="bg-muted/30 p-3 rounded">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{record.updatedProblemAnalysis}</p>
                        </div>
                      </div>
                    ))}
                  <div className="pl-3 border-l-2 border-muted">
                    <p className="text-xs text-muted-foreground mb-1">初版</p>
                    <div className="bg-muted/30 p-3 rounded">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.problemAnalysis}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 解決策 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>解決策</CardTitle>
                {projectHistory.some((h) => h.updatedSolution) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowSolutionHistory(!showSolutionHistory)}>
                    <History className="h-4 w-4 mr-2" />
                    {showSolutionHistory ? "履歴を隠す" : "修正履歴を見る"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">最新版</p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.solution}</p>
              </div>

              {showSolutionHistory && projectHistory.some((h) => h.updatedSolution) && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-xs font-semibold text-muted-foreground">過去のバージョン</p>
                  {projectHistory
                    .filter((h) => h.updatedSolution)
                    .map((record) => (
                      <div key={record.sessionDate} className="pl-3 border-l-2 border-muted">
                        <p className="text-xs text-muted-foreground mb-1">
                          {new Date(record.sessionDate).toLocaleDateString("ja-JP")} 更新
                        </p>
                        <div className="bg-muted/30 p-3 rounded">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{record.updatedSolution}</p>
                        </div>
                      </div>
                    ))}
                  <div className="pl-3 border-l-2 border-muted">
                    <p className="text-xs text-muted-foreground mb-1">初版</p>
                    <div className="bg-muted/30 p-3 rounded">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.solution}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* このプロジェクトで活用するLO */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>このプロジェクトで活用するLO</CardTitle>
                {projectHistory.some((h) => h.updatedLoTags) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowLOHistory(!showLOHistory)}>
                    <History className="h-4 w-4 mr-2" />
                    {showLOHistory ? "履歴を隠す" : "修正履歴を見る"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">最新版</p>
                {selectedLOs.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedLOs.map((lo) => (
                      <Badge key={lo.id} variant="outline" className="text-sm">
                        {lo.tag}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">LOが選択されていません</p>
                )}
              </div>

              {showLOHistory && projectHistory.some((h) => h.updatedLoTags) && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-xs font-semibold text-muted-foreground">過去のバージョン</p>
                  {projectHistory
                    .filter((h) => h.updatedLoTags)
                    .map((record) => {
                      const historyLOs = learningOutcomes.filter((lo) => record.updatedLoTags?.includes(lo.id))
                      return (
                        <div key={record.sessionDate} className="pl-3 border-l-2 border-muted">
                          <p className="text-xs text-muted-foreground mb-1">
                            {new Date(record.sessionDate).toLocaleDateString("ja-JP")} 更新
                          </p>
                          <div className="bg-muted/30 p-3 rounded">
                            <div className="flex flex-wrap gap-2">
                              {historyLOs.map((lo) => (
                                <Badge key={lo.id} variant="outline" className="text-sm">
                                  {lo.tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  <div className="pl-3 border-l-2 border-muted">
                    <p className="text-xs text-muted-foreground mb-1">初版</p>
                    <div className="bg-muted/30 p-3 rounded">
                      <div className="flex flex-wrap gap-2">
                        {selectedLOs.map((lo) => (
                          <Badge key={lo.id} variant="outline" className="text-sm">
                            {lo.tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 今月の取り組み目標 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  今月の取り組み目標
                </CardTitle>
                {projectHistory.some((h) => h.updatedMonthlyGoal) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowGoalHistory(!showGoalHistory)}>
                    <History className="h-4 w-4 mr-2" />
                    {showGoalHistory ? "履歴を隠す" : "修正履歴を見る"}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">最新版</p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.monthlyGoal}</p>
              </div>

              {showGoalHistory && projectHistory.some((h) => h.updatedMonthlyGoal) && (
                <div className="space-y-3 pt-3 border-t">
                  <p className="text-xs font-semibold text-muted-foreground">過去のバージョン</p>
                  {projectHistory
                    .filter((h) => h.updatedMonthlyGoal)
                    .map((record) => (
                      <div key={record.sessionDate} className="pl-3 border-l-2 border-muted">
                        <p className="text-xs text-muted-foreground mb-1">
                          {new Date(record.sessionDate).toLocaleDateString("ja-JP")} 更新
                        </p>
                        <div className="bg-muted/30 p-3 rounded">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{record.updatedMonthlyGoal}</p>
                        </div>
                      </div>
                    ))}
                  <div className="pl-3 border-l-2 border-muted">
                    <p className="text-xs text-muted-foreground mb-1">初版</p>
                    <div className="bg-muted/30 p-3 rounded">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.monthlyGoal}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="practice" className="space-y-4">
          {isCreator && (
            <div className="flex justify-end">
              <Button asChild>
                <Link href={`/dashboard/projects/${project.id}/practice/new`}>
                  <Plus className="h-4 w-4 mr-2" />
                  実践記録の新規作成
                </Link>
              </Button>
            </div>
          )}

          {practiceRecords.length > 0 ? (
            <div className="space-y-4">
              {practiceRecords.map((record) => (
                <Card key={record.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {new Date(record.sessionDate).toLocaleDateString("ja-JP")}
                      </CardTitle>
                      {isCreator && (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/projects/${project.id}/practice/${record.id}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            編集
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-1">今月実践したこと</p>
                      <p className="text-sm text-muted-foreground">{record.whatDidYouDo}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">実践して気づいたこと</p>
                      <p className="text-sm text-muted-foreground">{record.whatDidYouLearn}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">もう少し検討したいところ</p>
                      <p className="text-sm text-muted-foreground">{record.whatToConsider}</p>
                    </div>
                    {record.hasSessionReport && (
                      <div className="pt-4">
                        <Button variant="outline" size="sm" asChild className="bg-transparent">
                          <Link href={`/dashboard/sessions/${record.sessionId}/report`}>セッション詳細を見る</Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">実践記録はまだありません</CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
