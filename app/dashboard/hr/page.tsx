import { HRDashboard } from "@/components/hr/hr-dashboard"

export const metadata = {
  title: "人事管理画面 - TRANSFER",
}

export default function HRPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">人事管理画面</h1>
        <p className="text-muted-foreground mt-2">受講者の学習進捗と効果測定データを確認できます</p>
      </div>

      <HRDashboard />
    </div>
  )
}
