"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { mockProjects } from "@/lib/mock-data"
import { VoiceInput } from "@/components/sessions/voice-input"
import { Edit, Search, Sparkles } from "lucide-react"
import Link from "next/link"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SessionInterfaceProps {
  sessionId: string
}

interface SubmittedFeedback {
  content: string
  selectedLos: string[]
  timestamp: Date
}

export function SessionInterface({ sessionId }: SessionInterfaceProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"present" | "feedback">("present")
  const [searchFilter, setSearchFilter] = useState("")
  const [presentationMemos, setPresentationMemos] = useState<Record<string, string>>({})
  const [showLoRecommendation, setShowLoRecommendation] = useState(false)
  const [selectedLos, setSelectedLos] = useState<string[]>([])
  const [recommendedLos, setRecommendedLos] = useState<string[]>([])
  const [savedFeedbackContent, setSavedFeedbackContent] = useState<Record<string, string>>({})
  const [submittedFeedbacks, setSubmittedFeedbacks] = useState<Record<string, SubmittedFeedback>>({})

  const myProjects = mockProjects.filter((p) => p.userId === "user-1")
  const othersProjects = mockProjects.filter((p) => p.userId !== "user-1")

  const filteredOthersProjects = othersProjects.filter((p) =>
    p.userName.toLowerCase().includes(searchFilter.toLowerCase()),
  )

  const selectedProject = mockProjects.find((p) => p.id === selectedProjectId)
  const latestRecord = selectedProject?.practiceRecords?.[0]

  const handleFeedbackSaved = (feedbackContent: string, projectId: string) => {
    setSavedFeedbackContent((prev) => ({
      ...prev,
      [projectId]: feedbackContent,
    }))

    const keywords = feedbackContent.toLowerCase()
    const recommended: string[] = []

    if (keywords.includes("システム") || keywords.includes("全体") || keywords.includes("複雑")) {
      recommended.push("lo1", "lo2")
    }
    if (keywords.includes("バイアス") || keywords.includes("認知") || keywords.includes("心理")) {
      recommended.push("lo4", "lo5")
    }
    if (keywords.includes("コミュニケーション") || keywords.includes("対人") || keywords.includes("関係")) {
      recommended.push("lo8", "lo9")
    }
    if (keywords.includes("問題") || keywords.includes("分析") || keywords.includes("課題")) {
      recommended.push("lo14")
    }
    if (keywords.includes("アイデア") || keywords.includes("発想") || keywords.includes("イノベーション")) {
      recommended.push("lo15", "lo16", "lo17")
    }

    if (recommended.length === 0) {
      recommended.push("lo1", "lo8", "lo14")
    }

    setRecommendedLos(recommended)
    setSelectedLos(recommended)
    setShowLoRecommendation(true)
  }

  const toggleLoSelection = (loId: string) => {
    setSelectedLos((prev) => (prev.includes(loId) ? prev.filter((id) => id !== loId) : [...prev, loId]))
  }

  const handleSubmitFeedback = () => {
    if (!selectedProjectId) return

    setSubmittedFeedbacks((prev) => ({
      ...prev,
      [selectedProjectId]: {
        content: savedFeedbackContent[selectedProjectId] || "",
        selectedLos: [...selectedLos],
        timestamp: new Date(),
      },
    }))

    setShowLoRecommendation(false)
  }

  const handleEditSubmittedFeedback = (projectId: string) => {
    const submitted = submittedFeedbacks[projectId]
    if (submitted) {
      setSelectedLos(submitted.selectedLos)
      setShowLoRecommendation(true)
    }
  }

  return (
    <div className="space-y-6">
      {/* Tab selection */}
      <Tabs value={activeTab} onValueChange={(value: string) => setActiveTab(value as "present" | "feedback")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="present">自分のプロジェクト</TabsTrigger>
          <TabsTrigger value="feedback">仲間のプロジェクト</TabsTrigger>
        </TabsList>

        {/* Present Tab */}
        <TabsContent value="present" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>発表するプロジェクトを選択</CardTitle>
              <CardDescription>あなたのプロジェクトから選択してください</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={selectedProjectId || ""} onValueChange={setSelectedProjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="プロジェクトを選択..." />
                </SelectTrigger>
                <SelectContent>
                  {myProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {!selectedProjectId ? null : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">プロジェクト概要</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <h3 className="text-xl font-semibold">{selectedProject.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant="secondary">{selectedProject.genre}</Badge>
                          <span>作成者: {selectedProject.author}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold mb-1">前提・背景情報</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.background}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-1">課題分析</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.analysis}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-1">打ち手・提案</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.proposal}</p>
                      </div>

                      {selectedProject.learningObjectives && selectedProject.learningObjectives.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-1">活用するLO</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedProject.learningObjectives.map((lo, index) => (
                              <Badge key={index} variant="outline">
                                {lo}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 border-t">
                    <h4 className="text-base font-semibold mb-4">直近の実践記録</h4>
                    {latestRecord ? (
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">今月実践したこと</p>
                          <p>{latestRecord.whatDidYouDo}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">実践して気づいたこと</p>
                          <p>{latestRecord.whatDidYouLearn}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">次のアクション検討事項</p>
                          <p>{latestRecord.whatToConsider}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">来月の目標</p>
                          <p>{latestRecord.nextMonthGoal}</p>
                        </div>
                        <p className="text-xs text-muted-foreground pt-2">
                          記録日: {new Date(latestRecord.sessionDate).toLocaleDateString("ja-JP")}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">まだ実践記録がありません</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">発表内容を記録</CardTitle>
                  <CardDescription>
                    セッションでの発表内容や、仲間からのフィードバックを受けて感じたことを記録してください
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <VoiceInput projectId={selectedProjectId} mode="presentation" projectTitle={selectedProject.title} />

                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-2">メモ</p>
                    <Textarea
                      value={presentationMemos[selectedProjectId] || ""}
                      onChange={(e) =>
                        setPresentationMemos((prev) => ({
                          ...prev,
                          [selectedProjectId]: e.target.value,
                        }))
                      }
                      placeholder="フィードバックを受けて感じたことや気づいたことなどを自由に記載してください..."
                      rows={6}
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Feedback Tab */}
        <TabsContent value="feedback" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>フィードバックするプロジェクトを選択</CardTitle>
              <CardDescription>他のメンバーのプロジェクトから選択してください</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="作成者名で検索..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-9"
                />
              </div>

              {filteredOthersProjects.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">該当するプロジェクトが見つかりません</p>
              ) : (
                filteredOthersProjects.map((project) => (
                  <Button
                    key={project.id}
                    variant={selectedProjectId === project.id ? "default" : "outline"}
                    className={`w-full justify-start h-auto p-4 ${selectedProjectId !== project.id ? "bg-transparent" : ""}`}
                    onClick={() => setSelectedProjectId(project.id)}
                  >
                    <div className="text-left">
                      <p className="font-medium">{project.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {project.userName} - {project.genre}
                      </p>
                    </div>
                  </Button>
                ))
              )}
            </CardContent>
          </Card>

          {!selectedProjectId ? null : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">プロジェクト概要</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <h3 className="text-xl font-semibold">{selectedProject.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant="secondary">{selectedProject.genre}</Badge>
                          <span>作成者: {selectedProject.author}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-semibold mb-1">前提・背景情報</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.background}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-1">課題分析</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.analysis}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-1">打ち手・提案</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.proposal}</p>
                      </div>

                      {selectedProject.learningObjectives && selectedProject.learningObjectives.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold mb-1">活用するLO</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedProject.learningObjectives.map((lo, index) => (
                              <Badge key={index} variant="outline">
                                {lo}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 border-t">
                    <h4 className="text-base font-semibold mb-4">直近の実践記録</h4>
                    {latestRecord ? (
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">今月実践したこと</p>
                          <p>{latestRecord.whatDidYouDo}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">実践して気づいたこと</p>
                          <p>{latestRecord.whatDidYouLearn}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">次のアクション検討事項</p>
                          <p>{latestRecord.whatToConsider}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground mb-1">来月の目標</p>
                          <p>{latestRecord.nextMonthGoal}</p>
                        </div>
                        <p className="text-xs text-muted-foreground pt-2">
                          記録日: {new Date(latestRecord.sessionDate).toLocaleDateString("ja-JP")}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">まだ実践記録がありません</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">フィードバックを記録</CardTitle>
                  <CardDescription>プロジェクトに対するフィードバックを記録してください</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <VoiceInput
                    projectId={selectedProjectId}
                    mode="feedback"
                    projectTitle={selectedProject.title}
                    onFeedbackSaved={(feedbackContent) => handleFeedbackSaved(feedbackContent, selectedProjectId)}
                  />

                  <div className="pt-6 border-t space-y-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-blue-600" />
                      <h4 className="font-semibold text-base">フィードバックガイド</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      以下のポイントを参考にして、建設的なフィードバックを提供してください
                    </p>

                    <div className="space-y-3">
                      <div>
                        <h5 className="font-semibold text-sm mb-2">＜テーマの分析と課題の特定＞</h5>
                        <p className="text-sm text-muted-foreground mb-2">
                          テーマを選んだら、そのテーマの背景にある課題や要因を分析してください。その際、これまでコースで学んだ#LOを駆使することを意識してください。そのテーマを前進させるために取り組むべき課題は何か、明確に定義してください。
                        </p>
                        <div className="bg-muted rounded-md p-3 mt-2">
                          <p className="text-xs font-medium mb-1">（参考）問うべきポイント（これに限りません）：</p>
                          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                            <li>そもそものニーズは何か？そのニーズに対してこの課題設定は正しいか？</li>
                            <li>課題は大きすぎないか？小課題（sub-problem）に分解できないか？</li>
                            <li>理想の状況は明確か？現状は？定量化できるか？</li>
                            <li>理想と現実のギャップを生んでいるもの（＝課題）は何か？</li>
                            <li>課題を生んでいる背景には何があるのか？見落としている点はないか？</li>
                            <li>定義した課題は、自分が直接・間接的に影響を及ぼせるものか？</li>
                          </ul>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-semibold text-sm mb-2">＜打ち手の提案＞</h5>
                        <p className="text-sm text-muted-foreground mb-2">
                          特定した課題に対し、打ち手を提案してください。この時も、これまでの#LOを活用するよう注意してください。また、単に打ち手を提案するだけではなく、その打ち手をどのように実行していくのか。あなた自身がとるアクションは何か。実践を意識して具体的に書いてください。
                        </p>
                        <div className="bg-muted rounded-md p-3 mt-2">
                          <p className="text-xs font-medium mb-1">（参考）含むべき観点（これに限りません）：</p>
                          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                            <li>課題に対して打ち手は適切か？</li>
                            <li>まだ考えられていないアプローチはないか？発散的にアイデアを出せているか？</li>
                            <li>打ち手を反復的、実験的に試行するにはどうすれば良いか？</li>
                            <li>パーパスは役立ちそうか？</li>
                            <li>打ち手実施のために必要な協力は何か？どのようにしてそれを得るのか？</li>
                            <li>実施フェーズで起こり得る障害は？具体的にどう備えるのか？</li>
                            <li>３ヶ月後、半年後に振り返って進捗を確認できる内容になっているか？</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Reflection Card */}
      {activeTab === "present" && (
        <Card className="bg-accent/50">
          <CardHeader>
            <CardTitle className="text-lg">振り返りと目標設定</CardTitle>
            <CardDescription>セッション終了後、こちらから振り返りと次月の目標設定を記録してください</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="bg-transparent">
              <Link
                href={
                  selectedProjectId
                    ? `/dashboard/projects/${selectedProjectId}/reflect`
                    : myProjects.length > 0
                      ? `/dashboard/projects/${myProjects[0].id}/reflect`
                      : "/dashboard/projects"
                }
              >
                <Edit className="h-4 w-4 mr-2" />
                振り返りを記録
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
