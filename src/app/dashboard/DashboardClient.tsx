"use client"

import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Plus, MoreVertical, Copy, Check, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/Button"

type Project = {
  _id: string
  name: string
  apiKey: string
  createdAt: string
  monthlyLogStats?: {
    info: number
    warning: number
    error: number
    critical: number
    debug: number
    total: number
  }
}

export function DashboardClient({ initialProjects }: { initialProjects: Project[] }) {
  const { data: session } = useSession()
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [isCreating, setIsCreating] = useState(false)
  const [newProjectName, setNewProjectName] = useState("")
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProjectName.trim()) return

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ name: newProjectName }),
      })
      const data = await res.json()
      if (res.ok) {
        setProjects([...projects, data])
        setCreatedKey(data.apiKey)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const copySnippet = () => {
    const code = `fetch('https://api.logflow.in/v1/log', {\n  method: 'POST',\n  headers: { 'Authorization': 'Bearer ${createdKey}' },\n  body: JSON.stringify({ level: 'error', message: '...' })\n});`
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex-1 p-8 md:p-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">System Overview</h1>
          <p className="text-gray-400">Real-time health telemetry across all active distributed project nodes.</p>
        </div>
        <div className="flex gap-8">
          <div className="flex flex-col text-right">
             <span className="text-xs font-semibold text-gray-500 tracking-wider">TOTAL EVENTS / 24H</span>
             <span className="text-xl font-mono text-blue-400">1,204,942</span>
          </div>
          <div className="flex flex-col text-right">
             <span className="text-xs font-semibold text-gray-500 tracking-wider">ERROR RATE</span>
             <span className="text-xl font-mono text-red-400">0.04%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.map((p) => (
          <Link key={p._id} href={`/projects/${p._id}/logs`} className="block group">
            <div className="bg-[#0f1013] border border-white/5 rounded-xl p-6 hover:border-blue-500/30 transition-all shadow-sm h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500/80 animate-pulse-subtle" />
                    <span className="text-xs font-bold text-green-500 tracking-wider">ACTIVE</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 -mr-2">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
                <h3 className="text-xl text-white font-bold">{p.name}</h3>
                <p className="text-sm font-mono text-gray-500 mt-1 truncate">ID: {p._id.slice(-8)}</p>
              </div>

              <div className="mt-8 h-12 flex items-center">
                 <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden flex">
                    <div className="h-full bg-blue-500" style={{ width: `${p.monthlyLogStats ? (p.monthlyLogStats.info / (p.monthlyLogStats.total || 1)) * 100 : 0}%` }} />
                    <div className="h-full bg-yellow-500" style={{ width: `${p.monthlyLogStats ? (p.monthlyLogStats.warning / (p.monthlyLogStats.total || 1)) * 100 : 0}%` }} />
                    <div className="h-full bg-red-400" style={{ width: `${p.monthlyLogStats ? (p.monthlyLogStats.error / (p.monthlyLogStats.total || 1)) * 100 : 0}%` }} />
                    <div className="h-full bg-red-600" style={{ width: `${p.monthlyLogStats ? (p.monthlyLogStats.critical / (p.monthlyLogStats.total || 1)) * 100 : 0}%` }} />
                 </div>
              </div>

              <div className="flex justify-between mt-6 pt-4 border-t border-white/5">
                <div className="flex flex-col text-center">
                  <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Info</span>
                  <span className="text-sm font-mono text-gray-300">{p.monthlyLogStats?.info || 0}</span>
                </div>
                <div className="flex flex-col text-center">
                  <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Warn</span>
                  <span className="text-sm font-mono text-yellow-500">{p.monthlyLogStats?.warning || 0}</span>
                </div>
                <div className="flex flex-col text-center">
                  <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Error</span>
                  <span className="text-sm font-mono text-red-400">{p.monthlyLogStats?.error || 0}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}

        {/* Create Project Card */}
        <div 
          onClick={() => setIsCreating(true)}
          className="bg-transparent border-2 border-dashed border-white/10 rounded-xl p-6 hover:border-white/20 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px] gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center pointer-events-none">
             <Plus className="text-white/40 w-6 h-6" />
          </div>
          <h3 className="text-lg text-white font-medium">Provision New Project</h3>
          <p className="text-sm text-gray-500 text-center px-4">Deploy a new logging sink for your infrastructure.</p>
        </div>
      </div>

      {/* Creation Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#0f1013] border border-white/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-2">{createdKey ? "Project Provisioned" : "Create Project"}</h2>
            
            {!createdKey ? (
              <form onSubmit={handleCreate}>
                <p className="text-gray-400 text-sm mb-6">Enter a recognizable name for your service or infrastructure node.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Project Name</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      className="w-full bg-[#1e293b] border border-[#334155] rounded-md px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g. api-cluster-prod-1"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-3 mt-8">
                    <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
                    <Button type="submit">Deploy Workspace</Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="animate-fade-in">
                <p className="text-gray-400 text-sm mb-6">Your API Key is generated. Add this snippet to your serverless functions.</p>
                <div className="bg-[#060606] p-4 rounded-lg border border-white/5 relative mb-6 font-mono text-sm leading-relaxed text-blue-300">
                  <pre className="overflow-x-auto whitespace-pre-wrap word-break">
{`fetch('https://api.avcledger.internal/v1/log', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer \${process.env.LF_KEY}' },
  body: JSON.stringify({ level: 'error', message: '...' })
});`}
                  </pre>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="absolute top-2 right-2 text-gray-500 hover:text-white"
                    onClick={copySnippet}
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-900/50 rounded-md text-red-200 text-xs mb-6">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Store this key securely. You will not be able to see it again.
                </div>
                <div className="flex justify-end">
                   <Button onClick={() => { setIsCreating(false); setCreatedKey(null); setNewProjectName(""); }}>Return to Dashboard</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
