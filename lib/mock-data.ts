// Mock data for development

export interface LearningOutcome {
  id: string
  tag: string
  name: string
  category: string
  description: string
}

export const learningOutcomes: LearningOutcome[] = [
  {
    id: "lo1",
    tag: "#system-thinking",
    name: "システム思考",
    category: "Unit 1: 前提となる思考法",
    description: "複雑系システムとは何かを理解し、複雑な状況に対応するための思考法を学ぶ",
  },
  {
    id: "lo2",
    tag: "#system-decomposition",
    name: "システム分解",
    category: "Unit 1: 前提となる思考法",
    description: "複雑な問題を構成要素に分けて分析するスキルを身につける",
  },
  {
    id: "lo3",
    tag: "#emergent-properties",
    name: "創発現象",
    category: "Unit 1: 前提となる思考法",
    description: "システム全体の特徴が、個々の要素の総和では説明できない現象を理解する",
  },
  {
    id: "lo4",
    tag: "#psychological-explanation",
    name: "心理学的説明",
    category: "Unit 1: 前提となる思考法",
    description:
      "モチベーション理論や認知バイアスの理解、人を動かすコミュニケーションにおける認知的・感情的アプローチの使い分け",
  },
  {
    id: "lo5",
    tag: "#managing-bias",
    name: "バイアス管理",
    category: "Unit 1: 前提となる思考法",
    description: "認知バイアスの理解とバイアスへの対処方法を習得",
  },
  {
    id: "lo6",
    tag: "#purpose",
    name: "パーパス",
    category: "Unit 1: 前提となる思考法",
    description: "パーパス（目的）を目標・行動に紐づける方法、パーパスでチームを主導する方法を学ぶ",
  },
  {
    id: "lo7",
    tag: "#lead-principles",
    name: "リーダーシップ原則",
    category: "Unit 1: 前提となる思考法",
    description: "リーダーシップの原則を理解し適用する能力を養う",
  },
  {
    id: "lo8",
    tag: "#relational-iq",
    name: "対人知性",
    category: "Unit 2: 対人知性",
    description: "リレーショナルIQ（対人知性）、自己認知力を高める",
  },
  {
    id: "lo9",
    tag: "#individual-differences",
    name: "個人差理解",
    category: "Unit 2: 対人知性",
    description: "人と人の個々の違いを理解し、個人差を考慮した対人スキルを磨く",
  },
  {
    id: "lo10",
    tag: "#self-awareness",
    name: "自己認知",
    category: "Unit 2: 対人知性",
    description: "自己認知力（Self-awareness）を深める",
  },
  {
    id: "lo11",
    tag: "#power-dynamics",
    name: "パワーダイナミクス",
    category: "Unit 2: 対人知性",
    description: "組織のパワーダイナミクスを読み取る能力を養う",
  },
  {
    id: "lo12",
    tag: "#audience-awareness",
    name: "聴衆の意識",
    category: "Unit 2: 対人知性",
    description: "コミュニケーションの相手を深く理解する能力",
  },
  {
    id: "lo13",
    tag: "#cognitive-emotional-persuasion",
    name: "認知的・感情的説得",
    category: "Unit 2: 対人知性",
    description: "人を説得し動機づけるための認知的アプローチと感情的アプローチの使い分け",
  },
  {
    id: "lo14",
    tag: "#problem-analysis",
    name: "問題分析",
    category: "Unit 3: イノベーションと意思決定",
    description: "複雑なシステムの中で課題を特定・定義し、それを分解・分析するスキルを習得",
  },
  {
    id: "lo15",
    tag: "#divergent-problem-solving",
    name: "水平思考",
    category: "Unit 3: イノベーションと意思決定",
    description: "水平思考（Divergent Thinking）、ソリューション案を発散させる能力を育成",
  },
  {
    id: "lo16",
    tag: "#design-thinking",
    name: "デザイン思考",
    category: "Unit 3: イノベーションと意思決定",
    description: "デザイン思考の実践、イノベーションを実現するためのフレームワークを習得",
  },
  {
    id: "lo17",
    tag: "#innovative-mindset",
    name: "イノベーターの素養",
    category: "Unit 3: イノベーションと意思決定",
    description: "イノベーションを生む組織の土壌をいかに形成するかという思考法を学ぶ",
  },
  {
    id: "lo18",
    tag: "#decision-selection",
    name: "意思決定選択",
    category: "Unit 3: イノベーションと意思決定",
    description: "複雑な環境下での意思決定のための思考法とツールを習得し、最適な選択を行う能力",
  },
]

