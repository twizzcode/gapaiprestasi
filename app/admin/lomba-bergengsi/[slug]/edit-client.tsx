"use client"

import { ArrowDown01Icon, ArrowRight01Icon, Delete02Icon, DocIcon, File01Icon, FileImageIcon, FolderIcon, Link01Icon, PdfIcon, PencilEdit02Icon, PlusSignIcon, PptIcon, Video01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar"
import { Textarea } from "@/components/ui/textarea"
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineDot, TimelineHeader, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import type { CompetitionDocument, CompetitionProgram, CompetitionYear, TimelineItem as TimelineItemType } from "@/lib/competition/detail/types"
import type { CompetitionTab } from "@/lib/competition/detail/tabs"
import { CompetitionDetailHeader } from "@/components/competition/detail/competition-detail-header"
import { CompetitionDetailTabs } from "@/components/competition/detail/competition-detail-tabs"
import { CompetitionMobileSheet, CompetitionSidebar } from "@/components/competition/detail/competition-sidebar"
import { CompetitionDetailTab, CompetitionSchemesTab, CompetitionSummaryTab } from "@/components/competition/detail/competition-tabs-content"
import { formatDateRange } from "@/components/competition/detail/competition-utils"
import { prestigiousFileDeletePath, prestigiousFilesPath } from "@/lib/competition/prestigious-files"
import { storageKeyFromFileUrl } from "@/lib/storage"

function cloneProgram(program: CompetitionProgram) {
  return structuredClone(program)
}

const yearOptions = Array.from({ length: 11 }, (_, index) => 2020 + index)

function sortNumbers(values: number[]) {
  return [...values].sort((a, b) => a - b)
}

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function cloneYear(year: CompetitionYear, value: number): CompetitionYear {
  return {
    ...structuredClone(year),
    year: value,
    logoUrl: undefined,
    logoStorageKey: undefined,
    documents: [],
    folders: [],
  }
}

function EditShell({ title, editing, formId, isSaving, onEdit, onCancel, children }: { title: string; editing: boolean; formId?: string; isSaving?: boolean; onEdit: () => void; onCancel: () => void; children: React.ReactNode }) {
  if (!editing) {
    return (
      <div className="space-y-3">
        <div className="flex justify-end">
          <Button size="sm" variant="outline" onClick={onEdit}>Edit {title}</Button>
        </div>
        {children}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onCancel}>Batal</Button>
        <Button size="sm" type="submit" form={formId} disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
      </div>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

function parseDate(value?: string) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined
}

function statusFromSchedule(deadline?: string, timeline: CompetitionYear["timeline"] = []) {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadlineTimestamp = parseDate(deadline)
  if (!deadlineTimestamp) return "Belum ada deadline"
  if (todayTimestamp <= deadlineTimestamp) return "Dibuka"

  const lastTimelineTimestamp = Math.max(...timeline.map((item) => parseDate(item.endDate) ?? parseDate(item.startDate) ?? 0))
  return lastTimelineTimestamp && todayTimestamp <= lastTimelineTimestamp ? "Berlangsung" : "Selesai"
}

function DatePickerField({ date, minDate, name, onChange }: { date?: Date; minDate?: Date; name?: string; onChange: (date?: Date) => void }) {
  return (
    <Popover>
      {name && <input type="hidden" name={name} value={date?.toISOString() ?? ""} />}
      <PopoverTrigger className="inline-flex h-8 w-full items-center rounded-lg border border-input bg-transparent px-2.5 py-1 text-left text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        {date ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date) : "Pilih tanggal"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={onChange} disabled={minDate ? { before: minDate } : undefined} />
      </PopoverContent>
    </Popover>
  )
}

function participantLabel(value: string) {
  if (value === "individual") return "Mahasiswa"
  if (value === "team" || value === "organization") return "Umum"
  return value
}

function ParticipantDropdown({ value, name }: { value: string; name?: string }) {
  const [participant, setParticipant] = useState(participantLabel(value))
  const options = ["Mahasiswa", "Umum", "SD", "SMP", "SMA"]

  return (
    <DropdownMenu>
      {name && <input type="hidden" name={name} value={participant} />}
      <DropdownMenuTrigger className="inline-flex h-8 w-full items-center justify-between rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        {participant}
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        {options.map((option) => (
          <DropdownMenuItem key={option} onClick={() => setParticipant(option)}>
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SummaryEditor({ program, year }: { program: CompetitionProgram; year: CompetitionYear }) {
  const [deadline, setDeadline] = useState<Date | undefined>(year.nearestDeadline?.date ? new Date(year.nearestDeadline.date) : undefined)
  const deadlineValue = deadline?.toISOString()

  return (
    <div className="rounded-xl border bg-card px-4 md:px-5">
      <section className="border-b py-5 last:border-b-0">
        <h2 className="text-lg font-semibold tracking-tight">Tentang Program</h2>
        <Textarea name="summary" defaultValue={year.summary} aria-label="Informasi Tentang Program" className="mt-4" />
        <Separator className="my-4" />
        <dl className="grid gap-3 text-sm leading-6 text-muted-foreground">
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Kategori</dt><dd><Input name="category" defaultValue={program.category.join(", ")} /></dd></div>
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Peserta</dt><dd><ParticipantDropdown name="participant" value={year.eligibility.participantFormat} /></dd></div>
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Penyelenggara</dt><dd><Input name="organizer" defaultValue={program.organizer.name} /></dd></div>
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Informasi Tambahan</dt><dd><Input name="requirement" defaultValue={year.eligibility.summary} /></dd></div>
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Deadline</dt><dd><DatePickerField name="deadline" date={deadline} onChange={setDeadline} /></dd></div>
          <div className="grid gap-1 sm:grid-cols-[11rem_1fr]"><dt className="font-medium text-foreground">Status</dt><dd><Badge variant="secondary">{statusFromSchedule(deadlineValue, year.timeline)}</Badge></dd></div>
        </dl>
      </section>
    </div>
  )
}

function detailFieldsFromDescription(description?: string) {
  try {
    const parsed = JSON.parse(description ?? "") as Array<{ title?: string; content?: string }>
    return Array.isArray(parsed) ? parsed.map((field, index) => ({ id: `detail-${index}`, title: field.title ?? "", content: field.content ?? "" })) : []
  } catch {
    return []
  }
}

function DetailEditor({ year }: { year: CompetitionYear }) {
  const [fields, setFields] = useState(() => detailFieldsFromDescription(year.description))

  return (
    <div className="grid gap-4">
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-lg border p-3">
          <Field label="Judul">
            <Input name="detailTitle" defaultValue={field.title} />
          </Field>
          <Field label="Isi">
            <Textarea name="detailContent" defaultValue={field.content} className="min-h-24" />
          </Field>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setFields((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
            Hapus Field
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="w-fit" onClick={() => setFields((current) => [...current, { id: randomId(), title: "", content: "" }])}>
        <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
        Tambah Field
      </Button>
    </div>
  )
}

function SchemesEditor({ year }: { year: CompetitionYear }) {
  const [fields, setFields] = useState(() =>
    year.schemes.map((scheme) => ({ id: scheme.id, title: scheme.shortName, subtitle: scheme.name, content: scheme.description }))
  )

  return (
    <div className="grid gap-4">
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-lg border p-3">
          <Field label="Judul">
            <Input name="schemeTitle" defaultValue={field.title} />
          </Field>
          <Field label="Subtitle">
            <Input name="schemeSubtitle" defaultValue={field.subtitle} />
          </Field>
          <Field label="Isi">
            <Textarea name="schemeContent" defaultValue={field.content} className="min-h-24" />
          </Field>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setFields((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
            Hapus Field
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="w-fit" onClick={() => setFields((current) => [...current, { id: randomId(), title: "", subtitle: "", content: "" }])}>
        <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
        Tambah Field
      </Button>
    </div>
  )
}

function toDate(value?: string) {
  return value ? new Date(value) : undefined
}

function TimelineEditor({ items }: { items: TimelineItemType[] }) {
  const [timeline, setTimeline] = useState(() => items.map((item) => ({ ...item, start: toDate(item.startDate), end: toDate(item.endDate) })))

  function updateDate(index: number, key: "start" | "end", date?: Date) {
    setTimeline((current) => current.map((item, itemIndex) => {
      if (itemIndex !== index) return item

      const next = { ...item, [key]: date }
      if (key === "start" && next.end && date && next.end < date) next.end = date
      if (key === "end" && next.start && date && date < next.start) next.start = date
      return next
    }))
  }

  return (
    <div className="grid gap-3">
      {timeline.map((item, index) => {
        const previousEnd = index > 0 ? timeline[index - 1]?.end ?? timeline[index - 1]?.start : undefined

        return (
          <div key={item.id} className="grid gap-3 rounded-lg border p-3">
            <Field label="Judul"><Input name="timelineTitle" defaultValue={item.title} /></Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Tanggal Mulai"><DatePickerField name="timelineStart" date={item.start} minDate={previousEnd} onChange={(date) => updateDate(index, "start", date)} /></Field>
              <Field label="Tanggal Selesai"><DatePickerField name="timelineEnd" date={item.end} minDate={item.start ?? previousEnd} onChange={(date) => updateDate(index, "end", date)} /></Field>
            </div>
            <Field label="Deskripsi"><Textarea name="timelineDescription" defaultValue={item.description} /></Field>
          </div>
        )
      })}
      <Button type="button" variant="outline" className="w-fit" onClick={() => setTimeline((current) => [...current, { id: randomId(), title: "", description: "", status: "upcoming", start: current.at(-1)?.end ?? current.at(-1)?.start, end: undefined }])}>
        <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
        Tambah Timeline
      </Button>
    </div>
  )
}

function documentIcon(fileType?: string) {
  const type = fileType?.toLowerCase() ?? ""

  if (type.includes("pdf")) return PdfIcon
  if (type.includes("ppt") || type.includes("presentation")) return PptIcon
  if (type.includes("doc") || type.includes("word")) return DocIcon
  if (["image", "jpg", "jpeg", "png", "webp", "gif", "svg"].some((format) => type.includes(format))) return FileImageIcon

  return File01Icon
}

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

function deleteStoredFile(key: string) {
  return fetch(prestigiousFileDeletePath(key), { method: "DELETE" })
}

type EditableDocument = CompetitionDocument & { folder: string; storageKey?: string }

const documentTypeOptions = [
  { value: "PDF", icon: PdfIcon },
  { value: "PPT", icon: PptIcon },
  { value: "DOC", icon: DocIcon },
  { value: "Image", icon: FileImageIcon },
  { value: "Link", icon: Link01Icon },
  { value: "Video", icon: Video01Icon },
]

function DocumentTypeDropdown({ value, onChange, name }: { value: string; onChange: (value: string) => void; name?: string }) {
  const selected = documentTypeOptions.find((option) => option.value === value)
  const Icon = selected?.icon ?? File01Icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className="inline-flex items-center gap-2">
          <HugeiconsIcon icon={Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
          {selected?.value ?? "Pilih Type"}
        </span>
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        {documentTypeOptions.map((option) => (
          <DropdownMenuItem key={option.value} onClick={() => onChange(option.value)}>
            <HugeiconsIcon icon={option.icon} strokeWidth={2} className="size-4 text-muted-foreground" />
            {option.value}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
      {name && <input type="hidden" name={name} value={value} />}
    </DropdownMenu>
  )
}

function AddDocumentDialog({ folder, title, trigger, year, onAdd }: { folder: string; title: string; trigger: React.ReactElement; year: number; onAdd: (document: EditableDocument) => void }) {
  const [open, setOpen] = useState(false)
  const [fileType, setFileType] = useState("")

  function submit(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim()
    const url = String(formData.get("url") ?? "").trim()
    const selectedFileType = String(formData.get("fileType") ?? "").trim()

    if (!name || !url || !selectedFileType) {
      toast.error("Nama, link, dan type wajib diisi")
      return
    }

    onAdd({
      id: randomId(),
      name,
      category: "other",
      year,
      fileType: selectedFileType,
      url,
      sourceName: folder,
      isOfficial: true,
      isVerified: true,
      folder,
    })
    setFileType("")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Masukkan nama, link, dan type dokumen.</DialogDescription>
        </DialogHeader>
        <form action={submit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="document-name">Nama</Label>
            <Input id="document-name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="document-url">Link</Label>
            <Input id="document-url" name="url" type="url" required />
          </div>
          <div className="grid gap-2">
            <Label>Type</Label>
            <DocumentTypeDropdown name="fileType" value={fileType} onChange={setFileType} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Batal</DialogClose>
            <Button type="submit">Tambah</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditDocumentDialog({ item, trigger, onSave }: { item: EditableDocument; trigger: React.ReactElement; onSave: (item: EditableDocument) => void }) {
  const [open, setOpen] = useState(false)
  const [fileType, setFileType] = useState(item.fileType ?? "")

  function submit(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim()
    const url = String(formData.get("url") ?? "").trim()
    const selectedFileType = String(formData.get("fileType") ?? "").trim()

    if (!name || !url || !selectedFileType) {
      toast.error("Nama, link, dan type wajib diisi")
      return
    }

    onSave({ ...item, name, url, fileType: selectedFileType })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit dokumen</DialogTitle>
          <DialogDescription>Ubah nama, link, dan type dokumen.</DialogDescription>
        </DialogHeader>
        <form action={submit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor={`document-name-${item.id}`}>Nama</Label>
            <Input id={`document-name-${item.id}`} name="name" defaultValue={item.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`document-url-${item.id}`}>Link</Label>
            <Input id={`document-url-${item.id}`} name="url" type="url" defaultValue={item.url} required />
          </div>
          <div className="grid gap-2">
            <Label>Type</Label>
            <DocumentTypeDropdown name="fileType" value={fileType} onChange={setFileType} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Batal</DialogClose>
            <Button type="submit">Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DocumentsEditor({ documents, folders: initialFolders, year, action }: { documents: CompetitionDocument[]; folders?: string[]; year: number; action: (folders: string[], items: EditableDocument[]) => void | Promise<void> }) {
  const [folders, setFolders] = useState(() => initialFolders?.length ? initialFolders : Array.from(new Set(documents.map((document) => document.folder).filter(Boolean) as string[])))
  const [items, setItems] = useState<EditableDocument[]>(() => documents.map((document) => ({ ...document, folder: document.folder ?? "" })))
  const [editingFolder, setEditingFolder] = useState<string | null>(null)

  function addFolder(parent?: string) {
    const base = `Folder ${folders.length + 1}`
    const folder = parent ? `${parent}/${base}` : base
    setFolders((current) => [...current, folder])
  }

  function renameFolder(oldPath: string, name: string) {
    const parent = oldPath.split("/").slice(0, -1).join("/")
    const nextPath = parent ? `${parent}/${name}` : name

    setFolders((current) => current.map((folder) => folder === oldPath || folder.startsWith(`${oldPath}/`) ? folder.replace(oldPath, nextPath) : folder))
    setItems((current) => current.map((item) => item.folder === oldPath || item.folder.startsWith(`${oldPath}/`) ? { ...item, folder: item.folder.replace(oldPath, nextPath), sourceName: item.sourceName === oldPath ? nextPath : item.sourceName } : item))
  }

  function deleteDocument(item: (typeof items)[number]) {
    setItems((current) => current.filter((document) => document.id !== item.id))
  }

  function deleteFolder(path: string) {
    setFolders((current) => current.filter((folder) => folder !== path && !folder.startsWith(`${path}/`)))
    setItems((current) => current.filter((item) => item.folder !== path && !item.folder.startsWith(`${path}/`)))
  }

  function addDocument(document: EditableDocument) {
    if (document.folder) setFolders((current) => current.includes(document.folder) ? current : [...current, document.folder])
    setItems((current) => [...current, document])
  }

  const rootItems = items.filter((item) => !item.folder)

  return (
    <form id="documents-form" className="grid gap-3" action={() => action(folders, items)}>
      <input type="hidden" name="section" value="Dokumen" />
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => addFolder()}>
          <HugeiconsIcon icon={FolderIcon} className="size-4" />
          Buat Folder
        </Button>
        <AddDocumentDialog folder="" title="Tambah dokumen" year={year} trigger={<Button type="button" variant="outline"><HugeiconsIcon icon={PlusSignIcon} className="size-4" />Tambah Link</Button>} onAdd={addDocument} />
      </div>
      {folders.filter((folder) => !folder.includes("/")).map((folder) => {
        const folderItems = items.filter((item) => item.folder === folder)
        const childFolders = folders.filter((item) => item.startsWith(`${folder}/`) && !item.slice(folder.length + 1).includes("/"))

        return (
          <details key={folder} className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <HugeiconsIcon icon={FolderIcon} strokeWidth={2} className="size-5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {editingFolder === folder ? <Input defaultValue={folder} onClick={(event) => event.stopPropagation()} onBlur={(event) => renameFolder(folder, event.target.value)} /> : folder}
              </span>
              <Button type="button" size="icon-sm" variant="outline" onClick={(event) => { event.stopPropagation(); setEditingFolder(editingFolder === folder ? null : folder) }} aria-label="Edit folder">
                <HugeiconsIcon icon={PencilEdit02Icon} className="size-4" />
              </Button>
              <Button type="button" size="icon-sm" variant="outline" onClick={(event) => { event.stopPropagation(); addFolder(folder) }} aria-label="Tambah folder">
                <HugeiconsIcon icon={FolderIcon} className="size-4" />
              </Button>
              <Dialog>
                <DialogTrigger render={<Button size="icon-sm" variant="destructive" onClick={(event) => event.stopPropagation()} aria-label="Hapus folder" />}><HugeiconsIcon icon={Delete02Icon} className="size-4" /></DialogTrigger>
                <DialogContent className="max-w-xs">
                  <DialogHeader>
                    <DialogTitle>Hapus folder {folder}?</DialogTitle>
                    <DialogDescription>Folder, subfolder, dan semua dokumen di dalamnya akan dihapus.</DialogDescription>
                  </DialogHeader>
            <DialogFooter className="shrink-0">
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>

                    <DialogClose render={<Button type="button" variant="destructive" onClick={() => deleteFolder(folder)} />}>Hapus</DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <AddDocumentDialog folder={folder} title={`Tambah dokumen ke ${folder}`} year={year} trigger={<Button type="button" size="icon-sm" variant="outline" onClick={(event) => event.stopPropagation()} aria-label="Tambah dokumen"><HugeiconsIcon icon={PlusSignIcon} className="size-4" /></Button>} onAdd={addDocument} />
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
            </summary>
            <div className="mt-1 grid gap-1 pl-4">
              {childFolders.map((childFolder) => (
                <div key={childFolder} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <HugeiconsIcon icon={FolderIcon} strokeWidth={2} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {editingFolder === childFolder ? <Input defaultValue={childFolder.split("/").at(-1)} onBlur={(event) => renameFolder(childFolder, event.target.value)} /> : childFolder.split("/").at(-1)}
                  </span>
                  <Button type="button" size="icon-sm" variant="outline" onClick={() => setEditingFolder(editingFolder === childFolder ? null : childFolder)} aria-label="Edit folder">
                    <HugeiconsIcon icon={PencilEdit02Icon} className="size-4" />
                  </Button>
                  <Dialog>
                    <DialogTrigger render={<Button size="icon-sm" variant="destructive" aria-label="Hapus folder" />}><HugeiconsIcon icon={Delete02Icon} className="size-4" /></DialogTrigger>
                    <DialogContent className="max-w-xs">
                      <DialogHeader>
                        <DialogTitle>Hapus folder {childFolder.split("/").at(-1)}?</DialogTitle>
                        <DialogDescription>Folder dan semua dokumen di dalamnya akan dihapus.</DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
                        <DialogClose render={<Button type="button" variant="destructive" onClick={() => deleteFolder(childFolder)} />}>Hapus</DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <AddDocumentDialog folder={childFolder} title={`Tambah dokumen ke ${childFolder.split("/").at(-1)}`} year={year} trigger={<Button type="button" size="icon-sm" variant="outline" aria-label="Tambah dokumen"><HugeiconsIcon icon={PlusSignIcon} className="size-4" /></Button>} onAdd={addDocument} />
                </div>
              ))}
              {folderItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <HugeiconsIcon icon={documentIcon(item.fileType)} strokeWidth={2} className="size-5" />
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="truncate text-sm">{item.name}</span>
                    <span className="text-xs text-muted-foreground">{item.fileType ?? "Link"}</span>
                  </span>
                  <div className="flex shrink-0 gap-2">
                    <EditDocumentDialog item={item} trigger={<Button type="button" size="icon-sm" variant="outline" aria-label="Edit dokumen"><HugeiconsIcon icon={PencilEdit02Icon} className="size-4" /></Button>} onSave={(nextItem) => setItems((current) => current.map((document) => document.id === item.id ? nextItem : document))} />
                    <Button type="button" size="icon-sm" variant="destructive" onClick={() => deleteDocument(item)} aria-label="Hapus dokumen">
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </details>
        )
      })}
      {rootItems.length ? <div className="mt-4 grid gap-1 border-t pt-4">
        {rootItems.map((item) => (
          <div key={item.id} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <HugeiconsIcon icon={documentIcon(item.fileType)} strokeWidth={2} className="size-5" />
            </span>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="truncate text-sm">{item.name}</span>
                <span className="text-xs text-muted-foreground">{item.fileType ?? "Link"}</span>
              </span>
            <div className="flex shrink-0 gap-2">
              <EditDocumentDialog item={item} trigger={<Button type="button" size="icon-sm" variant="outline" aria-label="Edit dokumen"><HugeiconsIcon icon={PencilEdit02Icon} className="size-4" /></Button>} onSave={(nextItem) => setItems((current) => current.map((document) => document.id === item.id ? nextItem : document))} />
              <Button type="button" size="icon-sm" variant="destructive" onClick={() => deleteDocument(item)} aria-label="Hapus dokumen">
                <HugeiconsIcon icon={Delete02Icon} className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div> : null}
    </form>
  )
}

function TimelinePreview({ year }: { year: CompetitionYear }) {
  return (
    <section className="rounded-xl border bg-card p-4 md:p-5">
      <Timeline>
        {year.timeline.map((item) => (
          <TimelineItem key={item.id}>
            <TimelineDot />
            <TimelineConnector />
            <TimelineContent>
              <TimelineHeader>
                <TimelineTitle>{item.title}</TimelineTitle>
                <TimelineTime>{formatDateRange(item.startDate, item.endDate)}</TimelineTime>
              </TimelineHeader>
              {item.description && <TimelineDescription className="mt-2 leading-6">{item.description}</TimelineDescription>}
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  )
}

function values(formData: FormData, name: string) {
  return formData.getAll(name).map(String).filter(Boolean)
}

function sectionFromForm(year: CompetitionYear, section: string, formData: FormData): CompetitionYear {
  if (section === "Ringkasan") {
    const deadline = String(formData.get("deadline") ?? year.nearestDeadline?.date ?? "")
    return {
      ...year,
      summary: String(formData.get("summary") ?? year.summary),
      eligibility: {
        ...year.eligibility,
        participantFormat: String(formData.get("participant")) as CompetitionYear["eligibility"]["participantFormat"],
        summary: String(formData.get("requirement") ?? year.eligibility.summary),
      },
      nearestDeadline: deadline ? { title: "Deadline pendaftaran", date: deadline, status: "active" } : undefined,
    }
  }

  if (section === "Detail Program") return { ...year, description: JSON.stringify(values(formData, "detailTitle").map((title, index) => ({ title, content: values(formData, "detailContent")[index] ?? "" }))) }

  if (section === "Cabang") return {
    ...year,
    schemes: values(formData, "schemeTitle").map((title, index) => ({
      id: `${year.year}-scheme-${index}`,
      shortName: title,
      name: values(formData, "schemeSubtitle")[index] ?? title,
      description: values(formData, "schemeContent")[index] ?? "",
      participantFormat: year.eligibility.participantFormat,
    })),
  }

  if (section === "Timeline") return {
    ...year,
    timeline: values(formData, "timelineTitle").map((title, index) => ({
      id: `${year.year}-timeline-${index}`,
      title,
      startDate: values(formData, "timelineStart")[index],
      endDate: values(formData, "timelineEnd")[index],
      description: values(formData, "timelineDescription")[index],
      status: "upcoming",
    })),
  }

  if (section === "Dokumen") return {
    ...year,
    folders: values(formData, "folderName"),
    documents: values(formData, "documentName").map((name, index) => ({
      id: `${year.year}-document-${index}`,
      name,
      category: "other",
      year: year.year,
      folder: values(formData, "documentFolder")[index],
      fileType: values(formData, "documentFileType")[index] || "FILE",
      fileSize: Number(values(formData, "documentFileSize")[index]) || undefined,
      url: values(formData, "documentUrl")[index] || "#",
      storageKey: values(formData, "documentStorageKey")[index],
      sourceName: values(formData, "documentFolder")[index],
      isOfficial: true,
      isVerified: true,
    })),
  }

  return year
}

function DocumentsEditSidebar({ year, isSaving, onCancel, action }: { year: CompetitionYear; isSaving?: boolean; onCancel: () => void; action: (folders: string[], items: EditableDocument[]) => void | Promise<void> }) {
  return (
    <aside className="sticky top-[calc(var(--header-height)+1rem)] h-[calc(100svh-var(--header-height)-2rem)]">
      <Sidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
        <SidebarHeader className="px-2 pt-0 pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Dokumen Kompetisi</h2>
              <p className="text-sm text-muted-foreground">Perubahan masuk storage setelah Simpan.</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onCancel}>Batal</Button>
              <Button size="sm" type="submit" form="documents-form" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="overflow-auto px-0 pt-2">
          <DocumentsEditor documents={year.documents} folders={year.folders} year={year.year} action={action} />
        </SidebarContent>
      </Sidebar>
    </aside>
  )
}

export function AdminPrestigiousEditClient({ initialProgram, initialYear, activeTab }: { initialProgram: CompetitionProgram & { isPublished?: boolean }; initialYear: number; activeTab: CompetitionTab }) {
  const router = useRouter()
  const [program, setProgram] = useState(() => cloneProgram(initialProgram))
  const [editing, setEditing] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedNewYear, setSelectedNewYear] = useState(yearOptions.find((item) => !initialProgram.availableYears.includes(item)) ?? yearOptions[0])
  const [copySourceYear, setCopySourceYear] = useState(initialYear)
  const [heroName, setHeroName] = useState(initialProgram.name)
  const [heroWebsite, setHeroWebsite] = useState(initialProgram.officialWebsite ?? "")
  const [logoPreviews, setLogoPreviews] = useState<Record<number, string | undefined>>(() => Object.fromEntries(initialProgram.years.map((item) => [item.year, item.logoUrl ?? initialProgram.logoUrl])))
  const [logoFiles, setLogoFiles] = useState<Record<number, File | null>>({})
  const [heroBadges, setHeroBadges] = useState(() => initialProgram.badges ?? [])
  const [heroPublished, setHeroPublished] = useState(initialProgram.isPublished ?? true)
  const year = useMemo(() => program.years.find((item) => item.year === initialYear) ?? program.years[0], [program, initialYear])
  const logoPreview = logoPreviews[year.year]
  const logoFile = logoFiles[year.year]

  async function persistYears(years: CompetitionYear[], activeYear: number, availableYears: number[]) {
    setIsSaving(true)
    const response = await fetch("/api/admin/prestigious-competitions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: program.id,
        payload: {
          description: program.description,
          officialWebsite: program.officialWebsite,
          logoStorageKey: program.logoStorageKey,
          activeYear,
          availableYears,
          years,
        },
      }),
    })

    if (!response.ok) {
      setIsSaving(false)
      toast.error("Gagal menyimpan tahun")
      throw new Error("Failed to save years")
    }
    toast.success("Tahun disimpan")
    setIsSaving(false)
  }

  async function addYear() {
    const value = selectedAddYear
    if (!value) return toast.error("Semua tahun sudah ada")
    if (program.availableYears.includes(value)) return toast.error("Tahun sudah ada")

    const sourceYear = program.years.find((item) => item.year === selectedCopyYear) ?? year
    const years = [...program.years, cloneYear(sourceYear, value)].sort((a, b) => a.year - b.year)
    const availableYears = sortNumbers([...program.availableYears, value])

    setProgram((current) => ({ ...current, activeYear: value, availableYears, years }))
    await persistYears(years, value, availableYears)
  }

  async function deleteYear() {
    if (program.years.length <= 1) return

    const years = program.years.filter((item) => item.year !== year.year).sort((a, b) => a.year - b.year)
    const availableYears = sortNumbers(program.availableYears.filter((item) => item !== year.year))
    const activeYear = availableYears.at(-1) ?? years[0]?.year ?? program.activeYear

    setProgram((current) => ({ ...current, years, availableYears, activeYear }))
    await persistYears(years, activeYear, availableYears)
  }

  async function saveHero(formData: FormData) {
    setIsSaving(true)
    const oldLogoKey = year.logoStorageKey ?? storageKeyFromFileUrl(year.logoUrl) ?? undefined
    const name = String(formData.get("name") ?? program.name)
    const nextSlug = slugify(name) || program.slug
    const isPublished = formData.get("isPublished") === "true"
    let newLogoKey: string | undefined
    let logoUrl = logoPreview ?? null

    try {
      if (logoFile) {
        const logoFormData = new FormData()
        logoFormData.set("file", logoFile)
        logoFormData.set("id", program.id)
        logoFormData.set("slug", nextSlug)
        logoFormData.set("year", String(year.year))
        logoFormData.set("purpose", "logo")
        const uploadResponse = await fetch(prestigiousFilesPath, { method: "POST", body: logoFormData })
        const uploaded = await uploadResponse.json() as { key?: string; url?: string }

        if (!uploadResponse.ok || !uploaded.key) throw new Error("Failed to upload logo")
        newLogoKey = uploaded.key
        logoUrl = uploaded.url ?? logoUrl
      }

      const logoStorageKey = logoUrl ? newLogoKey ?? oldLogoKey : undefined
      const nextYears = program.years.map((item) => item.year === year.year ? { ...item, logoUrl: logoUrl ?? undefined, logoStorageKey } : item)
      const response = await fetch("/api/admin/prestigious-competitions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: program.id,
          name,
          slug: nextSlug,
          logoUrl: program.logoUrl ?? null,
          isPublished,
          payload: {
            description: formData.get("description"),
            officialWebsite: formData.get("officialWebsite"),
            logoStorageKey: program.logoStorageKey,
            badges: formData.getAll("badge").map(String).filter(Boolean),
            year: nextYears.find((item) => item.year === year.year),
            years: nextYears,
            activeYear: year.year,
            availableYears: program.availableYears,
          },
        }),
      })

      if (!response.ok) throw new Error("Failed to save hero")
      if (oldLogoKey && oldLogoKey !== logoStorageKey) await deleteStoredFile(oldLogoKey)

      const badges = formData.getAll("badge").map(String).filter(Boolean)
      setProgram((current) => ({ ...current, name, slug: nextSlug, description: String(formData.get("description") ?? current.description), years: nextYears, officialWebsite: String(formData.get("officialWebsite") ?? current.officialWebsite), badges }))
      if (nextSlug !== program.slug) router.replace(`/lomba-bergengsi/${nextSlug}${window.location.search}`)
      setHeroName(name)
      setHeroWebsite(String(formData.get("officialWebsite") ?? ""))
      setLogoPreviews((current) => ({ ...current, [year.year]: logoUrl ?? undefined }))
      setLogoFiles((current) => ({ ...current, [year.year]: null }))
      setHeroBadges(badges)
      setHeroPublished(isPublished)
      toast.success("Hero disimpan")
    } catch (error) {
      if (newLogoKey) await deleteStoredFile(newLogoKey)
      toast.error("Gagal menyimpan hero")
      throw error
    } finally {
      setIsSaving(false)
    }
  }

  async function saveDocuments(folders: string[], items: EditableDocument[]) {
    setIsSaving(true)

    try {
      const documents = items.map((item) => {
        const document = { ...item }
        delete document.storageKey
        return document
      })
      const years = program.years.map((item) => item.year === year.year ? { ...item, folders, documents } : item)
      const response = await fetch("/api/admin/prestigious-competitions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: program.id,
          payload: {
            description: program.description,
            officialWebsite: program.officialWebsite,
            logoStorageKey: program.logoStorageKey,
            activeYear: year.year,
            availableYears: program.availableYears,
            years,
          },
        }),
      })

      if (!response.ok) throw new Error("Failed to save documents")
      toast.success("Dokumen disimpan")
      setProgram((current) => ({ ...current, years }))
      setEditing(null)
    } catch (error) {
      toast.error("Gagal menyimpan dokumen")
      throw error
    } finally {
      setIsSaving(false)
    }
  }

  async function saveSection(formData: FormData) {
    setIsSaving(true)
    const section = String(formData.get("section"))
    const years = program.years.map((item) => item.year === year.year ? sectionFromForm(item, section, formData) : item)
    const category = values(formData, "category").flatMap((item) => item.split(",").map((value) => value.trim()).filter(Boolean))
    const organizer = String(formData.get("organizer") ?? program.organizer.name)
    const summaryData = section === "Ringkasan" ? {
      category: category.join(", "),
      organizer,
      participant: String(formData.get("participant") ?? year.eligibility.participantFormat),
      requirement: String(formData.get("requirement") ?? year.eligibility.summary),
      deadline: String(formData.get("deadline") ?? year.nearestDeadline?.date ?? ""),
      status: statusFromSchedule(String(formData.get("deadline") ?? year.nearestDeadline?.date ?? ""), year.timeline),
    } : {}

    const response = await fetch("/api/admin/prestigious-competitions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: program.id,
        ...summaryData,
        payload: {
          description: program.description,
          officialWebsite: program.officialWebsite,
          logoStorageKey: program.logoStorageKey,
          category: section === "Ringkasan" ? category : program.category,
          activeYear: year.year,
          availableYears: program.availableYears,
          years,
        },
      }),
    })

    if (!response.ok) {
      setIsSaving(false)
      toast.error(`Gagal menyimpan ${section}`)
      throw new Error("Failed to save section")
    }
    toast.success(`${section} disimpan`)
    setProgram((current) => section === "Ringkasan" ? { ...current, category: category as CompetitionProgram["category"], organizer: { ...current.organizer, name: organizer, shortName: organizer }, years } : { ...current, years })
    setEditing(null)
    setIsSaving(false)
  }

  const sortedAvailableYears = sortNumbers(program.availableYears)
  const availableNewYears = yearOptions.filter((item) => !sortedAvailableYears.includes(item))
  const selectedAddYear = availableNewYears.includes(selectedNewYear) ? selectedNewYear : availableNewYears[0]
  const selectedCopyYear = sortedAvailableYears.includes(copySourceYear) ? copySourceYear : sortedAvailableYears[0]

  function section(content: React.ReactNode, editor: React.ReactNode, name: string) {
    const formId = `${name.toLowerCase().replaceAll(" ", "-")}-form`

    return (
      <EditShell title={name} editing={editing === name} formId={formId} isSaving={isSaving} onEdit={() => setEditing(name)} onCancel={() => setEditing(null)}>
        {editing === name ? <form id={formId} action={saveSection}><input type="hidden" name="section" value={name} />{editor}</form> : content}
      </EditShell>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div className="flex justify-end gap-2">
        <Dialog>
          <DialogTrigger render={<Button size="sm" variant="outline" />}>Edit Hero</DialogTrigger>
          <DialogContent className="flex h-[82vh] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden sm:h-[78vh] sm:w-[72rem] sm:max-w-[72rem]">
            <div className="min-h-0 flex-1 overflow-y-auto pr-2">
              <DialogHeader className="mb-4">
                <DialogTitle>Edit hero section</DialogTitle>
                <DialogDescription>Ubah teks hero dan logo lomba untuk tahun aktif.</DialogDescription>
              </DialogHeader>
              <form id="hero-form" className="grid gap-4 md:grid-cols-[20rem_1fr]" action={saveHero}>
                <div className="grid gap-4 md:order-first">
                  <Field label={`Logo ${year.year}`}>
                    <div className="grid gap-3">
                      <div className="flex aspect-[3/2] w-full items-center justify-center rounded-xl border bg-muted bg-contain bg-center bg-no-repeat p-3 text-2xl font-semibold" style={logoPreview ? { backgroundImage: `url(${logoPreview})` } : undefined}>
                        {!logoPreview && (program.shortName?.slice(0, 3) ?? program.name.slice(0, 2))}
                      </div>
                      <input key={logoPreview ? "hero-logo-filled" : "hero-logo-empty"} id="hero-logo-upload" type="file" accept="image/*" className="sr-only" onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (!file) return
                        setLogoFiles((current) => ({ ...current, [year.year]: file }))
                        setLogoPreviews((current) => ({ ...current, [year.year]: URL.createObjectURL(file) }))
                      }} />
                      {logoPreview ? (
                        <div className="flex gap-2">
                          <Button type="button" variant="destructive" onClick={() => { setLogoPreviews((current) => ({ ...current, [year.year]: undefined })); setLogoFiles((current) => ({ ...current, [year.year]: null })) }}>Hapus Foto</Button>
                          <label htmlFor="hero-logo-upload" className={buttonVariants({ variant: "outline" })}>Ganti Foto</label>
                        </div>
                      ) : (
                        <label htmlFor="hero-logo-upload" className={buttonVariants({ className: "w-full" })}>Upload Logo</label>
                      )}
                    </div>
                  </Field>
                  <Field label="Badge">
                    <div className="grid gap-3">
                      {heroBadges.map((badge, index) => (
                        <div key={index} className="flex gap-2">
                          <Input name="badge" value={badge} onChange={(event) => setHeroBadges((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
                          <Button type="button" variant="outline" onClick={() => setHeroBadges((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Hapus</Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" className="w-fit" onClick={() => setHeroBadges((current) => [...current, ""])}>
                        <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
                        Tambah Badge
                      </Button>
                    </div>
                  </Field>
                </div>
                <div className="grid content-start gap-4">
                  <Field label="Nama Program"><Input name="name" value={heroName} onChange={(event) => setHeroName(event.target.value)} /></Field>
                  <Field label="Deskripsi"><Textarea name="description" defaultValue={program.description} /></Field>
                  <Field label="Link Web Asli"><Input name="officialWebsite" value={heroWebsite} onChange={(event) => setHeroWebsite(event.target.value)} type="url" /></Field>
                  <Field label="Status Publikasi">
                    <div className="flex gap-2">
                      <input type="hidden" name="isPublished" value={heroPublished ? "true" : "false"} />
                      <Button type="button" variant={heroPublished ? "default" : "outline"} onClick={() => setHeroPublished(true)}>Publish</Button>
                      <Button type="button" variant={heroPublished ? "outline" : "default"} onClick={() => setHeroPublished(false)}>Draft</Button>
                    </div>
                  </Field>
                  <p className="text-sm text-muted-foreground">Slug draft otomatis dibuat dari judul saat pertama kali disimpan.</p>
                </div>
              </form>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
              <Button type="submit" form="hero-form" disabled={isSaving}>{isSaving ? "Menyimpan..." : "Simpan"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger render={<Button size="sm" variant="destructive" disabled={program.years.length <= 1} />}>
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Hapus Tahun
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Hapus tahun {year.year}?</DialogTitle>
              <DialogDescription>Semua data untuk tahun ini akan dihapus.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
              <DialogClose render={<Button variant="destructive" onClick={deleteYear} />}>Hapus</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger render={<Button size="sm" variant="outline" />}>
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            Tambah Tahun
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Tambah tahun?</DialogTitle>
              <DialogDescription>Pilih tahun 2020-2030. Data tahun baru dibuat kosong dari struktur tahun aktif.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <Field label="Tahun Baru">
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-9 w-full items-center justify-between rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50" disabled={availableNewYears.length === 0}>
                    {availableNewYears.length === 0 ? "Semua tahun sudah ada" : selectedAddYear}
                    <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-(--anchor-width)">
                    {availableNewYears.map((option) => (
                      <DropdownMenuItem key={option} onClick={() => setSelectedNewYear(option)}>
                        {option}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </Field>
              <Field label="Copy dari tahun">
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-9 w-full items-center justify-between rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
                    {selectedCopyYear}
                    <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-(--anchor-width)">
                    {sortedAvailableYears.map((option) => (
                      <DropdownMenuItem key={option} onClick={() => setCopySourceYear(option)}>
                        {option}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </Field>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
              <DialogClose render={<Button onClick={addYear} disabled={availableNewYears.length === 0} />}>Tambah</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <CompetitionDetailHeader program={program} year={year} years={sortedAvailableYears} selectedYear={year.year} badges={heroBadges} mobileSidebarAction={<CompetitionMobileSheet years={sortedAvailableYears} selectedYear={year.year} year={year} />} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="min-w-0 space-y-4">
          <CompetitionDetailTabs activeTab={activeTab} />
          {activeTab === "summary" ? section(<CompetitionSummaryTab program={program} year={year} />, <SummaryEditor program={program} year={year} />, "Ringkasan") : null}
          {activeTab === "detail" ? section(<CompetitionDetailTab program={program} year={year} />, <DetailEditor year={year} />, "Detail Program") : null}
          {activeTab === "schemes" ? section(<CompetitionSchemesTab year={year} />, <SchemesEditor year={year} />, "Cabang") : null}
          {activeTab === "timeline" ? section(<TimelinePreview year={year} />, <TimelineEditor items={year.timeline} />, "Timeline") : null}
        </main>
        <div className="hidden lg:block">
          {editing === "Dokumen" ? (
            <DocumentsEditSidebar year={year} isSaving={isSaving} onCancel={() => setEditing(null)} action={saveDocuments} />
          ) : (
            <CompetitionSidebar
              years={sortedAvailableYears}
              selectedYear={year.year}
              year={year}
              headerAction={<Button size="sm" variant="outline" onClick={() => setEditing("Dokumen")}>Edit</Button>}
            />
          )}
        </div>
      </div>
    </div>
  )
}
