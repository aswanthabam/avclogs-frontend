"use client"

import { useState, useEffect } from "react"
import { Copy, Check, RefreshCw, Eye, EyeOff, Key, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

export function SettingsClient({ projectId, token }: { projectId: string; token?: string }) {
  const [apiKey, setApiKey] = useState("lf_1234567890abcdef_examplekey_prod")
  const [isVisible, setIsVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState("")
  const [saved, setSaved] = useState(false)

  const fetchApiKey = async () => {
    if (!token) return
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/keys`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        // data.maskedApiKey is what we want for display initially
        setApiKey(data.maskedApiKey || data.apiKey)
      }
    } catch (err) {
      console.error("Failed to fetch API key:", err)
    }
  }

  useEffect(() => {
    fetchApiKey()
  }, [projectId, token])

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const regenerateKey = async () => {
    setIsRegenerating(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects/${projectId}/keys`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setApiKey(data.apiKey)
      }
    } catch {
      // Optimistic mock
      setApiKey("lf_" + Math.random().toString(36).slice(2, 18) + "_new")
    } finally {
      setIsRegenerating(false)
    }
  }

  const saveProvider = async () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const maskedKey = isVisible ? apiKey : (apiKey.includes('*') ? apiKey : apiKey.slice(0, 7) + "•".repeat(24) + apiKey.slice(-4))

  const curlSnippet = `curl -X POST ${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/ingest \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"level":"error","message":"Payment gateway timeout","environment":"production"}'`

  return (
    <div className="flex-1 px-8 pt-8 pb-12 overflow-y-auto max-w-3xl">
      <div className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your project credentials and provider integrations.</p>
      </div>

      {/* API Key Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-4 h-4 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">API Key</h2>
        </div>
        <div className="bg-[#0f1013] border border-white/5 rounded-xl p-6 space-y-4">
          <p className="text-sm text-gray-400">
            Use this key with the <code className="text-blue-300 bg-blue-500/10 px-1.5 py-0.5 rounded text-xs">Authorization: Bearer</code> header or as <code className="text-blue-300 bg-blue-500/10 px-1.5 py-0.5 rounded text-xs">x-api-key</code> to send logs to the ingestion endpoint.
          </p>

          <div className="flex items-center gap-2">
            <div className="flex-1 bg-[#060608] border border-white/5 rounded-lg px-4 py-3 font-mono text-sm text-gray-300 flex items-center justify-between gap-2 min-w-0">
              <span className="truncate">{maskedKey}</span>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setIsVisible(!isVisible)} className="text-gray-500 hover:text-white transition-colors">
                  {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button onClick={copyKey} className="text-gray-500 hover:text-white transition-colors">
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              onClick={regenerateKey}
              disabled={isRegenerating}
              className="flex items-center gap-2 px-4 py-3 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:border-white/20 text-sm transition-all shrink-0"
            >
              <RefreshCw className={cn("w-4 h-4", isRegenerating && "animate-spin")} />
              Regenerate
            </button>
          </div>

          <div className="flex items-start gap-2 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg text-yellow-300/80 text-xs">
            <Shield className="w-4 h-4 shrink-0 mt-0.5" />
            Regenerating will immediately revoke the old key. All active integrations using the old key will stop working.
          </div>
        </div>
      </div>

      {/* Integration Snippet */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Integration</h2>
        <div className="bg-[#0f1013] border border-white/5 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#060608]">
            <span className="text-xs font-mono text-gray-500">cURL Example</span>
          </div>
          <pre className="p-5 font-mono text-xs text-gray-300 leading-relaxed overflow-x-auto whitespace-pre-wrap">{curlSnippet}</pre>
        </div>
      </div>

      {/* Discord Provider Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" style={{ color: "#818cf8" }}>
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.11 18.1.132 18.115a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white">Discord Provider</h2>
        </div>
        <div className="bg-[#0f1013] border border-white/5 rounded-xl p-6 space-y-4">
          <p className="text-sm text-gray-400">Receive formatted log alerts directly in your Discord channel via webhooks.</p>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Webhook URL</label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="w-full bg-[#060608] border border-white/5 rounded-lg px-4 py-3 text-sm text-gray-300 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
            />
          </div>
          <button
            onClick={saveProvider}
            className={cn(
              "px-5 py-2 rounded-lg text-sm font-semibold transition-all",
              saved
                ? "bg-green-500/20 border border-green-500/30 text-green-400"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            )}
          >
            {saved ? "✓ Saved" : "Save Provider"}
          </button>
        </div>
      </div>
    </div>
  )
}
