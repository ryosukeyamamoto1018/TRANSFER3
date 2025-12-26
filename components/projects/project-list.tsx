"use client"

import { useState } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"
import { MessageCircle, Heart, Calendar, User, ChevronDown, ThumbsUp } from "lucide-react"
import { mockProjects, mockPracticeRecords, learningOutcomes } from "@/lib/mock-data"
import { useFilters } from "./project-search"

interface FeedItem {
  id: string
  type: "project" | "practice"
  project: (typeof mockProjects)[0]
  practiceRecord?: (typeof mockPracticeRecords)[0]
  timestamp: string
}

interface ProjectListProps {
  filterByCurrentUser?: boolean
  showRecordsOnly?: boolean
  simplifiedView?: boolean // Add simplified view prop
}

export function ProjectList({
  filterByCurrentUser = false,
  showRecordsOnly = false,
  simplifiedView = false, // Default to false for backward compatibility
}: ProjectListProps) {
  const { searchQuery, selectedGenre, selectedLO, selectedStatus } = useFilters()

  const currentUserId = "user-1" // In a real app, get from auth context

  const [commentText, setCommentText] = useState<{ [key: string]: string }>({})
  const [showCommentForm, setShowCommentForm] = useState<{ [key: string]: boolean }>({})
  const [expandedRecords, setExpandedRecords] = useState<{ [key: string]: boolean }>({})
  const [itemComments, setItemComments] = useState<{ [key: string]: any[] }>({})
  const [replyingTo, setReplyingTo] = useState<{ [key: string]: string | null }>({})
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({})
  const [likes, setLikes] = useState<{ [key: string]: number }>({})
  const [hasLiked, setHasLiked] = useState<{ [key: string]: boolean }>({})

  const filteredProjects = filterByCurrentUser
    ? mockProjects.filter((p) => p.userId === currentUserId)
    : mockProjects.filter((p) => p.visibility === "public")

  const allFeedItems: FeedItem[] = [
    ...filteredProjects.map((p) => ({
      id: `project-${p.id}`,
      type: "project" as const,
      project: p,
      timestamp: p.updatedAt,
    })),
    ...mockPracticeRecords
      .filter((pr) => {
        const project = mockProjects.find((p) => p.id === pr.projectId)
        return filterByCurrentUser ? project?.userId === currentUserId : project?.visibility === "public"
      })
      .map((pr) => {
        const project = mockProjects.find((p) => p.id === pr.projectId)!
        return {
          id: `practice-${pr.id}`,
          type: "practice" as const,
          project,
          practiceRecord: pr,
          timestamp: pr.updatedAt,
        }
      }),
  ]

  const feedItemsToShow = showRecordsOnly ? allFeedItems.filter((item) => item.type === "practice") : allFeedItems

  const feedItems = feedItemsToShow.filter((item) => {
    // Search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchesTitle = item.project.title.toLowerCase().includes(query)
      const matchesUserName = item.project.userName.toLowerCase().includes(query)
      const matchesBackground = item.project.background.toLowerCase().includes(query)
      const matchesProblem = item.project.problemAnalysis.toLowerCase().includes(query)

      if (!matchesTitle && !matchesUserName && !matchesBackground && !matchesProblem) {
        return false
      }
    }

    // Genre filter
    if (selectedGenre !== "all" && item.project.genre !== selectedGenre) {
      return false
    }

    // LO filter
    if (selectedLO !== "all" && !item.project.loTags.includes(selectedLO)) {
      return false
    }

    // Status filter
    if (selectedStatus !== "all" && item.project.status !== selectedStatus) {
      return false
    }

    return true
  })

  const toggleCommentForm = (itemId: string) => {
    setShowCommentForm((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }))
  }

  const handleComment = (itemId: string, isFeedback: boolean) => {
    if (!commentText[itemId]?.trim()) return

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    const newComment = {
      id: `comment-${Date.now()}`,
      feedbackerId: currentUser.id || "user-1",
      feedbackerName: currentUser.name || "田中 健太",
      comment: commentText[itemId],
      isFeedback,
      createdAt: new Date().toISOString(),
      replies: [],
    }

    setItemComments((prev) => ({
      ...prev,
      [itemId]: [...(prev[itemId] || []), newComment],
    }))

    setCommentText((prev) => ({ ...prev, [itemId]: "" }))
    setShowCommentForm((prev) => ({ ...prev, [itemId]: false }))
  }

  const handleReply = (itemId: string, commentId: string) => {
    if (!replyText[`${itemId}-${commentId}`]?.trim()) return

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    const newReply = {
      id: `reply-${Date.now()}`,
      feedbackerId: currentUser.id || "user-1",
      feedbackerName: currentUser.name || "田中 健太",
      comment: replyText[`${itemId}-${commentId}`],
      createdAt: new Date().toISOString(),
    }

    setItemComments((prev) => {
      // Get all comments including peer feedbacks
      const item = allFeedItems.find((i) => i.id === itemId)
      const peerFeedbacks = item?.practiceRecord?.peerFeedbacks || []
      const userComments = prev[itemId] || []

      // Combine all comments
      const allComments = [...peerFeedbacks, ...userComments]

      // Find the comment to reply to
      const commentIndex = allComments.findIndex((c) => c.id === commentId)

      if (commentIndex !== -1) {
        const updatedComment = {
          ...allComments[commentIndex],
          replies: [...(allComments[commentIndex].replies || []), newReply],
        }

        // Check if this comment is from peer feedbacks or user comments
        const peerFeedbackIndex = peerFeedbacks.findIndex((c) => c.id === commentId)

        if (peerFeedbackIndex !== -1) {
          // Update peer feedback comment
          const updatedPeerFeedbacks = [...peerFeedbacks]
          updatedPeerFeedbacks[peerFeedbackIndex] = updatedComment

          // Store the updated peer feedback in user comments
          // (since we can't mutate the original mock data)
          const newUserComments = userComments.filter((c) => c.id !== commentId)
          return { ...prev, [itemId]: [updatedComment, ...newUserComments] }
        } else {
          // Update user comment
          const newUserComments = [...userComments]
          const userCommentIndex = newUserComments.findIndex((c) => c.id === commentId)
          if (userCommentIndex !== -1) {
            newUserComments[userCommentIndex] = updatedComment
          }
          return { ...prev, [itemId]: newUserComments }
        }
      }

      return prev
    })

    setReplyText((prev) => ({ ...prev, [`${itemId}-${commentId}`]: "" }))
    setReplyingTo((prev) => ({ ...prev, [itemId]: null }))
  }

  const toggleExpanded = (itemId: string) => {
    setExpandedRecords((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }))
  }

  const handleLike = (itemId: string) => {
    setHasLiked((prev) => ({ ...prev, [itemId]: !prev[itemId] }))
    setLikes((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + (hasLiked[itemId] ? -1 : 1),
    }))
  }

  const getLoDisplay = (loTags: string[]) => {
    return loTags.map((loId) => {
      const lo = learningOutcomes.find((l) => l.id === loId)
      return lo ? lo.tag : loId
    })
  }

  if (simplifiedView) {
    return (
      <div className="space-y-4">
        {filteredProjects
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <Card className="hover:border-primary transition-colors cursor-pointer">
                <CardHeader>
                  <div className="space-y-3">
                    <CardTitle className="text-xl text-balance">{project.title}</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-sm">
                        {project.genre}
                      </Badge>
                      <Badge variant={project.status === "in-progress" ? "default" : "secondary"} className="text-sm">
                        {project.status === "in-progress" ? "進行中" : "完了済み"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        更新日: {new Date(project.updatedAt).toLocaleDateString("ja-JP")}
                      </span>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {feedItems.map((item) => {
        const isExpanded = expandedRecords[item.id]
        const allComments = [...(item.practiceRecord?.peerFeedbacks || []), ...(itemComments[item.id] || [])]

        const latestPractice =
          item.type === "project"
            ? mockPracticeRecords
                .filter((r) => r.projectId === item.project.id)
                .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())[0]
            : item.practiceRecord

        return (
          <Card key={item.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{item.project.genre}</Badge>
                    {getLoDisplay(item.project.loTags).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    <Badge variant={item.project.status === "in-progress" ? "default" : "secondary"}>
                      {item.project.status === "in-progress" ? "進行中" : "完了"}
                    </Badge>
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
              {latestPractice ? (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-primary">今月の実践記録</p>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">今月の目標</p>
                    <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                      {item.project.monthlyGoal}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">取り組んだこと</p>
                    <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                      {latestPractice.whatDidYouDo}
                    </p>
                  </div>
                  {isExpanded && (
                    <>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">実施して気づいたこと</p>
                        <p className="text-sm leading-relaxed">{latestPractice.whatDidYouLearn}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">検討/相談したいところ</p>
                        <p className="text-sm leading-relaxed">{latestPractice.whatToConsider}</p>
                      </div>
                    </>
                  )}
                </div>
              ) : (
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
                        <p className="text-xs font-medium text-muted-foreground mb-1">解決策</p>
                        <p className="text-sm leading-relaxed">{item.project.solution}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">LO</p>
                        <div className="flex flex-wrap gap-1">
                          {getLoDisplay(item.project.loTags).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              <Button variant="ghost" size="sm" onClick={() => toggleExpanded(item.id)} className="w-full">
                {isExpanded ? "閉じる" : "全文を表示"}
              </Button>

              <Button variant="outline" size="sm" className="w-full bg-transparent" asChild>
                <Link href={`/dashboard/projects/${item.project.id}`}>プロジェクト詳細を見る</Link>
              </Button>

              {isExpanded && allComments.length > 0 && (
                <div className="pt-3 border-t space-y-3">
                  <p className="text-xs font-medium text-muted-foreground">コメント ({allComments.length}件)</p>
                  {allComments.map((comment) => (
                    <div key={comment.id} className="space-y-2">
                      <div className="bg-muted/30 p-3 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3" />
                            <span className="text-xs font-medium">{comment.feedbackerName}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(comment.createdAt).toLocaleDateString("ja-JP")}
                            </span>
                            {comment.isFeedback && (
                              <ThumbsUp className="h-3.5 w-3.5 text-primary" title="フィードバック" />
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 text-xs"
                            onClick={() =>
                              setReplyingTo((prev) => ({
                                ...prev,
                                [item.id]: prev[item.id] === comment.id ? null : comment.id,
                              }))
                            }
                          >
                            <ChevronDown className="h-3 w-3 mr-1" />
                            返信
                          </Button>
                        </div>
                        <p className="text-sm leading-relaxed">
                          {comment.comment || comment.suggestion || comment.encouragement}
                        </p>

                        {comment.replies && Array.isArray(comment.replies) && comment.replies.length > 0 && (
                          <div className="ml-4 mt-3 space-y-2 border-l-2 border-muted pl-3">
                            {comment.replies.map((reply: any) => (
                              <div key={reply.id} className="bg-background p-2 rounded space-y-1">
                                <div className="flex items-center gap-2">
                                  <User className="h-3 w-3" />
                                  <span className="text-xs font-medium">{reply.feedbackerName}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(reply.createdAt).toLocaleDateString("ja-JP")}
                                  </span>
                                </div>
                                <p className="text-sm">{reply.comment}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {replyingTo[item.id] === comment.id && (
                          <div className="ml-4 mt-2 space-y-2">
                            <Textarea
                              placeholder="返信を入力..."
                              value={replyText[`${item.id}-${comment.id}`] || ""}
                              onChange={(e) =>
                                setReplyText((prev) => ({
                                  ...prev,
                                  [`${item.id}-${comment.id}`]: e.target.value,
                                }))
                              }
                              rows={2}
                              className="text-sm"
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => handleReply(item.id, comment.id)} className="h-8">
                                返信を投稿
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setReplyingTo((prev) => ({ ...prev, [item.id]: null }))
                                  setReplyText((prev) => ({ ...prev, [`${item.id}-${comment.id}`]: "" }))
                                }}
                                className="h-8"
                              >
                                キャンセル
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 pt-2 border-t">
                <Button variant="ghost" size="sm" onClick={() => toggleCommentForm(item.id)}>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  コメント
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike(item.id)}
                  className={hasLiked[item.id] ? "text-red-500" : ""}
                >
                  <Heart className={`h-4 w-4 mr-2 ${hasLiked[item.id] ? "fill-current" : ""}`} />
                  いいね {likes[item.id] ? `(${likes[item.id]})` : ""}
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
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleComment(item.id, false)}
                      className="hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      コメントを投稿
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleComment(item.id, true)}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg transition-all duration-200 hover:scale-105"
                    >
                      <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                      フィードバックとして投稿
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleCommentForm(item.id)}>
                      キャンセル
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
