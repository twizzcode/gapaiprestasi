"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export const inputClass = "h-10 rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
export const textareaClass = `${inputClass} min-h-28 py-3`
export const required = <span className="text-destructive">*</span>

const maxOrganizerLogoSize = 500 * 1024

export function Field({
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

function PhoneInput() {
  const [value, setValue] = useState("")

  return (
    <Input
      name="organizerWhatsapp"
      inputMode="numeric"
      maxLength={15}
      pattern="(08|628)[0-9]{8,13}"
      placeholder="081234567890"
      required
      title="Masukkan nomor Indonesia, mulai 08 atau 628, 10-15 digit"
      value={value}
      onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
    />
  )
}

function LogoInput() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [logo, setLogo] = useState<{ file: File; url: string }>()

  const clearLogo = () => {
    if (logo) URL.revokeObjectURL(logo.url)
    if (inputRef.current) inputRef.current.value = ""
    setLogo(undefined)
  }

  const setLogoFile = (file?: File) => {
    if (!file) return clearLogo()
    if (file.size > maxOrganizerLogoSize) {
      toast.error("Logo maksimal 500KB")
      return clearLogo()
    }

    if (logo) URL.revokeObjectURL(logo.url)
    setLogo({ file, url: URL.createObjectURL(file) })
  }

  useEffect(() => () => {
    if (logo) URL.revokeObjectURL(logo.url)
  }, [logo])

  return (
    <>
      <Input ref={inputRef} name="organizerLogo" type="file" accept="image/*" required onChange={(event) => setLogoFile(event.target.files?.[0])} />
      {logo && (
        <div className="relative mt-3 size-24 overflow-hidden rounded-lg border bg-muted">
          <Image src={logo.url} alt={logo.file.name} fill sizes="96px" unoptimized className="object-cover" />
          <Button aria-label={`Hapus ${logo.file.name}`} className="absolute top-1 right-1 size-6 rounded-full bg-white p-0 text-destructive hover:bg-white/90 hover:text-destructive" size="icon" type="button" variant="outline" onClick={clearLogo}>
            ×
          </Button>
        </div>
      )}
    </>
  )
}

export function OrganizerStep() {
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
            <PhoneInput />
          </Field>
        </div>
        <Field label={<>Logo Penyelenggara <span className="text-xs text-muted-foreground">(max. 500KB)</span>{required}</>}>
          <LogoInput />
        </Field>
      </div>
    </section>
  )
}
