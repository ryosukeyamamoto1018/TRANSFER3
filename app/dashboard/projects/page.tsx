"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { ProjectList } from "@/components/projects/project-list"
import { ProjectSearch, FilterProvider } from "@/components/projects/project-search"
import { ProjectForm } from "@/components/projects/project-form"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, ArrowLeft } from "lucide-react"

function ProjectsPageContent() {
  const searchParams = useSearchParams()
  const action = searchParams.get("action")
  const filter = searchParams.get("filter")
  const view = searchParams.get("view")

  if (action === "new") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="icon">
            <Link href="/dashboard/projects">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-balance">新しいプロジェクトを作成</h1>
            <p className="text-muted-foreground mt-2">取り組む課題とアクションプランを設定します</p>
          </div>
        </div>

        <ProjectForm />
      </div>
    )
  }

  const isMyProjects = filter === "mine"
  const isRecordsView = view === "records"

  const pageTitle = isMyProjects
    ? isRecordsView
      ? "マイプロジェクト一覧"
      : "マイプロジェクト一覧"
    : "プロジェクト掲示板"

  const pageDescription = isMyProjects
    ? "自分が作成したプロジェクトの一覧です。"
    : "取り組んでいる課題を管理し、同期のプロジェクトや実践記録を閲覧できます。全文表示やコメント、フィードバックも可能です。"

  return (
    <FilterProvider>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance">{pageTitle}</h1>
            <p className="text-muted-foreground mt-2">{pageDescription}</p>
          </div>
          {!isMyProjects && (
            <Button asChild>
              <Link href="/dashboard/projects?action=new">
                <Plus className="h-4 w-4 mr-2" />
                新規作成
              </Link>
            </Button>
          )}
        </div>

        {!isMyProjects && <ProjectSearch />}

        <ProjectList filterByCurrentUser={isMyProjects} showRecordsOnly={isRecordsView} simplifiedView={isMyProjects} />
      </div>
    </FilterProvider>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div>読み込み中...</div>}>
      <ProjectsPageContent />
    </Suspense>
  )
}
