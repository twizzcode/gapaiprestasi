import Link from "next/link"
import { db } from "@/db"
import { prestigiousCompetition } from "@/db/schema"
import { desc } from "drizzle-orm"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function AdminPrestigiousPage() {
  const competitions = await db.select().from(prestigiousCompetition).orderBy(desc(prestigiousCompetition.createdAt))

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Kelola Lomba Bergengsi</h1>
          <p className="mt-2 text-muted-foreground">
            Daftar lomba bergengsi tingkat nasional dan internasional
          </p>
        </div>
        <Link
          href="/lomba-bergengsi/tambah"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Tambah Lomba
        </Link>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Organizer</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Status Lomba</TableHead>
              <TableHead>Stars</TableHead>
              <TableHead>Publish</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {competitions.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  Belum ada lomba bergengsi
                </TableCell>
              </TableRow>
            )}
            {competitions.map((comp) => (
              <TableRow key={comp.id}>
                <TableCell className="font-medium">{comp.name}</TableCell>
                <TableCell>{comp.category}</TableCell>
                <TableCell>{comp.organizer}</TableCell>
                <TableCell>{comp.deadline}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{comp.status}</Badge>
                </TableCell>
                <TableCell>{comp.stars}</TableCell>
                <TableCell>
                  <Badge variant={comp.isPublished ? "default" : "secondary"}>
                    {comp.isPublished ? "Published" : "Draft"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/lomba-bergengsi/${comp.id}/edit`}
                    className="text-sm text-primary hover:underline"
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