export const projectGenres = [
  "採用・人材獲得",
  "組織風土改革",
  "新規事業開発",
  "業務効率化",
  "クロスファンクション連携",
  "部下育成",
  "その他",
]

export interface User {
  id: string
  name: string
  nameKana: string // Added name in kana
  companyName: string // Added company name
  departmentName: string // Added department name
  photoUrl?: string // Added photo URL
  email: string
  role: "user" | "hr" | "admin"
  companyId: string
  lastLogin?: string
  retentionLevel?: number
  company?: string
  engagement?: {
    projectsCreated: number
    sessionAttendance: number
    practiceRecordsCount: number
    commentsCount: number
  }
  latestFeedback?: {
    clarity: number
    feasibility: number
    relevance: number
    encouragement: number
  }
}

export const demoAccounts = [
  {
    email: "participant@demo.com",
    password: "demo123",
    user: {
      id: "user-1",
      name: "田中 健太",
      nameKana: "たなか けんた",
      companyName: "株式会社サンプル",
      departmentName: "人事部",
      photoUrl: "/professional-business-person.png",
      email: "participant@demo.com",
      role: "user" as const,
      companyId: "company-1",
    },
  },
  {
    email: "hr@demo.com",
    password: "demo123",
    user: {
      id: "hr-1",
      name: "人事 太郎",
      nameKana: "じんじ たろう",
      companyName: "株式会社サンプル",
      departmentName: "人事部",
      photoUrl: "/hr-professional.jpg",
      email: "hr@demo.com",
      role: "hr" as const,
      companyId: "company-1",
    },
  },
  {
    email: "admin@demo.com",
    password: "demo123",
    user: {
      id: "admin-1",
      name: "管理者 花子",
      nameKana: "かんりしゃ はなこ",
      companyName: "株式会社サンプル",
      departmentName: "経営企画部",
      photoUrl: "/executive-manager.jpg",
      email: "admin@demo.com",
      role: "admin" as const,
      companyId: "company-1",
    },
  },
]

export interface Project {
  id: string
  userId: string
  userName: string
  title: string
  genre: string
  status: "in-progress" | "completed"
  visibility: "public" | "private"
  background: string
  problemAnalysis: string
  solution: string
  monthlyGoal: string
  loTags: string[]
  createdAt: string
  updatedAt: string
}

export interface ProjectHistory {
  projectId: string
  sessionDate: string
  updatedBackground?: string
  updatedProblemAnalysis?: string
  updatedSolution?: string
  updatedMonthlyGoal?: string
  updatedLoTags?: string[]
}

export interface PracticeRecord {
  id: string
  projectId: string
  userId: string
  sessionDate: string
  whatDidYouDo: string
  whatDidYouLearn: string
  whatToConsider: string
  updatedProblemAnalysis?: string
  updatedSolution?: string
  nextMonthGoal?: string
  sessionInsights?: string
  feedbackComments?: string
  peerFeedbacks?: PeerFeedback[]
  isCompleted: boolean
  hasSessionReport?: boolean // Added to indicate if session report exists
  createdAt: string
  updatedAt: string
}

export interface PeerFeedback {
  id: string
  feedbackerId: string
  feedbackerName: string
  comment: string
  suggestion?: string
  encouragement?: string
  createdAt: string
  replies?: PeerFeedback[]
}

export interface Session {
  id: string
  date: string
  time: string
  participants: number
  status: "upcoming" | "completed"
  zoomUrl: string
  attendance?: "attending" | "not-attending" | null
  sessionType?: "planning" | "practice" // Added session type field
}

export const mockSessions: Session[] = [
  {
    id: "session-1",
    date: "2025-01-15",
    time: "19:00-21:00",
    participants: 12,
    status: "upcoming",
    zoomUrl: "https://zoom.us/j/123456789",
    attendance: null,
    sessionType: "planning", // Added session type
  },
  {
    id: "session-2",
    date: "2025-02-15",
    time: "19:00-21:00",
    participants: 0,
    status: "upcoming",
    zoomUrl: "https://zoom.us/j/987654321",
    attendance: null,
    sessionType: "practice", // Added session type
  },
  {
    id: "session-past-1",
    date: "2024-12-10",
    time: "19:00-21:00",
    participants: 15,
    status: "completed",
    zoomUrl: "https://zoom.us/j/555555555",
    attendance: "attending",
    sessionType: "practice", // Added session type
  },
]

