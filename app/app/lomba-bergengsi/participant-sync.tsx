"use client"

import { useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

const participantOptions = ["Mahasiswa", "Umum", "SD", "SMP", "SMA"]

export function PrestigiousParticipantSync() {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const updateParticipant = (value: string | null) => {
      if (!value || !participantOptions.includes(value) || searchParams.get("participant") === value) return

      const params = new URLSearchParams(searchParams)
      params.set("participant", value)
      params.delete("page")
      router.replace(`${pathname}?${params.toString()}`)
    }
    const handleSchoolLevelChange = (event: Event) => updateParticipant((event as CustomEvent<string>).detail)

    updateParticipant(localStorage.getItem("schoolLevel"))
    window.addEventListener("schoolLevelChange", handleSchoolLevelChange)

    return () => window.removeEventListener("schoolLevelChange", handleSchoolLevelChange)
  }, [pathname, router, searchParams])

  return null
}
