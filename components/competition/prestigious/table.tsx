import { StarIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import type { ReactNode } from "react"

import { CompetitionLogo } from "@/components/competition/logo"
import { PrestigiousStarButton } from "@/components/competition/prestigious/star-button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { programStatusClassNames, programStatusLabels } from "@/lib/competition/detail/status"
import type { ProgramStatus } from "@/lib/competition/detail/types"

export type PrestigiousTableRow = {
  id: string
  slug: string
  name: string
  category: string
  participant: string
  organizer: string
  requirement: string
  deadline: string
  status: ProgramStatus
  stars: number
  logoUrl?: string | null
}

type Props = {
  rows: PrestigiousTableRow[]
  emptyText: string
  action?: (row: PrestigiousTableRow) => ReactNode
  linked?: boolean
  interactiveStars?: boolean
}

function LinkedCell({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <TableCell className={`border-r p-0 ${className}`}>
      <Link className="block h-full px-3 py-3" href={href}>
        <span className="line-clamp-4 whitespace-normal break-words leading-5">{children}</span>
      </Link>
    </TableCell>
  )
}

function PlainCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <TableCell className={`border-r px-3 py-3 ${className}`}><span className="line-clamp-4 whitespace-normal break-words leading-5">{children}</span></TableCell>
}

export function PrestigiousCompetitionTable({ rows, emptyText, action, linked = false, interactiveStars = false }: Props) {
  const colSpan = action ? 9 : 8

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table className="min-w-[64rem] table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-24 border-r text-center">Logo</TableHead>
            <TableHead className="w-60 border-r text-center">Nama Program</TableHead>
            <TableHead className="w-36 border-r text-center">Kategori</TableHead>
            <TableHead className="w-20 border-r text-center">Peserta</TableHead>
            <TableHead className="w-52 border-r text-center">Penyelenggara</TableHead>
            <TableHead className="w-24 border-r text-center">Deadline</TableHead>
            <TableHead className="w-24 border-r text-center">Status</TableHead>
            <TableHead className={action ? "w-20 border-r text-center" : "w-20 text-center"}>Star</TableHead>
            {action && <TableHead className="w-24 text-center">Aksi</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={colSpan} className="text-center text-muted-foreground">
                {emptyText}
              </TableCell>
            </TableRow>
          )}
          {rows.map((row) => {
            const href = `/lomba-bergengsi/${row.slug}`
            const cells = [
              { text: row.category, className: "" },
              { text: row.participant, className: "text-center" },
              { text: row.organizer, className: "" },
              { text: row.deadline, className: "text-center" },
            ]

            return (
              <TableRow key={row.id} className="align-top hover:bg-muted/50">
                <TableCell className="border-r p-0">
                  {linked ? (
                    <Link className="flex h-full justify-center px-3 py-3" href={href}>
                      <CompetitionLogo src={row.logoUrl} name={row.name} />
                    </Link>
                  ) : (
                    <div className="flex h-full justify-center px-3 py-3">
                      <CompetitionLogo src={row.logoUrl} name={row.name} />
                    </div>
                  )}
                </TableCell>
                <LinkedCell href={href} className="font-medium">{row.name}</LinkedCell>
                {cells.map((cell, index) => linked ? <LinkedCell key={index} href={href} className={cell.className}>{cell.text}</LinkedCell> : <PlainCell key={index} className={cell.className}>{cell.text}</PlainCell>)}
                <TableCell className="border-r p-0">
                  {linked ? (
                    <Link className="block h-full px-3 py-3 text-center" href={href}>
                      <Badge className={programStatusClassNames[row.status]} variant="secondary">{programStatusLabels[row.status]}</Badge>
                    </Link>
                  ) : (
                    <div className="px-3 py-3 text-center">
                      <Badge className={programStatusClassNames[row.status]} variant="secondary">{programStatusLabels[row.status]}</Badge>
                    </div>
                  )}
                </TableCell>
                <TableCell className={action ? "border-r p-0" : "p-0"}>
                  {interactiveStars ? (
                    <PrestigiousStarButton slug={row.slug} stars={row.stars} />
                  ) : (
                    <div className="flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium">
                      <HugeiconsIcon icon={StarIcon} strokeWidth={2} className="size-4 text-yellow-500" />
                      {row.stars}
                    </div>
                  )}
                </TableCell>
                {action && <TableCell className="px-3 py-3">{action(row)}</TableCell>}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
