"use client"

import { BookOpen02Icon, Bookmark02Icon, Calendar02Icon, Call02Icon, Globe02Icon, InstagramIcon, Location01Icon, Location06Icon, MoneyBag02Icon, Share03Icon, TiktokIcon, UserGroupIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Organizer, type CompetitionCardData } from "@/components/competition/card"
import { TrainingCard } from "@/components/training/card"
import { TrainingDetailStep } from "@/components/training/submit/detail-step"
import { TrainingOrganizerStep } from "@/components/training/submit/organizer-step"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Stepper, StepperContent, StepperDescription, StepperIndicator, StepperItem, StepperList, StepperSeparator, StepperTitle, StepperTrigger } from "@/components/ui/stepper"
import { imageToWebp, imagesToWebp } from "@/lib/competition/image-webp"
import { maxCompetitionPosterFiles, maxCompetitionPosterTotalSize } from "@/lib/competition/upload"
import { competitionPriceRange, formatCompetitionDate, formatCompetitionPrice } from "@/lib/competition/utils"

const actionClass = "mt-6 flex pt-4"
const adminWhatsappUrl = `https://wa.me/628815897488?text=${encodeURIComponent("Halo admin, saya sudah upload pelatihan dan ingin konfirmasi pengajuan.")}`

function StepHeader() {
  const steps = [["penyelenggara", "Penyelenggara", "Data panitia"], ["detail", "Detail Pelatihan", "Info event"], ["pengecekan", "Pengecekan Ulang", "Cek data"], ["konfirmasi", "Konfirmasi Admin", "Status submit"]]

  return <StepperList className="w-full overflow-x-auto pb-4">{steps.map(([value, title, description]) => <StepperItem key={value} value={value}><StepperTrigger className="min-w-44 justify-start rounded-lg p-2 data-[state=active]:bg-muted"><StepperIndicator /><span className="grid gap-0.5 text-left"><StepperTitle>{title}</StepperTitle><StepperDescription>{description}</StepperDescription></span></StepperTrigger><StepperSeparator /></StepperItem>)}</StepperList>
}

const defaultPreviewTraining: CompetitionCardData = {
  name: "Judul Pelatihan Baru",
  type: "Akademik",
  organizer: "Nama Penyelenggara",
  participant: "Mahasiswa",
  fee: "Rp 0",
  location: "Online",
  deadline: "9 Juli 2026",
  likes: 0,
  views: "0x",
  description: "Keterangan pelatihan akan tampil di sini.",
  organizerAddress: "Alamat penyelenggara akan tampil di sini.",
  organizerDescription: "Deskripsi penyelenggara akan tampil di sini.",
}

