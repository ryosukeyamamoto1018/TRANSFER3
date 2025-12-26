"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { mockProjects, mockPracticeRecords } from "@/lib/mock-data"
import Link from "next/link"
import { MessageSquare, Heart, User, Calendar } from "lucide-react"
import { useState } from "react"

interface FeedItem {
  id: string
  type: "project" | "practice"
  project: (typeof mockProjects)[0]
  practiceRecord?: (typeof mockPracticeRecords)[0]
  timestamp: string
}

export function BoardFeed() {
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({})
  const [showCommentForm, setShowCommentForm] = useState<{ [key: string]: boolean }>({})
  const [expandedRecords, setExpandedRecords] = useState<{ [key: string]: boolean }>({})

  const feedItems: FeedItem[] = [
    ...mockProjects
      .filter((p) => p.visibility === "public")
      .map((p) => ({
        id: `project-${p.id}`,
        type: "project" as const,
        project: p,
        timestamp: p.updatedAt,
      })),
    ...mockPracticeRecords.map((pr) => {
      const project = mockProjects.find((p) => p.id === pr.projectId)!
      return {
        id: `practice-${pr.id}`,
        type: "practice" as const,
        project,
        practiceRecord: pr,
        timestamp: pr.updatedAt,
      }
    }),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const toggleCommentForm = (itemId: string) => {
    setShowCommentForm((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }))
  }

  const handleComment = (itemId: string, isFeedback: boolean) => {
    console.log(`Comment on ${itemId}:`, commentText[itemId], `isFeedback: ${isFeedback}`)
    setCommentText((prev) => ({ ...prev, [itemId]: "" }))
    setShowCommentForm((prev) => ({ ...prev, [itemId]: false }))
  }

  const toggleExpanded = (itemId: string) => {
    setExpandedRecords((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }))
  }

  return (
    <div className="space-y-4">
      {feedItems.map((item) => {
        const isExpanded = expandedRecords[item.id]

        return (
          <Card key={item.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{item.project.genre}</Badge>
                    {item.type === "practice" && <Badge variant="secondary">実践記録</Badge>}
                  </div>
                  <Link href={`/dashboard/projects/${item.project.id}`}>
                    <CardTitle className="text-xl hover:text-primary transition-colors text-balance">
                      {item.project.title}
                    </CardTitle>
                  </Link>
                  <CardDescription className="mt-2 flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {item.project.userName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(item.timestamp).toLocaleDateString("ja-JP")}
                    </span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {item.type === "project" ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">前提・背景情報</p>
                    <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-3"}`}>
                      {item.project.background}
                    </p>
                  </div>
                  {isExpanded && (
                    <>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">課題分析</p>
                        <p className="text-sm leading-relaxed">{item.project.problemAnalysis}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">打ち手提案</p>
                        <p className="text-sm leading-relaxed">{item.project.solution}</p>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                item.practiceRecord && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">今月実践したこと</p>
                      <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                        {item.practiceRecord.whatDidYouDo}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">実践して気づいたこと</p>
                      <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                        {item.practiceRecord.whatDidYouLearn}
                      </p>
                    </div>
                    {isExpanded && (
                      <>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">さらに考えてみたいこと</p>
                          <p className="text-sm leading-relaxed">{item.practiceRecord.whatToConsider}</p>
                        </div>
                        {item.practiceRecord.sessionInsights && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">セッションでの気づき</p>
                            <p className="text-sm leading-relaxed">{item.practiceRecord.sessionInsights}</p>
                          </div>
                        )}
                        {item.practiceRecord.updatedProblemAnalysis && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">修正後の課題分析</p>
                            <p className="text-sm leading-relaxed">{item.practiceRecord.updatedProblemAnalysis}</p>
                          </div>
                        )}
                        {item.practiceRecord.nextMonthGoal && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">次月の目標</p>
                            <p className="text-sm leading-relaxed">{item.practiceRecord.nextMonthGoal}</p>
                          </div>
                        )}
                        {item.practiceRecord.peerFeedbacks && item.practiceRecord.peerFeedbacks.length > 0 && (
                          <div className="pt-3 border-t">
                            <p className="text-xs font-medium text-muted-foreground mb-2">
                              ピアからのフィードバック ({item.practiceRecord.peerFeedbacks.length}件)
                            </p>
                            <div className="space-y-3">
                              {item.practiceRecord.peerFeedbacks.map((feedback) => (
                                <div key={feedback.id} className="bg-muted/50 p-3 rounded-lg space-y-2">
                                  <div className="flex items-center gap-2">
                                    <User className="h-3 w-3" />
                                    <span className="text-xs font-medium">{feedback.feedbackerName}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {new Date(feedback.createdAt).toLocaleDateString("ja-JP")}
                                    </span>
                                  </div>
                                  <p className="text-sm">{feedback.comment}</p>
                                  {feedback.suggestion && (
                                    <div className="bg-background p-2 rounded">
                                      <p className="text-xs font-medium text-muted-foreground mb-1">提案・アドバイス</p>
                                      <p className="text-sm">{feedback.suggestion}</p>
                                    </div>
                                  )}
                                  {feedback.encouragement && (
                                    <p className="text-sm italic text-muted-foreground">💡 {feedback.encouragement}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )
              )}

              <Button variant="ghost" size="sm" onClick={() => toggleExpanded(item.id)} className="w-full">
                {isExpanded ? "閉じる" : "全文を表示"}
              </Button>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Button variant="ghost" size="sm" onClick={() => toggleCommentForm(item.id)}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  コメント
                </Button>
                <Button variant="ghost" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  いいね
                </Button>
              </div>

              {showCommentForm[item.id] && (
                <div className="space-y-3 pt-3 border-t">
                  <Textarea
                    placeholder="コメントまたはフィードバックを入力..."
                    value={commentText[item.id] || ""}
                    onChange={(e) =>
                      setCommentText((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleComment(item.id, false)}>
                      コメントを投稿
                    </Button>
                    <Button size="sm" onClick={() => handleComment(item.id, true)}>
                      フィードバックとして投稿
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleCommentForm(item.id)}>
                      キャンセル
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    「フィードバックとして投稿」を選ぶと、貢献度としてカウントされます
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
