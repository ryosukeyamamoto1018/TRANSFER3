import { SessionInterface } from "@/components/sessions/session-interface"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "lucide-react"

export const metadata = {
  title: "セッション進行 - TRANSFER",
}

interface SessionPageProps {
  params: Promise<{
    sessionId: string
  }>
}

export default async function SessionPage({ params }: SessionPageProps) {
  const { sessionId } = await params

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">セッション進行</h1>
        <p className="text-muted-foreground mt-2">Zoomと並行してこの画面を開いてください</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Zoomのブレイクアウトルームで順番に発表とフィードバックを行います。
          音声入力機能を使って以下に記録を残してください。
        </AlertDescription>
      </Alert>

      <SessionInterface sessionId={sessionId} />
    </div>
  )
}
