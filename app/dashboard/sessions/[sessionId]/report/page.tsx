"use client"
import { notFound, useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Calendar, Target, MessageSquare, Award, Sparkles, ChevronDown, ChevronUp } from "lucide-react"
import Link from "next/link"
import { mockPracticeRecords, mockProjects, mockSessions } from "@/lib/mock-data"
import { useState } from "react"

function CollapsibleSection({ title, content }: { title: string; content: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border rounded-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors"
      >
        <span className="font-medium text-sm">{title}</span>
        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {isOpen && (
        <div className="p-3 pt-0 border-t">
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{content}</p>
        </div>
      )}
    </div>
  )
}

export default function SessionReportPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.sessionId as string

  const session = mockSessions.find((s) => s.id === sessionId)

  if (!session) {
    return notFound()
  }

  const practiceRecord = mockPracticeRecords.find((r) => r.sessionDate === session.date)

  if (!practiceRecord) {
    return notFound()
  }

  const project = mockProjects.find((p) => p.id === practiceRecord.projectId)

  if (!project) {
    return notFound()
  }

  const presentationContent = `今月はカジュアル面談の仕組み構築と実施に注力しました。

【実施内容】
1. 採用チームとの連携体制構築
2. 面談フロー の確立
3. 採用ページへの案内追加
4. 面談担当者向け簡易ガイド作成
5. 3週間で8件の面談実施

【成果】
- 候補者満足度: 90%達成
- 面談後の選考辞退率: 前月比20%減少
- 候補者からのポジティブフィードバック多数

【課題】
面談担当者のスケジュール調整が予想以上に大変で、一部に負担が集中してしまった。`

  const sessionMemo = `【セッション中の気づき】
- 佐藤さんからの「小さく始める」アドバイスが成功の鍵だった
- 山田さんの法的リスクの指摘で、ガイドライン作成の重要性を再認識
- 面談担当者への感謝の仕組みも必要（モチベーション維持のため）

【次回に向けて】
- 面談の録画・要約の活用を検討
- 担当者同士の知見共有の場を設ける
- 候補者からの感謝の声を担当者にフィードバックする仕組みづくり`

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <h1 className="text-3xl font-bold">セッションレポート</h1>
            </div>
            <p className="text-muted-foreground">
              {new Date(session.date).toLocaleDateString("ja-JP", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            戻る
          </Button>
        </div>

        {/* Project Info */}
        <Card>
          <CardHeader>
            <CardTitle>{project.title}</CardTitle>
            <CardDescription>作成者: {project.userName}</CardDescription>
          </CardHeader>
        </Card>

        {/* Practice Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              実践内容
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">今月の目標</h3>
              <p className="text-sm text-muted-foreground">{practiceRecord.nextMonthGoal || project.monthlyGoal}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">今月実践したこと</h3>
              <p className="text-sm text-muted-foreground">{practiceRecord.whatDidYouDo}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">実践して気づいたこと</h3>
              <p className="text-sm text-muted-foreground">{practiceRecord.whatDidYouLearn}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">検討/相談したいところ</h3>
              <p className="text-sm text-muted-foreground">{practiceRecord.whatToConsider}</p>
            </div>

            <div className="pt-4 border-t space-y-3">
              <CollapsibleSection title="発表内容の詳細を見る" content={presentationContent} />
              <CollapsibleSection title="セッション中のメモを見る" content={sessionMemo} />
            </div>
          </CardContent>
        </Card>

        {/* Reflection & Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              セッション振り返り
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">セッションで得られた気づき</h3>
              <p className="text-sm text-muted-foreground">
                {practiceRecord.sessionInsights ||
                  "セッションで「変化への抵抗は当たり前」という前提で進めることの重要性を学びました。スモールウィンを積み重ねることで、徐々に受け入れてもらえるとのアドバイスが参考になりました。"}
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">次の1ヶ月の取り組み目標</h3>
              <p className="text-sm text-muted-foreground">
                {practiceRecord.nextMonthGoal ||
                  "来月は、導入した経費精算システムの利用率を80%まで向上させることを目標とします。特にベテラン層へのサポートを重点的に行い、成功事例を社内で共有します。"}
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">フィードバックしてくれた人へのコメント</h3>
              <p className="text-sm text-muted-foreground">
                {practiceRecord.feedbackComments ||
                  "佐藤さん、山田さん、貴重なフィードバックをありがとうございました。特に「小さく始める」というアドバイスが非常に参考になりました。次回のセッションでも進捗を共有させていただきます。"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Peer Feedbacks */}
        {practiceRecord.peerFeedbacks && practiceRecord.peerFeedbacks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                受け取ったフィードバック ({practiceRecord.peerFeedbacks.length}件)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {practiceRecord.peerFeedbacks.map((feedback) => (
                <div key={feedback.id} className="border-l-4 border-primary pl-4 space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <p className="font-semibold">{feedback.feedbackerName}</p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(feedback.createdAt).toLocaleDateString("ja-JP")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{feedback.comment}</p>
                  </div>

                  {/* AI Feedback Quality Assessment */}
                  <Card className="bg-muted/30">
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Award className="h-4 w-4 text-primary" />
                        AIによるフィードバック品質評価
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium mb-1">具体性</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-background rounded-full h-2">
                              <div className="bg-primary rounded-full h-2" style={{ width: "85%" }} />
                            </div>
                            <span className="text-xs">85点</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium mb-1">実践可能性</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-background rounded-full h-2">
                              <div className="bg-primary rounded-full h-2" style={{ width: "90%" }} />
                            </div>
                            <span className="text-xs">90点</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium mb-1">深い洞察</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-background rounded-full h-2">
                              <div className="bg-primary rounded-full h-2" style={{ width: "80%" }} />
                            </div>
                            <span className="text-xs">80点</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium mb-1">励まし</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-background rounded-full h-2">
                              <div className="bg-primary rounded-full h-2" style={{ width: "95%" }} />
                            </div>
                            <span className="text-xs">95点</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t space-y-3 text-sm text-muted-foreground">
                        <div>
                          <p className="font-medium text-foreground mb-1">総合評価コメント</p>
                          <p className="leading-relaxed">
                            このフィードバックは非常に質が高く、実践的なアドバイスが含まれています。特に「小さく始める」というアプローチの提案は、プロジェクトオーナーの現状を的確に捉えており、すぐに行動に移せる具体性があります。また、成功事例の共有や励ましの言葉が適切に織り交ぜられており、受け手のモチベーション向上にも寄与しています。
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-foreground mb-1">改善の余地</p>
                          <p className="leading-relaxed">
                            さらに良くするためには、提案された施策の優先順位付けや、実施時のリスクについても触れると、より実践的なフィードバックになるでしょう。また、具体的な数値目標や達成基準を示すことで、さらに行動につながりやすくなります。
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Project Detail Button */}
        <div className="flex justify-center pt-6">
          <Button asChild size="lg">
            <Link href={`/dashboard/projects/${project.id}`}>プロジェクト詳細を見る</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