function ReviewStep({ training }: { training: CompetitionCardData }) {
  const contacts = [[InstagramIcon, training.organizerInstagram ? `https://instagram.com/${training.organizerInstagram}` : undefined, "Instagram"], [TiktokIcon, training.organizerTiktok ? `https://www.tiktok.com/@${training.organizerTiktok}` : undefined, "TikTok"], [Globe02Icon, training.organizerWebsite, "Website"], [Call02Icon, training.organizerWhatsapp ? `https://wa.me/${training.organizerWhatsapp.replace(/^0/, "62")}` : undefined, "WhatsApp"]] as const
  const fees = training.registrationWaves?.[0]?.fees ?? {}
  const feeRows = Object.entries(fees).map(([category, price]) => `${category}: ${formatCompetitionPrice(price)}`)
  const dateRows = training.registrationWaves?.map((wave) => `${formatCompetitionDate(wave.start)} - ${formatCompetitionDate(wave.end)}`) ?? [training.deadline]

  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">Pengecekan Ulang</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-[20rem_1fr]">
        <div className="max-w-xs"><TrainingCard training={training} /></div>
        <div className="space-y-4">
          <div className="h-fit space-y-4 rounded-xl border bg-background p-4">
            <div className="space-y-2"><h3 className="text-xl leading-tight font-semibold">{training.name}</h3><Badge variant="secondary">{training.type}</Badge></div>
            <div className="space-y-3 border-t pt-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2"><HugeiconsIcon icon={UserGroupIcon} className="mt-0.5 size-4 shrink-0" /><span>{training.participant}</span></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={MoneyBag02Icon} className="mt-0.5 size-4 shrink-0" /><div className="grid gap-1">{feeRows.map((row) => <span key={row}>{row}</span>)}</div></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={Location01Icon} className="mt-0.5 size-4 shrink-0" /><span>{training.location}</span></div>
              <div className="flex items-start gap-2"><HugeiconsIcon icon={Calendar02Icon} className="mt-0.5 size-4 shrink-0" /><div className="grid gap-1">{dateRows.map((row) => <span key={row}>{row}</span>)}</div></div>
            </div>
            <div className="border-t pt-4"><Organizer image={training.organizerImage} organizer={training.organizer} /></div>
            <div className="flex gap-2 border-t pt-4">
              {training.guideUrl && <a className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80" href={training.guideUrl} rel="noreferrer" target="_blank"><HugeiconsIcon icon={BookOpen02Icon} className="size-4" />Buku Panduan</a>}
              <Button aria-label="Simpan pelatihan" className="aspect-square h-10 p-0" type="button" variant="outline"><HugeiconsIcon icon={Bookmark02Icon} className="size-4" /></Button>
              <Button aria-label="Bagikan pelatihan" className="aspect-square h-10 p-0" type="button" variant="outline"><HugeiconsIcon icon={Share03Icon} className="size-4" /></Button>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">{training.description}</p>
          </div>
          <div className="rounded-xl border bg-background p-4 text-center">
            <div className="mx-auto mb-3 flex size-16 items-center justify-center overflow-hidden rounded-full bg-muted">{training.organizerImage && <Image src={training.organizerImage} alt={training.organizer} width={64} height={64} unoptimized={training.organizerImage.startsWith("blob:")} className="size-full object-cover" />}</div>
            <h4 className="font-semibold">{training.organizer}</h4>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{training.organizerDescription}</p>
            <div className="mt-3 flex items-start justify-center gap-2 text-sm text-muted-foreground"><HugeiconsIcon icon={Location06Icon} className="mt-0.5 size-4 shrink-0" /><span>{training.organizerAddress}</span></div>
            {contacts.some(([, href]) => href) && <div className="mt-4 flex justify-center gap-2">{contacts.map(([icon, href, label]) => href && <a key={label} aria-label={label} className="inline-flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" href={href} rel="noreferrer" target="_blank"><HugeiconsIcon icon={icon} className="size-4" /></a>)}</div>}
          </div>
        </div>
      </div>
    </section>
  )
}

function ConfirmationStep() {
  return <section><div className="rounded-xl border bg-background p-4 text-center"><h2 className="text-lg font-semibold tracking-tight">Konfirmasi Admin</h2><p className="mt-2 text-sm text-muted-foreground">Data pelatihan sudah siap dikirim. Silakan konfirmasi ke admin lewat WhatsApp.</p><p className="mt-4 text-sm font-medium text-foreground">Status: Pengajuan</p></div><div className={`${actionClass} justify-between gap-2`}><Button nativeButton={false} render={<a href="/pelatihan" />} variant="outline" className="flex-1 cursor-pointer">Kembali</Button><Button nativeButton={false} render={<a href={adminWhatsappUrl} target="_blank" rel="noreferrer" />} className="flex-1 cursor-pointer">Konfirmasi ke Admin</Button></div></section>
}

function MediaPartnerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const requirements = ["Isi form pengajuan pelatihan sampai selesai.", "Setelah submit, konfirmasi ke admin melalui WhatsApp agar pengajuan bisa segera dicek.", "Minimal follow 5 akun @gapaiprestasi.id, lalu kirim bukti follow saat menghubungi admin."]

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>Informasi Media Partner Gapai Prestasi</DialogTitle><DialogDescription>Pelatihan yang disetujui akan dibantu publikasi melalui kanal media sosial Gapai Prestasi: Instagram, TikTok, Telegram, WhatsApp, Threads, dan X.</DialogDescription></DialogHeader><div className="space-y-3 border-t pt-4"><p className="text-sm font-medium">Syarat pengajuan</p><ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ol></div><DialogFooter><DialogClose render={<Button className="w-full sm:w-auto" />}>Saya Mengerti</DialogClose></DialogFooter></DialogContent></Dialog>
}