export const mockPracticeRecords: PracticeRecord[] = [
  {
    id: "practice-1-nov",
    projectId: "proj-1",
    userId: "user-1",
    sessionDate: "2024-11-15",
    whatDidYouDo:
      "採用担当者と現状の課題について徹底的にヒアリングを実施。候補者アンケートを分析し、選考辞退の理由TOP3を特定しました。その結果、「企業文化がわからない」「社員と話す機会がない」「選考期間が長い」が主な理由でした。",
    whatDidYouLearn:
      "数字だけでなく、候補者の生の声を聞くことの重要性を実感。特に「社員の雰囲気を知りたい」という声が多く、カジュアル面談の必要性が明確になりました。",
    whatToConsider:
      "面談の仕組みづくりをどう進めるか。誰が担当するか、どのタイミングで実施するかを検討する必要があります。",
    sessionInsights:
      "セッションでは「候補者体験を旅として捉える」という視点が新鮮でした。最初の接点から入社までのストーリーを描くことの重要性を学びました。",
    peerFeedbacks: [
      {
        id: "feedback-1-1",
        feedbackerId: "user-2",
        feedbackerName: "佐藤 美香",
        comment:
          "候補者アンケートの分析、素晴らしいですね！面談担当者の選定については、まず有志を募ってパイロット的に始めてみるのはどうでしょうか。最初から完璧を目指さず、小さく始めて改善していく方が良いと思います。データに基づいた分析ができていて、説得力がありますね。応援しています！",
        createdAt: "2024-11-16",
      },
      {
        id: "feedback-1-2",
        feedbackerId: "user-3",
        feedbackerName: "山田 誠",
        comment:
          "面談の仕組みづくり、私も以前取り組みました。面談ガイドラインを作る際は、「聞いてはいけないこと」も明確にしておくと良いですよ。法的リスクも考慮して、人事と相談しながら進めることをお勧めします。",
        createdAt: "2024-11-16",
      },
    ],
    isCompleted: true,
    hasSessionReport: true, // Has session report
    createdAt: "2024-11-10",
    updatedAt: "2024-11-16",
  },
  {
    id: "practice-1-dec",
    projectId: "proj-1",
    userId: "user-1",
    sessionDate: "2024-12-10",
    whatDidYouDo:
      "カジュアル面談の仕組みを構築し、採用チームと連携して実施フローを確立しました。採用ページにも面談の案内を追加し、3週間で8件の面談を実施。面談担当者向けの簡易ガイドも作成しました。",
    whatDidYouLearn:
      "候補者との早期接点が重要だと実感。面談後のアンケートでは満足度90%を達成しました。ただし、面談担当者のスケジュール調整が予想以上に大変で、一部の担当者に負担が集中する課題が浮上しました。",
    whatToConsider:
      "面談担当者の負担軽減策と、面談の質を保つためのより詳細なガイドライン作成が必要です。また、面談のフィードバックをどう採用プロセス改善に活かすかも考えたいです。",
    updatedProblemAnalysis:
      "選考スピードの遅さに加え、候補者との接点が少ないことも課題。面談担当者向けのリソース不足も新たな課題として浮上。また、各部署で採用基準がバラバラであることも判明。",
    updatedSolution:
      "カジュアル面談の導入と定着、選考プロセスの短縮化、面談担当者の育成プログラムを追加。社員との交流機会の増加も継続。採用基準の統一化も検討。",
    nextMonthGoal: "面談担当者向けの詳細ガイドラインを作成し、新たに5名の面談担当者を育成。月15件の面談実施を目指す。",
    sessionInsights:
      "他のメンバーからのフィードバックで、候補者体験の可視化の重要性を学びました。満足度アンケートの導入を検討します。また、面談担当者への感謝の仕組みも必要だと気づきました。",
    feedbackComments:
      "具体的なアドバイスをありがとうございました。特に佐藤さんの「小さく始める」というアドバイスが功を奏しました。山田さんの法的リスクの指摘も、ガイドライン作成時に非常に参考になりました。",
    peerFeedbacks: [
      {
        id: "feedback-2-1",
        feedbackerId: "user-2",
        feedbackerName: "佐藤 美香",
        comment:
          "満足度90%、素晴らしい成果ですね！面談担当者の負担については、面談の録画や要約を活用するのはどうでしょうか。また、面談担当者同士で知見を共有する場を作ると、質の向上にもつながると思います。着実に前進していますね。次のステップも楽しみにしています！",
        createdAt: "2024-12-11",
      },
      {
        id: "feedback-2-2",
        feedbackerId: "hr-1",
        feedbackerName: "人事 太郎",
        comment:
          "人事として、この取り組みを高く評価しています。面談担当者の育成については、人事側でもサポートできます。採用基準の統一化についても、ぜひ一緒に取り組みましょう。データドリブンなアプローチが素晴らしいです。今後も期待しています。",
        createdAt: "2024-12-11",
      },
      {
        id: "feedback-2-3",
        feedbackerId: "user-3",
        feedbackerName: "山田 誠",
        comment:
          "順調に進んでいますね。担当者への感謝の仕組み、良い視点です。面談担当者へのモチベーション維持のために、面談後の候補者からの感謝の声を共有する仕組みを作ってみてはどうでしょうか。",
        createdAt: "2024-12-12",
      },
    ],
    isCompleted: true,
    hasSessionReport: true, // Has session report
    createdAt: "2024-12-05",
    updatedAt: "2024-12-12",
  },
  {
    id: "practice-1-oct",
    projectId: "proj-1",
    userId: "user-1",
    sessionDate: "2024-10-15",
    whatDidYouDo:
      "採用プロセス全体の見直しを実施。現状の選考フローを可視化し、候補者からのフィードバックを収集するためのアンケートを設計しました。",
    whatDidYouLearn:
      "現状の選考プロセスが複雑すぎることが判明。候補者視点で見ると、どこで何が行われているのかわかりにくい構造になっていました。",
    whatToConsider: "選考フローの簡素化と、各ステップでの候補者への情報提供を改善する必要があります。",
    isCompleted: false,
    hasSessionReport: false, // No session report (did not attend session)
    createdAt: "2024-10-13",
    updatedAt: "2024-10-15",
  },
  {
    id: "practice-2-nov",
    projectId: "proj-2",
    userId: "user-2",
    sessionDate: "2024-11-20",
    whatDidYouDo:
      "オンラインランチ会の企画を立案し、初回を開催しました。Zoomのブレイクアウトルームを活用して、3-4人のグループに分けて実施。参加率は65%でした。",
    whatDidYouLearn:
      "少人数グループの方が会話が弾むことを実感。ただし、グループ分けのバランスが難しく、初対面のメンバーばかりだと会話が続かないケースもありました。",
    whatToConsider:
      "グループ分けのロジックを改善する必要があります。また、話題提供のファシリテーターを置くべきか検討中です。",
    sessionInsights:
      "セッションで「心理的安全性は一日にしてならず」という言葉が印象的でした。継続的な取り組みの重要性を再認識しました。",
    peerFeedbacks: [
      {
        id: "feedback-3-1",
        feedbackerId: "user-1",
        feedbackerName: "田中 健太",
        comment:
          "オンラインランチ会、素敵な取り組みですね！グループ分けについては、事前アンケートで趣味や興味を聞いて、共通点のある人同士をマッチングするのはどうでしょうか。参加率65%は良いスタートだと思います。継続が大事ですね！",
        createdAt: "2024-11-21",
      },
    ],
    isCompleted: true,
    hasSessionReport: true, // Has session report
    createdAt: "2024-11-18",
    updatedAt: "2024-11-21",
  },
  {
    id: "practice-2-dec",
    projectId: "proj-2",
    userId: "user-2",
    sessionDate: "2024-12-15",
    whatDidYouDo:
      "事前アンケートを実施し、趣味や興味でグループ分けを実施。2回目のオンラインランチ会を開催したところ、参加率が82%に向上しました。また、各グループにアイスブレイクの質問カードを用意しました。",
    whatDidYouLearn:
      "共通点のあるメンバー同士だと、会話が自然に盛り上がることを確認できました。質問カードも好評で、「普段聞けないことが聞けた」という声が多数ありました。新メンバーの参加率も高く、オンボーディングにも効果的だと感じました。",
    whatToConsider:
      "この取り組みをどう継続していくか。毎回の企画・運営は負担が大きいので、持続可能な仕組みづくりが必要です。",
    updatedProblemAnalysis:
      "オンライン環境では雑談や相談がしにくい雰囲気があることに加え、新メンバーが孤立しやすい構造的な問題も存在。定期的な交流の場が不足している。",
    updatedSolution:
      "オンラインランチ会の定期開催（月2回）、バーチャル雑談部屋の設置、1on1の頻度増加に加え、新メンバー向けのバディ制度の導入も検討。",
    nextMonthGoal: "バーチャル雑談部屋を試験的に開設し、利用状況をモニタリング。ランチ会は継続して月2回開催。",
    sessionInsights:
      "他のメンバーから「運営負担の分散」についてアドバイスをもらいました。持ち回り制にすることで、参加者も「次は自分が」という意識が生まれて、コミュニティ感が高まると思います。",
    peerFeedbacks: [
      {
        id: "feedback-4-1",
        feedbackerId: "user-1",
        feedbackerName: "田中 健太",
        comment:
          "参加率82%、すごいですね！運営負担については、各回の幹事を持ち回り制にしてみてはどうでしょうか。参加者も「次は自分が」という意識が生まれて、コミュニティ感が高まると思います。着実に成果が出ていますね。新メンバーのオンボーディングにも貢献できているのが素晴らしいです！",
        createdAt: "2024-12-16",
      },
      {
        id: "feedback-4-2",
        feedbackerId: "user-3",
        feedbackerName: "山田 誠",
        comment:
          "質問カードのアイデア、面白いですね。質問カードをメンバーから募集して、みんなで作り上げていくのも良いかもしれません。継続的な改善が素晴らしいです。このPDCAサイクルが理想的ですね。",
        createdAt: "2024-12-16",
      },
    ],
    isCompleted: true,
    hasSessionReport: true, // Has session report
    createdAt: "2024-12-13",
    updatedAt: "2024-12-16",
  },
  {
    id: "practice-3-dec",
    projectId: "proj-3",
    userId: "user-3",
    sessionDate: "2024-12-18",
    whatDidYouDo:
      "経費精算のデジタル化をパイロット部署で開始。専用のツールを導入し、5名のメンバーに使い方のトレーニングを実施しました。紙の申請書からWebフォームへの移行を進めています。",
    whatDidYouLearn:
      "最初は「使い方がわからない」という声が多かったですが、丁寧にサポートすることで徐々に慣れてきました。特に若手メンバーは適応が早く、むしろ「なぜ今まで紙だったのか」という声も。ベテラン層のサポートが重要だと感じました。",
    whatToConsider:
      "パイロット部署での成功事例を他部署に展開する方法。また、デジタル化に不安を持つメンバーへのフォロー体制をどう整えるか。",
    sessionInsights:
      "セッションで「変化への抵抗は当たり前」という前提で進めることの重要性を学びました。スモールウィンを積み重ねることで、徐々に受け入れてもらえるとのアドバイスが参考になりました。",
    peerFeedbacks: [
      {
        id: "feedback-5-1",
        feedbackerId: "user-1",
        feedbackerName: "田中 健太",
        comment:
          "パイロットから始める、良いアプローチですね。成功事例の展開については、パイロット部署のメンバーに「伝道師」になってもらうのはどうでしょうか。実際に使っている人の声が一番説得力があります。着実に前進していますね。デジタル化は大変ですが、応援しています！",
        createdAt: "2024-12-19",
      },
      {
        id: "feedback-5-2",
        feedbackerId: "user-2",
        feedbackerName: "佐藤 美香",
        comment:
          "ベテラン層へのサポート、重要な視点ですね。ベテラン向けに、操作マニュアルに加えて、短い動画チュートリアルを作成するのはどうでしょうか。文字より動画の方が理解しやすいという声をよく聞きます。丁寧なサポートが功を奏していますね。この姿勢が素晴らしいです！",
        createdAt: "2024-12-19",
      },
    ],
    isCompleted: true,
    hasSessionReport: true, // Has session report
    createdAt: "2024-12-16",
    updatedAt: "2024-12-19",
  },
  {
    id: "practice-3-nov",
    projectId: "proj-3",
    userId: "user-3",
    sessionDate: "2024-11-20",
    whatDidYouDo:
      "デジタル化のための事前準備として、各部署の業務プロセスをヒアリングし、共通化できる部分を洗い出しました。",
    whatDidYouLearn:
      "部署ごとに業務フローが大きく異なり、一律のデジタル化は難しいことがわかりました。段階的なアプローチが必要です。",
    whatToConsider:
      "パイロット部署の選定基準と、デジタル化を進める優先順位をどう決めるか。経営層への報告と承認取得のタイミングも検討が必要です。",
    isCompleted: false,
    hasSessionReport: false, // No session report (did not attend session)
    createdAt: "2024-11-18",
    updatedAt: "2024-11-20",
  },
]

