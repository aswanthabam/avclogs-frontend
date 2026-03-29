import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { WorkflowBuilderClient } from "./WorkflowBuilderClient"

export default async function WorkflowsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/")
  const { id } = await params
  const token = (session as any).accessToken

  // Try to fetch project name for the trigger node display
  let projectName = id
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const projects: Array<{ _id: string; name: string }> = await res.json()
      const found = projects.find((p) => p._id === id)
      if (found) projectName = found.name
    }
  } catch (err) {
    console.error("Failed to fetch project name:", err)
  }

  return <WorkflowBuilderClient projectId={id} projectName={projectName} token={token} />
}
