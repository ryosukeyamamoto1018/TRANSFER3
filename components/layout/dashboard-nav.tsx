"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, FolderKanban, User, Calendar, BarChart3, Settings } from "lucide-react"
import { useState, useEffect } from "react"

const navItems = [
  {
    title: "ホーム",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "プロジェクト掲示板",
    href: "/dashboard/projects",
    icon: FolderKanban,
  },
  {
    title: "セッション",
    href: "/dashboard/sessions",
    icon: Calendar,
  },
  {
    title: "マイページ",
    href: "/dashboard/mypage",
    icon: User,
  },
]

const hrNavItem = {
  title: "人事ダッシュボード",
  href: "/dashboard/hr",
  icon: BarChart3,
}

const adminNavItem = {
  title: "管理者画面",
  href: "/dashboard/admin",
  icon: Settings,
}

export function DashboardNav() {
  const pathname = usePathname()
  const [userRole, setUserRole] = useState<string>("user")

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setUserRole(user.role || "user")
      } catch (e) {
        console.error("Failed to parse user data:", e)
      }
    }
  }, [])

  const showHRNav = userRole === "hr" || userRole === "admin"
  const showAdminNav = userRole === "admin"

  const allNavItems = [...navItems]
  if (showHRNav) {
    allNavItems.push(hrNavItem)
  }
  if (showAdminNav) {
    allNavItems.push(adminNavItem)
  }

  const handleNavClick = (href: string) => {
    if (href === "/dashboard/projects") {
      setTimeout(() => window.scrollTo(0, 0), 0)
    } else {
      window.scrollTo(0, 0)
    }
  }

  return (
    <nav className="fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] border-r border-sidebar-border bg-sidebar overflow-y-auto">
      <div className="space-y-1 p-4">
        {allNavItems.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href + "/"))

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => handleNavClick(item.href)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
