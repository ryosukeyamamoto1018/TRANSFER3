"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Award, Target, ExternalLink, User, Edit, CheckCircle2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

export function MyPageContent() {
  const [isEditing, setIsEditing] = useState(false)
  const [userData, setUserData] = useState({
    name: "田中 健太",
    nameKana: "たなか けんた",
    companyName: "株式会社サンプル",
    departmentName: "人事部",
    photoUrl: "/professional-business-person.png",
    retentionLevel: 3,
    retentionLevelName: "活用",
    feedbackQualityScore: 3.2,
    feedbackGiven: 47,
    feedbackReceived: 38,
    activeProjects: 2,
    completedProjects: 1,
    totalProjects: 3,
    sessionAttendance: 92,
  })

  const handleSaveProfile = () => {
    setIsEditing(false)
    // In real app, this would save to backend
    console.log("[v0] Profile saved:", userData)
  }

  const latestFeedbackQuality = [
    { aspect: "LO観点の広げ", score: 3, maxScore: 4 },
    { aspect: "不確実性と仮説の自覚", score: 3, maxScore: 4 },
    { aspect: "実践可能性の設計", score: 4, maxScore: 4 },
    { aspect: "アサーティブな伝え方", score: 3, maxScore: 4 },
  ]

  const growthHistory = [
    {
      month: "12月",
      level: 3,
      qualityScores: {
        loExpansion: 3,
        uncertaintyAwareness: 3,
        practicalDesign: 4,
        assertiveCommunication: 3,
      },
    },
    {
      month: "11月",
      level: 2,
      qualityScores: {
        loExpansion: 3,
        uncertaintyAwareness: 3,
        practicalDesign: 3,
        assertiveCommunication: 3,
      },
    },
    {
      month: "10月",
      level: 2,
      qualityScores: {
        loExpansion: 2,
        uncertaintyAwareness: 3,
        practicalDesign: 3,
        assertiveCommunication: 3,
      },
    },
  ]

  const badges = [
    { id: 1, name: "初回セッション参加", icon: Award },
    { id: 2, name: "FB提供10件達成", icon: Award },
    { id: 3, name: "Lv3到達", icon: Award },
  ]

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={userData.photoUrl || "/placeholder.svg"} alt={userData.name} />
              <AvatarFallback>
                <User className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="name">名前</Label>
                    <Input
                      id="name"
                      value={userData.name}
                      onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="nameKana">よみがな</Label>
                    <Input
                      id="nameKana"
                      value={userData.nameKana}
                      onChange={(e) => setUserData({ ...userData, nameKana: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="companyName">会社名</Label>
                    <Input
                      id="companyName"
                      value={userData.companyName}
                      onChange={(e) => setUserData({ ...userData, companyName: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="departmentName">部署名</Label>
                    <Input
                      id="departmentName"
                      value={userData.departmentName}
                      onChange={(e) => setUserData({ ...userData, departmentName: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <CardTitle className="text-2xl">{userData.name}</CardTitle>
                  <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <p>{userData.nameKana}</p>
                    <p>{userData.companyName}</p>
                    <p>{userData.departmentName}</p>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Button
                variant="default"
                className="text-lg px-4 py-2 h-auto"
                onClick={() => window.open("/retention-level-guide.pdf", "_blank")}
              >
                <span className="flex items-center gap-2">
                  Lv{userData.retentionLevel}
                  <ExternalLink className="h-4 w-4" />
                </span>
              </Button>
              <p className="text-sm text-muted-foreground text-center">定着レベル</p>

              {isEditing ? (
                <Button onClick={handleSaveProfile} size="sm" className="mt-2">
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  保存
                </Button>
              ) : (
                <Button onClick={() => setIsEditing(true)} variant="outline" size="sm" className="mt-2">
                  <Edit className="h-4 w-4 mr-1" />
                  編集
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">受け取ったフィードバック</CardTitle>
            <Award className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {userData.feedbackGiven + userData.feedbackReceived}
              <span className="text-lg font-normal text-muted-foreground ml-2">件</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              提供 {userData.feedbackGiven}件 / 受領 {userData.feedbackReceived}件
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">進行中のマイプロジェクト</CardTitle>
            <Target className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {userData.totalProjects}
              <span className="text-lg font-normal text-muted-foreground ml-2">件</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              進行中 {userData.activeProjects}件 / 完了 {userData.completedProjects}件
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>バッジ</CardTitle>
          <CardDescription>達成した目標</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {badges.map((badge) => (
            <Badge key={badge.id} variant="secondary" className="px-3 py-2">
              <badge.icon className="h-4 w-4 mr-1" />
              {badge.name}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Detailed Tabs */}
      <Tabs defaultValue="feedback" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="feedback">フィードバック品質</TabsTrigger>
          <TabsTrigger value="growth">成長の軌跡</TabsTrigger>
        </TabsList>

        <TabsContent value="feedback" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>フィードバック品質スコア詳細</CardTitle>
              <CardDescription>4観点それぞれの評価（最新）</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {latestFeedbackQuality.map((item) => (
                <div key={item.aspect} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{item.aspect}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        Lv{item.score}/{item.maxScore}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={(item.score / item.maxScore) * 100} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>定着レベルとフィードバックスコアの推移</CardTitle>
              <CardDescription>過去3ヶ月の成長記録</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {growthHistory.map((record) => (
                  <div key={record.month} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-medium text-lg">{record.month}</p>
                      <Badge variant={record.level >= 3 ? "default" : "secondary"}>Lv{record.level}</Badge>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground mb-1">品質スコア（4観点）</p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">LO観点の広げ:</span>
                          <span className="font-medium">Lv{record.qualityScores.loExpansion}/4</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">不確実性と仮説:</span>
                          <span className="font-medium">Lv{record.qualityScores.uncertaintyAwareness}/4</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">実践可能性の設計:</span>
                          <span className="font-medium">Lv{record.qualityScores.practicalDesign}/4</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">アサーティブな伝え方:</span>
                          <span className="font-medium">Lv{record.qualityScores.assertiveCommunication}/4</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>成長サマリ</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">
                3ヶ月前（Lv2）と比較して、フィードバック品質スコアが向上し、定着レベルがLv3に到達しました。特に「実践可能性の設計」の観点で大きな進歩が見られます。
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
