import Image from "next/image"

export function CompetitionLogo({ src, name }: { src?: string | null; name: string }) {
  return (
    <div className={`relative h-14 w-20 shrink-0 ${src ? "" : "rounded-lg bg-muted"}`}>
      {src && <Image src={src} alt={`Logo ${name}`} fill sizes="5rem" unoptimized className="object-contain" />}
    </div>
  )
}
