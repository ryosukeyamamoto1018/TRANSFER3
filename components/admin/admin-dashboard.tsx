"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Users,
  Activity,
  TrendingUp,
  MessageSquare,
  Target,
  AlertCircle,
  CheckCircle2,
  Search,
  Clock,
} from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button" // Added import for Button
import { Progress } from "@/components/ui/progress" // Added import for Progress

interface UserDetail {
  id: string
  name: string
  email: string
  companyName: string // Added company name
  role: "user" | "hr"
  status: "active" | "inactive"
  lastLogin: string
  sessionParticipation: number
  sessionParticipationRate: number
  projectCount: number
  practiceRecordCount: number
  commentCount: number
  engagementLevel: number
  recentFeedbackScores: {
    clarity: number
    actionability: number
    relevance: number
    encouragement: number
    average: number
  }
}

export function AdminDashboard() {
  const [currentUserRole, setCurrentUserRole] = useState<string>("")
  const [currentUserCompany, setCurrentUserCompany] = useState<string>("")

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user")
      if (userStr) {
        const user = JSON.parse(userStr)
        setCurrentUserRole(user.role || "")
        setCurrentUserCompany(user.companyId || "")
      }
    }
  }, [])

  // Mock system statistics
  const systemStats = {
    totalUsers: 32,
    activeUsers: 30,
    hrUsers: 2,
    totalProjects: 15,
    totalSessions: 8,
    totalFeedback: 126,
    storageUsed: 2.3,
    storageLimit: 10,
    apiCallsToday: 1247,
    apiCallsLimit: 10000,
  }

  const [filters, setFilters] = useState({
    status: "all" as "all" | "active" | "inactive",
    role: "all" as "all" | "user" | "hr",
    companyName: "all", // Added company filter
    minSessionParticipationRate: 0, // Changed from minSessions to participation rate
    minPracticeRecords: 0, // Changed from minProjects
    minComments: 0,
    minEngagement: 0,
    minFeedbackScore: 0,
  })
  const [searchQuery, setSearchQuery] = useState("")

  const allUsers: UserDetail[] = [
    {
      id: "1",
      name: "田中 健太",
      email: "tanaka@example.com",
      companyName: "株式会社サンプル",
      role: "user",
      status: "active",
      lastLogin: "2025-01-10 14:30",
      sessionParticipation: 7,
      sessionParticipationRate: 87.5,
      projectCount: 1,
      practiceRecordCount: 3,
      commentCount: 8,
      engagementLevel: 3,
      recentFeedbackScores: {
        clarity: 4.5,
        actionability: 4.2,
        relevance: 4.8,
        encouragement: 4.6,
        average: 4.5,
      },
    },
    {
      id: "2",
      name: "人事 太郎",
      email: "hr@demo.com",
      companyName: "株式会社サンプル",
      role: "hr",
      status: "active",
      lastLogin: "2025-01-10 09:15",
      sessionParticipation: 8,
      sessionParticipationRate: 100,
      projectCount: 0,
      practiceRecordCount: 0,
      commentCount: 15,
      engagementLevel: 4,
      recentFeedbackScores: {
        clarity: 4.8,
        actionability: 4.5,
        relevance: 4.7,
        encouragement: 4.9,
        average: 4.7,
      },
    },
    {
      id: "3",
      name: "佐藤 美香",
      email: "sato@example.com",
      companyName: "株式会社サンプル",
      role: "user",
      status: "active",
      lastLogin: "2025-01-09 16:45",
      sessionParticipation: 6,
      sessionParticipationRate: 75,
      projectCount: 1,
      practiceRecordCount: 2,
      commentCount: 12,
      engagementLevel: 3,
      recentFeedbackScores: {
        clarity: 4.3,
        actionability: 4.1,
        relevance: 4.5,
        encouragement: 4.7,
        average: 4.4,
      },
    },
    {
      id: "4",
      name: "山田 誠",
      email: "yamada@example.com",
      companyName: "株式会社サンプル",
      role: "user",
      status: "active",
      lastLogin: "2025-01-09 11:20",
      sessionParticipation: 5,
      sessionParticipationRate: 62.5,
      projectCount: 1,
      practiceRecordCount: 3,
      commentCount: 9,
      engagementLevel: 2,
      recentFeedbackScores: {
        clarity: 4.0,
        actionability: 3.8,
        relevance: 4.2,
        encouragement: 4.4,
        average: 4.1,
      },
    },
    {
      id: "5",
      name: "鈴木 太郎",
      email: "suzuki@example.com",
      companyName: "株式会社サンプル",
      role: "user",
      status: "inactive",
      lastLogin: "2024-12-15 10:30",
      sessionParticipation: 2,
      sessionParticipationRate: 25,
      projectCount: 0,
      practiceRecordCount: 0,
      commentCount: 1,
      engagementLevel: 1,
      recentFeedbackScores: {
        clarity: 3.5,
        actionability: 3.2,
        relevance: 3.8,
        encouragement: 4.0,
        average: 3.6,
      },
    },
    {
      id: "6",
      name: "高橋 花子",
      email: "takahashi@companyb.com",
      companyName: "株式会社テスト",
      role: "user",
      status: "active",
      lastLogin: "2025-01-09 10:00",
      sessionParticipation: 6,
      sessionParticipationRate: 75,
      projectCount: 2,
      practiceRecordCount: 4,
      commentCount: 10,
      engagementLevel: 3,
      recentFeedbackScores: {
        clarity: 4.2,
        actionability: 4.0,
        relevance: 4.3,
        encouragement: 4.5,
        average: 4.2,
      },
    },
  ]

  const visibleUsers =
    currentUserRole === "admin" ? allUsers : allUsers.filter((user) => user.companyName === currentUserCompany)

  const filteredUsers = visibleUsers.filter((user) => {
    if (filters.status !== "all" && user.status !== filters.status) return false
    if (filters.role !== "all" && user.role !== filters.role) return false
    if (filters.companyName !== "all" && user.companyName !== filters.companyName) return false
    if (user.sessionParticipationRate < filters.minSessionParticipationRate) return false
    if (user.practiceRecordCount < filters.minPracticeRecords) return false
    if (user.commentCount < filters.minComments) return false
    if (user.engagementLevel < filters.minEngagement) return false
    if (user.recentFeedbackScores.average < filters.minFeedbackScore) return false
    if (
      searchQuery &&
      !user.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !user.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false
    return true
  })

  const uniqueCompanies = Array.from(new Set(visibleUsers.map((u) => u.companyName)))

  // Update systemStats based on visibleUsers
  const currentSystemStats = {
    totalUsers: visibleUsers.length,
    activeUsers: visibleUsers.filter((u) => u.status === "active").length,
    hrUsers: visibleUsers.filter((u) => u.role === "hr").length,
    totalProjects: 15, // Keep as is, or update if this should also be dynamic
    totalSessions: 8, // Keep as is, or update if this should also be dynamic
    totalFeedback: 126, // Keep as is, or update if this should also be dynamic
    storageUsed: 2.3, // Keep as is, or update if this should also be dynamic
    storageLimit: 10, // Keep as is, or update if this should also be dynamic
    apiCallsToday: 1247, // Keep as is, or update if this should also be dynamic
    apiCallsLimit: 10000, // Keep as is, or update if this should also be dynamic
  }

  // Mock system health data
  const systemHealth = [
    { service: "認証サービス", status: "healthy", uptime: "99.9%", lastCheck: "2分前" },
    { service: "データベース", status: "healthy", uptime: "99.8%", lastCheck: "2分前" },
    { service: "ストレージ", status: "healthy", uptime: "100%", lastCheck: "2分前" },
    { service: "通知サービス", status: "warning", uptime: "98.5%", lastCheck: "5分前" },
  ]

  // Mock activity log
  const activityLog = [
    { id: "1", action: "新規ユーザー登録", user: "鈴木 太郎", timestamp: "2025-01-10 15:20", type: "user" },
    { id: "2", action: "プロジェクト作成", user: "田中 健太", timestamp: "2025-01-10 14:45", type: "project" },
    { id: "3", action: "セッション開始", user: "システム", timestamp: "2025-01-10 19:00", type: "session" },
    {
      id: "4",
      action: "ユーザー権限変更",
      user: "管理者 花子",
      timestamp: "2025-01-10 10:30",
      type: "admin",
    },
    { id: "5", action: "フィードバック投稿", user: "佐藤 美香", timestamp: "2025-01-10 09:15", type: "feedback" },
  ]

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "hr":
        return "人事"
      case "user":
        return "受講者"
      default:
        return role
    }
  }

  const getStatusBadge = (status: string) => {
    return status === "active" ? (
      <Badge variant="default" className="text-xs">
        アクティブ
      </Badge>
    ) : (
      <Badge variant="secondary" className="text-xs">
        非アクティブ
      </Badge>
    )
  }

  const getEngagementLevelBadge = (level: number) => {
    const labels = ["", "Lv1", "Lv2", "Lv3", "Lv4", "Lv5"]
    const colors = ["", "secondary", "secondary", "default", "default", "default"]
    return (
      <Badge variant={colors[level] as any} className="text-xs">
        {labels[level]}
      </Badge>
    )
  }

  const getHealthStatus = (status: string) => {
    switch (status) {
      case "healthy":
        return (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-sm text-green-700">正常</span>
          </div>
        )
      case "warning":
        return (
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-500" />
            <span className="text-sm text-yellow-700">警告</span>
          </div>
        )
      case "error":
        return (
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span className="text-sm text-red-700">エラー</span>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* System Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">総ユーザー数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentSystemStats.totalUsers}名</div>
            <p className="text-xs text-muted-foreground">アクティブ: {currentSystemStats.activeUsers}名</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">総プロジェクト数</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentSystemStats.totalProjects}件</div>
            <p className="text-xs text-muted-foreground">今月の新規: 3件</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">総フィードバック数</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentSystemStats.totalFeedback}件</div>
            <p className="text-xs text-muted-foreground">最近の投稿: 126件</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API使用状況</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {currentSystemStats.apiCallsToday.toLocaleString()} / {currentSystemStats.apiCallsLimit.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              API制限: {currentSystemStats.apiCallsLimit.toLocaleString()}回
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Management Tabs */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">ユーザー管理</TabsTrigger>
          <TabsTrigger value="system">システム状態</TabsTrigger>
          <TabsTrigger value="activity">アクティビティ</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>フィルター</CardTitle>
                  <CardDescription>表示するユーザーを絞り込む</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilters({
                      status: "all",
                      role: "all",
                      companyName: "all",
                      minSessionParticipationRate: 0,
                      minPracticeRecords: 0,
                      minComments: 0,
                      minEngagement: 0,
                      minFeedbackScore: 0,
                    })
                    setSearchQuery("")
                  }}
                >
                  フィルターをリセット
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">検索</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="名前またはメール"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border rounded-md text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">アクティブ状況</label>
                  <Select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="active">アクティブのみ</SelectItem>
                      <SelectItem value="inactive">非アクティブのみ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">区分（受講者／人事）</label>
                  <Select
                    value={filters.role}
                    onChange={(e) => setFilters({ ...filters, role: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="user">受講者のみ</SelectItem>
                      <SelectItem value="hr">人事のみ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {currentUserRole === "admin" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">企業名</label>
                    <Select
                      value={filters.companyName}
                      onChange={(e) => setFilters({ ...filters, companyName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="すべて" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">すべて</SelectItem>
                        {uniqueCompanies.map((company) => (
                          <SelectItem key={company} value={company}>
                            {company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium">セッション参加率（%以上）</label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={filters.minSessionParticipationRate}
                    onChange={(e) => setFilters({ ...filters, minSessionParticipationRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">実践記録登録数（件以上）</label>
                  <Input
                    type="number"
                    min="0"
                    value={filters.minPracticeRecords}
                    onChange={(e) => setFilters({ ...filters, minPracticeRecords: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">コメント数（件以上）</label>
                  <Input
                    type="number"
                    min="0"
                    value={filters.minComments}
                    onChange={(e) => setFilters({ ...filters, minComments: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">現在の定着レベル</label>
                  <Select
                    value={filters.minEngagement}
                    onChange={(e) => setFilters({ ...filters, minEngagement: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="すべて" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">すべて</SelectItem>
                      <SelectItem value="1">Lv1以上</SelectItem>
                      <SelectItem value="2">Lv2以上</SelectItem>
                      <SelectItem value="3">Lv3以上</SelectItem>
                      <SelectItem value="4">Lv4以上</SelectItem>
                      <SelectItem value="5">Lv5のみ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">直近FBスコア平均（点以上）</label>
                  <Input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={filters.minFeedbackScore}
                    onChange={(e) => setFilters({ ...filters, minFeedbackScore: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>ユーザー一覧</CardTitle>
                  <CardDescription>
                    {filteredUsers.length}名のユーザーを表示中 (全{visibleUsers.length}名)
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table className="w-full text-sm">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-left py-3 px-2 font-medium">名前</TableHead>
                      {currentUserRole === "admin" && (
                        <TableHead className="text-left py-3 px-2 font-medium">企業名</TableHead>
                      )}
                      <TableHead className="text-left py-3 px-2 font-medium">連絡先</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">区分</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">状況</TableHead>
                      <TableHead className="text-left py-3 px-2 font-medium">最終ログイン</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">参加率</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">記録</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">コメント</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">レベル</TableHead>
                      <TableHead className="text-center py-3 px-2 font-medium">FB平均</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} className="hover:bg-muted/50">
                        <TableCell className="py-3 px-2 font-medium">{user.name}</TableCell>
                        {currentUserRole === "admin" && (
                          <TableCell className="py-3 px-2 text-xs">{user.companyName}</TableCell>
                        )}
                        <TableCell className="py-3 px-2 text-xs text-muted-foreground">{user.email}</TableCell>
                        <TableCell className="py-3 px-2 text-center">
                          <Badge variant="outline" className="text-xs">
                            {getRoleLabel(user.role)}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center">{getStatusBadge(user.status)}</TableCell>
                        <TableCell className="py-3 px-2 text-xs whitespace-nowrap">{user.lastLogin}</TableCell>
                        <TableCell className="py-3 px-2 text-center">{user.sessionParticipationRate}%</TableCell>
                        <TableCell className="py-3 px-2 text-center">{user.practiceRecordCount}件</TableCell>
                        <TableCell className="py-3 px-2 text-center">{user.commentCount}件</TableCell>
                        <TableCell className="py-3 px-2 text-center">
                          {getEngagementLevelBadge(user.engagementLevel)}
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center font-medium">
                          {user.recentFeedbackScores.average.toFixed(1)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredUsers.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    フィルター条件に一致するユーザーが見つかりません
                  </div>
                )}
              </div>

              {/* FB details section */}
              {filteredUsers.length > 0 && (
                <div className="mt-6 border-t pt-4">
                  <h4 className="text-sm font-medium mb-3">直近のフィードバックスコア詳細</h4>
                  <div className="space-y-2">
                    {filteredUsers.slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center justify-between text-xs p-2 border rounded">
                        <span className="font-medium">{user.name}</span>
                        <div className="flex gap-4">
                          <span>明瞭性: {user.recentFeedbackScores.clarity}</span>
                          <span>実行性: {user.recentFeedbackScores.actionability}</span>
                          <span>関連性: {user.recentFeedbackScores.relevance}</span>
                          <span>励まし: {user.recentFeedbackScores.encouragement}</span>
                          <span className="font-medium">平均: {user.recentFeedbackScores.average.toFixed(1)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* User Statistics Card */}
          <Card>
            <CardHeader>
              <CardTitle>ユーザー統計</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">受講者ユーザー</span>
                  <span className="text-sm font-medium">
                    {allUsers.filter((user) => user.role === "user").length}名
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">人事ユーザー</span>
                  <span className="text-sm font-medium">{allUsers.filter((user) => user.role === "hr").length}名</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">アクティブ率</span>
                  <span className="text-sm font-medium">
                    {((allUsers.filter((user) => user.status === "active").length / allUsers.length) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>システムヘルスチェック</CardTitle>
                  <CardDescription>各サービスの稼働状況</CardDescription>
                </div>
                <Target className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemHealth.map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{service.service}</p>
                      <p className="text-xs text-muted-foreground">
                        稼働率: {service.uptime} | 最終チェック: {service.lastCheck}
                      </p>
                    </div>
                    {getHealthStatus(service.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>システムリソース</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">CPU使用率</span>
                    <span className="text-sm font-medium">45%</span>
                  </div>
                  <Progress value={45} />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">メモリ使用率</span>
                    <span className="text-sm font-medium">62%</span>
                  </div>
                  <Progress value={62} />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">データベース接続</span>
                    <span className="text-sm font-medium">28 / 100</span>
                  </div>
                  <Progress value={28} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>アクティビティログ</CardTitle>
                  <CardDescription>システム内の最近の活動</CardDescription>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activityLog.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <Activity className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{log.action}</p>
                      <p className="text-xs text-muted-foreground">
                        実行者: {log.user} | {log.timestamp}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {log.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>利用統計（過去30日）</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">新規プロジェクト</span>
                  <span className="text-sm font-medium">12件</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">実施セッション数</span>
                  <span className="text-sm font-medium">8回</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">投稿フィードバック数</span>
                  <span className="text-sm font-medium">126件</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">平均セッション参加率</span>
                  <span className="text-sm font-medium">87%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
