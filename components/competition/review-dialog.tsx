"use client"

import {
  AlertDiamondIcon,
  Book03Icon,
  Bookmark02Icon,
  Calendar02Icon,
  CopyCheckIcon,
  CopyIcon,
  Facebook01Icon,
  Fire02Icon,
  Call02Icon,
  FavouriteIcon,
  Globe02Icon,
  InstagramIcon,
  Location01Icon,
  Location06Icon,
  MoneyBag02Icon,
  SentIcon,
  TelegramIcon,
  TiktokIcon,
  UserGroupIcon,
  ViewIcon,
  WhatsappIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import { CompetitionImage, LikeButton, Organizer } from "@/components/competition/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogFooter } from "@/components/ui/dialog"
import { competitionSocialUrl, formatCompetitionDate, formatCompetitionPrice } from "@/lib/competition/utils"

type CompetitionReviewDialogData = {
  name: string
  slug?: string
  type: string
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

export function CompetitionReviewDialog({ competition, detailBasePath = "/lomba", kind = "lomba", liked, onLike, onSave, saved }: { competition: CompetitionReviewDialogData; detailBasePath?: string; kind?: string; liked?: boolean; onLike?: () => void; onSave?: () => void; saved?: boolean }) {
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [activePoster, setActivePoster] = useState(0)
  const [origin, setOrigin] = useState("")
  const posterUrls = competition.posterUrls ?? []
  const activePosterUrl = posterUrls[activePoster] ?? posterUrls[0]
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
  const shareUrl = origin ? `${origin}${detailBasePath}/${competition.slug ?? ""}` : ""
  const reportText = `Halo Admin Gapai Prestasi, saya ingin melaporkan masalah pada informasi lomba berikut:\n\nNama lomba: ${competition.name}\nLink lomba: ${shareUrl}\nMasalah yang ditemukan: [Jelaskan masalah, misalnya link tidak bisa dibuka, jadwal tidak sesuai, dokumen tidak tersedia, atau informasi kurang tepat]\n\nDetail tambahan:\n[Tuliskan penjelasan lebih lengkap jika diperlukan]\n\nMohon bantuannya untuk diperiksa dan diperbaiki. Terima kasih.`
  const reportUrl = `https://wa.me/628815897488?text=${encodeURIComponent(reportText)}`
  const viewText = typeof competition.views === "number" ? `${competition.views}x` : competition.views
  const encodedShareUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(competition.name)
  const shareItems = [
    [Facebook01Icon, "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`],
    [TelegramIcon, "Telegram", `https://t.me/share/url?url=${encodedShareUrl}&text=${encodedTitle}`],
    [WhatsappIcon, "WhatsApp", `https://wa.me/?text=${encodedTitle}%20${encodedShareUrl}`],
    [NewTwitterIcon, "X / Twitter", `https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${encodedTitle}`],
  ] as const
  useEffect(() => {
    queueMicrotask(() => setOrigin(window.location.origin))
  }, [])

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
        <div className="w-full md:h-full md:w-2/5">
          <div className="grid gap-3 md:h-full md:grid-rows-[minmax(0,1fr)_auto]">
            <button className="relative block aspect-[4/5] w-full min-h-0 overflow-hidden rounded-xl bg-muted md:aspect-auto" disabled={!activePosterUrl} type="button" onClick={() => {
              setImageLoading(true)
              setImageOpen(true)
            }}>
              {activePosterUrl ? <Image src={activePosterUrl} alt={competition.name} fill priority sizes="(min-width: 768px) 40vw, 95vw" unoptimized={activePosterUrl.startsWith("blob:")} className="object-contain" /> : <CompetitionImage name={competition.name} />}
            </button>
            <div className="grid grid-cols-5 gap-3">
              {Array.from({ length: 5 }, (_, index) => {
                const url = posterUrls[index]

                return url ? (
                  <button key={url} aria-label={`Lihat poster ${index + 1}`} className={`relative aspect-square overflow-hidden rounded-lg bg-muted ${activePoster === index ? "ring-2 ring-primary" : ""}`} type="button" onClick={() => setActivePoster(index)}>
                    <Image src={url} alt={`${competition.name} ${index + 1}`} fill sizes="96px" unoptimized={url.startsWith("blob:")} className="object-cover" />
                  </button>
                ) : <div key={index} className="aspect-square rounded-lg bg-muted" />
              })}
            </div>
          </div>
        </div>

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
              {competition.guideUrl && <a className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/80" href={competition.guideUrl} rel="noreferrer" target="_blank"><HugeiconsIcon icon={Book03Icon} className="size-4" />Buku Panduan</a>}
              <Button aria-pressed={saved} aria-label={`Simpan ${kind}`} className="aspect-square h-10 p-0 data-[pressed=true]:bg-background data-[pressed=true]:text-foreground" data-pressed={saved} onClick={onSave} type="button" variant="outline"><HugeiconsIcon icon={Bookmark02Icon} className={`size-4 ${saved ? "fill-current" : ""}`} /></Button>
              <Button aria-label={`Bagikan ${kind}`} className="aspect-square h-10 p-0" onClick={() => {
                setCopied(false)
                setShareOpen(true)
              }} type="button" variant="outline"><HugeiconsIcon icon={SentIcon} className="size-4" /></Button>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">{competition.description}</p>
            <div className="rounded-xl border bg-background p-4 text-center">
              <div className="mx-auto mb-3 size-16 overflow-hidden">
                {competition.logoUrl && <Image src={competition.logoUrl} alt={competition.organizer} width={64} height={64} unoptimized className="size-full object-contain" />}
              </div>
              <h4 className="font-semibold">{competition.organizer}</h4>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{competition.organizerDescription}</p>
              {competition.organizerAddress && <div className="mt-3 flex items-start justify-center gap-2 text-sm text-muted-foreground"><HugeiconsIcon icon={Location06Icon} className="mt-0.5 size-4 shrink-0" /><span>{competition.organizerAddress}</span></div>}
              {contacts.some(([, , href]) => href) && <div className="mt-4 flex justify-center gap-2">{contacts.map(([icon, label, href]) => href && <a aria-label={label} className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" href={href} key={label} rel="noreferrer" target="_blank"><HugeiconsIcon icon={icon} className="size-4" /></a>)}</div>}
            </div>
          </div>

          <div className="hidden gap-2 border-t p-4 md:flex">
            <a className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/80" href={competition.registrationUrl ?? "#"} rel="noreferrer" target={competition.registrationUrl ? "_blank" : undefined}><HugeiconsIcon icon={Fire02Icon} className="size-4" />Daftar Sekarang</a>
            <Button nativeButton={false} render={<a href={reportUrl} target="_blank" rel="noreferrer" aria-label={`Laporkan ${kind}`} />} className="size-9 p-0" variant="outline"><HugeiconsIcon icon={AlertDiamondIcon} className="size-4" /></Button>
            <LikeButton liked={liked} onClick={onLike} size="md" />
          </div>
        </div>
      </div>

      {imageOpen && activePosterUrl && createPortal(
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4" onClick={() => setImageOpen(false)}>
          <button aria-label="Tutup gambar" className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full bg-background/90 text-2xl leading-none text-foreground" type="button" onClick={() => setImageOpen(false)}>×</button>
          {imageLoading && <div className="absolute inset-0 flex items-center justify-center"><span className="size-8 animate-spin rounded-full border-2 border-white/30 border-t-white" /></div>}
          <div className="relative h-full max-h-[92vh] w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <Image src={activePosterUrl} alt={competition.name} fill sizes="100vw" unoptimized={activePosterUrl.startsWith("blob:")} className="object-contain" onError={() => setImageLoading(false)} onLoad={() => setImageLoading(false)} />
          </div>
        </div>,
        document.body
      )}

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
            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" onClick={copyShareUrl} type="button">
              <HugeiconsIcon icon={copied ? CopyCheckIcon : CopyIcon} className="size-4" />
              {copied ? "Link disalin" : "Salin link"}
            </button>

          </div>
        </div>,
        document.body
      )}

      <DialogFooter className="sticky bottom-0 mx-0 mb-0 flex-row gap-2 border-t bg-background p-4 md:hidden">
        <a className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/80" href={competition.registrationUrl ?? "#"} rel="noreferrer" target={competition.registrationUrl ? "_blank" : undefined}><HugeiconsIcon icon={Fire02Icon} className="size-4" />Daftar Sekarang</a>
        <Button nativeButton={false} render={<a href={reportUrl} target="_blank" rel="noreferrer" aria-label={`Laporkan ${kind}`} />} className="size-9 p-0" variant="outline"><HugeiconsIcon icon={AlertDiamondIcon} className="size-4" /></Button>
        <LikeButton liked={liked} onClick={onLike} size="md" />
      </DialogFooter>
    </DialogContent>
  )
}
