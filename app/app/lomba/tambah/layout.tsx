import { redirect } from "next/navigation"

import { getSession } from "@/lib/auth-utils"

export default async function TambahLombaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return children
}
