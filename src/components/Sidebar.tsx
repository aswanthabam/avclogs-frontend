"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, TerminalSquare, Workflow, Settings, BookOpen, MonitorPlay, X, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

type SidebarProps = {
  projectId?: string
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ projectId, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { name: "Explorer", href: projectId ? `/projects/${projectId}/logs` : "#", icon: TerminalSquare, disabled: !projectId },
    { name: "Notification Rules", href: projectId ? `/projects/${projectId}/workflows` : "#", icon: Bell, disabled: !projectId },
    { name: "Settings", href: projectId ? `/projects/${projectId}/settings` : "#", icon: Settings, disabled: !projectId },
    { name: "Documentation", href: "/docs", icon: BookOpen },
  ]

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "w-64 h-screen bg-[#060606] border-r border-[#1e293b] flex flex-col shrink-0 fixed top-0 left-0 z-40 transition-transform duration-300",
          // On desktop always visible; on mobile slide in/out
          "md:translate-x-0 md:sticky",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#1e293b]">
          <Link href="/" className="flex items-center gap-2">
            <MonitorPlay className="w-5 h-5 text-blue-500" />
            <span className="font-bold text-lg text-white tracking-tight">avclogs</span>
          </Link>
          {/* Close button only on mobile */}
          <button
            onClick={onClose}
            className="md:hidden text-gray-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname?.startsWith(item.href)

            if (item.disabled) {
              return (
                <div key={item.name} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-gray-600 cursor-not-allowed">
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </div>
              )
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50",
                  isActive
                    ? "bg-blue-500/10 text-blue-400 font-medium border border-blue-500/20"
                    : "text-gray-400 hover:text-white hover:bg-[#0f1013]"
                )}
              >
                <item.icon className={cn("w-4 h-4", isActive ? "text-blue-400" : "text-gray-500")} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
