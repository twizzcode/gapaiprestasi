"use client"

import { FavouriteIcon, Award01Icon, Home01Icon, ComputerTerminalIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { NavSecondary } from "@/components/sidebar/nav-secondary"
import { NavUser } from "@/components/sidebar/nav-user"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const data = {
  user: {
    name: "Umum",
    email: "m@example.com",
    avatar: "",
  },
}

const items = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: Home01Icon,
    description: "Ringkasan admin",
  },
  {
    title: "Lomba",
    url: "/admin/lomba",
    icon: Award01Icon,
    description: "Review submission",
  },
  {
    title: "Lomba Bergengsi",
    url: "/admin/lomba-bergengsi",
    icon: FavouriteIcon,
    description: "Kelola unggulan",
  },
  {
    title: "Pelatihan",
    url: "/admin/pelatihan",
    icon: ComputerTerminalIcon,
    description: "Review submission",
  },
  {
    title: "Beasiswa",
    url: "/admin/beasiswa",
    icon: ComputerTerminalIcon,
    description: "Kelola beasiswa",
  },
]

const secondaryItems = [
  {
    title: "Anggota",
    url: "/admin/anggota",
    icon: <HugeiconsIcon icon={ComputerTerminalIcon} strokeWidth={2} />,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]! border-r">
      <SidebarHeader className="p-0 md:hidden">
        <div className="flex min-h-(--header-height) items-center border-b px-4 py-2">
          <div className="grid leading-tight">
            <span className="font-semibold">Gapai Prestasi</span>
            <span className="text-xs text-muted-foreground">Awal dari setiap prestasimu</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-2 py-3">
          <SidebarGroupLabel className="mb-2 px-2 text-sm font-normal text-muted-foreground">Admin Panel</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={pathname === item.url || pathname.startsWith(`${item.url}/`)}
                    className="h-11 gap-2.5 rounded-lg px-2 py-1.5 data-active:bg-sidebar-accent"
                    render={<Link href={item.url} />}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground [&_svg]:size-4">
                      <HugeiconsIcon icon={item.icon} />
                    </span>
                    <span className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate font-semibold">{item.title}</span>
                      <span className="truncate text-xs font-normal text-muted-foreground">{item.description}</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <NavSecondary items={secondaryItems} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
