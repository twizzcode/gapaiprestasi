"use client"

import { ArrowDown01Icon, ArrowRight01Icon, ArrowUpRight01Icon, Delete02Icon, File01Icon, FolderIcon, Link05Icon, PencilEdit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { useState, type ReactElement } from "react"
import { toast } from "sonner"

import { ScholarshipDetailHeader } from "@/components/scholarship-detail-header"
import { ScholarshipDetailTabs, isScholarshipTab, scholarshipTabs, type ScholarshipTab } from "@/components/scholarship/detail/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { Textarea } from "@/components/ui/textarea"
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineDot, TimelineHeader, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import { institutionLabel, statusClassNames, type Scholarship, type ScholarshipYear } from "@/data/scholarships"
import { universityOptions } from "@/data/universities"


type Editing = Partial<Record<ScholarshipTab | "sidebar", boolean>>

const yearOptions = Array.from({ length: 11 }, (_, index) => 2020 + index)
const scholarshipLevelOptions = ["SD", "SMP", "SMA", "Diploma", "Sarjana", "Magister", "Doctor", "Profesi"]
const scholarshipTypeOptions = ["Full", "Sebagian", "Mentoring"]

function sortNumbers(values: number[]) {
  return [...values].sort((a, b) => a - b)
}

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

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

function formatIndonesianDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date)
}

function parseIndonesianDate(value: string) {
  const isoMatch = value.match(/(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])))

  const fullMatches = [...value.toLowerCase().matchAll(/(\d{1,2})(?:-(\d{1,2}))?\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/g)]
  const fullMatch = fullMatches.at(-1)
  if (fullMatch) return new Date(Date.UTC(Number(fullMatch[4]), monthNumbers.get(fullMatch[3]) ?? 0, Number(fullMatch[2] ?? fullMatch[1])))

  const monthMatch = value.toLowerCase().match(/(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/)
  if (!monthMatch) return undefined

  const month = monthNumbers.get(monthMatch[1]) ?? 0
  return new Date(Date.UTC(Number(monthMatch[2]), month + 1, 0))
}

function DatePickerField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const date = parseIndonesianDate(value)

  return (
    <Popover>
      <PopoverTrigger className="inline-flex h-10 w-full items-center rounded-lg border border-input bg-transparent px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        {date ? formatIndonesianDate(date) : "Pilih tanggal"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={(nextDate) => nextDate && onChange(formatIndonesianDate(nextDate))} />
      </PopoverContent>
    </Popover>
  )
}

function statusFromScholarship(scholarship: Scholarship): Scholarship["status"] {
  const today = new Date()
  const todayTimestamp = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const deadline = parseIndonesianDate(scholarship.deadline)?.getTime()

  if (deadline && todayTimestamp <= deadline) return "Terbuka"

  const lastTimeline = Math.max(0, ...scholarship.timeline.map((item) => parseIndonesianDate(item.date)?.getTime() ?? 0))
  return lastTimeline && todayTimestamp <= lastTimeline ? "Berlangsung" : "Ditutup"
}

