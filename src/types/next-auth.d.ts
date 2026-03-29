import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    accessToken?: string
    user: {
      _id?: string
      email?: string | null
      name?: string | null
      image?: string | null
      provider?: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    user?: Record<string, unknown>
  }
}
