import { MyPageContent } from "@/components/mypage/mypage-content"

export const metadata = {
  title: "マイページ - TRANSFER",
}

export default function MyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">マイページ</h1>
        <p className="text-muted-foreground mt-2">あなたの成長ログとスコア推移を確認できます</p>
      </div>

      <MyPageContent />
    </div>
  )
}
