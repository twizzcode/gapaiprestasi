import { FavouriteIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const programs = [
  {
    name: "OSN Nasional",
    slug: "osn-nasional",
    category: "Sains",
    participant: "Individu",
    organizer: "Puspresnas",
    requirement: "Siswa aktif SD-SMA",
    deadline: "30 Juni 2026",
    status: "Dibuka",
    stars: 128,
  },
  {
    name: "FLS2N",
    slug: "fls2n",
    category: "Seni",
    participant: "Kelompok",
    organizer: "Kemendikdasmen",
    requirement: "Rekomendasi sekolah",
    deadline: "12 Juli 2026",
    status: "Tutup",
    stars: 96,
  },
  {
    name: "Kihajar STEM",
    slug: "kihajar-stem",
    category: "Teknologi",
    participant: "Organisasi",
    organizer: "Pusdatin",
    requirement: "Tim 3 siswa",
    deadline: "24 Juli 2026",
    status: "Extend",
    stars: 74,
  },
]

function getStatusClassName(status: string) {
  if (status === "Dibuka") return "bg-emerald-500/10 text-emerald-600"
  if (status === "Tutup") return "bg-red-500/10 text-red-600"
  return "bg-yellow-500/10 text-yellow-600"
}

export default function Page() {
  return (
    <div className="flex flex-1 flex-col gap-12 px-4 py-12 md:gap-16 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Lomba Bergengsi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Raih Prestasi Lewat Lomba Bergengsi
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan informasi lomba bergengsi tingkat nasional dan internasional.
        </p>
      </section>

      <div className="rounded-xl border bg-card">
        <Table className="table-fixed">
          <TableHeader>
              <TableRow>
                <TableHead className="w-[7.5rem] border-r text-center">Logo</TableHead>
                <TableHead className="w-44 border-r text-center">Nama Program</TableHead>
                <TableHead className="w-28 border-r text-center">Kategori</TableHead>
                <TableHead className="w-28 border-r text-center">Peserta</TableHead>
                <TableHead className="w-36 border-r text-center">Penyelenggara</TableHead>
                <TableHead className="border-r text-center">Persyaratan Khusus</TableHead>
                <TableHead className="w-32 border-r text-center">Deadline</TableHead>
                <TableHead className="w-28 border-r text-center">Status</TableHead>
                <TableHead className="w-24 text-center">Star</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
            {programs.map((program) => {
              const href = `/lomba-bergengsi/${program.slug}`

              return (
                <TableRow key={program.name} className="h-20 align-middle hover:bg-muted/50">
                  <TableCell className="border-r p-0">
                    <Link className="flex h-full justify-center px-3 py-3" href={href}>
                      <div className="h-14 w-20 shrink-0 rounded-lg bg-muted" />
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0 font-medium">
                    <Link className="block h-full px-3 py-3 hover:underline hover:underline-offset-4" href={href}>
                      {program.name}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3" href={href}>
                      {program.category}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3" href={href}>
                      {program.participant}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3" href={href}>
                      {program.organizer}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3" href={href}>
                      {program.requirement}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3" href={href}>
                      {program.deadline}
                    </Link>
                  </TableCell>
                  <TableCell className="border-r p-0">
                    <Link className="block h-full px-3 py-3 text-center" href={href}>
                      <Badge className={getStatusClassName(program.status)} variant="secondary">
                        {program.status}
                      </Badge>
                    </Link>
                  </TableCell>
                  <TableCell className="p-0">
                    <Link className="flex h-full items-center justify-center gap-2 px-3 py-3 text-sm font-medium" href={href}>
                      <HugeiconsIcon icon={FavouriteIcon} strokeWidth={2} className="size-4 text-yellow-500" />
                      {program.stars}
                    </Link>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
