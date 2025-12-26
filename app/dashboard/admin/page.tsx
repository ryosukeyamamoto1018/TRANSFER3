import { AdminDashboard } from "@/components/admin/admin-dashboard"

export const metadata = {
  title: "管理者画面 - TRANSFER",
}

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">管理者画面</h1>
        <p className="text-muted-foreground mt-2">システム全体の管理と設定を行えます</p>
      </div>

      <AdminDashboard />
    </div>
  )
}
