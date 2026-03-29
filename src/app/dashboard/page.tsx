import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { DashboardClient } from "./DashboardClient"
import { Sidebar } from "@/components/Sidebar"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/")
  }

  // Fetch initial projects using the session token
  let projects = []
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${(session as any).accessToken}`,
      },
      // cache: "no-store" 
      // Next.js 15 requires different cache handling if it's dynamic
    })
    if (res.ok) {
      projects = await res.json()
    }
  } catch (err) {
    console.error("Failed to load projects", err)
  }

  return (
    <>
      <DashboardClient initialProjects={projects || []} />
    </>
  )
}