export const mockProjects: Project[] = [
  {
    id: "proj-1",
    userId: "user-1",
    userName: "田中 健太",
    title: "優秀な人材獲得のための採用戦略",
    genre: "採用・人材獲得",
    status: "in-progress",
    visibility: "public",
    background:
      "採用競争が激化する中、優秀な人材の確保が困難になっている。特にエンジニア職では、内定辞退率が30%を超えており、採用コストが増大している。",
    problemAnalysis:
      "現状の採用プロセスでは、候補者との接点が少なく、会社の魅力が十分に伝わっていない。また、選考スピードが遅く、他社に先を越されるケースが多い。",
    solution:
      "カジュアル面談の導入、選考プロセスの短縮化、社員との交流機会の増加などを実施し、候補者体験を向上させる。",
    monthlyGoal: "カジュアル面談の仕組みを構築し、月10件実施する",
    loTags: ["lo1", "lo2", "lo5"],
    createdAt: "2024-12-01",
    updatedAt: "2024-12-15",
  },
  {
    id: "proj-2",
    userId: "user-2",
    userName: "佐藤 美香",
    title: "リモートワーク環境下でのチームビルディング",
    genre: "組織風土改革",
    status: "in-progress",
    visibility: "public",
    background:
      "リモートワークの定着により、チームの一体感が薄れ、メンバー間のコミュニケーション不足が顕在化している。",
    problemAnalysis:
      "オンライン会議では業務的な会話が中心で、雑談や相談がしにくい雰囲気がある。新メンバーのオンボーディングも課題。",
    solution: "オンラインランチ会、バーチャル雑談部屋の設置、1on1の頻度増加などを通じて、心理的安全性を高める。",
    monthlyGoal: "オンラインランチ会を月2回開催し、参加率80%を目指す",
    loTags: ["lo4", "lo5", "lo8"],
    createdAt: "2024-11-20",
    updatedAt: "2024-12-10",
  },
  {
    id: "proj-3",
    userId: "user-3",
    userName: "山田 誠",
    title: "業務プロセスのデジタル化推進",
    genre: "業務効率化",
    status: "in-progress",
    visibility: "public",
    background:
      "紙ベースの業務プロセスが多く残っており、作業時間が膨大になっている。承認フローに1週間以上かかるケースも。",
    problemAnalysis:
      "既存の業務フローに慣れており、変化への抵抗感が強い。デジタルツールの使い方がわからない世代も存在する。",
    solution: "段階的にデジタル化を進め、トレーニングとサポート体制を整備。スモールスタートで成功事例を作る。",
    monthlyGoal: "経費精算プロセスをデジタル化し、承認期間を3日以内に短縮",
    loTags: ["lo3", "lo7"],
    createdAt: "2024-12-05",
    updatedAt: "2024-12-18",
  },
]

