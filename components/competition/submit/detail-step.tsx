"use client"

import { ArrowDown01Icon, Delete02Icon, PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { activityTypes, competitionCategories, participantTypes } from "@/lib/competition/options"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { formatCompetitionDate } from "@/lib/competition/utils"
import { Field, inputClass, required } from "./organizer-step"

function DropdownField({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`${inputClass} inline-flex w-full items-center justify-between`}>
        {value}
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        {options.map((option) => (
          <DropdownMenuItem key={option} onClick={() => onChange(option)}>
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DateField({ name, date, minDate, onChange }: { name: string; date?: Date; minDate?: Date; onChange: (date?: Date) => void }) {
  return (
    <Popover>
      <input name={name} value={date?.toISOString() ?? ""} required className="sr-only" tabIndex={-1} onChange={() => {}} />
      <PopoverTrigger className={`${inputClass} inline-flex w-full items-center text-left`}>
        {date ? formatCompetitionDate(date) : "Pilih tanggal"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={onChange} disabled={minDate ? { before: minDate } : undefined} />
      </PopoverContent>
    </Popover>
  )
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "")
}

function preventNonDigitInput(event: React.FormEvent<HTMLInputElement>) {
  const nativeEvent = event.nativeEvent as InputEvent
  if (nativeEvent.data && /\D/.test(nativeEvent.data)) event.preventDefault()
}

export function DetailStep() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([competitionCategories[0]])
  const [categorySearch, setCategorySearch] = useState("")
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([participantTypes[0]])
  const [activityType, setActivityType] = useState("Online & Offline")
  const [waves, setWaves] = useState([1])
  const [dates, setDates] = useState<Record<number, { start?: Date; end?: Date }>>({})
  const posterInputRef = useRef<HTMLInputElement>(null)
  const [posters, setPosters] = useState<{ file: File; url: string }[]>([])
  const filteredCategories = competitionCategories.filter((category) => category.toLowerCase().includes(categorySearch.toLowerCase()))
  const participantValue = selectedParticipants.includes("Umum") ? "Umum" : selectedParticipants.join(", ")
  const toggleCategory = (category: string) => setSelectedCategories((current) => current.includes(category) ? current.length > 1 ? current.filter((item) => item !== category) : current : [...current, category])
  const toggleParticipant = (participant: string) => setSelectedParticipants((current) => participant === "Umum" ? ["Umum"] : current.includes(participant) ? current.filter((item) => item !== participant) : [...current.filter((item) => item !== "Umum"), participant])
  const addWave = () => setWaves((current) => [...current, (current.at(-1) ?? 0) + 1])
  const removeWave = (wave: number) => {
    setWaves((current) => current.filter((item) => item !== wave))
    setDates((current) => {
      const next = { ...current }
      delete next[wave]
      return next
    })
  }
  const updatePosterInput = (files: File[]) => {
    if (!posterInputRef.current) return
    const dataTransfer = new DataTransfer()
    files.forEach((file) => dataTransfer.items.add(file))
    posterInputRef.current.files = dataTransfer.files
  }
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
    updatePosterInput(validFiles)
  }
  const removePoster = (file: File) => setPosterFiles(posters.filter((poster) => poster.file !== file).map((poster) => poster.file))

  useEffect(() => () => posters.forEach((poster) => URL.revokeObjectURL(poster.url)), [posters])

  return (
    <section data-step="detail">
      <div className="grid gap-5">
        <Field label={<>Judul Event{required}</>}>
          <Input name="eventTitle" placeholder="Masukkan judul event" required />
        </Field>
        <Field label={<>Keterangan / Caption{required}</>}>
          <textarea name="eventCaption" className="min-h-40 rounded-lg border bg-background px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Keterangan event..." required />
        </Field>

        <Field label={<>Kategori Lomba{required}</>} hint="Kalau event punya beberapa lomba, pilih semua kategori yang tersedia. Biaya pendaftaran akan diisi per kategori pada tiap gelombang.">
          <input type="hidden" name="category" value={selectedCategories.join(", ")} />
          <input type="hidden" name="categoriesJson" value={JSON.stringify(selectedCategories)} />
          <DropdownMenu>
            <DropdownMenuTrigger className={`${inputClass} inline-flex w-full items-center justify-between`}>
              <span className="truncate">{selectedCategories.join(", ")}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-(--anchor-width) p-2">
              <Input className="mb-2 h-9" placeholder="Cari kategori" value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
              {filteredCategories.map((category) => (
                <DropdownMenuCheckboxItem key={category} checked={selectedCategories.includes(category)} onCheckedChange={() => toggleCategory(category)} onSelect={(event) => event.preventDefault()}>
                  {category}
                </DropdownMenuCheckboxItem>
              ))}
              {filteredCategories.length === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">Kategori tidak ditemukan</p>}
            </DropdownMenuContent>
          </DropdownMenu>
        </Field>

        <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Label className="text-sm font-medium">Masa Pendaftaran{required}</Label>
            <Button size="sm" type="button" onClick={addWave}>
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
              Tambah Gelombang
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {waves.map((wave, index) => (
              <div key={wave} className="overflow-hidden rounded-2xl border bg-background shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">Gelombang {index + 1} {required}</p>
                    <p className="text-xs text-muted-foreground">Tanggal dan biaya pendaftaran</p>
                  </div>
                  <Button size="xs" variant="destructive" type="button" disabled={waves.length === 1} onClick={() => removeWave(wave)}>
                    <HugeiconsIcon icon={Delete02Icon} className="size-3" />
                    Hapus
                  </Button>
                </div>
                <div className="grid gap-4 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={<>Mulai{required}</>}>
                      <DateField name={`registrationStart-${wave}`} date={dates[wave]?.start} onChange={(date) => setDates((current) => ({ ...current, [wave]: { start: date, end: current[wave]?.end && date && current[wave].end < date ? undefined : current[wave]?.end } }))} />
                    </Field>
                    <Field label={<>Berakhir{required}</>}>
                      <DateField name={`registrationEnd-${wave}`} date={dates[wave]?.end} minDate={dates[wave]?.start} onChange={(date) => setDates((current) => ({ ...current, [wave]: { ...current[wave], end: date } }))} />
                    </Field>
                  </div>
                  <Field label={<>Biaya Pendaftaran{required}</>} hint="Isi 0 kalau kategori gratis.">
                    <div className="grid gap-2">
                      {selectedCategories.map((category, categoryIndex) => (
                        <div key={category} className="grid gap-2 rounded-lg border bg-muted/20 p-3 sm:grid-cols-[1fr_10rem] sm:items-center">
                          <Label className="text-sm font-medium">{category}</Label>
                          <Input name={`registrationFee-${wave}-${categoryIndex}`} type="text" inputMode="numeric" pattern="[0-9]*" placeholder="0" required onBeforeInput={preventNonDigitInput} onPaste={(event) => { event.preventDefault(); event.currentTarget.value = digitsOnly(event.clipboardData.getData("text")) }} onChange={(event) => { event.currentTarget.value = digitsOnly(event.currentTarget.value) }} />
                        </div>
                      ))}
                    </div>
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label={<>Sasaran Peserta{required}</>}>
            <input type="hidden" name="participant" value={participantValue} />
            <DropdownMenu>
              <DropdownMenuTrigger className={`${inputClass} inline-flex w-full items-center justify-between`}>
                <span className="truncate">{participantValue}</span>
                <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-(--anchor-width)">
                {participantTypes.map((participant) => (
                  <DropdownMenuCheckboxItem key={participant} checked={selectedParticipants.includes(participant)} onCheckedChange={() => toggleParticipant(participant)}>
                    {participant}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </Field>
          <Field label={<>Teknis Kegiatan {required}</>}>
            <input type="hidden" name="activityType" value={activityType} />
            <DropdownField options={[...activityTypes]} value={activityType} onChange={setActivityType} />
          </Field>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label={<>Link Pendaftaran{required}</>}>
            <Input name="registrationLink" placeholder="Masukkan link pendaftaran" required />
          </Field>
          <Field label={<>Link Panduan{required}</>}>
            <Input name="guideLink" placeholder="Masukkan link panduan" required />
          </Field>
        </div>

        <Field label={<>Upload Poster <span className="text-xs text-muted-foreground">(max. 5 file, total 5MB)</span>{required}</>} hint="Poster akan dioptimasi ke WebP sebelum upload. Maksimal 5 file dengan total 5MB setelah optimasi.">
          <Input ref={posterInputRef} name="eventPoster" type="file" accept="image/*" multiple required onChange={(event) => setPosterFiles(Array.from(event.target.files ?? []))} />
          {posters.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {posters.map((poster) => (
                <div key={poster.url} className="relative size-24 overflow-hidden rounded-lg border bg-muted">
                  <Image src={poster.url} alt={poster.file.name} fill sizes="96px" unoptimized className="object-cover" />
                  <Button aria-label={`Hapus ${poster.file.name}`} className="absolute top-1 right-1 size-6 rounded-full bg-white p-0 text-destructive hover:bg-white/90 hover:text-destructive" size="icon" type="button" variant="outline" onClick={() => removePoster(poster.file)}>
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Field>
      </div>
    </section>
  )
}
