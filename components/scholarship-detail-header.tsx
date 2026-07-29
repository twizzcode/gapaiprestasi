"use client"

import { ArrowUpRight01Icon, Bookmark02Icon, CopyCheckIcon, CopyIcon, Facebook01Icon, File01Icon, NewTwitterIcon, SentIcon, StarIcon, TelegramIcon, WhatsappIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { Scholarship } from "@/data/scholarships"

const starredStorageKey = "starredScholarships"

function websiteLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function ScholarshipDetailHeader({ scholarship, years = [2026], selectedYear, onYearSelect, initialSaved = false }: { scholarship: Scholarship; years?: number[]; selectedYear?: number; onYearSelect?: (year: number) => void; initialSaved?: boolean }) {
  const [saved, setSaved] = useState(initialSaved)
  const [starred, setStarred] = useState(false)
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  useEffect(() => {
    queueMicrotask(() => setStarred((JSON.parse(localStorage.getItem(starredStorageKey) ?? "[]") as string[]).includes(scholarship.slug)))
  }, [scholarship.slug])

  function toggleSaved() {
    const nextSaved = !saved
    setSaved(nextSaved)
    fetch(`/api/scholarships/${scholarship.slug}/save`, { method: nextSaved ? "POST" : "DELETE" })
      .then((response) => {
        if (!response.ok) throw new Error()
      })
      .catch(() => setSaved(saved))
  }

  function toggleStar() {
    const starredSlugs = new Set(JSON.parse(localStorage.getItem(starredStorageKey) ?? "[]") as string[])
    const nextStarred = !starredSlugs.has(scholarship.slug)

    if (nextStarred) starredSlugs.add(scholarship.slug)
    else starredSlugs.delete(scholarship.slug)

    setStarred(nextStarred)
    localStorage.setItem(starredStorageKey, JSON.stringify([...starredSlugs]))

    fetch(`/api/scholarships/${scholarship.slug}/stars`, { method: nextStarred ? "POST" : "DELETE" })
      .then((response) => {
        if (!response.ok) throw new Error()
      })
      .catch(() => {
        setStarred(starred)
        if (starred) starredSlugs.add(scholarship.slug)
        else starredSlugs.delete(scholarship.slug)
        localStorage.setItem(starredStorageKey, JSON.stringify([...starredSlugs]))
      })
  }

  const sidebarItems = [...scholarship.documents.map((item) => ({ title: item.title, url: item.url, meta: item.type })), ...scholarship.links.map((item) => ({ title: item.title, url: item.url, meta: "Link" }))]
  const shareUrl = typeof window === "undefined" ? "" : `${window.location.origin}/beasiswa/${scholarship.slug}`
  const encodedShareUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(scholarship.title)
  const shareItems = [
    [Facebook01Icon, "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`],
    [TelegramIcon, "Telegram", `https://t.me/share/url?url=${encodedShareUrl}&text=${encodedTitle}`],
    [WhatsappIcon, "WhatsApp", `https://wa.me/?text=${encodedTitle}%20${encodedShareUrl}`],
    [NewTwitterIcon, "X / Twitter", `https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${encodedTitle}`],
  ] as const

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
        <div className="min-w-0 space-y-3">
          {scholarship.badges?.length ? (
            <div className="flex flex-wrap gap-2">
              {scholarship.badges.map((badge) => <Badge key={badge} variant="secondary">{badge}</Badge>)}
            </div>
          ) : null}
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-5xl">{scholarship.title}</h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">{scholarship.summary}</p>
          {scholarship.officialWebsite && (
            <Link className="inline-flex w-fit text-sm text-muted-foreground underline-offset-4 hover:font-medium hover:text-foreground hover:underline" href={scholarship.officialWebsite} target="_blank" rel="noreferrer" aria-label="Buka website resmi di tab baru">
              {websiteLabel(scholarship.officialWebsite)}
            </Link>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <nav aria-label="Tahun beasiswa" className="min-w-0 flex-1 overflow-x-auto rounded-xl border bg-card p-1">
            <div className="flex min-w-max gap-1">
              {years.map((year) => <button key={year} type="button" onClick={() => onYearSelect?.(year)} className={`rounded-lg px-3 py-2 text-center text-sm font-medium whitespace-nowrap ${selectedYear === year || (!selectedYear && year === years[0]) ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{year}</button>)}
            </div>
          </nav>
          <div className="grid w-full grid-cols-[1fr_2.5rem_2.5rem_2.5rem] gap-2 sm:flex sm:w-auto sm:shrink-0">
            <Dialog>
              <DialogTrigger className="flex h-10 w-full items-center justify-center rounded-lg border bg-card px-4 text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden">
                Dokumen
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Dokumen Beasiswa</DialogTitle>
                  <DialogDescription>Dokumen dan link penting.</DialogDescription>
                </DialogHeader>
                <div className="grid max-h-[60vh] gap-2 overflow-y-auto">
                  {sidebarItems.map((item) => (
                    <Link key={item.title} className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted" href={item.url} target={item.url === "#" ? undefined : "_blank"} rel={item.url === "#" ? undefined : "noreferrer"}>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"><HugeiconsIcon icon={File01Icon} className="size-5" /></span>
                      <span className="grid min-w-0 flex-1"><span className="truncate text-sm font-medium">{item.title}</span><span className="text-xs text-muted-foreground">{item.meta}</span></span>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-4 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
            <button type="button" onClick={() => { setCopied(false); setShareOpen(true) }} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Bagikan beasiswa">
              <HugeiconsIcon icon={SentIcon} strokeWidth={2} className="size-4" />
            </button>
            <button type="button" onClick={toggleSaved} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[pressed=true]:bg-background data-[pressed=true]:text-foreground sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" data-pressed={saved} aria-label="Simpan beasiswa" aria-pressed={saved}>
              <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} className={`size-4 ${saved ? "fill-current" : ""}`} />
            </button>
            <button type="button" onClick={toggleStar} className="flex h-10 w-full items-center justify-center rounded-lg border bg-card text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-square sm:h-full sm:w-auto sm:min-h-10" aria-label="Beri bintang beasiswa" aria-pressed={starred}>
              <HugeiconsIcon icon={StarIcon} strokeWidth={2} className={starred ? "size-4 fill-current text-yellow-500" : "size-4 text-muted-foreground"} />
            </button>
          </div>
        </div>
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
