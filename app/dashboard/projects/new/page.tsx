import { ProjectForm } from "@/components/projects/project-form"

export const metadata = {
  title: "新規プロジェクト作成 - TRANSFER",
}

export default function NewProjectPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">新規プロジェクト作成</h1>
        <p className="text-muted-foreground mt-2">3〜6ヶ月で取り組む中長期的な現場課題を設定します</p>
      </div>

      <ProjectForm />
    </div>
  )
}
