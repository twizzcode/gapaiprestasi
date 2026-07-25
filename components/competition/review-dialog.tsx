"use client"

import {
  BookOpen02Icon,
  Bookmark02Icon,
  Calendar02Icon,
  CopyCheckIcon,
  CopyIcon,
  Facebook01Icon,
  Call02Icon,
  FavouriteIcon,
  Globe02Icon,
  InstagramIcon,
  Location01Icon,
  Location06Icon,
  MoneyBag02Icon,
  Share01Icon,
  TelegramIcon,
  TiktokIcon,
  UserGroupIcon,
  ViewIcon,
  WhatsappIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useState } from "react"
import { createPortal } from "react-dom"

import { CompetitionImage, LikeButton, Organizer } from "@/components/competition/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DialogContent, DialogFooter } from "@/components/ui/dialog"
import { competitionSocialUrl, formatCompetitionDate, formatCompetitionPrice } from "@/lib/competition/utils"

type CompetitionReviewDialogData = {
  name: string
  slug?: string
  type: string
  posterUrl?: string | null
  posterUrls?: string[] | null
  logoUrl?: string | null
  organizer: string
  description: string
  participant: string
  fee: string
  location: string
  deadline: string
  registrationUrl?: string | null
  guideUrl?: string | null
  organizerAddress?: string | null
  organizerDescription?: string | null
  organizerInstagram?: string | null
  organizerTiktok?: string | null
  organizerWebsite?: string | null
  organizerWhatsapp?: string | null
  registrationWaves?: Array<{ start: string; end: string; fees: Record<string, string> }> | null
  likes: number
  views: number | string
}

