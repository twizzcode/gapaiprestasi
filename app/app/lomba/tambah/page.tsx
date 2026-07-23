"use client"

import { ArrowDown01Icon, Delete02Icon, PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { CompetitionCard, type CompetitionCardData } from "@/components/competition-card"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

const inputClass = "h-10 rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
const textareaClass = `${inputClass} min-h-28 py-3`
const required = <span className="text-destructive">*</span>

function Field({
  label,
  children,
  hint,
}: {
  label: React.ReactNode
  children: React.ReactNode
  hint?: string
}) {
  return (
    <div className="grid gap-2">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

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

function DateField({ name }: { name: string }) {
  const [date, setDate] = useState<Date>()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <Popover>
      <input name={name} value={date?.toISOString() ?? ""} required className="sr-only" tabIndex={-1} onChange={() => {}} />
      <PopoverTrigger className={`${inputClass} inline-flex w-full items-center text-left`}>
        {date ? date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "Pilih tanggal"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={setDate} disabled={{ before: today }} />
      </PopoverContent>
    </Popover>
  )
}

function StepHeader() {
  const steps = [
    ["penyelenggara", "Penyelenggara", "Data panitia"],
    ["detail", "Detail Lomba", "Info event"],
    ["pengecekan", "Pengecekan Ulang", "Cek data"],
    ["konfirmasi", "Konfirmasi Admin", "Status submit"],
  ]

  return (
    <StepperList className="w-full overflow-x-auto pb-4">
      {steps.map(([value, title, description]) => (
        <StepperItem key={value} value={value}>
          <StepperTrigger className="min-w-44 justify-start rounded-lg p-2 data-[state=active]:bg-muted">
            <StepperIndicator />
            <span className="grid gap-0.5 text-left">
              <StepperTitle>{title}</StepperTitle>
              <StepperDescription>{description}</StepperDescription>
            </span>
          </StepperTrigger>
          <StepperSeparator />
        </StepperItem>
      ))}
    </StepperList>
  )
}

function OrganizerStep() {
  return (
    <section data-step="penyelenggara">
      <div className="grid gap-5">
        <Field label={<>Nama Penyelenggara{required}</>}>
          <Input name="organizerName" placeholder="Masukkan nama penyelenggara" required />
        </Field>
        <Field label={<>Alamat{required}</>}>
          <textarea name="organizerAddress" className={textareaClass} placeholder="Alamat penyelenggara..." required />
        </Field>
        <Field label={<>Deskripsi Singkat Penyelenggara{required}</>}>
          <textarea name="organizerDescription" className="min-h-36 rounded-lg border bg-background px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Deskripsi singkat penyelenggara..." required />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label={<>Media Sosial Instagram{required}</>}>
            <Input name="organizerInstagram" placeholder="@MediaSosial" required />
          </Field>
          <Field label="TikTok">
            <Input name="organizerTiktok" placeholder="@TikTok" />
          </Field>
          <Field label="Website">
            <Input name="organizerWebsite" placeholder="Website" />
          </Field>
          <Field label={<>Nomor WhatsApp Narahubung{required}</>}>
            <Input name="organizerWhatsapp" placeholder="Masukkan nomor whatsapp" required />
          </Field>
        </div>
        <Field label={<>Logo Penyelenggara <span className="text-xs text-muted-foreground">(max. 500KB)</span>{required}</>}>
          <Input name="organizerLogo" type="file" required />
        </Field>
      </div>
    </section>
  )
}

function DetailStep() {
  const [category, setCategory] = useState("Business Plan")
  const [participant, setParticipant] = useState("Mahasiswa")
  const [activityType, setActivityType] = useState("Online")
  const [waves, setWaves] = useState([1])
  const addWave = () => setWaves((current) => [...current, (current.at(-1) ?? 0) + 1])
  const removeWave = (wave: number) => setWaves((current) => current.filter((item) => item !== wave))

  return (
    <section data-step="detail">
      <div className="grid gap-5">
        <Field label={<>Judul Event{required}</>}>
          <Input name="eventTitle" placeholder="Masukkan judul event" required />
        </Field>
        <Field label={<>Keterangan / Caption{required}</>}>
          <textarea name="eventCaption" className="min-h-40 rounded-lg border bg-background px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Keterangan event..." required />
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
              <div key={wave} className="rounded-xl border bg-background p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wide">Gelombang {index + 1} {required}</p>
                  <Button size="xs" variant="destructive" type="button" disabled={waves.length === 1} onClick={() => removeWave(wave)}>
                    <HugeiconsIcon icon={Delete02Icon} className="size-3" />
                    Hapus
                  </Button>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <DateField name={`registrationStart-${wave}`} />
                  <span className="text-xs text-muted-foreground">s/d</span>
                  <DateField name={`registrationEnd-${wave}`} />
                </div>
                <Field label={<>Biaya Pendaftaran{required}</>} hint="Kalau lomba gratis, isi biaya pendaftaran dengan 0.">
                  <Input name={`registrationFee-${wave}`} placeholder="Masukkan biaya pendaftaran" required />
                </Field>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Field label={<>Kategori{required}</>}>
            <input type="hidden" name="category" value={category} />
            <DropdownField
              options={["Business Plan", "Esai", "Karya Tulis Ilmiah", "Desain", "Debat", "Olimpiade"]}
              value={category}
              onChange={setCategory}
            />
          </Field>
          <Field label={<>Sasaran Peserta{required}</>}>
            <input type="hidden" name="participant" value={participant} />
            <DropdownField
              options={["Mahasiswa", "SMA", "SMP", "SD", "Umum"]}
              value={participant}
              onChange={setParticipant}
            />
          </Field>
          <Field label={<>Teknis Kegiatan {required}</>}>
            <input type="hidden" name="activityType" value={activityType} />
            <DropdownField
              options={["Online", "Offline", "Hybrid"]}
              value={activityType}
              onChange={setActivityType}
            />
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

        <Field label={<>Upload Poster <span className="text-xs text-muted-foreground">(max. 2MB)</span>{required}</>}>
          <Input name="eventPoster" type="file" required />
        </Field>
      </div>
    </section>
  )
}

const defaultPreviewCompetition: CompetitionCardData = {
  name: "Judul Lomba Baru",
  type: "Business Plan",
  organizer: "Nama Penyelenggara",
  participant: "Mahasiswa",
  fee: "Rp 0",
  location: "Online",
  deadline: "9 Juli 2026",
  likes: 0,
  views: "0x",
}

function ReviewStep({ competition }: { competition: CompetitionCardData }) {
  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">Pengecekan Ulang</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-[20rem_1fr]">
        <div className="max-w-xs">
          <CompetitionCard competition={competition} />
        </div>
        <div className="grid h-fit gap-4 text-sm text-muted-foreground">
          <p>Pastikan data penyelenggara, detail lomba, masa pendaftaran, biaya, dan kontak sudah benar.</p>
          <p className="font-medium text-foreground">Klik submit untuk kirim data lomba ke database.</p>
        </div>
      </div>
    </section>
  )
}

function ConfirmationStep() {
  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">Konfirmasi Admin</h2>
      <div className="mt-6 rounded-xl border bg-background p-4">
        <p className="text-sm text-muted-foreground">Data lomba sudah masuk ke admin.</p>
        <p className="mt-2 text-sm font-medium text-foreground">Status: Pengajuan</p>
      </div>
    </section>
  )
}

export default function Page() {
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState("penyelenggara")
  const [formValues, setFormValues] = useState<Record<string, FormDataEntryValue>>({})
  const [previewImage, setPreviewImage] = useState<string>()
  const [organizerPreviewImage, setOrganizerPreviewImage] = useState<string>()
  const [preview, setPreview] = useState(defaultPreviewCompetition)

  useEffect(() => () => {
    if (previewImage) URL.revokeObjectURL(previewImage)
    if (organizerPreviewImage) URL.revokeObjectURL(organizerPreviewImage)
  }, [previewImage, organizerPreviewImage])

  const validateStepFields = (stepName: string, message: string) => {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[data-step="${stepName}"] input, [data-step="${stepName}"] textarea`)
    if (!fields) return false

    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity()
        toast.error(message)
        return false
      }
    }

    return true
  }

  const collectStepData = (stepName: string) => {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[data-step="${stepName}"] input, [data-step="${stepName}"] textarea`)
    if (!fields) return {}

    return Object.fromEntries(Array.from(fields).filter((field) => field.name).map((field) => [field.name, field instanceof HTMLInputElement && field.type === "file" ? field.files?.[0] ?? "" : field.value]))
  }

  const updatePreview = (values: Record<string, FormDataEntryValue>) => {
    const fee = Number(values["registrationFee-1"] || 0)
    const deadline = values["registrationEnd-1"]
    const poster = values.eventPoster instanceof File ? URL.createObjectURL(values.eventPoster) : undefined
    const organizerLogo = values.organizerLogo instanceof File ? URL.createObjectURL(values.organizerLogo) : undefined

    if (previewImage) URL.revokeObjectURL(previewImage)
    if (organizerPreviewImage) URL.revokeObjectURL(organizerPreviewImage)
    setPreviewImage(poster)
    setOrganizerPreviewImage(organizerLogo)

    setPreview({
      name: String(values.eventTitle || defaultPreviewCompetition.name),
      image: poster,
      type: String(values.category || defaultPreviewCompetition.type),
      organizer: String(values.organizerName || defaultPreviewCompetition.organizer),
      organizerImage: organizerLogo,
      participant: String(values.participant || defaultPreviewCompetition.participant),
      fee: fee > 0 ? `Rp ${fee.toLocaleString("id-ID")}` : "Gratis",
      location: String(values.activityType || defaultPreviewCompetition.location),
      deadline: deadline ? new Date(String(deadline)).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : defaultPreviewCompetition.deadline,
      likes: 0,
      views: "0x",
    })
  }

  const validateStep = (value: string, direction: "next" | "prev") => {
    if (direction !== "next") return true
    if (step === "penyelenggara" && value === "detail") {
      const isValid = validateStepFields("penyelenggara", "Lengkapi data penyelenggara terlebih dahulu")
      if (isValid) setFormValues((current) => ({ ...current, ...collectStepData("penyelenggara") }))
      return isValid
    }
    if (step === "detail" && value === "pengecekan") {
      const isValid = validateStepFields("detail", "Lengkapi detail lomba terlebih dahulu")
      if (isValid) {
        const values = { ...formValues, ...collectStepData("detail") }
        setFormValues(values)
        updatePreview(values)
      }
      return isValid
    }
    return true
  }

  const goToStep = (value: string, direction: "next" | "prev") => {
    if (validateStep(value, direction)) setStep(value)
  }

  const submitCompetition = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      const response = await fetch("/api/competitions", {
        method: "POST",
        body: new FormData(event.currentTarget),
      })

      if (!response.ok) throw new Error("Failed to submit competition")

      toast.success("Lomba berhasil dikirim ke database")
      setStep("konfirmasi")
    } catch {
      toast.error("Gagal mengirim lomba ke database")
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 md:py-12">
      <Stepper value={step} onValueChange={setStep} activationMode="manual" onValidate={validateStep}>
        <StepHeader />
        <form ref={formRef} noValidate className="grid gap-6" onSubmit={submitCompetition}>
          <StepperContent value="penyelenggara" forceMount className={step === "penyelenggara" ? undefined : "hidden"}>
            <OrganizerStep />
            <div className="mt-6 flex justify-end">
              <Button type="button" className="cursor-pointer" onClick={() => goToStep("detail", "next")}>Lanjut Detail</Button>
            </div>
          </StepperContent>

          <StepperContent value="detail" forceMount className={step === "detail" ? undefined : "hidden"}>
            <DetailStep />
            <div className="mt-6 flex justify-between gap-2">
              <Button type="button" variant="outline" className="cursor-pointer" onClick={() => goToStep("penyelenggara", "prev")}>Kembali</Button>
              <Button type="button" className="cursor-pointer" onClick={() => goToStep("pengecekan", "next")}>Lanjut Pengecekan</Button>
            </div>
          </StepperContent>

          <StepperContent value="pengecekan" forceMount className={step === "pengecekan" ? undefined : "hidden"}>
            <ReviewStep competition={preview} />
            <div className="mt-6 flex justify-between gap-2">
              <Button type="button" variant="outline" className="cursor-pointer" onClick={() => goToStep("detail", "prev")}>Kembali</Button>
              <Button type="submit">Submit ke Database</Button>
            </div>
          </StepperContent>

          <StepperContent value="konfirmasi" forceMount className={step === "konfirmasi" ? undefined : "hidden"}>
            <ConfirmationStep />
            <div className="mt-6 flex justify-between gap-2">
              <Button type="button" variant="outline" className="cursor-pointer" onClick={() => goToStep("pengecekan", "prev")}>Kembali</Button>
              <Button type="button" disabled>Selesai</Button>
            </div>
          </StepperContent>
        </form>
      </Stepper>
    </div>
  )
}
