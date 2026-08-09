"use client"

import * as React from "react"

import { NavMain } from "@/components/sidebar/nav-main"
import { NavSecondary } from "@/components/sidebar/nav-secondary"
import { NavUser } from "@/components/sidebar/nav-user"
import { TeamSwitcher, type SchoolLevel } from "@/components/sidebar/team-switcher"
import { participantTypes } from "@/lib/competition/options"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { Award04Icon, Money01Icon, CrownPlusIcon, Clock01Icon } from "@hugeicons/core-free-icons"

const schoolLevelDetails: Record<typeof participantTypes[number], Omit<SchoolLevel, "name">> = {
  Umum: {
    logo: "/icon/umum.webp",
    description: "Semua jenjang",
  },
  Mahasiswa: {
    logo: "/icon/mahasiswa.webp",
    description: "Perguruan tinggi",
  },
  SMA: {
    logo: "/icon/sma.webp",
    description: "Sekolah menengah atas",
  },
  SMP: {
    logo: "/icon/smp.webp",
    description: "Sekolah menengah pertama",
  },
  SD: {
    logo: "/icon/sd.webp",
    description: "Sekolah dasar",
  },
}

const data = {
  user: {
    name: "Umum",
    email: "m@example.com",
    avatar: "",
  },
  schoolLevels: participantTypes.map((name) => ({ name, ...schoolLevelDetails[name] })),
  navMain: [
    {
      title: "Beasiswa",
      url: "/beasiswa",
      description: "Info beasiswa",
      icon: (
        <HugeiconsIcon icon={Money01Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Lomba",
      url: "/lomba",
      description: "Kompetisi pelajar",
      icon: (
        <HugeiconsIcon icon={Award04Icon} strokeWidth={2} />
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
      title: "Pelatihan",
      url: "/pelatihan",
      description: "Workshop, seminar, dan bootcamp",
      icon: (
        <HugeiconsIcon icon={CrownPlusIcon} strokeWidth={2} />
      ),
    },
  ],
  navSecondary: [
    {
      title: "Changelog",
      url: "/changelog",
      icon: (
        <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />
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
            <span className="font-semibold">Gapai Prestasi</span>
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
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
