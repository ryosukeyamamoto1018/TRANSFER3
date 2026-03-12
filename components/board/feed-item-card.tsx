"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { MessageSquare, Heart, User, Calendar } from "lucide-react"
import { CommentForm } from "./comment-form"

interface PeerFeedback {
  id: string
  feedbackerName: string
  createdAt: string
  comment: string
  suggestion?: string
  encouragement?: string
}

interface PracticeRecord {
  whatDidYouDo: string
  whatDidYouLearn: string
  whatToConsider?: string
  sessionInsights?: string
  updatedProblemAnalysis?: string
  nextMonthGoal?: string
  peerFeedbacks?: PeerFeedback[]
}

interface Project {
  id: string
  title: string
  genre: string
  userName: string
  background: string
  problemAnalysis?: string
  solution?: string
}

interface FeedItemCardProps {
  id: string
  type: "project" | "practice"
  project: Project
  practiceRecord?: PracticeRecord
  timestamp: string
  isExpanded: boolean
  showCommentForm: boolean
  commentText: string
  onToggleExpand: () => void
  onToggleCommentForm: () => void
  onCommentChange: (value: string) => void
  onSubmitComment: () => void
  onSubmitFeedback: () => void
}

export function FeedItemCard({
  id,
  type,
  project,
  practiceRecord,
  timestamp,
  isExpanded,
  showCommentForm,
  commentText,
  onToggleExpand,
  onToggleCommentForm,
  onCommentChange,
  onSubmitComment,
  onSubmitFeedback,
}: FeedItemCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">{project.genre}</Badge>
              {type === "practice" && <Badge variant="secondary">実践記録</Badge>}
            </div>
            <Link href={`/dashboard/projects/${project.id}`}>
              <CardTitle className="text-xl hover:text-primary transition-colors text-balance">
                {project.title}
              </CardTitle>
            </Link>
            <CardDescription className="mt-2 flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {project.userName}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(timestamp).toLocaleDateString("ja-JP")}
              </span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {type === "project" ? (
          <ProjectContent project={project} isExpanded={isExpanded} />
        ) : (
          practiceRecord && (
            <PracticeContent practiceRecord={practiceRecord} isExpanded={isExpanded} />
          )
        )}

        <Button variant="ghost" size="sm" onClick={onToggleExpand} className="w-full">
          {isExpanded ? "閉じる" : "全文を表示"}
        </Button>

        <div className="flex items-center gap-2 pt-2 border-t">
          <Button variant="ghost" size="sm" onClick={onToggleCommentForm}>
            <MessageSquare className="h-4 w-4 mr-2" />
            コメント
          </Button>
          <Button variant="ghost" size="sm">
            <Heart className="h-4 w-4 mr-2" />
            いいね
          </Button>
        </div>

        {showCommentForm && (
          <CommentForm
            value={commentText}
            onChange={onCommentChange}
            onSubmitComment={onSubmitComment}
            onSubmitFeedback={onSubmitFeedback}
            onCancel={onToggleCommentForm}
          />
        )}
      </CardContent>
    </Card>
  )
}

function ProjectContent({ project, isExpanded }: { project: Project; isExpanded: boolean }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1">前提・背景情報</p>
        <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-3"}`}>
          {project.background}
        </p>
      </div>
      {isExpanded && (
        <>
          {project.problemAnalysis && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">課題分析</p>
              <p className="text-sm leading-relaxed">{project.problemAnalysis}</p>
            </div>
          )}
          {project.solution && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">打ち手提案</p>
              <p className="text-sm leading-relaxed">{project.solution}</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function PracticeContent({
  practiceRecord,
  isExpanded,
}: {
  practiceRecord: PracticeRecord
  isExpanded: boolean
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1">今月実践したこと</p>
        <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
          {practiceRecord.whatDidYouDo}
        </p>
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-1">実践して気づいたこと</p>
        <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
          {practiceRecord.whatDidYouLearn}
        </p>
      </div>
      {isExpanded && (
        <>
          {practiceRecord.whatToConsider && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">さらに考えてみたいこと</p>
              <p className="text-sm leading-relaxed">{practiceRecord.whatToConsider}</p>
            </div>
          )}
          {practiceRecord.sessionInsights && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">セッションでの気づき</p>
              <p className="text-sm leading-relaxed">{practiceRecord.sessionInsights}</p>
            </div>
          )}
          {practiceRecord.updatedProblemAnalysis && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">修正後の課題分析</p>
              <p className="text-sm leading-relaxed">{practiceRecord.updatedProblemAnalysis}</p>
            </div>
          )}
          {practiceRecord.nextMonthGoal && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">次月の目標</p>
              <p className="text-sm leading-relaxed">{practiceRecord.nextMonthGoal}</p>
            </div>
          )}
          {practiceRecord.peerFeedbacks && practiceRecord.peerFeedbacks.length > 0 && (
            <PeerFeedbackList feedbacks={practiceRecord.peerFeedbacks} />
          )}
        </>
      )}
    </div>
  )
}

function PeerFeedbackList({ feedbacks }: { feedbacks: PeerFeedback[] }) {
  return (
    <div className="pt-3 border-t">
      <p className="text-xs font-medium text-muted-foreground mb-2">
        ピアからのフィードバック ({feedbacks.length}件)
      </p>
      <div className="space-y-3">
        {feedbacks.map((feedback) => (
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
              <p className="text-sm italic text-muted-foreground">{feedback.encouragement}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
