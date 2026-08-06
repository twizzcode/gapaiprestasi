"use client"

import {
  Bookmark02Icon,
  Calendar02Icon,
  FavouriteIcon,
  Location01Icon,
  MoneyBag02Icon,
  UserGroupIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { formatCompetitionDate } from "@/lib/competition/utils"

const monthNumbers = new Map([
  ["januari", 0],
  ["februari", 1],
  ["maret", 2],
  ["april", 3],
  ["mei", 4],
  ["juni", 5],
  ["juli", 6],
  ["agustus", 7],
  ["september", 8],
  ["oktober", 9],
  ["november", 10],
  ["desember", 11],
])

export type CompetitionCardData = {
  name: string
  slug?: string
  image?: string
  posterUrls?: string[]
  type: string
  organizer: string
  organizerImage?: string
  participant: string
  fee: string
  location: string
  deadline: string
  likes: number
  views: string
  description?: string
  guideUrl?: string
  organizerAddress?: string
  organizerDescription?: string
  organizerInstagram?: string
  organizerTiktok?: string
  organizerWebsite?: string
  organizerWhatsapp?: string
  registrationWaves?: Array<{ start: string; end: string; fees: Record<string, string> }>
}

function parseDeadline(value: string) {
  const isoMatch = value.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))

  const match = value.toLowerCase().match(/(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/)
  if (!match) return undefined

  return Date.UTC(Number(match[3]), monthNumbers.get(match[2]) ?? 0, Number(match[1]))
}

function competitionDeadline(competition: CompetitionCardData) {
  const lastWaveEnd = competition.registrationWaves?.at(-1)?.end
  return lastWaveEnd ? formatCompetitionDate(lastWaveEnd) : competition.deadline
}

function deadlineLabel(value: string) {
  const deadline = parseDeadline(value)
  if (!deadline) return null

  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const days = Math.ceil((deadline - todayTimestamp) / 86_400_000)

  if (days < 0) return "Lewat"
  if (days === 0) return "H-0"
  return `H-${days}`
}

export function LikeButton({
  liked = false,
  onClick,
  size = "sm",
}: {
  liked?: boolean
  onClick?: () => void
  size?: "sm" | "md"
}) {
  return (
    <Button
      aria-pressed={liked}
      className={`${size === "sm" ? "size-8" : "size-9"} p-0 data-[pressed=true]:bg-background data-[pressed=true]:text-foreground`}
      data-pressed={liked}
      onClick={onClick}
      type="button"
      variant="outline"
    >
      <HugeiconsIcon icon={FavouriteIcon} className={`size-4 ${liked ? "fill-current" : ""}`} />
    </Button>
  )
}

export function SaveButton({
  saved = false,
  onClick,
  size = "sm",
}: {
  saved?: boolean
  onClick?: () => void
  size?: "sm" | "md"
}) {
  return (
    <button
      aria-pressed={saved}
      className={`${size === "sm" ? "size-8" : "size-9"} flex shrink-0 items-center justify-center rounded-lg border transition-colors ${saved ? "border-primary bg-primary text-primary-foreground hover:bg-primary/80" : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"}`}
      onClick={onClick}
      type="button"
    >
      <HugeiconsIcon icon={Bookmark02Icon} className="size-4" />
    </button>
  )
}

export function StatsBadge({
  competition,
}: {
  competition: CompetitionCardData
}) {
  return (
    <Badge
      className="gap-2 bg-background/80 backdrop-blur-sm"
      variant="secondary"
    >
      <span className="flex items-center gap-1">
        <HugeiconsIcon icon={FavouriteIcon} className="size-3" />
        {competition.likes}
      </span>
      <span className="flex items-center gap-1">
        <HugeiconsIcon icon={ViewIcon} className="size-3" />
        {competition.views}
      </span>
    </Badge>
  )
}

export function CompetitionImage({
  name,
  image,
  cover = false,
}: {
  name: string
  image?: string
  cover?: boolean
}) {
  if (!image) return <div className="size-full bg-muted" />

  if (cover) {
    return (
      <Image
        alt={name}
        className="object-cover"
        fill
        src={image}
        unoptimized
      />
    )
  }

  return (
    <Image
      alt={name}
      className="w-full rounded-lg object-contain"
      height={1350}
      src={image}
      unoptimized={image.startsWith("blob:")}
      width={1080}
    />
  )
}

