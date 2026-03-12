"use client"

import { mockProjects, mockPracticeRecords } from "@/lib/mock-data"
import { useState } from "react"
import { FeedItemCard } from "./feed-item-card"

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
      {feedItems.map((item) => (
        <FeedItemCard
          key={item.id}
          id={item.id}
          type={item.type}
          project={item.project}
          practiceRecord={item.practiceRecord}
          timestamp={item.timestamp}
          isExpanded={expandedRecords[item.id] || false}
          showCommentForm={showCommentForm[item.id] || false}
          commentText={commentText[item.id] || ""}
          onToggleExpand={() => toggleExpanded(item.id)}
          onToggleCommentForm={() => toggleCommentForm(item.id)}
          onCommentChange={(value) => setCommentText((prev) => ({ ...prev, [item.id]: value }))}
          onSubmitComment={() => handleComment(item.id, false)}
          onSubmitFeedback={() => handleComment(item.id, true)}
        />
      ))}
    </div>
  )
}
