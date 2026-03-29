import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { SettingsClient } from "./SettingsClient"

export default async function SettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/")
  const { id } = await params
  return <SettingsClient projectId={id} token={(session as any).accessToken} />
}
