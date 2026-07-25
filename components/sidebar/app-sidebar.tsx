"use client"

import * as React from "react"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavProjects } from "@/components/sidebar/nav-projects"
import { NavSecondary } from "@/components/sidebar/nav-secondary"
import { NavUser } from "@/components/sidebar/nav-user"
import { TeamSwitcher, type SchoolLevel } from "@/components/sidebar/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { ComputerTerminalIcon, RoboticIcon, BookOpen02Icon, Settings05Icon, ChartRingIcon, SentIcon, CropIcon, PieChartIcon, MapsIcon, Clock01Icon, Bookmark02Icon } from "@hugeicons/core-free-icons"

const data = {
  user: {
    name: "Umum",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  schoolLevels: [
    {
      name: "Mahasiswa",
      logo: "/icon/sd.webp",
      description: "Perguruan tinggi",
    },
    {
      name: "SMA",
      logo: "/icon/sma.webp",
      description: "Sekolah menengah atas",
    },
    {
      name: "SMP",
      logo: "/icon/smp.webp",
      description: "Sekolah menengah pertama",
    },
    {
      name: "SD",
      logo: "/icon/sd.webp",
      description: "Sekolah dasar",
    },
  ],
  navMain: [
    {
      title: "Beasiswa",
      url: "/beasiswa",
      description: "Info beasiswa",
      icon: (
        <HugeiconsIcon icon={ComputerTerminalIcon} strokeWidth={2} />
      ),
    },
    {
      title: "Lomba",
      url: "/lomba",
      description: "Kompetisi pelajar",
      icon: (
        <HugeiconsIcon icon={RoboticIcon} strokeWidth={2} />
      ),
      items: [
        {
          title: "Cari Lomba",
          url: "/lomba",
        },
        {
          title: "Lomba Bergengsi",
          url: "/lomba-bergengsi",
        },
      ],
    },
    {
      title: "Simpan",
      url: "/simpan",
      description: "Lomba tersimpan",
      icon: (
        <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Panduan",
      url: "/panduan",
      description: "Panduan belajar",
      icon: (
        <HugeiconsIcon icon={BookOpen02Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Pengaturan",
      url: "/pengaturan",
      description: "Atur preferensi",
      icon: (
        <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />
      ),
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: (
        <HugeiconsIcon icon={ChartRingIcon} strokeWidth={2} />
      ),
    },
    {
      title: "Feedback",
      url: "#",
      icon: (
        <HugeiconsIcon icon={SentIcon} strokeWidth={2} />
      ),
    },
    {
      title: "Changelog",
      url: "/changelog",
      icon: (
        <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />
      ),
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: (
        <HugeiconsIcon icon={CropIcon} strokeWidth={2} />
      ),
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: (
        <HugeiconsIcon icon={PieChartIcon} strokeWidth={2} />
      ),
    },
    {
      name: "Travel",
      url: "#",
      icon: (
        <HugeiconsIcon icon={MapsIcon} strokeWidth={2} />
      ),
    },
  ],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [activeLevel, setActiveLevel] = React.useState<SchoolLevel>(data.schoolLevels[0])
  const changeLevel = (level: SchoolLevel) => {
    setActiveLevel(level)
    localStorage.setItem("schoolLevel", level.name)
    window.dispatchEvent(new CustomEvent("schoolLevelChange", { detail: level.name }))
  }

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader className="p-0">
        <div className="flex min-h-(--header-height) items-center border-b px-4 py-2 md:hidden">
          <div className="grid leading-tight">
            <span className="font-semibold">Gerbang Prestasi</span>
            <span className="text-xs text-muted-foreground">Awal dari setiap prestasimu</span>
          </div>
        </div>
        <div className="p-2">
          <TeamSwitcher
            levels={data.schoolLevels}
            activeLevel={activeLevel}
            onLevelChange={changeLevel}
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
