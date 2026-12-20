import { redirect } from "next/navigation"
import { AdminSidebar } from "@/components/sidebar/admin-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { isAdmin } from "@/lib/auth-utils"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const adminAccess = await isAdmin()
  
  if (!adminAccess) {
    redirect("/")
  }

  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <SidebarProvider className="flex flex-col">
        <SiteHeader showSaved={false} />
        <div className="flex flex-1">
          <AdminSidebar />
          <SidebarInset>{children}</SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
