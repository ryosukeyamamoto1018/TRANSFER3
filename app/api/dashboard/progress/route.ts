import { NextResponse } from "next/server"

export async function GET() {
  // Mock progress data - replace with actual database queries
  const progress = {
    projectCreated: true,
    practiceGoalSet: true,
    practiceRecordWritten: false,
    sessionAttended: false,
    feedbackGiven: false,
    feedbackReceived: false,
  }

  return NextResponse.json(progress)
}
