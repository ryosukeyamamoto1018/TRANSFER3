import { mockProjects } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { ProjectFeedbackForm } from "@/components/projects/project-feedback-form"

export default async function ProjectFeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (id === "new") {
    notFound()
  }

  const project = mockProjects.find((p) => p.id === id)

  if (!project) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">フィードバックする</h1>
        <p className="text-muted-foreground mt-2">{project.title}へのフィードバックを記入してください</p>
      </div>

      <ProjectFeedbackForm project={project} />
    </div>
  )
}