function ScholarshipLevelDropdown({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className="truncate">{value.length ? value.join(", ") : "Pilih jenjang"}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Jenjang</DropdownMenuLabel>
          {scholarshipLevelOptions.map((option) => (
            <DropdownMenuCheckboxItem key={option} checked={value.includes(option)} onCheckedChange={() => onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])}>
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ScholarshipTypeDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        {value || "Pilih tipe"}
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        {scholarshipTypeOptions.map((option) => <DropdownMenuItem key={option} onClick={() => onChange(option)}>{option}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UniversityDropdown({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [search, setSearch] = useState("")
  const normalizedSearch = search.toLowerCase().trim()
  const selected = value.length ? value : ["Semua Universitas"]
  const options = normalizedSearch.length < 2 ? [] : universityOptions.filter((option) => option !== "Semua Universitas" && option.toLowerCase().includes(normalizedSearch)).slice(0, 20)

  function toggle(option: string) {
    if (option === "Semua Universitas") return onChange([])

    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])
  }

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 text-left text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
          <span className="truncate">{value.length ? institutionLabel(value) : "Semua Universitas *"}</span>
          <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--anchor-width)">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Instansi</DropdownMenuLabel>
          <div className="p-2">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} placeholder="Cari instansi..." />
          </div>
          <DropdownMenuCheckboxItem checked={value.length === 0} onCheckedChange={() => onChange([])}>Semua</DropdownMenuCheckboxItem>
          {normalizedSearch.length >= 2 && options.length === 0 && <div className="px-3 py-2 text-sm text-muted-foreground">Tidak ada hasil.</div>}
          {options.map((option) => (
            <DropdownMenuCheckboxItem key={option} checked={selected.includes(option)} onCheckedChange={() => toggle(option)}>
              {option}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function InstitutionDisplay({ universities }: { universities: string[] }) {
  if (universities.length === 0) return "Semua Universitas *"

  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {institutionLabel(universities)}
        <HugeiconsIcon icon={Link05Icon} className="size-4" />
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Daftar Universitas</DialogTitle>
          <DialogDescription>Universitas yang terdaftar untuk beasiswa ini.</DialogDescription>
        </DialogHeader>
        <ul className="max-h-[60vh] list-disc space-y-2 overflow-y-auto pl-5 text-sm text-muted-foreground">
          {universities.map((university) => <li key={university}>{university}</li>)}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

function EditShell({ title, editing, onEdit, onCancel, onSave, children }: { title: string; editing?: boolean; onEdit: () => void; onCancel: () => void; onSave: () => void; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end gap-2">
        {editing ? <Button size="sm" variant="outline" onClick={onCancel}>Batal</Button> : null}
        <Button size="sm" variant={editing ? "default" : "outline"} onClick={editing ? onSave : onEdit}>{editing ? "Simpan" : `Edit ${title}`}</Button>
      </div>
      {children}
    </div>
  )
}

function Summary({ scholarship, editing, update }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void }) {
  const fields = [
    ["Penyelenggara", editing ? <Input key="organizer" value={scholarship.organizer} onChange={(event) => update({ ...scholarship, organizer: event.target.value })} /> : scholarship.organizer],
    ["Jenjang", editing ? <ScholarshipLevelDropdown key="levels" value={scholarship.levels} onChange={(levels) => update({ ...scholarship, levels })} /> : scholarship.levels.length ? scholarship.levels.join(", ") : "-"],
    ["Instansi", editing ? <UniversityDropdown key="universities" value={scholarship.universities} onChange={(universities) => update({ ...scholarship, universities })} /> : <InstitutionDisplay key="institution" universities={scholarship.universities} />],
    ["Tipe", editing ? <ScholarshipTypeDropdown key="type" value={scholarship.type} onChange={(type) => update({ ...scholarship, type })} /> : scholarship.type],
    ["Deadline", editing ? <DatePickerField key="deadline" value={scholarship.deadline} onChange={(deadline) => update({ ...scholarship, deadline })} /> : scholarship.deadline],
    ["Status", <Badge key="status" className={statusClassNames[statusFromScholarship(scholarship)]} variant="secondary">{statusFromScholarship(scholarship)}</Badge>],
  ]

  return (
    <section className="rounded-xl border bg-card p-4 md:p-5">
      <h2 className="text-lg font-semibold tracking-tight">Ringkasan</h2>
      {editing ? <Textarea className="mt-4" value={scholarship.summary} onChange={(event) => update({ ...scholarship, summary: event.target.value })} /> : <p className="mt-4 text-sm leading-6 text-muted-foreground">{scholarship.summary}</p>}
      <Separator className="my-4" />
      <dl className="grid gap-3 text-sm leading-6 text-muted-foreground">
        {fields.map(([label, value]) => <div key={label as string} className="grid gap-1 sm:grid-cols-[10rem_1fr]"><dt className="font-medium text-foreground">{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  )
}

function detailFieldsFromDescription(description: string) {
  try {
    const fields = JSON.parse(description) as Array<{ title?: string; content?: string }>
    if (Array.isArray(fields)) return fields.map((field) => ({ title: field.title ?? "", content: field.content ?? "" }))
  } catch {
    return description ? [{ title: "Detail Beasiswa", content: description }] : []
  }

  return description ? [{ title: "Detail Beasiswa", content: description }] : []
}

function detailDescriptionFromFields(fields: Array<{ title: string; content: string }>) {
  return JSON.stringify(fields.map((field) => ({ title: field.title.trim(), content: field.content.trim() })).filter((field) => field.title || field.content))
}

function Detail({ scholarship, editing, update }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void }) {
  const fields = detailFieldsFromDescription(scholarship.description)
  const updateFields = (nextFields: Array<{ title: string; content: string }>) => update({ ...scholarship, description: detailDescriptionFromFields(nextFields) })

  if (editing) {
    return (
      <div className="grid gap-4">
        {fields.map((field, index) => (
          <div key={index} className="grid gap-3 rounded-lg border p-3">
            <div className="grid gap-2">
              <Label>Judul</Label>
              <Input value={field.title} onChange={(event) => updateFields(fields.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value } : item))} />
            </div>
            <div className="grid gap-2">
              <Label>Isi</Label>
              <Textarea value={field.content} className="min-h-24" onChange={(event) => updateFields(fields.map((item, itemIndex) => itemIndex === index ? { ...item, content: event.target.value } : item))} />
            </div>
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => updateFields(fields.filter((_, itemIndex) => itemIndex !== index))}>Hapus Field</Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="w-fit" onClick={() => updateFields([...fields, { title: "", content: "" }])}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Tambah Field
        </Button>
      </div>
    )
  }

  return <div className="grid gap-4">{fields.map((field, index) => <section key={index} className="rounded-xl border bg-card p-4 md:p-5"><h2 className="text-lg font-semibold tracking-tight">{field.title}</h2><p className="mt-4 text-sm leading-6 text-muted-foreground">{field.content}</p></section>)}</div>
}

function requirementFieldsFromItems(items: Scholarship["requirements"]) {
  return items.map((item) => typeof item === "string" ? { title: "Persyaratan", content: item } : item)
}

function Requirements({ scholarship, editing, update }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void }) {
  const fields = requirementFieldsFromItems(scholarship.requirements)
  const updateFields = (requirements: Array<{ title: string; content: string }>) => update({ ...scholarship, requirements: requirements.map((field) => ({ title: field.title.trim(), content: field.content.trim() })).filter((field) => field.title || field.content) })

  if (editing) {
    return (
      <div className="grid gap-4">
        {fields.map((field, index) => (
          <div key={index} className="grid gap-3 rounded-lg border p-3">
            <div className="grid gap-2">
              <Label>Judul</Label>
              <Input value={field.title} onChange={(event) => updateFields(fields.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value } : item))} />
            </div>
            <div className="grid gap-2">
              <Label>Isi</Label>
              <Textarea value={field.content} className="min-h-24" onChange={(event) => updateFields(fields.map((item, itemIndex) => itemIndex === index ? { ...item, content: event.target.value } : item))} />
            </div>
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => updateFields(fields.filter((_, itemIndex) => itemIndex !== index))}>Hapus Field</Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="w-fit" onClick={() => updateFields([...fields, { title: "", content: "" }])}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Tambah Field
        </Button>
      </div>
    )
  }

  return <div className="grid gap-4">{fields.map((field, index) => <section key={index} className="rounded-xl border bg-card p-4 md:p-5"><h2 className="text-lg font-semibold tracking-tight">{field.title}</h2>{field.content && <p className="mt-4 text-sm leading-6 text-muted-foreground">{field.content}</p>}</section>)}</div>
}

function Schemes({ scholarship, editing, update }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void }) {
  const updateSchemes = (schemes: Scholarship["schemes"]) => update({ ...scholarship, schemes: schemes.map((scheme) => ({ title: scheme.title.trim(), description: scheme.description.trim() })).filter((scheme) => scheme.title || scheme.description) })

  if (editing) {
    return (
      <div className="grid gap-4">
        {scholarship.schemes.map((scheme, index) => (
          <div key={index} className="grid gap-3 rounded-lg border p-3">
            <div className="grid gap-2">
              <Label>Judul</Label>
              <Input value={scheme.title} onChange={(event) => updateSchemes(scholarship.schemes.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value } : item))} />
            </div>
            <div className="grid gap-2">
              <Label>Isi</Label>
              <Textarea value={scheme.description} className="min-h-24" onChange={(event) => updateSchemes(scholarship.schemes.map((item, itemIndex) => itemIndex === index ? { ...item, description: event.target.value } : item))} />
            </div>
            <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => updateSchemes(scholarship.schemes.filter((_, itemIndex) => itemIndex !== index))}>Hapus Field</Button>
          </div>
        ))}
        <Button type="button" variant="outline" className="w-fit" onClick={() => updateSchemes([...scholarship.schemes, { title: "", description: "" }])}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Tambah Field
        </Button>
      </div>
    )
  }

  return <div className="grid gap-4">{scholarship.schemes.map((scheme, index) => <section key={index} className="rounded-xl border bg-card p-4 md:p-5"><h2 className="text-lg font-semibold tracking-tight">{scheme.title}</h2>{scheme.description && <p className="mt-4 text-sm leading-6 text-muted-foreground">{scheme.description}</p>}</section>)}</div>
}

const documentTypeOptions = ["PDF", "PPT", "DOC", "Image", "Link", "Video"]

function DocumentTypeDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-10 w-full items-center justify-between rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className="inline-flex items-center gap-2">
          <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
          {value || "Pilih Type"}
        </span>
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        {documentTypeOptions.map((option) => (
          <DropdownMenuItem key={option} onClick={() => onChange(option)}>
            <HugeiconsIcon icon={File01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AddLinkDialog({ trigger, onAdd }: { trigger: ReactElement; onAdd: (title: string, url: string, type: string) => void }) {
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")
  const [type, setType] = useState("")

  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Tambah Link</DialogTitle>
          <DialogDescription>Masukkan nama, link, dan type dokumen.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="scholarship-document-name">Nama</Label>
            <Input id="scholarship-document-name" value={title} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="scholarship-document-url">Link</Label>
            <Input id="scholarship-document-url" value={url} onChange={(event) => setUrl(event.target.value)} type="url" />
          </div>
          <div className="grid gap-2">
            <Label>Type</Label>
            <DocumentTypeDropdown value={type} onChange={setType} />
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
          <DialogClose render={<Button type="button" onClick={() => onAdd(title, url, type)} disabled={!title || !url || !type} />}>Tambah</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function timelineDates(value: string) {
  const [start, end] = value.split(" - ")
  return { start: parseIndonesianDate(start), end: parseIndonesianDate(end ?? start) }
}

function timelineDateText(start?: Date, end?: Date) {
  if (!start && !end) return ""
  if (start && end) return `${formatIndonesianDate(start)} - ${formatIndonesianDate(end)}`
  return formatIndonesianDate(start ?? end!)
}

function TimelineDatePicker({ label, value, onChange }: { label: string; value?: Date; onChange: (date?: Date) => void }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <Popover>
        <PopoverTrigger className="inline-flex h-10 w-full items-center rounded-lg border border-input bg-transparent px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
          {value ? formatIndonesianDate(value) : "Pilih tanggal"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={value} onSelect={onChange} />
        </PopoverContent>
      </Popover>
    </div>
  )
}

function TimelineEditor({ scholarship, editing, update }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void }) {
  const updateItem = (index: number, nextItem: Scholarship["timeline"][number]) => update({ ...scholarship, timeline: scholarship.timeline.map((item, itemIndex) => itemIndex === index ? nextItem : item) })

  if (editing) {
    return (
      <div className="grid gap-4">
        {scholarship.timeline.map((item, index) => {
          const dates = timelineDates(item.date)

          return (
            <div key={index} className="grid gap-3 rounded-lg border p-3">
              <div className="grid gap-2">
                <Label>Judul</Label>
                <Input value={item.title} onChange={(event) => updateItem(index, { ...item, title: event.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <TimelineDatePicker label="Tanggal Mulai" value={dates.start} onChange={(start) => updateItem(index, { ...item, date: timelineDateText(start, dates.end) })} />
                <TimelineDatePicker label="Tanggal Selesai" value={dates.end} onChange={(end) => updateItem(index, { ...item, date: timelineDateText(dates.start, end) })} />
              </div>
              <div className="grid gap-2">
                <Label>Deskripsi</Label>
                <Textarea className="min-h-24" value={item.description} onChange={(event) => updateItem(index, { ...item, description: event.target.value })} />
              </div>
              <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => update({ ...scholarship, timeline: scholarship.timeline.filter((_, itemIndex) => itemIndex !== index) })}>Hapus Field</Button>
            </div>
          )
        })}
        <Button type="button" variant="outline" className="w-fit" onClick={() => update({ ...scholarship, timeline: [...scholarship.timeline, { title: "", date: "", description: "" }] })}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Tambah Field
        </Button>
      </div>
    )
  }

  return (
    <section className="rounded-xl border bg-card p-4 md:p-5">
      <Timeline activeIndex={0}>{scholarship.timeline.map((item, index) => <TimelineItem key={index}><TimelineDot /><TimelineConnector /><TimelineContent><TimelineHeader><TimelineTitle>{item.title}</TimelineTitle><TimelineTime>{item.date}</TimelineTime></TimelineHeader><TimelineDescription className="mt-2 leading-6">{item.description}</TimelineDescription></TimelineContent></TimelineItem>)}</Timeline>
    </section>
  )
}

function documentIcon(type?: string) {
  const value = type?.toLowerCase() ?? ""

  if (value.includes("pdf")) return File01Icon
  if (value.includes("doc") || value.includes("word")) return File01Icon

  return File01Icon
}

function ScholarshipSidebarContent({ scholarship }: { scholarship: Scholarship }) {
  const documents = scholarship.documents.map((document, index) => ({ id: `document-${index}`, name: document.title, url: document.url, fileType: document.type, folder: "Dokumen" }))
  const links = scholarship.links.map((link, index) => ({ id: `link-${index}`, name: link.title, url: link.url, fileType: "Link", folder: "Link" }))
  const folders = Map.groupBy([...documents, ...links], (item) => item.folder)

  const renderDocument = (document: (typeof documents)[number] | (typeof links)[number]) => (
    <SidebarMenuItem key={document.id}>
      <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
        <Link className="flex min-w-0 flex-1 items-center gap-3" href={document.url} target="_blank" rel="noreferrer">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <HugeiconsIcon icon={documentIcon(document.fileType)} strokeWidth={2} className="size-5" />
          </span>
          <span className="grid min-w-0 flex-1 gap-1">
            <span className="truncate text-sm">{document.name}</span>
            <span className="text-xs text-muted-foreground">{document.fileType}</span>
          </span>
        </Link>
        <Link href={document.url} target="_blank" rel="noreferrer" className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card hover:bg-muted" aria-label="Buka dokumen">
          <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
        </Link>
      </div>
    </SidebarMenuItem>
  )

  return (
    <SidebarContent className="gap-4 overflow-auto px-0 pt-2">
      <SidebarMenu>
        {Array.from(folders).map(([folder, items]) => (
          <SidebarMenuItem key={folder}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <HugeiconsIcon icon={FolderIcon} strokeWidth={2} className="size-5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{folder}</span>
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
              </summary>
              <SidebarMenu className="mt-1 pl-4">{items.map(renderDocument)}</SidebarMenu>
            </details>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarContent>
  )
}

function DocumentsSidebar({ scholarship, editing, update, onEdit, onCancel, onSave }: { scholarship: Scholarship; editing?: boolean; update: (next: Scholarship) => void; onEdit: () => void; onCancel: () => void; onSave: () => void }) {
  const [folders, setFolders] = useState(["Dokumen", "Link"])
  const documents = scholarship.documents.map((item, index) => ({ ...item, index, kind: "document" as const, folder: "Dokumen" }))
  const links = scholarship.links.map((item, index) => ({ ...item, type: "Link", index, kind: "link" as const, folder: "Link" }))
  const items = [...documents, ...links]

  function addItem(folder: string) {
    if (folder === "Link") update({ ...scholarship, links: [...scholarship.links, { title: "Link baru", url: "#" }] })
    else update({ ...scholarship, documents: [...scholarship.documents, { title: "Dokumen baru", type: "PDF", url: "#" }] })
  }

  function renameFolder(oldName: string, name: string) {
    setFolders((current) => current.map((folder) => folder === oldName ? name : folder))
  }

  function deleteFolder(folder: string) {
    setFolders((current) => current.filter((item) => item !== folder))
    if (folder === "Link") update({ ...scholarship, links: [] })
    else update({ ...scholarship, documents: [] })
  }

  function itemRow(item: (typeof items)[number]) {
    const updateItem = (field: "title" | "type" | "url", value: string) => {
      if (item.kind === "document") update({ ...scholarship, documents: scholarship.documents.map((document, index) => index === item.index ? { ...document, [field]: value } : document) })
      else update({ ...scholarship, links: scholarship.links.map((link, index) => index === item.index ? { ...link, [field]: value } : link) })
    }
    const deleteItem = () => item.kind === "document" ? update({ ...scholarship, documents: scholarship.documents.filter((_, index) => index !== item.index) }) : update({ ...scholarship, links: scholarship.links.filter((_, index) => index !== item.index) })

    return (
      <SidebarMenuItem key={`${item.kind}-${item.index}`}>
        <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"><HugeiconsIcon icon={documentIcon(item.type)} strokeWidth={2} className="size-5" /></span>
          <span className="grid min-w-0 flex-1 gap-1"><span className="truncate text-sm">{item.title}</span><span className="text-xs text-muted-foreground">{item.type}</span></span>
          <div className="flex shrink-0 gap-2"><Dialog><DialogTrigger render={<Button type="button" size="icon-sm" variant="outline" aria-label="Edit dokumen" />}><HugeiconsIcon icon={PencilEdit02Icon} className="size-4" /></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Edit {item.title}</DialogTitle><DialogDescription>Ubah nama, link, dan type dokumen.</DialogDescription></DialogHeader><div className="grid gap-3"><div className="grid gap-2"><Label>Nama</Label><Input value={item.title} onChange={(event) => updateItem("title", event.target.value)} /></div><div className="grid gap-2"><Label>Link</Label><Input value={item.url} onChange={(event) => updateItem("url", event.target.value)} type="url" /></div><div className="grid gap-2"><Label>Type</Label><DocumentTypeDropdown value={item.type} onChange={(value) => updateItem("type", value)} /></div></div><DialogFooter><DialogClose render={<Button />}>Selesai</DialogClose></DialogFooter></DialogContent></Dialog><Button type="button" size="icon-sm" variant="destructive" onClick={deleteItem} aria-label="Hapus dokumen"><HugeiconsIcon icon={Delete02Icon} className="size-4" /></Button></div>
        </div>
      </SidebarMenuItem>
    )
  }

  if (!editing) {
    return (
      <aside className="sticky top-[calc(var(--header-height)+1rem)] hidden h-[calc(100svh-var(--header-height)-2rem)] lg:block">
        <Sidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
          <SidebarHeader className="px-2 pt-0 pb-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-foreground">Dokumen Beasiswa</h2>
                <p className="text-sm text-muted-foreground">Pilih dokumen beasiswa.</p>
              </div>
              <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>
            </div>
          </SidebarHeader>
          <ScholarshipSidebarContent scholarship={scholarship} />
        </Sidebar>
      </aside>
    )
  }

  return (
    <aside className="sticky top-[calc(var(--header-height)+1rem)] hidden h-[calc(100svh-var(--header-height)-2rem)] lg:block">
      <Sidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
        <SidebarHeader className="px-2 pt-0 pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Dokumen Beasiswa</h2>
              <p className="text-sm text-muted-foreground">Perubahan masuk setelah Simpan.</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={onCancel}>Batal</Button>
              <Button size="sm" onClick={onSave}>Simpan</Button>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="gap-4 overflow-auto px-0 pt-2">
          <div className="flex gap-2 px-2"><Button type="button" variant="outline" onClick={() => setFolders((current) => [...current, `Folder ${current.length + 1}`])}><HugeiconsIcon icon={FolderIcon} className="size-4" />Buat Folder</Button><AddLinkDialog trigger={<Button type="button" variant="outline"><HugeiconsIcon icon={PlusSignIcon} className="size-4" />Tambah Link</Button>} onAdd={(title, url, type) => type === "Link" ? update({ ...scholarship, links: [...scholarship.links, { title, url }] }) : update({ ...scholarship, documents: [...scholarship.documents, { title, url, type }] })} /></div>
          <SidebarMenu>{folders.map((folder) => <SidebarMenuItem key={folder}><details className="group"><summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-2 hover:bg-muted"><span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"><HugeiconsIcon icon={FolderIcon} strokeWidth={2} className="size-5" /></span><span className="min-w-0 flex-1 truncate text-sm font-medium">{folder}</span><Dialog><DialogTrigger render={<Button type="button" size="icon-sm" variant="outline" onClick={(event) => event.stopPropagation()} aria-label="Edit folder" />}><HugeiconsIcon icon={PencilEdit02Icon} className="size-4" /></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Edit folder</DialogTitle></DialogHeader><Input defaultValue={folder} onChange={(event) => renameFolder(folder, event.target.value)} /><DialogFooter><DialogClose render={<Button />}>Selesai</DialogClose></DialogFooter></DialogContent></Dialog><Button type="button" size="icon-sm" variant="outline" onClick={(event) => { event.stopPropagation(); addItem(folder) }} aria-label="Tambah dokumen"><HugeiconsIcon icon={PlusSignIcon} className="size-4" /></Button><Dialog><DialogTrigger render={<Button type="button" size="icon-sm" variant="destructive" onClick={(event) => event.stopPropagation()} aria-label="Hapus folder" />}><HugeiconsIcon icon={Delete02Icon} className="size-4" /></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Hapus folder {folder}?</DialogTitle></DialogHeader><DialogFooter><DialogClose render={<Button variant="outline" />}>Batal</DialogClose><DialogClose render={<Button type="button" variant="destructive" onClick={() => deleteFolder(folder)} />}>Hapus</DialogClose></DialogFooter></DialogContent></Dialog><HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground transition-transform group-open:rotate-90" /></summary><SidebarMenu className="mt-1 pl-4">{items.filter((item) => item.folder === folder).map(itemRow)}</SidebarMenu></details></SidebarMenuItem>)}</SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </aside>
  )
}

function scholarshipYearData(scholarship: Scholarship): ScholarshipYear {
  return {
    title: scholarship.title,
    levels: scholarship.levels,
    badges: scholarship.badges,
    type: scholarship.type,
    sktm: scholarship.sktm,
    universities: scholarship.universities,
    organizer: scholarship.organizer,
    basis: scholarship.basis,
    deadline: scholarship.deadline,
    status: scholarship.status,
    summary: scholarship.summary,
    description: scholarship.description,
    requirements: scholarship.requirements,
    schemes: scholarship.schemes,
    timeline: scholarship.timeline,
    officialWebsite: scholarship.officialWebsite,
  }
}

function scholarshipFromYearData(scholarship: Scholarship, year: ScholarshipYear): Scholarship {
  return { ...scholarship, ...year }
}

export function AdminScholarshipEditClient({ initialScholarship, activeTab: activeScholarshipTabParam }: { initialScholarship: Scholarship; activeTab?: string }) {
  const initialYears = initialScholarship.years?.[2026] ? initialScholarship.years : { 2026: scholarshipYearData(initialScholarship) }
  const [scholarship, setScholarship] = useState(() => scholarshipFromYearData(initialScholarship, initialYears[2026] ?? scholarshipYearData(initialScholarship)))
  const [yearScholarships, setYearScholarships] = useState<Record<number, ScholarshipYear>>(initialYears)
  const [snapshot, setSnapshot] = useState(initialScholarship)
  const [editing, setEditing] = useState<Editing>({})
  const [years, setYears] = useState(() => sortNumbers(Object.keys(initialYears).map(Number)))
  const [selectedYear, setSelectedYear] = useState(2026)
  const [selectedNewYear, setSelectedNewYear] = useState(2027)
  const [copySourceYear, setCopySourceYear] = useState(2026)
  const [heroTitle, setHeroTitle] = useState(initialScholarship.title)
  const [heroSummary, setHeroSummary] = useState(initialScholarship.summary)
  const [heroWebsite, setHeroWebsite] = useState(initialScholarship.officialWebsite ?? "")
  const [heroPublished, setHeroPublished] = useState(initialScholarship.isPublished ?? true)
  const [heroBadges, setHeroBadges] = useState<string[]>(initialScholarship.badges ?? [])
  const activeScholarshipTab = isScholarshipTab(activeScholarshipTabParam) ? activeScholarshipTabParam : "summary"

  function edit(key: keyof Editing) {
    setSnapshot(structuredClone(scholarship))
    setEditing((current) => ({ ...current, [key]: true }))
  }

  function cancel(key: keyof Editing) {
    setScholarship(snapshot)
    setEditing((current) => ({ ...current, [key]: false }))
  }

  function nextYearScholarships(nextScholarship = scholarship) {
    return { ...yearScholarships, [selectedYear]: scholarshipYearData(nextScholarship) }
  }

  function persistYears(nextYears: Record<number, ScholarshipYear>) {
    fetch(`/api/admin/scholarships/${snapshot.slug}/years`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ years: nextYears }) })
      .catch(() => toast.error("Data tahun gagal disimpan"))
  }

  function selectYear(year: number) {
    const nextYears = nextYearScholarships()
    setYearScholarships(nextYears)
    setSelectedYear(year)
    setScholarship(scholarshipFromYearData(scholarship, nextYears[year] ?? scholarshipYearData(scholarship)))
    persistYears(nextYears)
  }

  function save(key: keyof Editing) {
    setEditing((current) => ({ ...current, [key]: false }))

    if (key !== "summary" && key !== "detail" && key !== "requirements" && key !== "schemes" && key !== "timeline") {
      toast.success("Perubahan tersimpan sementara")
      return
    }

    const label = key === "summary" ? "Ringkasan" : key === "detail" ? "Detail" : key === "requirements" ? "Persyaratan" : key === "schemes" ? "Skema" : "Timeline"

    fetch(`/api/admin/scholarships/${snapshot.slug}/${key}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(scholarship) })
      .then((response) => {
        if (!response.ok) throw new Error()
        const savedYears = nextYearScholarships()
        setYearScholarships(savedYears)
        setSnapshot(scholarship)
        persistYears(savedYears)
        toast.success(`${label} disimpan`)
      })
      .catch(() => toast.error(`${label} gagal disimpan`))
  }

  async function saveHero() {
    const title = heroTitle.trim() || scholarship.title
    const nextScholarship = { ...scholarship, title, slug: slugify(title) || scholarship.slug, summary: heroSummary, officialWebsite: heroWebsite.trim() || undefined, isPublished: heroPublished, badges: heroBadges.map((item) => item.trim()).filter(Boolean) }
    const response = await fetch(`/api/admin/scholarships/${scholarship.slug}/hero`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextScholarship) })

    if (!response.ok) return toast.error("Hero gagal disimpan")

    const savedYears = nextYearScholarships(nextScholarship)
    setScholarship(nextScholarship)
    setYearScholarships(savedYears)
    persistYears(savedYears)
    toast.success("Hero disimpan")
  }

  function addYear() {
    if (!nextNewYear) return toast.error("Semua tahun sudah ada")

    const currentYearData = nextYearScholarships()
    const copiedYear = structuredClone(currentYearData[copySourceYear] ?? scholarshipYearData(scholarship))
    const nextYearData = { ...currentYearData, [nextNewYear]: copiedYear }
    const nextYears = sortNumbers([...years, nextNewYear])

    setYears(nextYears)
    setYearScholarships(nextYearData)
    setSelectedYear(nextNewYear)
    setScholarship(scholarshipFromYearData(scholarship, copiedYear))
    setCopySourceYear(nextNewYear)
    persistYears(nextYearData)
    toast.success(`Tahun ${nextNewYear} ditambahkan`)
  }

  function deleteYear() {
    if (years.length <= 1) return
    const nextYears = sortNumbers(years.filter((year) => year !== selectedYear))
    const nextYear = nextYears.at(-1) ?? nextYears[0]
    const nextYearData = Object.fromEntries(Object.entries(yearScholarships).filter(([year]) => Number(year) !== selectedYear)) as Record<number, ScholarshipYear>

    setYears(nextYears)
    setYearScholarships(nextYearData)
    setSelectedYear(nextYear)
    setScholarship(scholarshipFromYearData(scholarship, nextYearData[nextYear] ?? scholarshipYearData(scholarship)))
    setCopySourceYear(nextYear)
    persistYears(nextYearData)
    toast.success(`Tahun ${selectedYear} dihapus`)
  }

  const availableNewYears = yearOptions.filter((year) => !years.includes(year))
  const nextNewYear = availableNewYears.includes(selectedNewYear) ? selectedNewYear : availableNewYears[0]

  const content = {
    summary: <Summary scholarship={scholarship} editing={editing.summary} update={setScholarship} />,
    detail: <Detail scholarship={scholarship} editing={editing.detail} update={setScholarship} />,
    requirements: <Requirements scholarship={scholarship} editing={editing.requirements} update={setScholarship} />,
    schemes: <Schemes scholarship={scholarship} editing={editing.schemes} update={setScholarship} />,
    timeline: <TimelineEditor scholarship={scholarship} editing={editing.timeline} update={setScholarship} />,
  } satisfies Record<ScholarshipTab, React.ReactNode>

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4">
      <div className="flex justify-end gap-2">
        <Dialog>
          <DialogTrigger render={<Button size="sm" variant="outline" />}>Edit Hero</DialogTrigger>
          <DialogContent className="flex h-[82vh] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden sm:h-[78vh] sm:w-[72rem] sm:max-w-[72rem]">
            <div className="min-h-0 flex-1 overflow-y-auto pr-2">
              <DialogHeader className="mb-4">
                <DialogTitle>Edit hero section</DialogTitle>
                <DialogDescription>Ubah judul, deskripsi, link web asli, dan badge beasiswa.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="scholarship-hero-title">Nama Program</Label>
                  <Input id="scholarship-hero-title" value={heroTitle} onChange={(event) => setHeroTitle(event.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="scholarship-hero-summary">Deskripsi</Label>
                  <Textarea id="scholarship-hero-summary" value={heroSummary} onChange={(event) => setHeroSummary(event.target.value)} />
                </div>
                  <div className="grid gap-2">
                    <Label htmlFor="scholarship-hero-website">Link Web Asli</Label>
                    <Input id="scholarship-hero-website" value={heroWebsite} onChange={(event) => setHeroWebsite(event.target.value)} type="url" />
                  </div>
                  <div className="grid gap-2">
                    <Label>Status Publikasi</Label>
                    <div className="flex gap-2">
                      <Button type="button" variant={heroPublished ? "default" : "outline"} onClick={() => setHeroPublished(true)}>Publish</Button>
                      <Button type="button" variant={heroPublished ? "outline" : "default"} onClick={() => setHeroPublished(false)}>Draft</Button>
                    </div>
                  </div>
                <div className="grid gap-3">
                  <Label>Badge</Label>
                  {heroBadges.map((badge, index) => (
                    <div key={index} className="flex gap-2">
                      <Input value={badge} onChange={(event) => setHeroBadges((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
                      <Button type="button" variant="outline" onClick={() => setHeroBadges((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Hapus</Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" className="w-fit" onClick={() => setHeroBadges((current) => [...current, ""])}>
                    <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
                    Tambah Badge
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter className="border-t bg-background pt-4">
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
              <DialogClose render={<Button onClick={saveHero} />}>Simpan</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger render={<Button size="sm" variant="destructive" disabled={years.length <= 1} />}>
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Hapus Tahun
          </DialogTrigger>
          <DialogContent className="max-w-xs">
            <DialogHeader>
              <DialogTitle>Hapus tahun {selectedYear}?</DialogTitle>
              <DialogDescription>Data tahun ini akan dihapus dari tampilan sementara.</DialogDescription>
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
              <DialogDescription>Pilih tahun 2020-2030. Data tahun baru dibuat dari tahun aktif.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-2">
                <Label>Tahun Baru</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-9 w-full items-center justify-between rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50" disabled={!nextNewYear}>
                    {nextNewYear ?? "Semua tahun sudah ada"}
                    <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-(--anchor-width)">
                    {availableNewYears.map((year) => <DropdownMenuItem key={year} onClick={() => setSelectedNewYear(year)}>{year}</DropdownMenuItem>)}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="grid gap-2">
                <Label>Copy dari tahun</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger className="inline-flex h-9 w-full items-center justify-between rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
                    {copySourceYear}
                    <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-(--anchor-width)">
                    {years.map((year) => <DropdownMenuItem key={year} onClick={() => setCopySourceYear(year)}>{year}</DropdownMenuItem>)}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Batal</DialogClose>
              <DialogClose render={<Button onClick={addYear} disabled={!nextNewYear} />}>Tambah</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ScholarshipDetailHeader scholarship={scholarship} years={years} selectedYear={selectedYear} onYearSelect={selectYear} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <main className="min-w-0 space-y-4">
          <ScholarshipDetailTabs basePath={`/admin/beasiswa/${scholarship.slug}`} activeTab={activeScholarshipTab} label="Tab edit beasiswa" />
          <EditShell title={scholarshipTabs.find(([id]) => id === activeScholarshipTab)?.[1] ?? "Konten"} editing={editing[activeScholarshipTab]} onEdit={() => edit(activeScholarshipTab)} onCancel={() => cancel(activeScholarshipTab)} onSave={() => save(activeScholarshipTab)}>
            {content[activeScholarshipTab]}
          </EditShell>
        </main>
        <DocumentsSidebar scholarship={scholarship} editing={editing.sidebar} update={setScholarship} onEdit={() => edit("sidebar")} onCancel={() => cancel("sidebar")} onSave={() => save("sidebar")} />
      </div>
    </div>
  )
}
