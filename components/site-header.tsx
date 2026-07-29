"use client"

import { Fragment } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useSidebar } from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { Bookmark02Icon, Home01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons"

const breadcrumbLabels: Record<string, string> = {
  beasiswa: "Beasiswa",
  lomba: "Lomba",
  cari: "Cari Lomba",
  bergengsi: "Lomba Bergengsi",
  "lomba-bergengsi": "Lomba Bergengsi",
  panduan: "Panduan",
  pengaturan: "Pengaturan",
  simpan: "Simpan",
}

export function SiteHeader({ canAddCompetition = false }: { canAddCompetition?: boolean }) {
  const { toggleSidebar } = useSidebar()
  const pathname = usePathname()
  const breadcrumbs = pathname
    .split("/")
    .filter(Boolean)
    .map((segment, index, segments) => ({
      href: `/${segments.slice(0, index + 1).join("/")}`,
      label: breadcrumbLabels[segment] ?? segment,
    }))
  const showAddCompetition = canAddCompetition && pathname === "/lomba"
  const showSaved = pathname !== "/simpan"

  return (
    <header className="sticky top-0 z-50 flex w-full items-center border-b bg-background">
      <div className="hidden h-(--header-height) w-(--sidebar-width) shrink-0 items-center border-r bg-sidebar px-4 md:flex">
        <div className="grid leading-tight">
          <span className="font-semibold">Gapai Prestasi</span>
          <span className="text-xs text-muted-foreground">Awal dari setiap prestasimu</span>
        </div>
      </div>
      <div className="flex h-(--header-height) flex-1 items-center gap-2 px-4">
        <Button
          className="h-8 w-8 md:hidden"
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
        >
          <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={2} />
        </Button>
        <Separator
          orientation="vertical"
          className="mr-2 data-vertical:h-4 data-vertical:self-auto md:hidden"
        />
        <Breadcrumb className="hidden sm:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>
                <HugeiconsIcon icon={Home01Icon} strokeWidth={2} className="size-4" />
                <span className="sr-only">Beranda</span>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {breadcrumbs.map((item, index) => {
              const isLast = index === breadcrumbs.length - 1

              return (
                <Fragment key={item.href}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage>{item.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink render={<Link href={item.href} />}>
                        {item.label}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto" />
        {showSaved && (
          <Button nativeButton={false} render={<Link href="/simpan" />} size="sm" variant="outline">
            <HugeiconsIcon icon={Bookmark02Icon} className="size-4" />
            Simpan
          </Button>
        )}
        {showAddCompetition && (
          <Button nativeButton={false} render={<a href="/lomba/tambah" />} size="sm">
            Tambah Lomba
          </Button>
        )}
      </div>
    </header>
  )
}
