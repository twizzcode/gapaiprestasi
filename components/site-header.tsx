"use client"

import { Fragment } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { SearchForm } from "@/components/sidebar/search-form"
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
import { Home01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons"

const breadcrumbLabels: Record<string, string> = {
  beasiswa: "Beasiswa",
  lomba: "Lomba",
  cari: "Cari Lomba",
  bergengsi: "Lomba Bergengsi",
  "lomba-bergengsi": "Lomba Bergengsi",
  panduan: "Panduan",
  pengaturan: "Pengaturan",
}

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()
  const pathname = usePathname()
  const breadcrumbs = pathname
    .split("/")
    .filter(Boolean)
    .map((segment, index, segments) => ({
      href: `/${segments.slice(0, index + 1).join("/")}`,
      label: breadcrumbLabels[segment] ?? segment,
    }))

  return (
    <header className="sticky top-0 z-50 flex w-full items-center border-b bg-background">
      <div className="hidden h-(--header-height) w-(--sidebar-width) shrink-0 items-center gap-2 border-r px-4 md:flex bg-sidebar">
        <Image src="/icon/sd.webp" alt="Indonesia" width={32} height={32} className="size-8 rounded-md object-cover" />
        <div className="grid leading-tight">
          <span className="font-semibold">Indonesia</span>
          <span className="text-xs text-muted-foreground">Education</span>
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
        <SearchForm className="w-full sm:ml-auto sm:w-auto" />
      </div>
    </header>
  )
}
