import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { LogExplorerClient } from "./LogExplorerClient"

export default async function ProjectLogsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/")

  const { id } = await params
  const token = (session as any).accessToken

  // Try to fetch project name for the header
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
  } catch {
    // keep projectName = id
  }

  return (
    <LogExplorerClient
      projectId={id}
      projectName={projectName}
      token={token}
    />
  )
}
