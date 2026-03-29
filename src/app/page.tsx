"use client"

import { signIn, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Button } from "@/components/ui/Button"
import { Activity, ShieldAlert, Zap } from "lucide-react"

export default function LandingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard")
    }
  }, [status, router])

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

      {/* Navigation */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 z-10 glass">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-md">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">avclog</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="/docs" className="text-sm text-gray-400 hover:text-white transition-colors">Docs</a>
          <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">Changelog</a>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center z-10 py-20 pb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-sm mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse-subtle" />
          v2.0.0 Kinetic Engine Online
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 leading-tight">
          Serverless Error Tracking <br className="hidden md:block" />
          with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Discord Automation</span>
        </h1>
        
        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-12">
          Engineered for the void. Capture raw stack traces from AWS Lambda, Vercel, and Cloudflare Workers. Push instant alerts directly to your Discord war-room.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            size="lg" 
            className="text-md px-8 h-12 flex items-center gap-2 bg-white text-black hover:bg-gray-200"
            onClick={() => signIn("google")}
            disabled={status === "loading"}
          >
            {/* Minimal Google Icon SVG */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M23.52 12.2727C23.52 11.4218 23.4436 10.6036 23.3018 9.81818H12V14.4545H18.4582C18.18 15.9491 17.34 17.2255 16.0636 18.0764V21.0873H19.9527C22.2218 18.9927 23.52 15.9164 23.52 12.2727Z" fill="#4285F4"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M12 24C15.24 24 17.9564 22.92 19.9527 21.0873L16.0636 18.0764C14.9836 18.8073 13.6036 19.2218 12 19.2218C8.89636 19.2218 6.26182 17.1273 5.32364 14.3H1.31455V17.4109C3.28364 21.3273 7.33091 24 12 24Z" fill="#34A853"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M5.32364 14.3C5.08364 13.5818 4.94182 12.8073 4.94182 12C4.94182 11.1927 5.08364 10.4182 5.32364 9.7V6.58909H1.31455C0.474545 8.24727 0 10.0691 0 12C0 13.9309 0.474545 15.7527 1.31455 17.4109L5.32364 14.3Z" fill="#FBBC05"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M12 4.77818C13.7673 4.77818 15.3491 5.38909 16.5927 6.57818L20.04 3.13091C17.9455 1.18909 15.24 0 12 0C7.33091 0 3.28364 2.67273 1.31455 6.58909L5.32364 9.7C6.26182 6.87273 8.89636 4.77818 12 4.77818Z" fill="#EA4335"/>
            </svg>
            {status === "loading" ? "Loading..." : "Get Started with Google"}
          </Button>
          <Button variant="outline" size="lg" className="text-md px-8 h-12">
            View Demo Console
          </Button>
        </div>

        {/* Sneak peek terminal / log code block */}
        <div className="mt-20 w-full max-w-4xl mx-auto rounded-xl border border-white/10 bg-[#0f1013] overflow-hidden text-left shadow-2xl">
          <div className="flex items-center px-4 py-3 border-b border-white/5 bg-[#14151a]">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
            </div>
            <div className="ml-4 text-xs font-mono text-gray-500">/logs/production/lambda-west-1</div>
          </div>
          <div className="p-4 flex flex-col gap-3 font-mono text-sm overflow-x-auto">
            <div className="flex items-start gap-4 hover:bg-white/[0.02] p-2 rounded transition-colors group cursor-pointer">
              <span className="text-gray-500 shrink-0">14:22:01.482</span>
              <span className="px-2 py-0.5 bg-red-900/40 text-red-400 border border-red-900 rounded-sm text-xs font-bold leading-none shrink-0 mt-[2px]">CRITICAL</span>
              <span className="text-gray-300">TypeError: Cannot read properties of undefined (reading 'userId')</span>
            </div>
            <div className="flex items-start gap-4 hover:bg-white/[0.02] p-2 rounded transition-colors group cursor-pointer">
              <span className="text-gray-500 shrink-0">14:21:49.190</span>
              <span className="px-2 py-0.5 bg-yellow-500/10 text-yellow-500 rounded-sm text-xs font-bold leading-none shrink-0 mt-[2px]">WARNING</span>
              <span className="text-gray-300">Database connection latency &gt; 250ms on eu-east-1</span>
            </div>
            <div className="flex items-start gap-4 hover:bg-white/[0.02] p-2 rounded transition-colors group cursor-pointer">
              <span className="text-gray-500 shrink-0">14:21:35.575</span>
              <span className="px-2 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded-sm text-xs font-bold leading-none shrink-0 mt-[2px]">SUCCESS</span>
              <span className="text-gray-300">Webhook delivery successful to discord.com/api/webhooks/...</span>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Grid beneath */}
      <section className="py-24 px-6 md:px-12 max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] flex flex-col gap-4 col-span-1 md:col-span-2 shadow-sm">
          <div className="p-3 w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Zap className="text-blue-400 w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold mt-2">Direct API Integration</h3>
          <p className="text-gray-400">Easily push logs directly to our ingestion API from any serverless environment. No complex libraries or heavy SDKs required—just a simple POST request.</p>
        </div>
        <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] flex flex-col gap-4 shadow-sm">
          <div className="p-3 w-12 h-12 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
             <ShieldAlert className="text-indigo-400 w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold mt-2">Discord Hooks</h3>
          <p className="text-gray-400">Format stack traces into beautiful Discord embeds. Ping the right developer automatically.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between px-6 text-xs text-gray-500 max-w-7xl mx-auto w-full">
        <div>© 2024 AVCLEDGER KINETIC. ENGINEERED FOR THE VOID.</div>
        <div className="flex gap-4 mt-4 md:mt-0">
          <a href="/docs" className="hover:text-white transition-colors">DOCUMENTATION</a>
          <a href="#" className="hover:text-white transition-colors">TWITTER</a>
          <a href="#" className="hover:text-white transition-colors">GITHUB</a>
          <a href="#" className="hover:text-white transition-colors">STATUS</a>
          <a href="#" className="hover:text-white transition-colors">PRIVACY</a>
        </div>
      </footer>
    </div>
  )
}
