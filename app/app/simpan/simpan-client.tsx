"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { CompetitionCard } from "@/components/competition/card"
import { PrestigiousCompetitionTable, type PrestigiousTableRow } from "@/components/competition/prestigious/table"
import { CompetitionReviewDialog } from "@/components/competition/review-dialog"
import { TrainingCard } from "@/components/training/card"
import { TrainingReviewDialog } from "@/components/training/review-dialog"

type Competition = {
  name: string
  slug: string
  type: string
  organizer: string
  image?: string
  posterUrls?: string[]
  organizerImage?: string
  description: string
  participant: string
  fee: string
  location: string
  deadline: string
  registrationUrl?: string
  guideUrl?: string
  organizerAddress?: string
  organizerDescription?: string
  organizerInstagram?: string
  organizerTiktok?: string
  organizerWebsite?: string
  organizerWhatsapp?: string
  registrationWaves?: Array<{ start: string; end: string; fees: Record<string, string> }>
  likes: number
  views: string
}

export function SimpanClient({ initialCompetitions, initialPrestigiousCompetitions, initialTrainings }: { initialCompetitions: Competition[]; initialPrestigiousCompetitions: PrestigiousTableRow[]; initialTrainings: Competition[] }) {
  const router = useRouter()
  const [competitions, setCompetitions] = useState(initialCompetitions)
  const [prestigiousCompetitions, setPrestigiousCompetitions] = useState(initialPrestigiousCompetitions)
  const [trainings, setTrainings] = useState(initialTrainings)
  const [savedSlugs, setSavedSlugs] = useState(() => new Set(initialCompetitions.map((competition) => competition.slug)))
  const [savedPrestigiousSlugs, setSavedPrestigiousSlugs] = useState(() => new Set(initialPrestigiousCompetitions.map((competition) => competition.slug)))
  const [savedTrainingSlugs, setSavedTrainingSlugs] = useState(() => new Set(initialTrainings.map((training) => training.slug)))

  const trackSave = (slug: string) => {
    const saved = savedSlugs.has(slug)

    setSavedSlugs((current) => {
      const next = new Set(current)
      if (saved) next.delete(slug)
      else next.add(slug)
      return next
    })

    fetch(`/api/competitions/${slug}/save`, {
      method: saved ? "DELETE" : "POST",
    })
      .then((response) => {
        if (!response.ok) throw new Error()
        router.refresh()
        if (saved) setCompetitions((current) => current.filter((competition) => competition.slug !== slug))
      })
      .catch(() => {
        setSavedSlugs((current) => {
          const next = new Set(current)
          if (saved) next.add(slug)
          else next.delete(slug)
          return next
        })
      })
  }

  const trackTrainingSave = (slug: string) => {
    const saved = savedTrainingSlugs.has(slug)

    setSavedTrainingSlugs((current) => {
      const next = new Set(current)
      if (saved) next.delete(slug)
      else next.add(slug)
      return next
    })

    fetch(`/api/trainings/${slug}/save`, { method: saved ? "DELETE" : "POST" })
      .then((response) => {
        if (!response.ok) throw new Error()
        router.refresh()
        if (saved) setTrainings((current) => current.filter((training) => training.slug !== slug))
      })
      .catch(() => {
        setSavedTrainingSlugs((current) => {
          const next = new Set(current)
          if (saved) next.add(slug)
          else next.delete(slug)
          return next
        })
      })
  }

  const trackPrestigiousSave = (slug: string) => {
    const saved = savedPrestigiousSlugs.has(slug)

    setSavedPrestigiousSlugs((current) => {
      const next = new Set(current)
      if (saved) next.delete(slug)
      else next.add(slug)
      return next
    })

    fetch(`/api/prestigious-competitions/${slug}/save`, {
      method: saved ? "DELETE" : "POST",
    })
      .then((response) => {
        if (!response.ok) throw new Error()
        router.refresh()
        if (saved) setPrestigiousCompetitions((current) => current.filter((competition) => competition.slug !== slug))
      })
      .catch(() => {
        setSavedPrestigiousSlugs((current) => {
          const next = new Set(current)
          if (saved) next.add(slug)
          else next.delete(slug)
          return next
        })
      })
  }

  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
Simpanan Saya
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
Simpanan Kamu
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
Konten yang kamu bookmark muncul di sini.
        </p>
      </section>

      {competitions.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Lomba biasa</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {competitions.map((competition) => (
              <CompetitionCard
                competition={competition}
                dialog={
                  <CompetitionReviewDialog
                    competition={{
                      ...competition,
                      logoUrl: competition.organizerImage,
                      posterUrls: competition.posterUrls ?? (competition.image ? [competition.image] : undefined),
                      views: Number(String(competition.views).replace(/\D/g, "")) || 0,
                    }}
                    onSave={() => trackSave(competition.slug)}
                    saved={savedSlugs.has(competition.slug)}
                  />
                }
                key={competition.slug}
              />
            ))}
          </div>
        </section>
      )}

      {trainings.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Pelatihan</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {trainings.map((training) => (
              <TrainingCard
                dialog={
                  <TrainingReviewDialog
                    training={{
                      ...training,
                      logoUrl: training.organizerImage,
                      posterUrls: training.posterUrls ?? (training.image ? [training.image] : undefined),
                      views: Number(String(training.views).replace(/\D/g, "")) || 0,
                    }}
                    onSave={() => trackTrainingSave(training.slug)}
                    saved={savedTrainingSlugs.has(training.slug)}
                  />
                }
                key={training.slug}
                training={training}
              />
            ))}
          </div>
        </section>
      )}

      {prestigiousCompetitions.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">Lomba bergengsi</h2>
          <PrestigiousCompetitionTable
            rows={prestigiousCompetitions}
            emptyText="Belum ada lomba bergengsi tersimpan."
            linked
            action={(competition) => (
              <button className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" onClick={() => trackPrestigiousSave(competition.slug)} type="button">
                Hapus
              </button>
            )}
          />
        </section>
      )}

      {competitions.length === 0 && prestigiousCompetitions.length === 0 && trainings.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Belum ada simpanan.
        </p>
      )}
    </div>
  )
}
