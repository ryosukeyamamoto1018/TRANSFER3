import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageSquare } from "lucide-react"

interface BoardHeaderProps {
  title?: string
  description?: string
  cardTitle?: string
  cardDescription?: string
}

export function BoardHeader({
  title = "掲示板",
  description = "同企業の受講者のプロジェクトやフィードバックを閲覧できます",
  cardTitle = "最新の投稿",
  cardDescription = "公開されているプロジェクトと実践記録を時系列で表示します",
}: BoardHeaderProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">{title}</h1>
        <p className="text-muted-foreground mt-2">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {cardTitle}
          </CardTitle>
          <CardDescription>{cardDescription}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
