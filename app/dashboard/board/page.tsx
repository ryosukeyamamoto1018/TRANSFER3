import { BoardFeed } from "@/components/board/board-feed"
import { BoardHeader } from "@/components/board/board-header"

export const metadata = {
  title: "掲示板 - TRANSFER",
}

export default function BoardPage() {
  return (
    <div className="space-y-6">
      <BoardHeader />
      <BoardFeed />
    </div>
  )
}
