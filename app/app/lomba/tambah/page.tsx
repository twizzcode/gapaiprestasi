"use client"

import { BookOpen02Icon, Bookmark02Icon, Calendar02Icon, Call02Icon, Globe02Icon, InstagramIcon, Location01Icon, Location06Icon, MoneyBag02Icon, Share03Icon, TiktokIcon, UserGroupIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { CompetitionCard, Organizer, type CompetitionCardData } from "@/components/competition/card"
import { DetailStep } from "@/components/competition/submit/detail-step"
import { OrganizerStep } from "@/components/competition/submit/organizer-step"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { competitionPriceRange, formatCompetitionDate, formatCompetitionPrice } from "@/lib/competition/utils"
import { imageToWebp, imagesToWebp } from "@/lib/competition/image-webp"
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

const actionClass = "mt-6 flex pt-4"
const adminWhatsappUrl = `https://wa.me/628815897488?text=${encodeURIComponent("Halo admin, saya sudah upload lomba dan ingin konfirmasi pengajuan.")}`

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
  description: "Keterangan lomba akan tampil di sini.",
  organizerAddress: "Alamat penyelenggara akan tampil di sini.",
  organizerDescription: "Deskripsi penyelenggara akan tampil di sini.",
}

function ReviewStep({ competition }: { competition: CompetitionCardData }) {
  const contacts = [
    [InstagramIcon, competition.organizerInstagram ? `https://instagram.com/${competition.organizerInstagram}` : undefined, "Instagram"],
    [TiktokIcon, competition.organizerTiktok ? `https://www.tiktok.com/@${competition.organizerTiktok}` : undefined, "TikTok"],
    [Globe02Icon, competition.organizerWebsite, "Website"],
    [Call02Icon, competition.organizerWhatsapp ? `https://wa.me/${competition.organizerWhatsapp.replace(/^0/, "62")}` : undefined, "WhatsApp"],
  ] as const
  const dateLabel = (value: string) => value ? formatCompetitionDate(value) : "-"
  const waveCount = competition.registrationWaves?.length ?? 0
  const categoryCount = competition.registrationWaves?.[0] ? Object.keys(competition.registrationWaves[0].fees).length : 0
  const dateRows = competition.registrationWaves?.map((wave, index) => waveCount === 1 ? `${dateLabel(wave.start)} - ${dateLabel(wave.end)}` : `Gelombang ${index + 1}: ${dateLabel(wave.start)} - ${dateLabel(wave.end)}`) ?? [competition.deadline]
  const feeRows = competition.registrationWaves?.flatMap((wave, index) => {
    const entries = Object.entries(wave.fees)
    if (waveCount === 1) return entries.map(([category, price]) => `${category}: ${formatCompetitionPrice(price)}`)
    if (categoryCount === 1) return [`Gelombang ${index + 1}: ${formatCompetitionPrice(entries[0]?.[1] ?? "0")}`]
    return [`Gelombang ${index + 1}`, ...entries.map(([category, price]) => `${category}: ${formatCompetitionPrice(price)}`)]
  }) ?? [competition.fee]

  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">Pengecekan Ulang</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-[20rem_1fr]">
        <div className="max-w-xs">
          <CompetitionCard competition={competition} />
        </div>
        <div className="space-y-4">
          <div className="h-fit space-y-4 rounded-xl border bg-background p-4">
            <div className="space-y-2">
              <h3 className="text-xl leading-tight font-semibold">{competition.name}</h3>
              <Badge variant="secondary">{competition.type}</Badge>
            </div>
            <div className="space-y-3 border-t pt-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <HugeiconsIcon icon={UserGroupIcon} className="mt-0.5 size-4 shrink-0" />
                <span>{competition.participant}</span>
              </div>
              <div className="flex items-start gap-2">
                <HugeiconsIcon icon={MoneyBag02Icon} className="mt-0.5 size-4 shrink-0" />
                <div className="grid gap-1">
                  {feeRows.map((row) => <span key={row}>{row}</span>)}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0" />
                <span>{competition.location}</span>
              </div>
              <div className="flex items-start gap-2">
                <HugeiconsIcon icon={Calendar02Icon} className="mt-0.5 size-4 shrink-0" />
                <div className="grid gap-1">
                  {dateRows.map((row) => <span key={row}>{row}</span>)}
                </div>
              </div>
            </div>
            <div className="border-t pt-4">
              <Organizer image={competition.organizerImage} organizer={competition.organizer} />
            </div>
            <div className="flex gap-2 border-t pt-4">
              {competition.guideUrl && (
                <a className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" href={competition.guideUrl} rel="noreferrer" target="_blank">
                  <HugeiconsIcon icon={BookOpen02Icon} className="size-4" />
                  Buku Panduan
                </a>
              )}
              <Button aria-label="Simpan lomba" className="aspect-square h-10 p-0" type="button" variant="outline">
                <HugeiconsIcon icon={Bookmark02Icon} className="size-4" />
              </Button>
              <Button aria-label="Bagikan lomba" className="aspect-square h-10 p-0" type="button" variant="outline">
                <HugeiconsIcon icon={Share03Icon} className="size-4" />
              </Button>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">{competition.description}</p>
          </div>
          <div className="rounded-xl border bg-background p-4 text-center">
            <div className="mx-auto mb-3 flex size-16 items-center justify-center overflow-hidden rounded-full bg-muted">
              {competition.organizerImage && <Image src={competition.organizerImage} alt={competition.organizer} width={64} height={64} unoptimized={competition.organizerImage.startsWith("blob:")} className="size-full object-cover" />}
            </div>
            <h4 className="font-semibold">{competition.organizer}</h4>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{competition.organizerDescription}</p>
            <div className="mt-3 flex items-start justify-center gap-2 text-sm text-muted-foreground">
              <HugeiconsIcon icon={Location06Icon} className="mt-0.5 size-4 shrink-0" />
              <span>{competition.organizerAddress}</span>
            </div>
            {contacts.some(([, href]) => href) && (
              <div className="mt-4 flex justify-center gap-2">
                {contacts.map(([icon, href, label]) => href && (
                  <a key={label} aria-label={label} className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" href={href} rel="noreferrer" target="_blank">
                    <HugeiconsIcon icon={icon} className="size-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function ConfirmationStep() {
  return (
    <section>
      <div className="rounded-xl border bg-background p-4 text-center">
        <h2 className="text-lg font-semibold tracking-tight">Konfirmasi Admin</h2>
        <p className="mt-2 text-sm text-muted-foreground">Data lomba sudah masuk ke admin. Silakan konfirmasi ke admin lewat WhatsApp.</p>
        <p className="mt-4 text-sm font-medium text-foreground">Status: Pengajuan</p>
      </div>
      <div className={`${actionClass} justify-between gap-2`}>
        <Button nativeButton={false} render={<a href="/lomba" />} variant="outline" className="flex-1 cursor-pointer">Kembali</Button>
        <Button nativeButton={false} render={<a href={adminWhatsappUrl} target="_blank" rel="noreferrer" />} className="flex-1 cursor-pointer">Konfirmasi ke Admin</Button>
      </div>
    </section>
  )
}

function MediaPartnerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const requirements = [
    "Isi form pengajuan lomba sampai selesai.",
    "Setelah submit, konfirmasi ke admin melalui WhatsApp agar pengajuan bisa segera dicek.",
    "Minimal follow 5 akun @gapaiprestasi.id, lalu kirim bukti follow saat menghubungi admin.",
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Informasi Media Partner Gapai Prestasi</DialogTitle>
          <DialogDescription>
            Lomba yang disetujui akan dibantu publikasi melalui kanal media sosial Gapai Prestasi: Instagram, TikTok, Telegram, WhatsApp, Threads, dan X.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 border-t pt-4">
          <p className="text-sm font-medium">Syarat pengajuan</p>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            {requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
          </ol>
        </div>
        <DialogFooter>
          <DialogClose render={<Button className="w-full sm:w-auto" />}>Saya Mengerti</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function Page() {
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState("penyelenggara")
  const [formValues, setFormValues] = useState<Record<string, FormDataEntryValue | FileList>>({})
  const [previewImage, setPreviewImage] = useState<string>()
  const [organizerPreviewImage, setOrganizerPreviewImage] = useState<string>()
  const [preview, setPreview] = useState(defaultPreviewCompetition)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMediaPartnerDialogOpen, setIsMediaPartnerDialogOpen] = useState(true)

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

    return Object.fromEntries(Array.from(fields).filter((field) => field.name).map((field) => [field.name, field instanceof HTMLInputElement && field.type === "file" ? field.name === "eventPoster" ? field.files ?? "" : field.files?.[0] ?? "" : field.value]))
  }

  const updatePreview = (values: Record<string, FormDataEntryValue | FileList>) => {
    const fees = Object.entries(values)
      .filter(([key]) => key.startsWith("registrationFee-"))
      .map(([, value]) => Number(value))
      .filter((value) => Number.isFinite(value))
    const fee = competitionPriceRange(fees)
    const deadline = values["registrationEnd-1"]
    const selectedCategoryList = String(values.category || defaultPreviewCompetition.type).split(", ").filter(Boolean)
    const waveNumbers = Array.from(new Set(Object.keys(values).map((key) => key.match(/^registrationStart-(\d+)$/)?.[1]).filter((value): value is string => Boolean(value))))
    const registrationWaves = waveNumbers.map((wave) => ({
      start: String(values[`registrationStart-${wave}`] || ""),
      end: String(values[`registrationEnd-${wave}`] || ""),
      fees: Object.fromEntries(selectedCategoryList.map((category, index) => [category, String(values[`registrationFee-${wave}-${index}`] || "0")])),
    }))
    const posterFile = values.eventPoster instanceof FileList ? values.eventPoster[0] : values.eventPoster
    const poster = posterFile instanceof File ? URL.createObjectURL(posterFile) : undefined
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
      fee,
      location: String(values.activityType || defaultPreviewCompetition.location),
      deadline: deadline ? formatCompetitionDate(String(deadline)) : defaultPreviewCompetition.deadline,
      likes: 0,
      views: "0x",
      description: String(values.eventCaption || defaultPreviewCompetition.description),
      guideUrl: String(values.guideLink || "") || undefined,
      organizerAddress: String(values.organizerAddress || defaultPreviewCompetition.organizerAddress),
      organizerDescription: String(values.organizerDescription || defaultPreviewCompetition.organizerDescription),
      organizerInstagram: String(values.organizerInstagram || "").replace(/^@+/, "") || undefined,
      organizerTiktok: String(values.organizerTiktok || "").replace(/^@+/, "") || undefined,
      organizerWebsite: String(values.organizerWebsite || "") || undefined,
      organizerWhatsapp: String(values.organizerWhatsapp || "") || undefined,
      registrationWaves,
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
    if (isSubmitting) return

    setIsSubmitting(true)

    try {
      const formData = new FormData(event.currentTarget)
      const logo = formData.get("organizerLogo")
      const posters = formData.getAll("eventPoster").filter((file): file is File => file instanceof File && file.size > 0)

      if (posters.length > maxCompetitionPosterFiles) {
        toast.error("Poster maksimal 5 file")
        return
      }

      if (logo instanceof File && logo.size > 0) {
        formData.set("organizerLogo", await imageToWebp(logo))
      }

      const optimizedPosters = await imagesToWebp(posters)
      const totalPosterSize = optimizedPosters.reduce((total, file) => total + file.size, 0)

      if (totalPosterSize > maxCompetitionPosterTotalSize) {
        toast.error("Total poster maksimal 5MB setelah optimasi")
        return
      }

      formData.delete("eventPoster")
      optimizedPosters.forEach((poster) => formData.append("eventPoster", poster))

      const response = await fetch("/api/competitions", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(typeof data?.error === "string" ? data.error : "Gagal mengirim lomba ke database")
      }

      toast.success("Lomba berhasil dikirim ke database")
      setStep("konfirmasi")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim lomba ke database")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 md:py-12">
      <MediaPartnerDialog open={isMediaPartnerDialogOpen} onOpenChange={setIsMediaPartnerDialogOpen} />
      <Stepper value={step} onValueChange={setStep} activationMode="manual" onValidate={validateStep}>
        <StepHeader />
        <form ref={formRef} noValidate className="grid gap-6" onSubmit={submitCompetition}>
          <StepperContent value="penyelenggara" forceMount className={step === "penyelenggara" ? undefined : "hidden"}>
            <OrganizerStep />
            <div className={`${actionClass} justify-end`}>
              <Button type="button" className="w-full cursor-pointer" onClick={() => goToStep("detail", "next")}>Lanjut Detail</Button>
            </div>
          </StepperContent>

          <StepperContent value="detail" forceMount className={step === "detail" ? undefined : "hidden"}>
            <DetailStep />
            <div className={`${actionClass} justify-between gap-2`}>
              <Button type="button" variant="outline" className="flex-1 cursor-pointer" onClick={() => goToStep("penyelenggara", "prev")}>Kembali</Button>
              <Button type="button" className="flex-1 cursor-pointer" onClick={() => goToStep("pengecekan", "next")}>Lanjut Pengecekan</Button>
            </div>
          </StepperContent>

          <StepperContent value="pengecekan" forceMount className={step === "pengecekan" ? undefined : "hidden"}>
            <ReviewStep competition={preview} />
            <div className={`${actionClass} justify-between gap-2`}>
              <Button type="button" variant="outline" className="flex-1 cursor-pointer" onClick={() => goToStep("detail", "prev")}>Kembali</Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting && <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />}
                Submit
              </Button>
            </div>
          </StepperContent>

          <StepperContent value="konfirmasi" forceMount className={step === "konfirmasi" ? undefined : "hidden"}>
            <ConfirmationStep />
          </StepperContent>
        </form>
      </Stepper>
    </div>
  )
}
