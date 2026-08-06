"use client"

import type { ReactNode } from "react"

import { CompetitionCard, type CompetitionCardData } from "@/components/competition/card"

export function TrainingCard({ training, dialog, liked, onLike, onView }: { training: CompetitionCardData; dialog?: ReactNode; liked?: boolean; onLike?: () => void; onView?: () => void }) {
  return (
    <CompetitionCard
      competition={training}
      detailBasePath="/pelatihan"
      dialog={dialog}
      liked={liked}
      onLike={onLike}
      onView={onView}
    />
  )
}
