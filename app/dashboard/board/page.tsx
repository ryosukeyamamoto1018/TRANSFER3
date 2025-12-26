import { BoardFeed } from "@/components/board/board-feed"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"

export const metadata = {
  title: "掲示板 - TRANSFER",
}

export default function BoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">掲示板</h1>
        <p className="text-muted-foreground mt-2">同企業の受講者のプロジェクトやフィードバックを閲覧できます</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            最新の投稿
          </CardTitle>
          <CardDescription>公開されているプロジェクトと実践記録を時系列で表示します</CardDescription>
        </CardHeader>
      </Card>

      <BoardFeed />
    </div>
  )
}
