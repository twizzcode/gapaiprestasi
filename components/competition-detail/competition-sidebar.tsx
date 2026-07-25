"use client"

import { ArrowRight01Icon, ArrowUpRight01Icon, DocIcon, Download01Icon, File01Icon, FileImageIcon, FolderIcon, PdfIcon, PptIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Sidebar,
  SidebarContent as UISidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { ReactNode } from "react"

import type { CompetitionYear } from "@/lib/competition-detail/types"
import { fileSizeLabel } from "./competition-utils"

type Props = {
  years: number[]
  selectedYear: number
  year: CompetitionYear
  headerAction?: ReactNode
}

function documentIcon(fileType?: string) {
  const type = fileType?.toLowerCase() ?? ""

  if (type.includes("pdf")) return PdfIcon
  if (type.includes("ppt") || type.includes("presentation")) return PptIcon
  if (type.includes("doc") || type.includes("word")) return DocIcon
  if (["image", "jpg", "jpeg", "png", "webp", "gif", "svg"].some((format) => type.includes(format))) return FileImageIcon

  return File01Icon
}

function CompetitionSidebarContent({ year }: Props) {
  const folders = Map.groupBy(year.documents, (document) => document.folder ?? "")
  const looseDocuments = folders.get("") ?? []
  const folderEntries = Array.from(folders).filter(([folder]) => folder)

  const handleOpenDocument = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleDownloadDocument = (e: React.MouseEvent, url: string) => {
    e.stopPropagation()
    const link = document.createElement("a")
    link.href = url
    link.download = ""
    link.click()
  }

  const renderDocument = (document: CompetitionYear["documents"][number]) => (
    <SidebarMenuItem key={document.id}>
      <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted cursor-pointer" onClick={() => handleOpenDocument(document.url)}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <HugeiconsIcon icon={documentIcon(document.fileType)} strokeWidth={2} className="size-5" />
        </span>
        <span className="grid min-w-0 flex-1 gap-1">
          <span className="truncate text-sm">{document.name}</span>
          <span className="text-xs text-muted-foreground">{document.fileType ?? "File"} · {fileSizeLabel(document.fileSize)}</span>
        </span>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={(e) => { e.stopPropagation(); handleOpenDocument(document.url); }} className="flex size-8 items-center justify-center rounded-md border bg-card hover:bg-muted" aria-label="Buka dokumen">
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
          </button>
          <button type="button" onClick={(e) => handleDownloadDocument(e, document.url)} className="flex size-8 items-center justify-center rounded-md border bg-card hover:bg-muted" aria-label="Unduh dokumen">
            <HugeiconsIcon icon={Download01Icon} strokeWidth={2} className="size-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </SidebarMenuItem>
  )

  return (
    <UISidebarContent className="gap-4 overflow-auto px-0 pt-2">
      <SidebarMenu>
        {folderEntries.map(([folder, documents]) => (
          <SidebarMenuItem key={folder}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-2 hover:bg-muted">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <HugeiconsIcon icon={FolderIcon} strokeWidth={2} className="size-5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{folder}</span>
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
              </summary>
              <SidebarMenu className="mt-1 pl-4">
                {documents.map(renderDocument)}
              </SidebarMenu>
            </details>
          </SidebarMenuItem>
        ))}
        {looseDocuments.map(renderDocument)}
      </SidebarMenu>
    </UISidebarContent>
  )
}

export function CompetitionSidebar(props: Props) {
  return (
    <aside className="sticky top-[calc(var(--header-height)+1rem)] hidden h-[calc(100svh-var(--header-height)-2rem)] lg:block">
      <Sidebar side="right" collapsible="none" className="h-full w-full rounded-xl border bg-card p-4 text-card-foreground">
        <SidebarHeader className="px-2 pt-0 pb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Dokumen Kompetisi</h2>
              <p className="text-sm text-muted-foreground">Pilih dokumen berdasarkan tahun.</p>
            </div>
            {props.headerAction}
          </div>
        </SidebarHeader>
        <CompetitionSidebarContent {...props} />
      </Sidebar>
    </aside>
  )
}

export function CompetitionMobileSheet(props: Props) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <button
            type="button"
            className="flex h-10 w-full items-center justify-center rounded-lg border bg-card px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-full sm:min-h-10 lg:hidden"
          />
        }
      >
        Dokumen
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto p-4">
        <SheetHeader className="px-2 pt-0 pb-2">
          <SheetTitle>Dokumen Kompetisi</SheetTitle>
          <SheetDescription>Pilih dokumen berdasarkan tahun.</SheetDescription>
        </SheetHeader>
        <CompetitionSidebarContent {...props} />
      </SheetContent>
    </Sheet>
  )
}