export default function Page() {
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState("penyelenggara")
  const [formValues, setFormValues] = useState<Record<string, FormDataEntryValue | FileList>>({})
  const [previewImage, setPreviewImage] = useState<string>()
  const [organizerPreviewImage, setOrganizerPreviewImage] = useState<string>()
  const [preview, setPreview] = useState(defaultPreviewTraining)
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
    const posterFile = values.eventPoster instanceof FileList ? values.eventPoster[0] : values.eventPoster
    const poster = posterFile instanceof File ? URL.createObjectURL(posterFile) : undefined
    const organizerLogo = values.organizerLogo instanceof File ? URL.createObjectURL(values.organizerLogo) : undefined

    if (previewImage) URL.revokeObjectURL(previewImage)
    if (organizerPreviewImage) URL.revokeObjectURL(organizerPreviewImage)
    setPreviewImage(poster)
    setOrganizerPreviewImage(organizerLogo)

    setPreview({
      name: String(values.eventTitle || defaultPreviewTraining.name),
      image: poster,
      type: String(values.category || defaultPreviewTraining.type),
      organizer: String(values.organizerName || defaultPreviewTraining.organizer),
      organizerImage: organizerLogo,
      participant: String(values.participant || defaultPreviewTraining.participant),
      fee: competitionPriceRange([Number(values["registrationFee-1-0"] || 0)]),
      location: String(values.activityType || defaultPreviewTraining.location),
      deadline: values["registrationEnd-1"] ? formatCompetitionDate(String(values["registrationEnd-1"])) : defaultPreviewTraining.deadline,
      likes: 0,
      views: "0x",
      description: String(values.eventCaption || defaultPreviewTraining.description),
      guideUrl: String(values.guideLink || "") || undefined,
      organizerAddress: String(values.organizerAddress || defaultPreviewTraining.organizerAddress),
      organizerDescription: String(values.organizerDescription || defaultPreviewTraining.organizerDescription),
      organizerInstagram: String(values.organizerInstagram || "").replace(/^@+/, "") || undefined,
      organizerTiktok: String(values.organizerTiktok || "").replace(/^@+/, "") || undefined,
      organizerWebsite: String(values.organizerWebsite || "") || undefined,
      organizerWhatsapp: String(values.organizerWhatsapp || "") || undefined,
      registrationWaves: [{ start: String(values["registrationStart-1"] || ""), end: String(values["registrationEnd-1"] || ""), fees: { [String(values.category || defaultPreviewTraining.type)]: String(values["registrationFee-1-0"] || "0") } }],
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
      const isValid = validateStepFields("detail", "Lengkapi detail pelatihan terlebih dahulu")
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

  const submitTraining = async (event: React.FormEvent<HTMLFormElement>) => {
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

      if (logo instanceof File && logo.size > 0) formData.set("organizerLogo", await imageToWebp(logo))

      const optimizedPosters = await imagesToWebp(posters)
      const totalPosterSize = optimizedPosters.reduce((total, file) => total + file.size, 0)

      if (totalPosterSize > maxCompetitionPosterTotalSize) {
        toast.error("Total poster maksimal 5MB setelah optimasi")
        return
      }

      formData.delete("eventPoster")
      optimizedPosters.forEach((poster) => formData.append("eventPoster", poster))

      const response = await fetch("/api/trainings", { method: "POST", body: formData })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(typeof data?.error === "string" ? data.error : "Gagal mengirim pelatihan ke database")
      }

      toast.success("Pelatihan berhasil dikirim ke database")
      setStep("konfirmasi")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim pelatihan ke database")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 md:py-12">
      <MediaPartnerDialog open={isMediaPartnerDialogOpen} onOpenChange={setIsMediaPartnerDialogOpen} />
      <Stepper value={step} onValueChange={setStep} activationMode="manual" onValidate={validateStep}>
        <StepHeader />
        <form ref={formRef} noValidate className="grid gap-6" onSubmit={submitTraining}>
          <StepperContent value="penyelenggara" forceMount className={step === "penyelenggara" ? undefined : "hidden"}><TrainingOrganizerStep /><div className={`${actionClass} justify-end`}><Button type="button" className="w-full cursor-pointer" onClick={() => goToStep("detail", "next")}>Lanjut Detail</Button></div></StepperContent>
          <StepperContent value="detail" forceMount className={step === "detail" ? undefined : "hidden"}><TrainingDetailStep /><div className={`${actionClass} justify-between gap-2`}><Button type="button" variant="outline" className="flex-1 cursor-pointer" onClick={() => goToStep("penyelenggara", "prev")}>Kembali</Button><Button type="button" className="flex-1 cursor-pointer" onClick={() => goToStep("pengecekan", "next")}>Lanjut Pengecekan</Button></div></StepperContent>
          <StepperContent value="pengecekan" forceMount className={step === "pengecekan" ? undefined : "hidden"}><ReviewStep training={preview} /><div className={`${actionClass} justify-between gap-2`}><Button type="button" variant="outline" className="flex-1 cursor-pointer" onClick={() => goToStep("detail", "prev")}>Kembali</Button><Button type="submit" className="flex-1" disabled={isSubmitting}>{isSubmitting && <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />}Submit</Button></div></StepperContent>
          <StepperContent value="konfirmasi" forceMount className={step === "konfirmasi" ? undefined : "hidden"}><ConfirmationStep /></StepperContent>
        </form>
      </Stepper>
    </div>
  )
}
