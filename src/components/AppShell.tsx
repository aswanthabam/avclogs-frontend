"use client"

import { useState } from "react"
import { Menu, Bell } from "lucide-react"
import { Sidebar } from "@/components/Sidebar"

type AppShellProps = {
  children: React.ReactNode
  projectId?: string
}

export function AppShell({ children, projectId }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-[#060606]">
      <Sidebar projectId={projectId} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar - visible on mobile only (hamburger + brand) */}
        <header className="h-14 bg-[#060606] border-b border-[#1e293b] flex items-center justify-between px-4 md:hidden shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-base text-white tracking-tight">avclogs</span>
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-400 hover:text-white transition-colors">
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col min-w-0 pb-10">
          {children}
        </main>
      </div>
    </div>
  )
}
