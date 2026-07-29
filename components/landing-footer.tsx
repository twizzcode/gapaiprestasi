import { HugeiconsIcon } from "@hugeicons/react"

import { socialLinks } from "@/data/site-content"

export function LandingFooter() {
  return (
    <footer className="border-b border-border px-6 py-10 sm:px-10">
      <div className="flex flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">gapaiprestasi.id</h2>
          <p className="mt-2 max-w-xl">
            Pusat peluang lomba dan beasiswa untuk pelajar Indonesia yang ingin bertumbuh, berprestasi, dan siap melaju.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          <div className="flex items-center gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="inline-flex size-9 items-center justify-center border border-border text-foreground"
                aria-label={social.name}
              >
                <HugeiconsIcon icon={social.icon} strokeWidth={2} className="size-4" />
              </a>
            ))}
          </div>
          <p>© 2026 gapaiprestasi.id</p>
        </div>
      </div>
    </footer>
  )
}
