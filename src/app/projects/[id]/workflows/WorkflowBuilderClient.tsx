"use client"

import { useState, useEffect } from "react"
import { Bell, Plus, Save, Check, Trash2, Edit2, Shield, Info, AlertTriangle, AlertOctagon, Mail, MessageSquare, Hash, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

const LOG_LEVELS = [
  { value: "info", label: "INFO", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: Info },
  { value: "warning", label: "WARNING", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", icon: AlertTriangle },
  { value: "error", label: "ERROR", color: "text-red-400 bg-red-500/10 border-red-500/20", icon: AlertTriangle },
  { value: "critical", label: "CRITICAL", color: "text-red-500 bg-red-500/10 border-red-500/20", icon: AlertOctagon },
]

const TARGETS = [
  { value: "discord", label: "Discord Webhook", icon: Hash },
  { value: "slack", label: "Slack Integration", icon: MessageSquare },
  { value: "email", label: "Email Digest", icon: Mail },
]

type Workflow = {
  _id: string
  triggerLevel: string
  providerType: string
  providerConfig: {
    webhookUrl: string
  }
  isActive: boolean
  description?: string
}

export function WorkflowBuilderClient({ projectId, projectName, token }: { projectId: string; projectName: string; token?: string }) {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [triggerLevel, setTriggerLevel] = useState("critical")
  const [providerType, setProviderType] = useState("discord")
  const [webhookUrl, setWebhookUrl] = useState("")
  const [description, setDescription] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editLevel, setEditLevel] = useState("critical")
  const [editType, setEditType] = useState("discord")
  const [editUrl, setEditUrl] = useState("")
  const [editDesc, setEditDesc] = useState("")

  const fetchWorkflows = async () => {
    if (!token) return
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/workflows`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setWorkflows(data)
      }
    } catch (err) {
      console.error("Failed to fetch workflows:", err)
    }
  }

  useEffect(() => {
    fetchWorkflows()
  }, [projectId, token])

  const handleSave = async () => {
    if (!webhookUrl) return
    setIsSaving(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/workflows`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          triggerLevel,
          providerType,
          providerConfig: { webhookUrl },
          isActive: true,
          description: description || `Notify on ${triggerLevel} logs via ${providerType}`,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setWorkflows(prev => [...prev, data])
        setIsAdding(false)
        setWebhookUrl("https://discord.com/api/webhooks/")
        setDescription("")
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (workflowId: string) => {
    if (!token) return
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/workflows/${workflowId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setWorkflows(prev => prev.filter(w => w._id !== workflowId))
      }
    } catch (err) {
      console.error("Failed to delete workflow:", err)
    }
  }

  const handleUpdate = async (workflowId: string) => {
    setIsSaving(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/workflows/${workflowId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          triggerLevel: editLevel,
          providerType: editType,
          providerConfig: { webhookUrl: editUrl },
          description: editDesc,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setWorkflows(prev => prev.map(w => w._id === workflowId ? { ...w, ...data, providerConfig: { webhookUrl: editUrl } } : w))
        setEditingId(null)
      }
    } catch (err) {
      console.error("Failed to update workflow:", err)
    } finally {
      setIsSaving(false)
    }
  }

  const startEdit = (rule: Workflow) => {
    setEditingId(rule._id)
    setEditLevel(rule.triggerLevel)
    setEditType(rule.providerType)
    setEditUrl(rule.providerConfig.webhookUrl)
    setEditDesc(rule.description || "")
  }

  return (
    <div className="flex flex-col flex-1 px-8 py-8 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Notification Rules</h1>
          <p className="text-gray-400 text-sm">Configure automated alerts based on log level triggers.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all shadow-lg shadow-blue-500/10"
        >
          <Plus className="w-4 h-4" />
          Add New Rule
        </button>
      </div>

      {/* Rules Table */}
      <div className="bg-[#0f1013] border border-white/5 rounded-xl overflow-hidden mb-12">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5 bg-[#0a0c10]/50 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              <th className="px-6 py-4 w-16 text-center">Status</th>
              <th className="px-6 py-4">Log Level (Trigger)</th>
              <th className="px-6 py-4">Target (Action)</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4 w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {workflows.map((rule) => {
              const level = LOG_LEVELS.find(l => l.value === rule.triggerLevel) || LOG_LEVELS[2]
              const target = TARGETS.find(t => t.value === rule.providerType) || TARGETS[0]
              const Icon = level.icon
              const TargetIcon = target.icon

              return (
                <tr key={rule._id} className={cn("group transition-colors", editingId === rule._id ? "bg-blue-500/[0.04]" : "hover:bg-white/[0.02]")}>
                  <td className="px-6 py-5 text-center">
                    <div className={cn("w-2 h-2 rounded-full mx-auto shadow-[0_0_8px]", rule.isActive ? "bg-green-500 shadow-green-500/20" : "bg-gray-600")} />
                  </td>
                  <td className="px-6 py-5">
                    {editingId === rule._id ? (
                      <div className="flex items-center gap-3">
                        <select
                          value={editLevel}
                          onChange={(e) => setEditLevel(e.target.value)}
                          className="bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white"
                        >
                          {LOG_LEVELS.map(l => (
                            <option key={l.value} value={l.value}>{l.label}</option>
                          ))}
                        </select>
                        <span className="text-gray-500 font-mono text-sm">=</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className={cn("px-2.5 py-1 rounded border text-[10px] font-bold flex items-center gap-1.5", level.color)}>
                          <Icon className="w-3 h-3" />
                          {level.label}
                        </div>
                        <span className="text-gray-500 font-mono text-sm">=</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    {editingId === rule._id ? (
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value)}
                        className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white"
                      >
                        {TARGETS.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="flex items-center gap-2.5 text-sm text-gray-200">
                        <TargetIcon className="w-4 h-4 text-gray-500" />
                        {target.label}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    {editingId === rule._id ? (
                      <div className="space-y-2">
                        <input
                          type="url"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          placeholder="Webhook URL..."
                          className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-blue-300 font-mono"
                        />
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description..."
                          className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-gray-300"
                        />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">{rule.description || `Rule for ${rule.triggerLevel} events`}</span>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right">
                    {editingId === rule._id ? (
                      <div className="flex items-center justify-end gap-3 text-xs font-bold uppercase">
                        <button onClick={() => setEditingId(null)} className="text-gray-500 hover:text-white transition-colors">Cancel</button>
                        <button onClick={() => handleUpdate(rule._id)} disabled={isSaving} className="text-blue-400 hover:text-blue-300 transition-colors">
                          {isSaving ? "..." : "Save"}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => startEdit(rule)}
                          className="text-gray-500 hover:text-white transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(rule._id)}
                          className="text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}

            {/* Empty State */}
            {workflows.length === 0 && !isAdding && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Bell className="w-10 h-10 text-gray-700 opacity-20" />
                    <p className="text-gray-500 text-sm">No notification rules configured.</p>
                  </div>
                </td>
              </tr>
            )}

            {/* Inline Add Row */}
            {isAdding && (
              <tr className="bg-blue-500/[0.02] animate-fade-in">
                <td className="px-6 py-5 text-center">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mx-auto animate-pulse" />
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <select
                      value={triggerLevel}
                      onChange={(e) => setTriggerLevel(e.target.value)}
                      className="bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 cursor-pointer"
                    >
                      {LOG_LEVELS.map(l => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                    <span className="text-gray-500 font-mono text-sm">=</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="space-y-2">
                    <select
                      value={providerType}
                      onChange={(e) => setProviderType(e.target.value)}
                      className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 cursor-pointer"
                    >
                      {TARGETS.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    <input
                      type="url"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="Webhook URL..."
                      className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-[10px] text-blue-300 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    />
                  </div>
                </td>
                <td className="px-6 py-5">
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Rule description..."
                    className="w-full bg-[#060608] border border-white/10 rounded-md px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                  />
                </td>
                <td className="px-6 py-5 text-right">
                  <div className="flex items-center justify-end gap-3 text-xs font-bold uppercase tracking-widest">
                    <button onClick={() => setIsAdding(false)} className="text-gray-500 hover:text-white transition-colors">Cancel</button>
                    <button onClick={handleSave} disabled={isSaving} className="text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-50">
                      {isSaving ? "..." : "Save"}
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}
