"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Calendar, Users, Video, FileText, Check, X } from "lucide-react"
import { useState, useEffect } from "react"
import { mockSessions, type Session } from "@/lib/mock-data"
import SessionCreateDialog from "@/components/SessionCreateDialog"

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>(mockSessions)
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user")
      if (userStr) {
        try {
          const user = JSON.parse(userStr)
          setUserRole(user.role)
        } catch (e) {
          console.error("Failed to parse user", e)
        }
      }
    }
  }, [])

  const upcomingSessions = sessions.filter((s) => s.status === "upcoming")
  const pastSessions = sessions.filter((s) => s.status === "completed")

  const handleAttendance = (sessionId: string, attending: "attending" | "not-attending") => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? { ...session, attendance: session.attendance === attending ? null : attending }
          : session,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance">セッション</h1>
            <p className="text-muted-foreground mt-2">月次セッションの予定と参加履歴を確認できます</p>
          </div>
          {userRole === "admin" && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <Calendar className="h-4 w-4 mr-2" />
              セッションの新規作成
            </Button>
          )}
        </div>
      </div>

      {showCreateDialog && (
        <SessionCreateDialog
          onClose={() => setShowCreateDialog(false)}
          onSave={(newSession) => {
            setSessions((prev) => [...prev, newSession])
            setShowCreateDialog(false)
          }}
        />
      )}

      {/* Upcoming Sessions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">予定されているセッション</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {upcomingSessions.map((session) => (
            <Card key={session.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {new Date(session.date).toLocaleDateString("ja-JP", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </CardTitle>
                    <CardDescription className="mt-1">{session.time}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge>予定</Badge>
                    {session.sessionType && (
                      <Badge variant="outline">
                        {session.sessionType === "planning" ? "計画セッション" : "実践セッション"}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>参加予定: {session.participants}名</span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={session.attendance === "attending" ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAttendance(session.id, "attending")}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    参加
                  </Button>
                  <Button
                    variant={session.attendance === "not-attending" ? "destructive" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAttendance(session.id, "not-attending")}
                  >
                    <X className="h-4 w-4 mr-1" />
                    不参加
                  </Button>
                </div>

                <div className="space-y-2">
                  <Button asChild className="w-full">
                    <a href={session.zoomUrl} target="_blank" rel="noopener noreferrer">
                      <Video className="h-4 w-4 mr-2" />
                      セッションに参加
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="w-full bg-transparent">
                    <Link href={`/dashboard/sessions/${session.id}`}>
                      <FileText className="h-4 w-4 mr-2" />
                      ワークシートを開く
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Past Sessions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">過去のセッション</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {pastSessions.map((session) => (
            <Card key={session.id} className="opacity-75">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {new Date(session.date).toLocaleDateString("ja-JP", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </CardTitle>
                    <CardDescription className="mt-1">{session.time}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="secondary">完了</Badge>
                    {session.sessionType && (
                      <Badge variant="outline">
                        {session.sessionType === "planning" ? "計画セッション" : "実践セッション"}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>参加者: {session.participants}名</span>
                </div>

                {session.attendance && (
                  <div className="flex items-center gap-2 text-sm">
                    {session.attendance === "attending" ? (
                      <Badge variant="default" className="gap-1">
                        <Check className="h-3 w-3" />
                        参加済み
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <X className="h-3 w-3" />
                        欠席
                      </Badge>
                    )}
                  </div>
                )}

                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href={`/dashboard/sessions/${session.id}/report`}>
                    <FileText className="h-4 w-4 mr-2" />
                    セッションレポートを開く
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
