import { ProjectDetail } from "@/components/projects/project-detail"
import { mockProjects } from "@/lib/mock-data"
import { notFound, redirect } from "next/navigation"

export const metadata = {
  title: "プロジェクト詳細 - TRANSFER",
}

interface ProjectPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params

  if (id === "new") {
    redirect("/dashboard/projects/new")
  }

  const project = mockProjects.find((p) => p.id === id)

  if (!project) {
    notFound()
  }

  return (
    <div className="max-w-5xl mx-auto">
      <ProjectDetail project={project} />
    </div>
  )
}
