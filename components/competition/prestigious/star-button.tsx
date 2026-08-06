"use client"

import { StarIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useState } from "react"

const starredStorageKey = "starredPrestigiousCompetitions"

function readStarredSlugs(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(starredStorageKey) ?? "[]")
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
  } catch {
    return []
  }
}

export function PrestigiousStarButton({ slug, stars }: { slug: string; stars: number }) {
  const [currentStars, setCurrentStars] = useState(stars)
  const [starredSlugs, setStarredSlugs] = useState<Set<string>>(new Set())
  const starred = starredSlugs.has(slug)

  useEffect(() => {
    queueMicrotask(() => setStarredSlugs(new Set(readStarredSlugs())))
  }, [])

  function toggleStar() {
    const nextStarred = !starred
    const nextStarredSlugs = new Set(starredSlugs)

    if (nextStarred) nextStarredSlugs.add(slug)
    else nextStarredSlugs.delete(slug)

    setStarredSlugs(nextStarredSlugs)
    setCurrentStars((value) => Math.max(value + (nextStarred ? 1 : -1), 0))
    localStorage.setItem(starredStorageKey, JSON.stringify([...nextStarredSlugs]))

    fetch(`/api/prestigious-competitions/${slug}/stars`, { method: nextStarred ? "POST" : "DELETE" })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((data) => {
        if (typeof data.stars === "number") setCurrentStars(data.stars)
      })
      .catch(() => {
        setStarredSlugs(starredSlugs)
        setCurrentStars(currentStars)
        localStorage.setItem(starredStorageKey, JSON.stringify([...starredSlugs]))
      })
  }

  return (
    <button className="flex h-full w-full items-center justify-center gap-2 px-3 py-3 text-sm font-medium" onClick={toggleStar} type="button" aria-pressed={starred}>
      <HugeiconsIcon icon={StarIcon} strokeWidth={2} className={`size-4 text-yellow-500 ${starred ? "fill-current" : ""}`} />
      {currentStars}
    </button>
  )
}
