"use client"

import { useState } from "react"
import { Copy, Check, ChevronDown, ChevronRight, ExternalLink, Zap, Key, Send, FileSearch, Workflow } from "lucide-react"
import { cn } from "@/lib/utils"

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

function CodeBlock({ code, language = "bash" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative group rounded-lg overflow-hidden border border-white/5 bg-[#060608]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-[#0f1013]">
        <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">{language}</span>
        <button
          onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 font-mono text-xs text-gray-300 leading-relaxed overflow-x-auto whitespace-pre">{code}</pre>
    </div>
  )
}

type Section = {
  id: string
  label: string
  icon: React.ReactNode
}

const SECTIONS: Section[] = [
  { id: "quickstart", label: "Quick Start", icon: <Zap className="w-3.5 h-3.5" /> },
  { id: "auth", label: "Authentication", icon: <Key className="w-3.5 h-3.5" /> },
  { id: "ingest", label: "Ingest Logs", icon: <Send className="w-3.5 h-3.5" /> },
  { id: "fetch", label: "Fetch Logs", icon: <FileSearch className="w-3.5 h-3.5" /> },
  { id: "projects", label: "Projects", icon: <Workflow className="w-3.5 h-3.5" /> },
  { id: "workflows", label: "Workflows", icon: <Workflow className="w-3.5 h-3.5" /> },
]

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "text-green-400 bg-green-500/10 border-green-500/20",
    POST: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    DELETE: "text-red-400 bg-red-500/10 border-red-500/20",
  }
  return (
    <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold font-mono border uppercase", colors[method] || "text-gray-400 bg-gray-500/10 border-gray-500/20")}>
      {method}
    </span>
  )
}

