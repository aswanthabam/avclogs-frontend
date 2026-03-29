"use client"

import { useState, useEffect, useCallback } from "react"
import { format } from "date-fns"
import { RefreshCw, Radio, ChevronDown, ChevronRight, Copy, Check, Share2 } from "lucide-react"
import { cn } from "@/lib/utils"

type Log = {
  _id: string
  level: string
  message: string
  environment: string
  timestamp: string
  stackTrace?: string
  metadata?: Record<string, string>
  service?: string
  userId?: string
}

const LEVEL_STYLES: Record<string, string> = {
  critical: "bg-red-900/40 text-red-400 border border-red-900",
  error:    "bg-red-500/10 text-red-400",
  warning:  "bg-yellow-500/10 text-yellow-500",
  warn:     "bg-yellow-500/10 text-yellow-500",
  info:     "bg-blue-500/10 text-blue-400",
}



export function LogExplorerClient({ projectId, projectName, token }: { projectId: string; projectName: string; token?: string }) {
  const [logs, setLogs] = useState<Log[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [isLive, setIsLive] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchLogs = useCallback(async () => {
    if (!token) return
    setIsLoading(true)
    try {
      const params = new URLSearchParams({ page: "1", limit: "50" })
      if (levelFilter !== "all") params.set("level", levelFilter)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/logs?${params.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      if (res.ok) {
        const data = await res.json()
        setLogs(data.data || [])
      }
    } catch {
      // API not reachable
    } finally {
      setIsLoading(false)
    }
  }, [projectId, token, levelFilter])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  useEffect(() => {
    if (!isLive) return
    const interval = setInterval(fetchLogs, 5000)
    return () => clearInterval(interval)
  }, [isLive, fetchLogs])

  const filteredLogs = levelFilter === "all"
    ? logs
    : logs.filter((l) => l.level.toLowerCase() === levelFilter.toLowerCase())

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const toggleExpand = (id: string) => setExpandedId(expandedId === id ? null : id)

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Topbar */}
      <div className="flex items-start md:items-center justify-between px-8 pt-8 pb-4 shrink-0 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Log Explorer</h1>
          <p className="text-gray-400 text-sm mt-1">
            Streaming logs from{" "}
            <span className="text-blue-400 font-mono text-xs">{projectName}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchLogs}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 text-sm transition-all"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            Last 15 Minutes
          </button>
          <button
            onClick={() => setIsLive(!isLive)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border",
              isLive
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-[#0f1013] border-white/10 text-gray-300 hover:border-white/20"
            )}
          >
            <Radio className={cn("w-4 h-4", isLive && "animate-pulse-subtle")} />
            {isLive ? "Live" : "Live Stream"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="px-8 py-3 flex flex-wrap items-center gap-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 font-semibold">Level:</span>
          <div className="flex gap-1">
            {["all", "critical", "error", "warning", "info"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-semibold transition-all capitalize",
                  levelFilter === lvl
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {lvl === "all" ? "All Levels" : lvl}
              </button>
            ))}
          </div>
        </div>
        <div className="ml-auto">
          <input
            type="text"
            placeholder="Filter by message or metadata..."
            className="bg-transparent border border-white/10 rounded-lg px-4 py-1.5 text-sm text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 bg-[#0a0a0b] z-10">
            <tr className="border-b border-white/5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="text-left px-8 py-3 w-48">Timestamp</th>
              <th className="text-left px-4 py-3 w-36">Level</th>
              <th className="text-left px-4 py-3">Message</th>
              <th className="text-left px-4 py-3 hidden lg:table-cell">Service</th>
              <th className="text-left px-4 py-3 hidden xl:table-cell pr-8">User / IP</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-24">
                  <div className="flex flex-col items-center gap-3 text-gray-600">
                    <Radio className="w-8 h-8 opacity-30" />
                    <p className="text-sm font-medium">No logs yet</p>
                    <p className="text-xs text-gray-700 max-w-xs">Logs will appear here once you send your first event via the API. Check Settings for your API key.</p>
                  </div>
                </td>
              </tr>
            ) : (
            <>
            {filteredLogs.map((log) => {
              const isExpanded = expandedId === log._id
              return (
                <>
                  <tr
                    key={log._id}
                    onClick={() => toggleExpand(log._id)}
                    className={cn(
                      "border-b border-white/5 cursor-pointer transition-colors group",
                      isExpanded ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                    )}
                  >
                    <td className="px-8 py-4 font-mono text-xs text-gray-500 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {isExpanded
                          ? <ChevronDown className="w-3 h-3 text-blue-400 shrink-0" />
                          : <ChevronRight className="w-3 h-3 text-gray-600 group-hover:text-gray-400 shrink-0" />
                        }
                        <div>
                          <div>{format(new Date(log.timestamp), "yyyy-MM-dd")}</div>
                          <div>{format(new Date(log.timestamp), "HH:mm:ss.SSS")}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn("px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider", LEVEL_STYLES[log.level] || "bg-gray-500/10 text-gray-400")}>
                        {log.level}
                      </span>
                    </td>
                    <td className="px-4 py-4 max-w-[400px]">
                      <div className="text-gray-200 truncate">{log.message}</div>
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      {log.service && (
                        <span className="text-blue-400 font-mono text-xs">{log.service}</span>
                      )}
                    </td>
                    <td className="px-4 py-4 hidden xl:table-cell pr-8 text-gray-500 text-xs">{log.userId}</td>
                  </tr>

                  {/* Expanded Detail Row */}
                  {isExpanded && (
                    <tr key={`${log._id}-expanded`} className="bg-[#0a0c10] border-b border-white/5">
                      <td colSpan={5} className="px-8 py-6">
                        <div className="animate-fade-in max-w-4xl space-y-6">
                          {/* Header */}
                          <div className="flex items-center gap-3">
                            <span className={cn("px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider", LEVEL_STYLES[log.level] || "bg-gray-500/10 text-gray-400")}>
                              {log.level}
                            </span>
                            <span className="text-gray-400 text-sm font-mono">
                              {format(new Date(log.timestamp), "yyyy-MM-dd HH:mm:ss.SSS")}
                            </span>
                          </div>
                          <h2 className="text-xl font-bold text-white">{log.message}</h2>


                          {/* Stack Trace */}
                          {log.stackTrace && (
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Stack Trace</span>
                                <span className="text-xs text-red-400 font-mono">java.lang.RuntimeException</span>
                              </div>
                              <div className="bg-[#060608] border border-white/5 rounded-lg p-4 font-mono text-xs leading-relaxed overflow-x-auto">
                                <div className="flex gap-2 mb-3">
                                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                                </div>
                                {log.stackTrace.split("\n").map((line, i) => {
                                  const isAt = line.trim().startsWith("at ")
                                  const isCaused = line.trim().startsWith("Caused by")
                                  return (
                                    <div key={i} className={cn("leading-6",
                                      isCaused ? "text-red-400 mt-2" : isAt ? "text-gray-400 pl-2" : "text-gray-600"
                                    )}>
                                      {isAt && <span className="text-blue-500 mr-1">at</span>}
                                      {isAt ? line.trim().slice(3) : line}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )}

                          {/* Metadata */}
                          {log.metadata && (
                            <div>
                              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Contextual Metadata</span>
                              <div className="bg-[#060608] border border-white/5 rounded-lg overflow-hidden">
                                <table className="w-full text-xs">
                                  <tbody>
                                    {Object.entries(log.metadata).reduce<Array<[string, string][]>>((acc, entry, i) => {
                                      if (i % 2 === 0) acc.push([entry])
                                      else acc[acc.length - 1].push(entry)
                                      return acc
                                    }, []).map((pair, i) => (
                                      <tr key={i} className="border-b border-white/5 last:border-0">
                                        {pair.map(([k, v]) => (
                                          <>
                                            <td key={`k-${k}`} className="py-2.5 px-4 text-gray-500">{k.replace(/_/g, " ")}</td>
                                            <td key={`v-${k}`} className={cn("py-2.5 px-4 font-mono",
                                              v === "production" ? "text-green-400" :
                                              v.startsWith("req_") ? "text-blue-300" : "text-gray-300"
                                            )}>{v}</td>
                                          </>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
            </>
            )}
          </tbody>
        </table>
      </div>

      {/* Live status footer pill */}
      {isLive && (
        <div className="fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 bg-[#0f1013] border border-white/10 rounded-full text-xs text-green-400 shadow-xl">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse-subtle" />
          Connected: US-EAST-1
        </div>
      )}
    </div>
  )
}
