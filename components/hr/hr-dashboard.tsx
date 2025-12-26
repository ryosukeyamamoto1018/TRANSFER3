"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Users,
  TrendingUp,
  MessageSquare,
  Target,
  Calendar,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useState, useEffect } from "react"
import { mockUsers } from "@/lib/mock-data"

export function HRDashboard() {
  // Mock aggregated data
  const overviewStats = {
    totalParticipants: 30,
    activeParticipants: 28,
    averageRetentionLevel: 2.8,
    averageFeedbackQuality: 3.1,
    sessionAttendanceRate: 87,
    feedbackVolumePerUser: 4.2,
  }

  // Mock retention level distribution
  const retentionDistribution = [
    { level: 1, name: "未定着", count: 3, percentage: 10 },
    { level: 2, name: "理解段階", count: 9, percentage: 30 },
    { level: 3, name: "活用段階", count: 12, percentage: 40 },
    { level: 4, name: "応用段階", count: 5, percentage: 17 },
    { level: 5, name: "教導段階", count: 1, percentage: 3 },
  ]

  // Mock participant growth data
  const participantGrowth = [
    { id: "1", name: "田中 健太", currentLevel: 3, previousLevel: 2, scoreChange: +0.4, trend: "up" },
    { id: "2", name: "佐藤 美香", currentLevel: 4, previousLevel: 3, scoreChange: +0.6, trend: "up" },
    { id: "3", name: "山田 誠", currentLevel: 2, previousLevel: 2, scoreChange: +0.1, trend: "stable" },
    { id: "4", name: "鈴木 太郎", currentLevel: 3, previousLevel: 2, scoreChange: +0.5, trend: "up" },
    { id: "5", name: "高橋 花子", currentLevel: 2, previousLevel: 2, scoreChange: -0.1, trend: "down" },
  ]

  // Mock real impact episodes
  const impactEpisodes = [
    {
      id: "1",
      participant: "匿名A",
      project: "採用プロセス改善",
      impact: "カジュアル面談導入により、内定辞退率が30%から18%に減少。採用コストを年間500万円削減。",
      month: "12月",
    },
    {
      id: "2",
      participant: "匿名B",
      project: "リモートワークチームビルディング",
      impact: "オンラインランチ会の定期開催により、チームエンゲージメントスコアが15ポイント向上。",
      month: "11月",
    },
    {
      id: "3",
      participant: "匿名C",
      project: "業務デジタル化",
      impact: "経費精算プロセスのデジタル化により、承認期間を平均10日から2日に短縮。業務効率20%改善。",
      month: "12月",
    },
  ]

  // Mock monthly trend data
  const monthlyTrend = [
    { month: "9月", avgLevel: 2.2, avgScore: 2.7, attendance: 83 },
    { month: "10月", avgLevel: 2.4, avgScore: 2.9, attendance: 85 },
    { month: "11月", avgLevel: 2.6, avgScore: 3.0, attendance: 86 },
    { month: "12月", avgLevel: 2.8, avgScore: 3.1, attendance: 87 },
  ]

  // Added user management states and filtering logic
  const [searchTerm, setSearchTerm] = useState("")
  const [activeFilter, setActiveFilter] = useState<string>("all")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [attendanceFilter, setAttendanceFilter] = useState<string>("all")
  const [recordFilter, setRecordFilter] = useState<string>("all")
  const [commentFilter, setCommentFilter] = useState<string>("all")
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [feedbackFilter, setFeedbackFilter] = useState<string>("all")
  const [currentUserCompany, setCurrentUserCompany] = useState<string>("")

  useEffect(() => {
    // Get current user's company from localStorage
    const userStr = localStorage.getItem("user")
    if (userStr) {
      const user = JSON.parse(userStr)
      setCurrentUserCompany(user.companyName || "")
    }
  }, [])

  const filteredUsers = mockUsers.filter((user) => {
    // IMPORTANT: HR can only see users from their own company
    if (user.companyName !== currentUserCompany) return false

    if (
      searchTerm &&
      !user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !user.email.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false
    }
    if (activeFilter !== "all") {
      const isActive = user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      if (activeFilter === "active" && !isActive) return false
      if (activeFilter === "inactive" && isActive) return false
    }
    if (roleFilter !== "all" && user.role !== roleFilter) return false
    if (attendanceFilter !== "all") {
      const rate = user.engagement?.sessionAttendance || 0
      if (attendanceFilter === "high" && rate < 80) return false
      if (attendanceFilter === "medium" && (rate < 60 || rate >= 80)) return false
      if (attendanceFilter === "low" && rate >= 60) return false
    }
    if (recordFilter !== "all") {
      const count = user.engagement?.practiceRecordsCount || 0
      if (recordFilter === "high" && count < 5) return false
      if (recordFilter === "low" && count >= 5) return false
    }
    if (commentFilter !== "all") {
      const count = user.engagement?.commentsCount || 0
      if (commentFilter === "high" && count < 10) return false
      if (commentFilter === "low" && count >= 10) return false
    }
    if (levelFilter !== "all") {
      const level = user.retentionLevel || 0
      if (levelFilter === "level1" && level !== 1) return false
      if (levelFilter === "level2" && level !== 2) return false
      if (levelFilter === "level3" && level !== 3) return false
      if (levelFilter === "level4" && level !== 4) return false
      if (levelFilter === "level5" && level !== 5) return false
    }
    if (feedbackFilter !== "all") {
      const avgScore = user.latestFeedback
        ? (user.latestFeedback.clarity +
            user.latestFeedback.feasibility +
            user.latestFeedback.relevance +
            user.latestFeedback.encouragement) /
          4
        : 0
      if (feedbackFilter === "high" && avgScore < 3.5) return false
      if (feedbackFilter === "medium" && (avgScore < 2.5 || avgScore >= 3.5)) return false
      if (feedbackFilter === "low" && avgScore >= 2.5) return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">受講者数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.totalParticipants}名</div>
            <p className="text-xs text-muted-foreground">アクティブ: {overviewStats.activeParticipants}名</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均定着レベル</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Lv{overviewStats.averageRetentionLevel.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">目標: Lv3.0（6ヶ月後）</p>
            <Progress value={(overviewStats.averageRetentionLevel / 5) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">FB品質スコア平均</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.averageFeedbackQuality.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">4.0満点中（目標: 3.0以上）</p>
            <Progress value={(overviewStats.averageFeedbackQuality / 4) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">セッション参加率</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.sessionAttendanceRate}%</div>
            <p className="text-xs text-muted-foreground">目標: 85%以上</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">FB実施件数/人</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewStats.feedbackVolumePerUser.toFixed(1)}件</div>
            <p className="text-xs text-muted-foreground">月平均（目標: 5件以上）</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="retention" className="space-y-4">
        <TabsList>
          <TabsTrigger value="retention">定着レベル分布</TabsTrigger>
          <TabsTrigger value="trends">月次推移</TabsTrigger>
          <TabsTrigger value="users">受講者管理</TabsTrigger>
        </TabsList>

        <TabsContent value="retention">
          <Card>
            <CardHeader>
              <CardTitle>定着レベル分布</CardTitle>
              <CardDescription>現在の受講者の定着レベル状況</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {retentionDistribution.map((level) => (
                  <div key={level.level} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Lv{level.level}</Badge>
                        <span className="text-sm font-medium">{level.name}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {level.count}名 ({level.percentage}%)
                      </div>
                    </div>
                    <Progress value={level.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>月次推移</CardTitle>
              <CardDescription>定着レベルとFBスコアの推移</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>月</TableHead>
                        <TableHead>平均定着レベル</TableHead>
                        <TableHead>平均FBスコア</TableHead>
                        <TableHead>セッション参加率</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlyTrend.map((data, index) => {
                        const prevData = index > 0 ? monthlyTrend[index - 1] : null
                        const levelChange = prevData ? data.avgLevel - prevData.avgLevel : 0
                        const scoreChange = prevData ? data.avgScore - prevData.avgScore : 0
                        const attendanceChange = prevData ? data.attendance - prevData.attendance : 0

                        return (
                          <TableRow key={data.month}>
                            <TableCell className="font-medium">{data.month}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span>Lv{data.avgLevel.toFixed(1)}</span>
                                {levelChange > 0 && (
                                  <span className="flex items-center text-xs text-green-600">
                                    <ArrowUp className="h-3 w-3" />
                                    {levelChange.toFixed(1)}
                                  </span>
                                )}
                                {levelChange < 0 && (
                                  <span className="flex items-center text-xs text-red-600">
                                    <ArrowDown className="h-3 w-3" />
                                    {Math.abs(levelChange).toFixed(1)}
                                  </span>
                                )}
                                {levelChange === 0 && prevData && (
                                  <span className="flex items-center text-xs text-muted-foreground">
                                    <Minus className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span>{data.avgScore.toFixed(1)}</span>
                                {scoreChange > 0 && (
                                  <span className="flex items-center text-xs text-green-600">
                                    <ArrowUp className="h-3 w-3" />
                                    {scoreChange.toFixed(1)}
                                  </span>
                                )}
                                {scoreChange < 0 && (
                                  <span className="flex items-center text-xs text-red-600">
                                    <ArrowDown className="h-3 w-3" />
                                    {Math.abs(scoreChange).toFixed(1)}
                                  </span>
                                )}
                                {scoreChange === 0 && prevData && (
                                  <span className="flex items-center text-xs text-muted-foreground">
                                    <Minus className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span>{data.attendance}%</span>
                                {attendanceChange > 0 && (
                                  <span className="flex items-center text-xs text-green-600">
                                    <ArrowUp className="h-3 w-3" />
                                    {attendanceChange}%
                                  </span>
                                )}
                                {attendanceChange < 0 && (
                                  <span className="flex items-center text-xs text-red-600">
                                    <ArrowDown className="h-3 w-3" />
                                    {Math.abs(attendanceChange)}%
                                  </span>
                                )}
                                {attendanceChange === 0 && prevData && (
                                  <span className="flex items-center text-xs text-muted-foreground">
                                    <Minus className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>受講者管理</CardTitle>
                  <CardDescription>自社メンバーの学習進捗とエンゲージメント状況</CardDescription>
                </div>
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search and Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="名前またはメールで検索"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Select value={activeFilter} onValueChange={setActiveFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="アクティブ状況" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="active">アクティブ</SelectItem>
                      <SelectItem value="inactive">非アクティブ</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="区分" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="user">受講者</SelectItem>
                      <SelectItem value="hr">人事</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={attendanceFilter} onValueChange={setAttendanceFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="参加率" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="high">80%以上</SelectItem>
                      <SelectItem value="medium">60-80%</SelectItem>
                      <SelectItem value="low">60%未満</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={recordFilter} onValueChange={setRecordFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="実践記録数" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="high">5件以上</SelectItem>
                      <SelectItem value="low">5件未満</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={commentFilter} onValueChange={setCommentFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="コメント数" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="high">10件以上</SelectItem>
                      <SelectItem value="low">10件未満</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={levelFilter} onValueChange={setLevelFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="定着レベル" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="level1">Lv1</SelectItem>
                      <SelectItem value="level2">Lv2</SelectItem>
                      <SelectItem value="level3">Lv3</SelectItem>
                      <SelectItem value="level4">Lv4</SelectItem>
                      <SelectItem value="level5">Lv5</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={feedbackFilter} onValueChange={setFeedbackFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="FBスコア平均" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="high">3.5以上</SelectItem>
                      <SelectItem value="medium">2.5-3.5</SelectItem>
                      <SelectItem value="low">2.5未満</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-sm text-muted-foreground">{filteredUsers.length}名の受講者を表示中</div>
              </div>

              {/* User Table */}
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>名前</TableHead>
                      <TableHead>メール</TableHead>
                      <TableHead>状況</TableHead>
                      <TableHead>区分</TableHead>
                      <TableHead>最終ログイン</TableHead>
                      <TableHead>参加数/率</TableHead>
                      <TableHead>記録数</TableHead>
                      <TableHead>コメント</TableHead>
                      <TableHead>レベル</TableHead>
                      <TableHead>FBスコア</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => {
                      const isActive =
                        user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                      const avgFeedback = user.latestFeedback
                        ? (user.latestFeedback.clarity +
                            user.latestFeedback.feasibility +
                            user.latestFeedback.relevance +
                            user.latestFeedback.encouragement) /
                          4
                        : 0

                      return (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{user.email}</TableCell>
                          <TableCell>
                            {isActive ? (
                              <div className="flex items-center gap-1 text-green-600">
                                <CheckCircle2 className="h-4 w-4" />
                                <span className="text-xs">Active</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <AlertCircle className="h-4 w-4" />
                                <span className="text-xs">Inactive</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.role === "user" ? "default" : "secondary"}>
                              {user.role === "user" ? "受講者" : "人事"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString("ja-JP") : "N/A"}
                          </TableCell>
                          <TableCell className="text-xs">{user.engagement?.sessionAttendance || 0}%</TableCell>
                          <TableCell className="text-xs">{user.engagement?.practiceRecordsCount || 0}件</TableCell>
                          <TableCell className="text-xs">{user.engagement?.commentsCount || 0}件</TableCell>
                          <TableCell>
                            <Badge variant="outline">Lv{user.retentionLevel || 0}</Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            {user.latestFeedback ? (
                              <div className="space-y-1">
                                <div className="font-medium">{avgFeedback.toFixed(1)}</div>
                                <div className="text-muted-foreground">
                                  明:{user.latestFeedback.clarity} 実:{user.latestFeedback.feasibility} 関:
                                  {user.latestFeedback.relevance} 励:{user.latestFeedback.encouragement}
                                </div>
                              </div>
                            ) : (
                              "N/A"
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
