"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { CompetitionReviewDialog } from "@/components/competition/review-dialog"
import { Dialog } from "@/components/ui/dialog"

type Competition = Parameters<typeof CompetitionReviewDialog>[0]["competition"]

function likedCompetitions() {
  try {
    const value = JSON.parse(localStorage.getItem("likedCompetitions") ?? "[]")

    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
  } catch {
    return []
  }
}

export function CompetitionModal({ competition, initialSaved = false }: { competition: Competition; initialSaved?: boolean }) {
  const router = useRouter()
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(initialSaved)

  useEffect(() => {
    queueMicrotask(() => setLiked(likedCompetitions().includes(competition.slug ?? "")))
  }, [competition.slug])

  return (
    <Dialog open onOpenChange={(open) => {
      if (open) return

      if (document.referrer.startsWith(window.location.origin)) router.back()
      else router.replace("/lomba")
    }}>
      <CompetitionReviewDialog
        competition={competition}
        liked={liked}
        onLike={() => {
          const slug = competition.slug
          if (!slug) return

          const likedSlugs = new Set(likedCompetitions())
          const nextLiked = !likedSlugs.has(slug)

          if (nextLiked) likedSlugs.add(slug)
          else likedSlugs.delete(slug)

          setLiked(nextLiked)
          localStorage.setItem("likedCompetitions", JSON.stringify([...likedSlugs]))

          fetch(`/api/competitions/${slug}/likes`, { method: nextLiked ? "POST" : "DELETE" })
            .then((response) => {
              if (!response.ok) throw new Error()
            })
            .catch(() => {
              if (nextLiked) likedSlugs.delete(slug)
              else likedSlugs.add(slug)

              setLiked(!nextLiked)
              localStorage.setItem("likedCompetitions", JSON.stringify([...likedSlugs]))
            })
        }}
        onSave={() => {
          const slug = competition.slug
          if (!slug) return

          const nextSaved = !saved
          setSaved(nextSaved)
          fetch(`/api/competitions/${slug}/save`, { method: nextSaved ? "POST" : "DELETE" })
            .then((response) => {
              if (response.status === 401) {
                window.location.href = `/login?callbackURL=${encodeURIComponent(window.location.href)}`
                return
              }
              if (!response.ok) throw new Error()
            })
            .catch(() => setSaved(saved))
        }}
        saved={saved}
      />
    </Dialog>
  )
}
