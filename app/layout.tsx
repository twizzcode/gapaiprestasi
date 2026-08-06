import type { Metadata } from "next"
import Script from "next/script"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const enableAnalytics = process.env.NODE_ENV === "production"
const siteUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? (process.env.NODE_ENV === "production" ? "https://gapaiprestasi.id" : "http://lvh.me:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Gapai Prestasi",
    template: "%s | Gapai Prestasi",
  },
  description: "Pusat informasi peluang lomba, beasiswa, dan fitur akademik untuk pelajar Indonesia.",
  applicationName: "Gapai Prestasi",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Gapai Prestasi",
    description: "Temukan peluang lomba dan beasiswa terbaru untuk pelajar Indonesia.",
    url: "/",
    siteName: "Gapai Prestasi",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Gapai Prestasi",
    description: "Temukan peluang lomba dan beasiswa terbaru untuk pelajar Indonesia.",
  },
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster />
        {enableAnalytics && <Script defer src="https://umami.twizzcode.my.id/script.js" data-website-id="3ef727d0-d211-405a-9882-e5bbbc25a47c" />}
      </body>
    </html>
  )
}
