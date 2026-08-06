"use client"

import { CompetitionReviewDialog } from "@/components/competition/review-dialog"

type Training = Parameters<typeof CompetitionReviewDialog>[0]["competition"]

export function TrainingReviewDialog({ training, liked, onLike, onSave, saved }: { training: Training; liked?: boolean; onLike?: () => void; onSave?: () => void; saved?: boolean }) {
  return (
    <CompetitionReviewDialog
      competition={training}
      detailBasePath="/pelatihan"
      kind="pelatihan"
      liked={liked}
      onLike={onLike}
      onSave={onSave}
      saved={saved}
    />
  )
}
