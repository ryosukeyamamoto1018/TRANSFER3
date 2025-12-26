import { redirect } from "next/navigation"

export default function HomePage() {
  // In a real app, check authentication status here
  // For now, redirect to dashboard or login
  redirect("/login")
}
