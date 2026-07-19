import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Sidebar,
  SidebarContent as UISidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { CompetitionYear } from "@/lib/competition-detail/types"
import { CompetitionYearSelector } from "./competition-detail-tabs"
import { fileSizeLabel } from "./competition-utils"

type Props = {
  years: number[]
  selectedYear: number
  year: CompetitionYear
}

function SidebarCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <SidebarGroup className="rounded-xl border bg-card p-2">
      <SidebarGroupLabel className="text-foreground">{title}</SidebarGroupLabel>
      <SidebarGroupContent className="px-2 pb-2 text-sm text-muted-foreground">
        {children}
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function CompetitionSidebarContent({ years, selectedYear, year }: Props) {
  return (
    <UISidebarContent className="gap-4 overflow-auto">
      <CompetitionYearSelector years={years} value={selectedYear} />
      <SidebarCard title={`Dokumen ${selectedYear}`}>
        <SidebarMenu>
          {year.documents.map((document) => (
            <SidebarMenuItem key={document.id}>
              <SidebarMenuButton className="h-auto items-start" render={<Link href={document.url} target="_blank" rel="noreferrer" />}>
                <span className="grid min-w-0 gap-1">
                  <span className="truncate">{document.name}</span>
                  <span className="text-xs text-muted-foreground">{document.fileType} · {fileSizeLabel(document.fileSize)}</span>
                </span>
                {document.isVerified && <Badge className="ml-auto" variant="outline">Terverifikasi</Badge>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarCard>
    </UISidebarContent>
  )
}

export function CompetitionSidebar(props: Props) {
  return (
    <aside className="sticky top-[calc(var(--header-height)+1rem)] hidden h-[calc(100svh-var(--header-height)-2rem)] lg:block">
      <Sidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
        <CompetitionSidebarContent {...props} />
      </Sidebar>
    </aside>
  )
}

export function CompetitionMobileSheet(props: Props) {
  return (
    <div className="lg:hidden">
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Dokumen</SheetTrigger>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Dokumen</SheetTitle>
            <SheetDescription>Pilih tahun dan buka dokumen terkait.</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4"><CompetitionSidebarContent {...props} /></div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
