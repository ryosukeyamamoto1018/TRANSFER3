"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

interface CommentFormProps {
  value: string
  onChange: (value: string) => void
  onSubmitComment: () => void
  onSubmitFeedback: () => void
  onCancel: () => void
}

export function CommentForm({
  value,
  onChange,
  onSubmitComment,
  onSubmitFeedback,
  onCancel,
}: CommentFormProps) {
  return (
    <div className="space-y-3 pt-3 border-t">
      <Textarea
        placeholder="コメントまたはフィードバックを入力..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onSubmitComment}>
          コメントを投稿
        </Button>
        <Button size="sm" onClick={onSubmitFeedback}>
          フィードバックとして投稿
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          キャンセル
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        「フィードバックとして投稿」を選ぶと、貢献度としてカウントされます
      </p>
    </div>
  )
}