function Endpoint({ method, path, description, requestBody, responseBody, curlExample, nodeExample, params }: {
  method: string; path: string; description: string;
  requestBody?: string; responseBody?: string; curlExample?: string; nodeExample?: string;
  params?: { name: string; type: string; required: boolean; description: string }[]
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-white/5 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 bg-[#0f1013] hover:bg-white/[0.02] transition-colors text-left"
      >
        <MethodBadge method={method} />
        <code className="font-mono text-sm text-gray-200">{path}</code>
        <span className="text-gray-500 text-sm hidden sm:block">{description}</span>
        <span className="ml-auto text-gray-600">
          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </span>
      </button>
      {open && (
        <div className="border-t border-white/5 bg-[#060608] p-5 space-y-5 animate-fade-in">
          <p className="text-gray-400 text-sm">{description}</p>

          {params && params.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Parameters</h4>
              <div className="border border-white/5 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-white/5 bg-[#0f1013]">
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Name</th>
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Type</th>
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Required</th>
                    <th className="text-left px-3 py-2 text-gray-500 font-semibold">Description</th>
                  </tr></thead>
                  <tbody>{params.map((p, i) => (
                    <tr key={i} className="border-b border-white/5 last:border-0">
                      <td className="px-3 py-2 font-mono text-blue-300">{p.name}</td>
                      <td className="px-3 py-2 text-gray-400">{p.type}</td>
                      <td className="px-3 py-2">{p.required ? <span className="text-red-400">required</span> : <span className="text-gray-600">optional</span>}</td>
                      <td className="px-3 py-2 text-gray-400">{p.description}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {curlExample && (
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">cURL Example</h4>
              <CodeBlock code={curlExample} language="bash" />
            </div>
          )}

          {nodeExample && (
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Node.js</h4>
              <CodeBlock code={nodeExample} language="javascript" />
            </div>
          )}

          {responseBody && (
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Example Response</h4>
              <CodeBlock code={responseBody} language="json" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("quickstart")

  const scrollTo = (id: string) => {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="flex flex-1 min-h-screen">
      {/* Doc sidebar */}
      <aside className="w-56 shrink-0 hidden lg:flex flex-col sticky top-0 h-screen border-r border-white/5 p-6">
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-4">On this page</p>
        <nav className="space-y-0.5">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors",
                activeSection === s.id
                  ? "text-blue-400 bg-blue-500/10"
                  : "text-gray-500 hover:text-white hover:bg-white/5"
              )}
            >
              {s.icon}
              {s.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-white/5">
          <p className="text-[10px] text-gray-600 font-mono">Base URL</p>
          <p className="text-xs font-mono text-blue-400 mt-1 truncate">{BASE_URL}</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 px-6 md:px-10 py-10 max-w-4xl overflow-y-auto space-y-16">

        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-xs text-blue-400 font-mono mb-4">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            AvcLedger API · v1
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-4">API Documentation</h1>
          <p className="text-gray-400 leading-relaxed max-w-2xl">
            The AvcLedger API lets you ingest logs, fetch stored events, and manage workflows — all from any serverless environment. No SDK required. Just HTTP.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <ExternalLink className="w-4 h-4" />
            Base URL: <code className="font-mono text-blue-400 ml-1">{BASE_URL}</code>
          </div>
        </div>

        {/* Quick Start */}
        <section id="quickstart" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <Zap className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Quick Start</h2>
          </div>
          <p className="text-gray-400 mb-6">
            Get your first log ingested in under 2 minutes. No SDK, no config files — just a single HTTP request.
          </p>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold shrink-0">1</div>
              <div className="flex-1 pt-1">
                <h3 className="text-white font-semibold mb-2">Create a project and copy your API key</h3>
                <p className="text-gray-400 text-sm">Go to <strong className="text-white">Dashboard → Provision New Project</strong>. Once created, copy your API key from the modal or from the Settings page.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold shrink-0">2</div>
              <div className="flex-1 pt-1">
                <h3 className="text-white font-semibold mb-3">Send your first log</h3>
                <CodeBlock
                  language="bash"
                  code={`curl -X POST ${BASE_URL}/api/ingest \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "level": "info",
    "message": "Hello from AvcLedger!",
    "environment": "production"
  }'`}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold shrink-0">3</div>
              <div className="flex-1 pt-1">
                <h3 className="text-white font-semibold mb-2">View logs in the Explorer</h3>
                <p className="text-gray-400 text-sm">Open your project in the <strong className="text-white">Explorer</strong> tab. Your log will appear in real time. Click any row to expand the full trace and metadata.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-none w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-sm font-bold shrink-0">4</div>
              <div className="flex-1 pt-1">
                <h3 className="text-white font-semibold mb-3">Use in Node.js / Serverless functions</h3>
                <CodeBlock
                  language="javascript"
                  code={`// log.js — drop this into any Edge/Lambda function
const LF_KEY = process.env.LF_API_KEY

export async function log(level, message, metadata = {}) {
  await fetch('${BASE_URL}/api/ingest', {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${LF_KEY}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ level, message, environment: 'production', metadata }),
  })
}

// Usage
await log('error', 'Payment gateway timeout', { userId: 'usr_881' })
await log('info', 'Request completed', { duration: '42ms' })`}
                />
              </div>
            </div>
          </div>

          {/* Log Levels Reference */}
          <div className="mt-8 p-5 rounded-xl border border-white/5 bg-[#0f1013]">
            <h3 className="text-sm font-bold text-white mb-4">Log Level Reference</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { level: "info", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", desc: "Informational events" },
                { level: "warning", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", desc: "Non-critical issues" },
                { level: "error", color: "text-red-400 bg-red-500/10 border-red-500/20", desc: "Handled exceptions" },
                { level: "critical", color: "text-red-300 bg-red-900/40 border-red-900", desc: "System-breaking faults" },
              ].map((l) => (
                <div key={l.level} className={cn("px-3 py-3 rounded-lg border text-center", l.color)}>
                  <div className="text-xs font-bold uppercase font-mono tracking-widest">{l.level}</div>
                  <div className="text-[10px] mt-1 opacity-70">{l.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Authentication */}
        <section id="auth" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
              <Key className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Authentication</h2>
          </div>
          <p className="text-gray-400 mb-6">
            AvcLedger uses two types of tokens:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-xl border border-white/5 bg-[#0f1013]">
              <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">JWT Token</div>
              <p className="text-sm text-gray-400">Used for all <strong className="text-white">dashboard actions</strong> — listing projects, fetching logs, managing workflows. Obtained by exchanging a Google OAuth ID token.</p>
            </div>
            <div className="p-4 rounded-xl border border-white/5 bg-[#0f1013]">
              <div className="text-xs font-bold text-green-400 uppercase tracking-widest mb-2">API Key</div>
              <p className="text-sm text-gray-400">Used exclusively for <strong className="text-white">log ingestion</strong>. Pass as <code className="text-blue-300 font-mono text-xs">Authorization: Bearer</code> or <code className="text-blue-300 font-mono text-xs">x-api-key</code> header.</p>
            </div>
          </div>
          <div className="space-y-3">
            <Endpoint
              method="POST"
              path="/api/auth/google"
              description="Exchange a Google OAuth ID token for an AvcLedger JWT"
              params={[{ name: "token", type: "string", required: true, description: "Google OAuth ID token from the sign-in flow" }]}
              curlExample={`curl -X POST ${BASE_URL}/api/auth/google \\
  -H "Content-Type: application/json" \\
  -d '{"token": "eyJhbGciOiJSUzI1NiIs..."}'`}
              responseBody={`{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "65f1234567890",
    "email": "user@example.com",
    "name": "John Doe",
    "provider": "google"
  }
}`}
            />
          </div>
        </section>

        {/* Ingest Logs */}
        <section id="ingest" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20">
              <Send className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Ingest Logs</h2>
          </div>
          <p className="text-gray-400 mb-6">
            Push log events to AvcLedger from your serverless functions, edge workers, or backend services. Requires your project's <strong className="text-white">API Key</strong>.
          </p>
          <div className="space-y-3">
            <Endpoint
              method="POST"
              path="/api/ingest"
              description="Record a new log event and trigger any matching workflows"
              params={[
                { name: "level", type: "string", required: true, description: "One of: info, warning, error, critical" },
                { name: "message", type: "string", required: true, description: "Human-readable description of the event" },
                { name: "environment", type: "string", required: false, description: "e.g. production, staging, development" },
                { name: "metadata", type: "object", required: false, description: "Any key-value pairs for contextual data" },
              ]}
              curlExample={`curl -X POST ${BASE_URL}/api/ingest \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "level": "error",
    "message": "Payment gateway timeout",
    "environment": "production",
    "metadata": { "userId": "user_881", "duration": "5003ms" }
  }'`}
              nodeExample={`const response = await fetch('${BASE_URL}/api/ingest', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${process.env.LF_API_KEY}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    level: 'error',
    message: 'Payment gateway timeout',
    environment: 'production',
    metadata: { userId: 'user_881' },
  }),
})

// Returns 202 Accepted
const { id } = await response.json()`}
              responseBody={`// 202 Accepted
{
  "message": "Log ingested successfully",
  "id": "65f8888888888"
}`}
            />
          </div>
        </section>

        {/* Fetch Logs */}
        <section id="fetch" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <FileSearch className="w-5 h-5 text-yellow-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Fetch Logs</h2>
          </div>
          <p className="text-gray-400 mb-6">
            Query stored logs for a specific project with pagination and level filtering. Requires a <strong className="text-white">JWT token</strong>.
          </p>
          <div className="space-y-3">
            <Endpoint
              method="GET"
              path="/api/projects/:projectId/logs"
              description="Retrieve paginated logs with optional level filter"
              params={[
                { name: "page", type: "number", required: false, description: "Page number, default: 1" },
                { name: "limit", type: "number", required: false, description: "Items per page, default: 50" },
                { name: "level", type: "string", required: false, description: "Filter by level: info, warning, error, critical" },
              ]}
              curlExample={`curl -X GET "${BASE_URL}/api/projects/PROJECT_ID/logs?page=1&limit=10&level=error" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
              responseBody={`{
  "data": [
    {
      "_id": "65f8888888888",
      "projectId": "65f9876543210",
      "level": "error",
      "message": "Payment gateway timeout",
      "environment": "production",
      "timestamp": "2024-03-29T10:05:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}`}
            />
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <Workflow className="w-5 h-5 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Projects</h2>
          </div>
          <p className="text-gray-400 mb-6">Manage your logging projects. All endpoints require a <strong className="text-white">JWT token</strong>.</p>
          <div className="space-y-3">
            <Endpoint
              method="GET"
              path="/api/projects"
              description="List all projects owned by the authenticated user"
              curlExample={`curl -X GET ${BASE_URL}/api/projects \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
              responseBody={`[
  {
    "_id": "65f9876543210",
    "name": "Production App",
    "apiKey": "lf_1234567890abcdef...",
    "createdAt": "2024-03-29T10:00:00.000Z"
  }
]`}
            />
            <Endpoint
              method="POST"
              path="/api/projects"
              description="Create a new project and receive a unique API key"
              params={[{ name: "name", type: "string", required: true, description: "A recognizable name for your project or service" }]}
              curlExample={`curl -X POST ${BASE_URL}/api/projects \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Production App"}'`}
              responseBody={`{
  "_id": "65f9876543210",
  "name": "Production App",
  "apiKey": "lf_1234567890abcdef...",
  "userId": "65f1234567890"
}`}
            />
            <Endpoint
              method="POST"
              path="/api/projects/:projectId/keys"
              description="Revoke the existing API key and generate a new one"
              curlExample={`curl -X POST ${BASE_URL}/api/projects/PROJECT_ID/keys \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`}
              responseBody={`{
  "apiKey": "lf_new9876543210fedcba..."
}`}
            />
          </div>
        </section>

        {/* Workflows */}
        <section id="workflows" className="scroll-mt-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-pink-500/10 border border-pink-500/20">
              <Workflow className="w-5 h-5 text-pink-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Workflows</h2>
          </div>
          <p className="text-gray-400 mb-6">
            Create routing rules that forward matching log events to third-party providers (currently Discord). Requires a <strong className="text-white">JWT token</strong>.
          </p>
          <div className="space-y-3">
            <Endpoint
              method="POST"
              path="/api/projects/:projectId/workflows"
              description="Create a workflow rule to route logs to Discord on matching level"
              params={[
                { name: "triggerLevel", type: "string", required: true, description: "Level that triggers this workflow: info, warning, error, critical" },
                { name: "providerType", type: "string", required: true, description: "Currently supported: discord" },
                { name: "providerConfig.webhookUrl", type: "string", required: true, description: "Your Discord channel webhook URL" },
                { name: "isActive", type: "boolean", required: false, description: "Enable or disable the workflow, default: true" },
              ]}
              curlExample={`curl -X POST ${BASE_URL}/api/projects/PROJECT_ID/workflows \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "triggerLevel": "error",
    "providerType": "discord",
    "providerConfig": {
      "webhookUrl": "https://discord.com/api/webhooks/YOUR_WEBHOOK"
    },
    "isActive": true
  }'`}
              responseBody={`{
  "_id": "65f7777777777",
  "projectId": "65f9876543210",
  "triggerLevel": "error",
  "providerType": "discord",
  "providerConfig": { "webhookUrl": "..." },
  "isActive": true
}`}
            />
          </div>
        </section>

        {/* Footer */}
        <div className="border-t border-white/5 pt-10 text-center text-xs text-gray-600">
          © 2024 AVCLEDGER KINETIC. ENGINEERED FOR THE VOID.
        </div>

      </div>
    </div>
  )
}
