import { headers } from "next/headers"
import { auth } from "./auth"

type UserWithRole = {
  id: string
  email: string
  name: string
  role?: string
}

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  return session
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    throw new Error("Unauthorized")
  }
  return session
}

export async function requireAdmin() {
  const session = await requireAuth()
  const user = session.user as UserWithRole
  if (user.role !== "admin" && user.role !== "developer") {
    throw new Error("Forbidden: Admin access required")
  }
  return session
}

export async function isAdmin() {
  try {
    const session = await getSession()
    const user = session?.user as UserWithRole
    return user?.role === "admin" || user?.role === "developer"
  } catch {
    return false
  }
}
