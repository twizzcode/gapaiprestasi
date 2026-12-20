import { AppSidebar } from "@/components/sidebar/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export const dynamic = "force-dynamic"

export default function AppLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode
  modal: React.ReactNode
}>) {
  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <SidebarProvider className="flex flex-col">
        <SiteHeader canAddCompetition />
        <div className="flex flex-1">
          <AppSidebar />
          <SidebarInset>
            {children}
            {modal}
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
