"use client"

import { Bookmark02Icon, CopyCheckIcon, CopyIcon, Facebook01Icon, NewTwitterIcon, SentIcon, StarIcon, TelegramIcon, WhatsappIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Fragment, useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import type { CompetitionProgram, CompetitionYear } from "@/lib/competition/detail/types"
import { CompetitionYearSelector } from "./competition-detail-tabs"
import { formatDate } from "./competition-utils"

const starredStorageKey = "starredPrestigiousCompetitions"

function websiteLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

type Props = {
  program: CompetitionProgram
  year: CompetitionYear
  years: number[]
  selectedYear: number
  mobileSidebarAction?: ReactNode
  badges?: string[]
  initialSaved?: boolean
}

export function CompetitionDetailHeader({
  program,
  year,
  years,
  selectedYear,
  mobileSidebarAction,
  badges,
  initialSaved = false,
}: Props) {
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [isSaved, setIsSaved] = useState(initialSaved)
  const [isStarred, setIsStarred] = useState(false)
  const shareUrl = typeof window === "undefined" ? "" : `${window.location.origin}/lomba-bergengsi/${program.slug}`
  const encodedShareUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(program.name)
  const logoUrl = year.logoUrl
  const shareItems = [
    [Facebook01Icon, "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`],
    [TelegramIcon, "Telegram", `https://t.me/share/url?url=${encodedShareUrl}&text=${encodedTitle}`],
    [WhatsappIcon, "WhatsApp", `https://wa.me/?text=${encodedTitle}%20${encodedShareUrl}`],
    [NewTwitterIcon, "X / Twitter", `https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${encodedTitle}`],
  ] as const

  useEffect(() => {
    queueMicrotask(() => setIsStarred((JSON.parse(localStorage.getItem(starredStorageKey) ?? "[]") as string[]).includes(program.slug)))
  }, [program.slug])

  function toggleSaved() {
    const nextSaved = !isSaved
    setIsSaved(nextSaved)
    fetch(`/api/prestigious-competitions/${program.slug}/save`, { method: nextSaved ? "POST" : "DELETE" })
      .then((response) => {
        if (response.status === 401) window.location.href = "/login"
        if (!response.ok) throw new Error()
      })
      .catch(() => setIsSaved(isSaved))
  }

  function toggleStar() {
    const starredSlugs = new Set(JSON.parse(localStorage.getItem(starredStorageKey) ?? "[]") as string[])
    const nextStarred = !starredSlugs.has(program.slug)

    if (nextStarred) starredSlugs.add(program.slug)
    else starredSlugs.delete(program.slug)

    setIsStarred(nextStarred)
    localStorage.setItem(starredStorageKey, JSON.stringify([...starredSlugs]))

    fetch(`/api/prestigious-competitions/${program.slug}/stars`, { method: nextStarred ? "POST" : "DELETE" })
      .then((response) => {
        if (!response.ok) throw new Error()
      })
      .catch(() => {
        setIsStarred(isStarred)
        if (isStarred) starredSlugs.add(program.slug)
        else starredSlugs.delete(program.slug)
        localStorage.setItem(starredStorageKey, JSON.stringify([...starredSlugs]))
      })
  }

  async function copyShareUrl() {
    if (!shareUrl) return

    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(shareUrl)
    else {
      const textarea = document.createElement("textarea")
      textarea.value = shareUrl
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.append(textarea)
      textarea.select()
      document.execCommand("copy")
      textarea.remove()
    }

    setCopied(true)
  }

  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col items-center gap-5 md:flex-row md:items-stretch md:justify-center">
          <div className={`relative flex aspect-[3/2] w-48 shrink-0 items-center justify-center p-3 text-3xl font-semibold md:w-[16.5rem] md:text-4xl ${logoUrl ? "" : "rounded-xl border bg-muted"}`}>
            {logoUrl ? <Image src={logoUrl} alt={`Logo ${program.name}`} fill sizes="(min-width: 768px) 16.5rem, 12rem" unoptimized className="object-contain p-3" /> : (program.shortName?.slice(0, 3) ?? program.name.slice(0, 2))}
          </div>
          <div className="min-w-0 space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">
              {program.name}
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
              {program.description}
            </p>
            {badges?.filter(Boolean).length ? (
              <div className="flex flex-wrap gap-2">
                {badges.filter(Boolean).map((badge, index) => <Badge key={`${badge}-${index}`} variant="secondary">{badge}</Badge>)}
              </div>
            ) : null}
            {program.officialWebsite && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link className="inline-flex w-fit text-sm text-muted-foreground underline-offset-4 hover:font-medium hover:text-foreground hover:underline" href={program.officialWebsite} target="_blank" rel="noreferrer" aria-label="Buka website resmi di tab baru">
                  {websiteLabel(program.officialWebsite)}
                </Link>
                {year.campusInformations?.[0]?.updatedAt && (
                  <span className="text-sm text-muted-foreground">Last update: {formatDate(year.campusInformations[0].updatedAt)}</span>
                )}
              </div>
            )}
          </div>
        </div>
        <CompetitionYearSelector
          years={years}
          value={selectedYear}
          actions={
            <>
              <Fragment key="mobile-sidebar">{mobileSidebarAction}</Fragment>
              <button key="share" type="button" onClick={() => {
                setCopied(false)
                setShareOpen(true)
              }} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Bagikan program"><HugeiconsIcon icon={SentIcon} strokeWidth={2} className="size-4" /></button>
              <button key="save" type="button" onClick={toggleSaved} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[pressed=true]:bg-background data-[pressed=true]:text-foreground sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" data-pressed={isSaved} aria-label="Simpan program" aria-pressed={isSaved}>
                <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} className={`size-4 ${isSaved ? "fill-current" : ""}`} />
              </button>
              <button key="star" type="button" onClick={toggleStar} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Beri bintang program" aria-pressed={isStarred}>
                <HugeiconsIcon icon={StarIcon} strokeWidth={2} className={isStarred ? "size-4 fill-current text-yellow-500" : "size-4 text-muted-foreground"} />
              </button>
            </>
          }
        />
      </div>
      {shareOpen && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl bg-background p-5 shadow-lg ring-1 ring-foreground/10">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-base font-semibold">Bagikan</h4>
              <button aria-label="Tutup bagikan" className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => setShareOpen(false)} type="button">×</button>
            </div>
            <div className="mt-6 grid grid-cols-4 gap-3 text-center text-sm">
              {shareItems.map(([icon, label, href]) => (
                <a className="grid gap-2" href={href} key={label} rel="noreferrer" target="_blank">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-muted/70">
                    <HugeiconsIcon icon={icon} className="size-5" />
                  </span>
                  <span className="truncate">{label}</span>
                </a>
              ))}
            </div>
            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" onClick={copyShareUrl} type="button">
              <HugeiconsIcon icon={copied ? CopyCheckIcon : CopyIcon} className="size-4" />
              {copied ? "Link disalin" : "Salin link"}
            </button>
          </div>
        </div>,
        document.body
      )}
    </section>
  )
}