export const mockProjectHistory: ProjectHistory[] = [
  {
    projectId: "proj-1",
    sessionDate: "2024-12-10",
    updatedProblemAnalysis:
      "選考スピードの遅さに加え、候補者との接点が少ないことも課題。面談担当者向けのリソース不足も新たな課題として浮上。また、各部署で採用基準がバラバラであることも判明。",
    updatedSolution:
      "カジュアル面談の導入と定着、選考プロセスの短縮化、面談担当者の育成プログラムを追加。社員との交流機会の増加も継続。採用基準の統一化も検討。",
    updatedMonthlyGoal:
      "面談担当者向けの詳細ガイドラインを作成し、新たに5名の面談担当者を育成。月15件の面談実施を目指す。",
    updatedLoTags: ["lo1", "lo2", "lo5", "lo8"],
  },
  {
    projectId: "proj-2",
    sessionDate: "2024-12-15",
    updatedProblemAnalysis:
      "オンライン環境では雑談や相談がしにくい雰囲気があることに加え、新メンバーが孤立しやすい構造的な問題も存在。定期的な交流の場が不足している。",
    updatedSolution:
      "オンラインランチ会の定期開催（月2回）、バーチャル雑談部屋の設置、1on1の頻度増加に加え、新メンバー向けのバディ制度の導入も検討。",
    updatedMonthlyGoal: "バーチャル雑談部屋を試験的に開設し、利用状況をモニタリング。ランチ会は継続して月2回開催。",
    updatedLoTags: ["lo4", "lo5", "lo8", "lo9"],
  },
  {
    projectId: "proj-3",
    sessionDate: "2024-12-10",
    updatedBackground:
      "紙ベースの業務プロセスが多く残っており、作業時間が膨大になっている。承認フローに1週間以上かかるケースも。特にベテラン層の抵抗感が強く、デジタル化が進まない。",
    updatedProblemAnalysis:
      "選考スピードの遅さに加え、候補者との接点が少ないことも課題。面談担当者向けのリソース不足も新たな課題として浮上。また、各部署で採用基準がバラバラであることも判明。",
    updatedSolution:
      "カジュアル面談の導入と定着、選考プロセスの短縮化、面談担当者の育成プログラムを追加。社員との交流機会の増加も継続。採用基準の統一化も検討。",
    updatedMonthlyGoal: "経費精算と勤怠管理の2つのプロセスをデジタル化し、承認期間を3日以内に短縮",
    updatedLoTags: ["lo3", "lo7", "lo14"],
  },
]

