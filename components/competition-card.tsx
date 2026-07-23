"use client"

import { Calendar02Icon, FavouriteIcon, Location01Icon, MoneyBag02Icon, UserGroupIcon, ViewIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"

export type CompetitionCardData = {
  name: string
  slug?: string
  image?: string
  type: string
  organizer: string
  organizerImage?: string
  participant: string
  fee: string
  location: string
  deadline: string
  likes: number
  views: string
}

const imageSrc = "/tes.webp"

export function LikeButton({ size = "sm" }: { size?: "sm" | "md" }) {
  return (
    <button
      className={
        size === "sm"
          ? "flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          : "flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      }
      type="button"
    >
      <HugeiconsIcon icon={FavouriteIcon} className="size-4" />
    </button>
  )
}

export function StatsBadge({ competition }: { competition: CompetitionCardData }) {
  return (
    <Badge className="gap-2 bg-background/80 backdrop-blur-sm" variant="secondary">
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

export function CompetitionImage({ name, image = imageSrc, cover = false }: { name: string; image?: string; cover?: boolean }) {
  if (cover) {
    return <Image alt={name} className="object-cover" fill src={image} unoptimized={image.startsWith("blob:")} />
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

export function CompetitionInfo({ competition, iconSize = "size-3.5" }: { competition: CompetitionCardData; iconSize?: string }) {
  const items = [
    [UserGroupIcon, competition.participant],
    [MoneyBag02Icon, competition.fee],
    [Location01Icon, competition.location],
    [Calendar02Icon, competition.deadline],
  ] as const

  return (
    <div className="space-y-2 text-muted-foreground">
      {items.map(([icon, text]) => (
        <div className="flex items-start gap-2" key={text}>
          <HugeiconsIcon icon={icon} className={`mt-0.5 ${iconSize} shrink-0`} />
          <span>{text}</span>
        </div>
      ))}
    </div>
  )
}

export function Organizer({ organizer, image }: { organizer: string; image?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative size-6 shrink-0 overflow-hidden rounded-full bg-muted">
        {image && <Image alt={organizer} className="object-cover" fill src={image} unoptimized={image.startsWith("blob:")} />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] text-muted-foreground">Diselenggarakan oleh</p>
        <p className="truncate text-xs font-medium">{organizer}</p>
      </div>
    </div>
  )
}

export function CompetitionCard({ competition, dialog }: { competition: CompetitionCardData; dialog?: React.ReactNode }) {
  return (
    <Dialog>
      <Card className="flex flex-col overflow-hidden py-0">
        <DialogTrigger className="relative block text-left">
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            <CompetitionImage cover image={competition.image} name={competition.name} />
          </div>
          <Badge className="absolute left-2 top-2 text-xs" variant="secondary">
            {competition.type}
          </Badge>
          <div className="absolute right-2 top-2">
            <StatsBadge competition={competition} />
          </div>
        </DialogTrigger>

        <CardContent className="flex flex-1 flex-col p-4">
          <div className="flex flex-1 flex-col gap-3">
            <div className="space-y-2">
              <Link className="block text-sm font-semibold leading-tight hover:underline" href={competition.slug ? `/lomba/${competition.slug}` : "#"}>
                {competition.name}
              </Link>
              <div className="text-xs">
                <CompetitionInfo competition={competition} />
              </div>
              <div className="border-t pt-2">
                <Organizer image={competition.organizerImage} organizer={competition.organizer} />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <DialogTrigger className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80">
              Lihat Selengkapnya
            </DialogTrigger>
            <LikeButton />
          </div>
        </CardContent>

        {dialog}
      </Card>
    </Dialog>
  )
}