export function CompetitionReviewDialog({ competition, liked, onLike, onSave, saved }: { competition: CompetitionReviewDialogData; liked?: boolean; onLike?: () => void; onSave?: () => void; saved?: boolean }) {
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const posterUrls = competition.posterUrls?.length ? competition.posterUrls : competition.posterUrl ? [competition.posterUrl] : []
  const contacts = [
    [InstagramIcon, "Instagram", competitionSocialUrl(competition.organizerInstagram, "instagram.com")],
    [Globe02Icon, "Website", competitionSocialUrl(competition.organizerWebsite)],
    [TiktokIcon, "TikTok", competitionSocialUrl(competition.organizerTiktok, "www.tiktok.com/@")],
    [Call02Icon, "WhatsApp", competition.organizerWhatsapp ? `https://wa.me/${competition.organizerWhatsapp.replace(/^0/, "62")}` : undefined],
  ] as const
  const waveCount = competition.registrationWaves?.length ?? 0
  const categoryCount = competition.registrationWaves?.[0] ? Object.keys(competition.registrationWaves[0].fees).length : 0
  const dateRows = competition.registrationWaves?.map((wave, index) => waveCount === 1 ? `${formatCompetitionDate(wave.start)} - ${formatCompetitionDate(wave.end)}` : `Gelombang ${index + 1}: ${formatCompetitionDate(wave.start)} - ${formatCompetitionDate(wave.end)}`) ?? [competition.deadline]
  const feeRows = competition.registrationWaves?.flatMap((wave, index) => {
    const entries = Object.entries(wave.fees)
    if (waveCount === 1) return entries.map(([category, price]) => `${category}: ${formatCompetitionPrice(price)}`)
    if (categoryCount === 1) return [`Gelombang ${index + 1}: ${formatCompetitionPrice(entries[0]?.[1] ?? "0")}`]
    return [`Gelombang ${index + 1}`, ...entries.map(([category, price]) => `${category}: ${formatCompetitionPrice(price)}`)]
  }) ?? [competition.fee]
  const shareUrl = typeof window === "undefined" ? "" : `${window.location.origin}/lomba/${competition.slug ?? ""}`
  const viewText = typeof competition.views === "number" ? `${competition.views}x` : competition.views
  const encodedShareUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(competition.name)
  const shareItems = [
    [Facebook01Icon, "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`],
    [TelegramIcon, "Telegram", `https://t.me/share/url?url=${encodedShareUrl}&text=${encodedTitle}`],
    [WhatsappIcon, "WhatsApp", `https://wa.me/?text=${encodedTitle}%20${encodedShareUrl}`],
    [NewTwitterIcon, "X / Twitter", `https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${encodedTitle}`],
  ] as const
  const copyShareUrl = async () => {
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
    <DialogContent className="max-h-[85vh] overflow-y-auto p-0 sm:max-w-[95vw] md:max-w-[1200px] md:overflow-hidden" showCloseButton>
      <div className="flex flex-col gap-4 p-4 md:h-[calc(85vh-4.5rem)] md:flex-row">
        <Card className="w-full overflow-hidden border-0 py-0 shadow-none md:h-full md:w-2/5 md:border md:shadow">
          <div className="grid h-full gap-4 overflow-y-auto md:p-4">
            {posterUrls.length > 0 ? posterUrls.map((url) => (
              <CompetitionImage image={url} key={url} name={competition.name} />
            )) : <CompetitionImage name={competition.name} />}
          </div>
        </Card>

        <div className="flex w-full flex-col overflow-hidden md:h-full md:w-3/5 md:rounded-xl md:border md:shadow">
          <div className="flex-1 space-y-4 overflow-y-visible md:overflow-y-auto md:p-4">
            <div className="space-y-2">
              <h3 className="text-xl leading-tight font-semibold">{competition.name}</h3>
              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">{competition.type}</Badge>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5"><HugeiconsIcon icon={FavouriteIcon} className="size-4" />{competition.likes}</span>
                  <span className="flex items-center gap-1.5"><HugeiconsIcon icon={ViewIcon} className="size-4" />{viewText}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2"><HugeiconsIcon icon={UserGroupIcon} className="mt-0.5 size-4 shrink-0" /><span>{competition.participant}</span></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={MoneyBag02Icon} className="mt-0.5 size-4 shrink-0" /><div className="grid gap-1">{feeRows.map((row) => <span key={row}>{row}</span>)}</div></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0" /><span>{competition.location}</span></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={Calendar02Icon} className="mt-0.5 size-4 shrink-0" /><div className="grid gap-1">{dateRows.map((row) => <span key={row}>{row}</span>)}</div></div>
            </div>
            <div className="border-t pt-4"><Organizer image={competition.logoUrl ?? undefined} logoSize="size-10" organizer={competition.organizer} /></div>
            <div className="flex gap-2 border-t pt-4">
              {competition.guideUrl && <a className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" href={competition.guideUrl} rel="noreferrer" target="_blank"><HugeiconsIcon icon={BookOpen02Icon} className="size-4" />Buku Panduan</a>}
              <Button aria-pressed={saved} aria-label="Simpan lomba" className="aspect-square h-10 p-0 data-[pressed=true]:bg-background data-[pressed=true]:text-foreground" data-pressed={saved} onClick={onSave} type="button" variant="outline"><HugeiconsIcon icon={Bookmark02Icon} className={`size-4 ${saved ? "fill-current" : ""}`} /></Button>
              <Button aria-label="Bagikan lomba" className="aspect-square h-10 p-0" onClick={() => {
                setCopied(false)
                setShareOpen(true)
              }} type="button" variant="outline"><HugeiconsIcon icon={Share01Icon} className="size-4" /></Button>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{competition.description}</p>
            <div className="rounded-xl border bg-background p-4 text-center">
              <div className="mx-auto mb-3 size-16 overflow-hidden">
                {competition.logoUrl && <Image src={competition.logoUrl} alt={competition.organizer} width={64} height={64} className="size-full object-contain" />}
              </div>
              <h4 className="font-semibold">{competition.organizer}</h4>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{competition.organizerDescription}</p>
              {competition.organizerAddress && <div className="mt-3 flex items-start justify-center gap-2 text-sm text-muted-foreground"><HugeiconsIcon icon={Location06Icon} className="mt-0.5 size-4 shrink-0" /><span>{competition.organizerAddress}</span></div>}
              {contacts.some(([, , href]) => href) && <div className="mt-4 flex justify-center gap-2">{contacts.map(([icon, label, href]) => href && <a aria-label={label} className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" href={href} key={label} rel="noreferrer" target="_blank"><HugeiconsIcon icon={icon} className="size-4" /></a>)}</div>}
            </div>
          </div>

          <div className="hidden gap-2 border-t p-4 md:flex">
            <a className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" href={competition.registrationUrl ?? "#"} rel="noreferrer" target={competition.registrationUrl ? "_blank" : undefined}>Daftar Sekarang</a>
            <LikeButton liked={liked} onClick={onLike} size="md" />
          </div>
        </div>
      </div>

      {shareOpen && createPortal(
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl bg-background p-5 shadow-lg ring-1 ring-foreground/10">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-base font-semibold">Bagikan</h4>
              <Button aria-label="Tutup bagikan" className="size-8 p-0" onClick={() => setShareOpen(false)} type="button" variant="ghost">×</Button>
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
            <p className="mt-6 text-center text-sm text-muted-foreground">Atau salin tautan</p>
            <button className="mt-3 flex h-10 w-full items-center justify-between gap-3 rounded-lg bg-muted px-3 text-sm" onClick={copyShareUrl} type="button">
              <span className="truncate">{shareUrl}</span>
              <HugeiconsIcon icon={copied ? CopyCheckIcon : CopyIcon} className="size-4 shrink-0" />
            </button>

          </div>
        </div>,
        document.body
      )}

      <DialogFooter className="sticky bottom-0 mx-0 mb-0 flex-row gap-2 border-t bg-background p-4 md:hidden">
        <a className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" href={competition.registrationUrl ?? "#"} rel="noreferrer" target={competition.registrationUrl ? "_blank" : undefined}>Daftar Sekarang</a>
        <LikeButton liked={liked} onClick={onLike} size="md" />
      </DialogFooter>
    </DialogContent>
  )
}