export const mockUsers: User[] = [
  {
    id: "user-1",
    name: "田中 健太",
    nameKana: "たなか けんた",
    companyName: "株式会社サンプル",
    departmentName: "人事部",
    email: "tanaka@example.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-10T14:30:00",
    retentionLevel: 3,
    engagement: {
      projectsCreated: 4,
      sessionAttendance: 87,
      practiceRecordsCount: 3,
      commentsCount: 8,
    },
    latestFeedback: {
      clarity: 4.5,
      feasibility: 4.2,
      relevance: 4.8,
      encouragement: 4.6,
    },
  },
  {
    id: "user-2",
    name: "佐藤 美香",
    nameKana: "さとう みか",
    companyName: "株式会社サンプル",
    departmentName: "営業部",
    email: "sato@example.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-09T16:45:00",
    retentionLevel: 3,
    engagement: {
      projectsCreated: 5,
      sessionAttendance: 75,
      practiceRecordsCount: 2,
      commentsCount: 12,
    },
    latestFeedback: {
      clarity: 4.3,
      feasibility: 4.1,
      relevance: 4.5,
      encouragement: 4.7,
    },
  },
  {
    id: "user-3",
    name: "山田 誠",
    nameKana: "やまだ まこと",
    companyName: "株式会社サンプル",
    departmentName: "IT部",
    email: "yamada@example.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-09T11:20:00",
    retentionLevel: 2,
    engagement: {
      projectsCreated: 2,
      sessionAttendance: 62,
      practiceRecordsCount: 3,
      commentsCount: 9,
    },
    latestFeedback: {
      clarity: 4.0,
      feasibility: 3.8,
      relevance: 4.2,
      encouragement: 4.4,
    },
  },
  {
    id: "hr-1",
    name: "人事 太郎",
    nameKana: "じんじ たろう",
    companyName: "株式会社サンプル",
    departmentName: "人事部",
    email: "hr@demo.com",
    role: "hr",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-10T09:15:00",
    retentionLevel: 4,
    engagement: {
      projectsCreated: 2,
      sessionAttendance: 85,
      practiceRecordsCount: 6,
      commentsCount: 24,
    },
    latestFeedback: {
      clarity: 4.3,
      feasibility: 4.1,
      relevance: 4.5,
      encouragement: 4.2,
    },
  },
  {
    id: "user-4",
    name: "鈴木 太郎",
    nameKana: "すずき たろう",
    companyName: "株式会社サンプル",
    departmentName: "営業部",
    email: "suzuki@example.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2024-12-15T10:30:00",
    retentionLevel: 1,
    engagement: {
      projectsCreated: 1,
      sessionAttendance: 25,
      practiceRecordsCount: 0,
      commentsCount: 1,
    },
    latestFeedback: {
      clarity: 3.5,
      feasibility: 3.2,
      relevance: 3.8,
      encouragement: 4.0,
    },
  },
  {
    id: "user-5",
    name: "高橋 花子",
    nameKana: "たかはし はなこ",
    companyName: "株式会社テスト",
    departmentName: "マーケティング部",
    email: "takahashi@companyb.com",
    role: "user",
    companyId: "company-2",
    company: "株式会社テスト",
    lastLogin: "2025-01-09T10:00:00",
    retentionLevel: 3,
    engagement: {
      projectsCreated: 3,
      sessionAttendance: 75,
      practiceRecordsCount: 4,
      commentsCount: 10,
    },
    latestFeedback: {
      clarity: 4.2,
      feasibility: 4.0,
      relevance: 4.3,
      encouragement: 4.5,
    },
  },
  {
    id: "user-101",
    name: "佐藤 花子",
    nameKana: "さとう はなこ",
    companyName: "株式会社サンプル",
    departmentName: "営業部",
    email: "sato.hanako@sample.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-14T14:30:00",
    retentionLevel: 3,
    engagement: {
      projectsCreated: 4,
      sessionAttendance: 92,
      practiceRecordsCount: 8,
      commentsCount: 15,
    },
    latestFeedback: {
      clarity: 4.2,
      feasibility: 4.0,
      relevance: 4.3,
      encouragement: 4.5,
    },
  },
  {
    id: "user-102",
    name: "鈴木 健太",
    nameKana: "すずき けんた",
    companyName: "株式会社サンプル",
    departmentName: "マーケティング部",
    email: "suzuki.kenta@sample.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-13T16:45:00",
    retentionLevel: 4,
    engagement: {
      projectsCreated: 5,
      sessionAttendance: 88,
      practiceRecordsCount: 10,
      commentsCount: 22,
    },
    latestFeedback: {
      clarity: 4.5,
      feasibility: 4.2,
      relevance: 4.4,
      encouragement: 4.3,
    },
  },
  {
    id: "user-103",
    name: "高橋 美咲",
    nameKana: "たかはし みさき",
    companyName: "株式会社サンプル",
    departmentName: "企画部",
    email: "takahashi.misaki@sample.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-09T10:20:00",
    retentionLevel: 2,
    engagement: {
      projectsCreated: 2,
      sessionAttendance: 65,
      practiceRecordsCount: 4,
      commentsCount: 8,
    },
    latestFeedback: {
      clarity: 3.8,
      feasibility: 3.5,
      relevance: 3.9,
      encouragement: 4.0,
    },
  },
  {
    id: "user-104",
    name: "伊藤 大輔",
    nameKana: "いとう だいすけ",
    companyName: "株式会社サンプル",
    departmentName: "開発部",
    email: "ito.daisuke@sample.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-14T11:00:00",
    retentionLevel: 5,
    engagement: {
      projectsCreated: 7,
      sessionAttendance: 95,
      practiceRecordsCount: 12,
      commentsCount: 28,
    },
    latestFeedback: {
      clarity: 4.7,
      feasibility: 4.6,
      relevance: 4.8,
      encouragement: 4.5,
    },
  },
  {
    id: "user-105",
    name: "渡辺 舞",
    nameKana: "わたなべ まい",
    companyName: "株式会社サンプル",
    departmentName: "総務部",
    email: "watanabe.mai@sample.com",
    role: "user",
    companyId: "company-1",
    company: "株式会社サンプル",
    lastLogin: "2025-01-12T09:30:00",
    retentionLevel: 3,
    engagement: {
      projectsCreated: 3,
      sessionAttendance: 78,
      practiceRecordsCount: 6,
      commentsCount: 12,
    },
    latestFeedback: {
      clarity: 4.0,
      feasibility: 3.8,
      relevance: 4.1,
      encouragement: 4.2,
    },
  },
]
