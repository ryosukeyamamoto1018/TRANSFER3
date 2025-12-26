import { PracticeRecordForm } from "@/components/projects/practice-record-form"
import { mockProjects } from "@/lib/mock-data"
import { notFound } from "next/navigation"

export const metadata = {
  title: "実践記録 - TRANSFER",
}

interface NewPracticePageProps {
  params: Promise<{
    id: string
  }>
}

export default async function NewPracticePage({ params }: NewPracticePageProps) {
  const { id } = await params
  const project = mockProjects.find((p) => p.id === id)

  if (!project) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">実践記録</h1>
        <p className="text-muted-foreground mt-2">セッション前に、この1ヶ月の実践内容を記録します</p>
      </div>

      <PracticeRecordForm project={project} />
    </div>
  )
}
