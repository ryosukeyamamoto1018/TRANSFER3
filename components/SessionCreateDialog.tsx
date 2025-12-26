"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { X } from "lucide-react"
import type { Session } from "@/lib/mock-data"

interface SessionCreateDialogProps {
  onClose: () => void
  onSave: (session: Session) => void
}

export default function SessionCreateDialog({ onClose, onSave }: SessionCreateDialogProps) {
  const [formData, setFormData] = useState({
    date: "",
    startTime: "19:00",
    endTime: "21:00",
    sessionType: "planning" as "planning" | "practice",
    zoomUrl: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newSession: Session = {
      id: `session-${Date.now()}`,
      date: formData.date,
      time: `${formData.startTime}-${formData.endTime}`,
      participants: 0,
      status: "upcoming",
      zoomUrl: formData.zoomUrl,
      attendance: null,
      sessionType: formData.sessionType,
    }

    onSave(newSession)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>セッションの新規作成</CardTitle>
              <CardDescription>新しいセッションの情報を入力してください</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">日付</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">開始時刻</label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">終了時刻</label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">セッションタイプ</label>
              <select
                value={formData.sessionType}
                onChange={(e) => setFormData({ ...formData, sessionType: e.target.value as any })}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="planning">計画セッション</option>
                <option value="practice">実践セッション</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Zoom URL</label>
              <input
                type="url"
                required
                placeholder="https://zoom.us/j/..."
                value={formData.zoomUrl}
                onChange={(e) => setFormData({ ...formData, zoomUrl: e.target.value })}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                キャンセル
              </Button>
              <Button type="submit" className="flex-1">
                作成
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
