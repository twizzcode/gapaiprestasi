"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { CompetitionReviewDialog } from "@/components/competition/review-dialog"
import { Dialog } from "@/components/ui/dialog"

type Competition = Parameters<typeof CompetitionReviewDialog>[0]["competition"]

export function CompetitionModal({ competition, initialSaved = false }: { competition: Competition; initialSaved?: boolean }) {
  const router = useRouter()
  const [liked, setLiked] = useState(() => {
    if (typeof window === "undefined") return false

    return (JSON.parse(localStorage.getItem("likedCompetitions") ?? "[]") as string[]).includes(competition.slug ?? "")
  })
  const [saved, setSaved] = useState(initialSaved)

  return (
    <Dialog open onOpenChange={(open) => {
      if (!open) router.back()
    }}>
      <CompetitionReviewDialog
        competition={competition}
        liked={liked}
        onLike={() => {
          const slug = competition.slug
          if (!slug) return

          const likedSlugs = new Set(JSON.parse(localStorage.getItem("likedCompetitions") ?? "[]") as string[])
          const nextLiked = !likedSlugs.has(slug)

          if (nextLiked) likedSlugs.add(slug)
          else likedSlugs.delete(slug)

          setLiked(nextLiked)
          localStorage.setItem("likedCompetitions", JSON.stringify([...likedSlugs]))

          fetch(`/api/competitions/${slug}/likes`, { method: nextLiked ? "POST" : "DELETE" })
        }}
        onSave={() => {
          const slug = competition.slug
          if (!slug) return

          const nextSaved = !saved
          setSaved(nextSaved)
          fetch(`/api/competitions/${slug}/save`, { method: nextSaved ? "POST" : "DELETE" })
        }}
        saved={saved}
      />
    </Dialog>
  )
}
