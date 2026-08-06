"use client"

import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { formatCompetitionDate } from "@/lib/competition/utils"
import { Field, inputClass, required } from "./organizer-step"

const trainingCategories = ["Teknologi & Pemrograman", "Data Science & Artificial Intelligence", "UI/UX & Desain Produk", "Desain Grafis & Kreatif", "Digital Marketing", "Bisnis & Kewirausahaan", "Keuangan & Investasi", "Karier & Persiapan Kerja", "Kepemimpinan & Organisasi", "Komunikasi & Public Speaking", "Bahasa Asing", "Penulisan & Karya Ilmiah", "Pendidikan & Pengajaran", "Penelitian & Akademik", "Kesehatan", "Pengembangan Diri", "Content Creation & Media", "Fotografi & Videografi", "Teknik & Rekayasa", "Sosial & Pengabdian Masyarakat", "Keagamaan", "Sertifikasi Profesi", "Lainnya"]
const trainingFormats = ["Bootcamp", "Workshop", "Seminar", "Webinar", "Training", "Kelas", "Mentoring", "Sertifikasi", "Konferensi", "Bimbingan Teknis"]
const participants = ["Mahasiswa", "SMA", "SMP", "SD", "Umum"]
const activityTypes = ["Online & Offline", "Online", "Offline"]

function DropdownField({ options, value, onChange, searchable = false }: { options: string[]; value: string; onChange: (value: string) => void; searchable?: boolean }) {
  const [search, setSearch] = useState("")
  const filteredOptions = options.filter((option) => option.toLowerCase().includes(search.toLowerCase()))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`${inputClass} inline-flex w-full items-center justify-between`}>
        {value}
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width) p-2">
        {searchable && <Input className="mb-2 h-9" placeholder="Cari kategori" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />}
        {filteredOptions.map((option) => <DropdownMenuItem key={option} onClick={() => onChange(option)}>{option}</DropdownMenuItem>)}
        {filteredOptions.length === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">Kategori tidak ditemukan</p>}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DateField({ name, date, minDate, onChange }: { name: string; date?: Date; minDate?: Date; onChange: (date?: Date) => void }) {
  return (
    <Popover>
      <input name={name} value={date?.toISOString() ?? ""} required className="sr-only" tabIndex={-1} onChange={() => {}} />
      <PopoverTrigger className={`${inputClass} inline-flex w-full items-center text-left`}>{date ? formatCompetitionDate(date) : "Pilih tanggal"}</PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={date} onSelect={onChange} disabled={minDate ? { before: minDate } : undefined} /></PopoverContent>
    </Popover>
  )
}

export function TrainingDetailStep() {
  const [category, setCategory] = useState(trainingCategories[0])
  const [format, setFormat] = useState(trainingFormats[0])
  const [participant, setParticipant] = useState(participants[0])
  const [activityType, setActivityType] = useState(activityTypes[0])
  const [dates, setDates] = useState<{ start?: Date; end?: Date }>({})
  const posterInputRef = useRef<HTMLInputElement>(null)
  const [posters, setPosters] = useState<{ file: File; url: string }[]>([])

  const setPosterFiles = (files: File[]) => {
    if (files.length > maxCompetitionPosterFiles) toast.error("Poster maksimal 5 file")
    const selectedFiles = files.slice(0, maxCompetitionPosterFiles)
    let totalSize = 0
    const validFiles = selectedFiles.filter((file) => {
      totalSize += file.size
      return totalSize <= maxCompetitionPosterTotalSize
    })

    if (validFiles.length < selectedFiles.length) toast.error("Total poster maksimal 5MB")
    posters.forEach((poster) => URL.revokeObjectURL(poster.url))
    setPosters(validFiles.map((file) => ({ file, url: URL.createObjectURL(file) })))

    if (!posterInputRef.current) return
    const dataTransfer = new DataTransfer()
    validFiles.forEach((file) => dataTransfer.items.add(file))
    posterInputRef.current.files = dataTransfer.files
  }

  useEffect(() => () => posters.forEach((poster) => URL.revokeObjectURL(poster.url)), [posters])

  return (
    <section data-step="detail">
      <div className="grid gap-5">
        <Field label={<>Judul Pelatihan{required}</>}><Input name="eventTitle" placeholder="Masukkan judul pelatihan" required /></Field>
        <Field label={<>Keterangan / Caption{required}</>}><textarea name="eventCaption" className="min-h-40 rounded-lg border bg-background px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Keterangan pelatihan..." required /></Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label={<>Kategori Pelatihan{required}</>}><input type="hidden" name="category" value={category} /><DropdownField options={trainingCategories} value={category} onChange={setCategory} searchable /></Field>
          <Field label={<>Format Pelatihan{required}</>}><input type="hidden" name="format" value={format} /><DropdownField options={trainingFormats} value={format} onChange={setFormat} /></Field>
          <Field label={<>Sasaran Peserta{required}</>}><input type="hidden" name="participant" value={participant} /><DropdownField options={participants} value={participant} onChange={setParticipant} /></Field>
          <Field label={<>Teknis Kegiatan{required}</>}><input type="hidden" name="activityType" value={activityType} /><DropdownField options={activityTypes} value={activityType} onChange={setActivityType} /></Field>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label={<>Mulai Pendaftaran{required}</>}><DateField name="registrationStart-1" date={dates.start} onChange={(date) => setDates((current) => ({ start: date, end: current.end && date && current.end < date ? undefined : current.end }))} /></Field>
          <Field label={<>Berakhir Pendaftaran{required}</>}><DateField name="registrationEnd-1" date={dates.end} minDate={dates.start} onChange={(date) => setDates((current) => ({ ...current, end: date }))} /></Field>
        </div>
        <Field label="Biaya Pendaftaran" hint="Kosong berarti gratis."><Input name="registrationFee-1-0" inputMode="numeric" placeholder="0" /></Field>
        <Field label={<>Link Pendaftaran{required}</>}><Input name="registrationLink" placeholder="Masukkan link pendaftaran" required /></Field>
        <Field label={<>Upload Poster <span className="text-xs text-muted-foreground">(max. 5 file, total 5MB)</span>{required}</>}>
          <Input ref={posterInputRef} name="eventPoster" type="file" accept="image/*" multiple required onChange={(event) => setPosterFiles(Array.from(event.target.files ?? []))} />
          {posters.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{posters.map((poster) => <div key={poster.url} className="relative size-24 overflow-hidden rounded-lg border bg-muted"><Image src={poster.url} alt={poster.file.name} fill sizes="96px" unoptimized className="object-cover" /><Button aria-label={`Hapus ${poster.file.name}`} className="absolute top-1 right-1 size-6 rounded-full bg-white p-0 text-destructive hover:bg-white/90 hover:text-destructive" size="icon" type="button" variant="outline" onClick={() => setPosterFiles(posters.filter((item) => item.file !== poster.file).map((item) => item.file))}>×</Button></div>)}</div>}
        </Field>
      </div>
    </section>
  )
}
