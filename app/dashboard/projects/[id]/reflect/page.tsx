import { ReflectionForm } from "@/components/projects/reflection-form"
import { mockProjects, mockPracticeRecords } from "@/lib/mock-data"
import { notFound } from "next/navigation"

export const metadata = {
  title: "振り返り - TRANSFER",
}

interface ReflectionPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ReflectionPage({ params }: ReflectionPageProps) {
  const { id } = await params
  const project = mockProjects.find((p) => p.id === id)

  if (!project) {
    notFound()
  }

  // Mock: Get the latest practice record for this project
  const practiceRecord = mockPracticeRecords.find((r) => r.projectId === id)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">セッション振り返り</h1>
        <p className="text-muted-foreground mt-2">
          フィードバックを受けて、課題と打ち手を見直し、次のアクションを設定します
        </p>
      </div>

      <ReflectionForm project={project} practiceRecord={practiceRecord} />
    </div>
  )
}
