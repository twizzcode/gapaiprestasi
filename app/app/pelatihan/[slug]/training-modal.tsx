"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import type { CompetitionCardData } from "@/components/competition/card"
import { TrainingReviewDialog } from "@/components/training/review-dialog"
import { Dialog } from "@/components/ui/dialog"

export function TrainingModal({ initialLiked = false, initialSaved = false, training }: { initialLiked?: boolean; initialSaved?: boolean; training: CompetitionCardData & { description: string; format?: string; registrationUrl?: string } }) {
  const router = useRouter()
  const [liked, setLiked] = useState(initialLiked)
  const [saved, setSaved] = useState(initialSaved)

  const trackLike = () => {
    const nextLiked = !liked
    setLiked(nextLiked)
    fetch(`/api/trainings/${training.slug}/likes`, { method: nextLiked ? "POST" : "DELETE" })
      .then((response) => {
        if (response.status === 401) {
          window.location.href = `/login?callbackURL=${encodeURIComponent(window.location.href)}`
          return
        }
        if (!response.ok) throw new Error()
      })
      .catch(() => setLiked(liked))
  }

  const trackSave = () => {
    const nextSaved = !saved
    setSaved(nextSaved)
    fetch(`/api/trainings/${training.slug}/save`, { method: nextSaved ? "POST" : "DELETE" })
      .then((response) => {
        if (response.status === 401) {
          window.location.href = `/login?callbackURL=${encodeURIComponent(window.location.href)}`
          return
        }
        if (!response.ok) throw new Error()
      })
      .catch(() => setSaved(saved))
  }

  return (
    <Dialog open onOpenChange={(open) => {
      if (!open) router.back()
    }}>
      <TrainingReviewDialog
        training={training}
        liked={liked}
        onLike={trackLike}
        onSave={trackSave}
        saved={saved}
      />
    </Dialog>
  )
}
