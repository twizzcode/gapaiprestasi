import { eq, ilike, or } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { db } from "@/db"
import { user } from "@/db/schema"
import { getSession } from "@/lib/auth-utils"

const roles = ["developer", "admin", "user"] as const

type Role = (typeof roles)[number]
type Member = typeof user.$inferSelect

function isRole(value: string): value is Role {
  return roles.includes(value as Role)
}

async function updateRole(formData: FormData) {
  "use server"

  const session = await getSession()
  const currentUser = session?.user as { role?: string } | undefined
  if (currentUser?.role !== "developer") return

  const id = String(formData.get("id") ?? "")
  const role = String(formData.get("role") ?? "")
  if (!id || !isRole(role)) return

  await db.update(user).set({ role, updatedAt: new Date() }).where(eq(user.id, id))
  revalidatePath("/admin/anggota")
}

function RoleDropdown({ member, canEdit }: { member: Member; canEdit: boolean }) {
  if (!canEdit) return <span className="text-sm text-muted-foreground">Lihat saja</span>

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button type="button" variant="outline" size="sm" />}>{member.role}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {roles.map((role) => (
          <form action={updateRole} key={role}>
            <input type="hidden" name="id" value={member.id} />
            <input type="hidden" name="role" value={role} />
            <DropdownMenuItem render={<button type="submit" className="w-full" />}>{role}</DropdownMenuItem>
          </form>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MemberRows({ members, emptyText, canEdit }: { members: Member[]; emptyText: string; canEdit: boolean }) {
  return (
    <TableBody>
      {members.length === 0 && (
        <TableRow>
          <TableCell colSpan={3} className="text-center text-muted-foreground">
            {emptyText}
          </TableCell>
        </TableRow>
      )}
      {members.map((member) => {
        const fallback = member.name.slice(0, 2).toUpperCase()

        return (
          <TableRow key={member.id}>
            <TableCell>
              <div className="flex items-center gap-2 text-left text-sm">
                <Avatar>
                  <AvatarImage src={member.image ?? undefined} alt={member.name} />
                  <AvatarFallback>{fallback}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 leading-tight">
                  <span className="truncate font-medium">{member.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{member.email}</span>
                </div>
              </div>
            </TableCell>
            <TableCell><Badge variant={member.role === "user" ? "secondary" : "default"}>{member.role}</Badge></TableCell>
            <TableCell className="text-right"><RoleDropdown member={member} canEdit={canEdit} /></TableCell>
          </TableRow>
        )
      })}
    </TableBody>
  )
}

export default async function AdminMembersPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const params = await searchParams
  const query = String(Array.isArray(params.q) ? params.q[0] : params.q ?? "").trim()
  const session = await getSession()
  const currentUser = session?.user as { role?: string } | undefined
  const canEdit = currentUser?.role === "developer"
  const managers = await db.select().from(user).where(or(eq(user.role, "developer"), eq(user.role, "admin"))).orderBy(user.createdAt)
  const searchMembers = query ? await db.select().from(user).where(or(ilike(user.email, `%${query}%`), ilike(user.name, `%${query}%`))).orderBy(user.createdAt) : []

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Developer & Admin</h2>
          <p className="text-sm text-muted-foreground">Akun dengan akses admin panel</p>
        </div>
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Anggota</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">{canEdit ? "Ubah Role" : "Akses"}</TableHead>
              </TableRow>
            </TableHeader>
            <MemberRows members={managers} emptyText="Belum ada developer atau admin" canEdit={canEdit} />
          </Table>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Cari Anggota</h2>
          <p className="text-sm text-muted-foreground">Cari berdasarkan email untuk mengubah role</p>
        </div>
        <form className="flex max-w-md gap-2" action="/admin/anggota">
          <Input name="q" defaultValue={query} placeholder="Email atau username" type="search" />
          <Button type="submit">Cari</Button>
        </form>
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Anggota</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">{canEdit ? "Jadikan" : "Akses"}</TableHead>
              </TableRow>
            </TableHeader>
            <MemberRows members={searchMembers} emptyText={query ? "Anggota tidak ditemukan" : "Cari email anggota dulu"} canEdit={canEdit} />
          </Table>
        </div>
      </section>
    </div>
  )
}