export function CompetitionInfo({
  competition,
  iconSize = "size-3.5",
}: {
  competition: CompetitionCardData
  iconSize?: string
}) {
  const items = [
    [UserGroupIcon, competition.participant],
    [MoneyBag02Icon, competition.fee],
    [Location01Icon, competition.location],
    [Calendar02Icon, competitionDeadline(competition)],
  ] as const

  return (
    <div className="space-y-2 text-muted-foreground">
      {items.map(([icon, text]) => (
        <div className="flex items-start gap-2" key={text}>
          <HugeiconsIcon
            icon={icon}
            className={`mt-0.5 ${iconSize} shrink-0`}
          />
          <span>{text}</span>
        </div>
      ))}
    </div>
  )
}

export function Organizer({
  organizer,
  image,
  logoSize = "size-6",
}: {
  organizer: string
  image?: string
  logoSize?: string
}) {
  return (
    <div className="flex items-center gap-2">
      <div className={`relative ${logoSize} shrink-0 overflow-hidden`}>
        {image && (
          <Image
            alt={organizer}
            className="object-contain"
            fill
            src={image}
            unoptimized
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] text-muted-foreground">
          Diselenggarakan oleh
        </p>
        <p className="truncate text-xs font-medium">{organizer}</p>
      </div>
    </div>
  )
}

export function CompetitionCard({
  competition,
  dialog,
  liked,
  onLike,
  onOpenChange,
  onView,
  detailBasePath = "/lomba",
  open,
}: {
  competition: CompetitionCardData
  detailBasePath?: string
  dialog?: React.ReactNode
  liked?: boolean
  onLike?: () => void
  onOpenChange?: (open: boolean) => void
  onView?: () => void
  open?: boolean
}) {
  const detailHref = competition.slug ? `${detailBasePath}/${competition.slug}` : "#"
  const deadline = deadlineLabel(competitionDeadline(competition))
  const image = (
    <>
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <CompetitionImage
          cover
          image={competition.image}
          name={competition.name}
        />
        {deadline && (
          <Badge className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm" variant="secondary">
            {deadline}
          </Badge>
        )}
        <div className="absolute right-2 bottom-2">
          <StatsBadge competition={competition} />
        </div>
      </div>
      <Badge className="absolute top-2 left-2 text-xs" variant="secondary">
        {competition.type}
      </Badge>
    </>
  )

  const openDetail = () => {
    onView?.()
    if (dialog && detailHref !== "#") window.history.pushState(null, "", detailHref)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && dialog && window.location.pathname === detailHref) window.history.replaceState(null, "", detailBasePath)
    onOpenChange?.(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Card className="flex flex-col gap-0 overflow-hidden py-0">
        {dialog ? (
          <DialogTrigger className="relative block text-left" onClick={openDetail}>{image}</DialogTrigger>
        ) : (
          <Link className="relative block text-left" href={detailHref} onClick={onView}>{image}</Link>
        )}

        <CardContent className="flex flex-1 flex-col p-4">
          <div className="flex flex-1 flex-col gap-3">
            <div className="space-y-2">
              {dialog ? (
                <DialogTrigger className="block text-left text-sm leading-tight font-semibold hover:underline" onClick={openDetail}>
                  {competition.name}
                </DialogTrigger>
              ) : (
                <Link
                  className="block text-sm leading-tight font-semibold hover:underline"
                  href={detailHref}
                >
                  {competition.name}
                </Link>
              )}
              <div className="text-xs">
                <CompetitionInfo competition={competition} />
              </div>
              <div className="border-t pt-2">
                <Organizer
                  image={competition.organizerImage}
                  logoSize="size-8"
                  organizer={competition.organizer}
                />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {dialog ? (
              <DialogTrigger
                className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80"
                onClick={openDetail}
              >
                Lihat Selengkapnya
              </DialogTrigger>
            ) : (
              <Link
                className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80"
                href={detailHref}
                onClick={onView}
              >
                Lihat Selengkapnya
              </Link>
            )}
            <LikeButton liked={liked} onClick={onLike} />
          </div>
        </CardContent>

        {dialog}
      </Card>
    </Dialog>
  )
}
