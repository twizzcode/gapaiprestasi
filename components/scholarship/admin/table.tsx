import { StarIcon } from "@hugeicons/core-free-icons"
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
import { institutionLabel, statusClassNames, type Scholarship } from "@/data/scholarships"

export function ScholarshipTable({ scholarships, basePath = "/admin/beasiswa", emptyText = "Belum ada beasiswa", renderStars, renderActions }: { scholarships: Scholarship[]; basePath?: string; emptyText?: string; renderStars?: (scholarship: Scholarship) => React.ReactNode; renderActions?: (scholarship: Scholarship) => React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table className="min-w-[68rem] table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-72 border-r text-center">Beasiswa</TableHead>
            <TableHead className="w-56 border-r text-center">Penyelenggara</TableHead>
            <TableHead className="w-44 border-r text-center">Instansi</TableHead>
            <TableHead className="w-40 border-r text-center">Jenjang</TableHead>
            <TableHead className="w-32 border-r text-center">Deadline</TableHead>
            <TableHead className="w-28 border-r text-center">Status</TableHead>
            <TableHead className="w-24 border-r text-center">Star</TableHead>
            {renderActions && <TableHead className="w-24 text-center">Aksi</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {scholarships.length === 0 && (
            <TableRow>
              <TableCell colSpan={renderActions ? 8 : 7} className="text-center text-muted-foreground">{emptyText}</TableCell>
            </TableRow>
          )}
          {scholarships.map((scholarship) => {
            const href = `${basePath}/${scholarship.slug}`

            return (
              <TableRow key={scholarship.slug} className="align-top">
                <TableCell className="border-r p-0 font-medium whitespace-normal"><Link className="block h-full px-3 py-3" href={href}><span className="line-clamp-2">{scholarship.title}</span></Link></TableCell>
                <TableCell className="border-r p-0 whitespace-normal"><Link className="block h-full px-3 py-3" href={href}><span className="line-clamp-2">{scholarship.organizer}</span></Link></TableCell>
                <TableCell className="border-r p-0 text-center whitespace-normal"><Link className="block h-full px-3 py-3" href={href}><span className="line-clamp-2">{institutionLabel(scholarship.universities)}</span></Link></TableCell>
                <TableCell className="border-r p-0"><Link className="block h-full px-3 py-3" href={href}><span className="flex max-h-11 flex-wrap justify-center gap-1 overflow-hidden">{scholarship.levels.map((level) => <Badge key={level} variant="secondary">{level}</Badge>)}</span></Link></TableCell>
                <TableCell className="border-r p-0 text-center"><Link className="block h-full px-3 py-3" href={href}>{scholarship.deadline}</Link></TableCell>
                <TableCell className="border-r p-0 text-center"><Link className="block h-full px-3 py-3" href={href}><Badge className={statusClassNames[scholarship.status]} variant="secondary">{scholarship.status}</Badge></Link></TableCell>
                <TableCell className="border-r p-0">{renderStars ? renderStars(scholarship) : <Link className="flex h-full items-center justify-center gap-2 px-3 py-3" href={href}><HugeiconsIcon icon={StarIcon} className="size-4 text-yellow-500" />{scholarship.stars}</Link>}</TableCell>
                {renderActions && <TableCell className="p-0"><div className="flex h-full items-center justify-center px-3 py-3">{renderActions(scholarship)}</div></TableCell>}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export const AdminScholarshipTable = ScholarshipTable
