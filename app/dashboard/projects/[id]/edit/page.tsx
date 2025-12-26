import { mockProjects } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { ProjectEditForm } from "@/components/projects/project-edit-form"

export default async function ProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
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
        <h1 className="text-3xl font-bold">プロジェクトを編集</h1>
        <p className="text-muted-foreground mt-2">プロジェクトの内容を更新します</p>
      </div>

      <ProjectEditForm project={project} />
    </div>
  )
}
