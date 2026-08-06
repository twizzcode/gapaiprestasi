"use client"

import { useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { DashboardSquare01Icon, UnfoldMoreIcon, LogoutIcon } from "@hugeicons/core-free-icons"

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
    avatar: string
  }
}) {
  const router = useRouter()
  const { isMobile } = useSidebar()
  const { data: session, isPending } = authClient.useSession()
  const currentUser = session?.user
  const role = (currentUser as { role?: string } | undefined)?.role
  const canOpenAdmin = role === "admin" || role === "developer"
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? (process.env.NODE_ENV === "production" ? "https://admin.gapaiprestasi.id" : "http://admin.lvh.me:3000")
  const avatar = currentUser?.image === "/avatars/shadcn.jpg" ? "" : currentUser?.image || user.avatar
  const displayUser = {
    name: isPending ? "Memuat..." : currentUser?.name || user.name,
    email: isPending ? "Mengecek sesi" : currentUser?.email || "Belum login",
    avatar,
  }
  const fallback = displayUser.name.slice(0, 2).toUpperCase()

  function signIn() {
    const callbackURL = window.location.origin
    const loginURL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? (process.env.NODE_ENV === "production" ? "https://gapaiprestasi.id" : "http://lvh.me:3000")
    window.location.href = `${loginURL}/login?callbackURL=${encodeURIComponent(callbackURL)}`
  }

  async function signOut() {
    await authClient.signOut()
    router.refresh()
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="aria-expanded:bg-muted aria-expanded:text-foreground"
              />
            }
          >
            <Avatar>
              {displayUser.avatar && <AvatarImage src={displayUser.avatar} alt={displayUser.name} />}
              <AvatarFallback>{fallback}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{displayUser.name}</span>
              <span className="truncate text-xs">{displayUser.email}</span>
            </div>
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar>
                    {displayUser.avatar && <AvatarImage src={displayUser.avatar} alt={displayUser.name} />}
                    <AvatarFallback>{fallback}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{displayUser.name}</span>
                    <span className="truncate text-xs">{displayUser.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            {canOpenAdmin && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => { window.location.href = adminUrl }}>
                    <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />
                    Menu admin
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {currentUser ? (
                <DropdownMenuItem onClick={() => void signOut()}>
                  <HugeiconsIcon icon={LogoutIcon} strokeWidth={2} />
                  Log out
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={signIn}>
                  <HugeiconsIcon icon={LogoutIcon} strokeWidth={2} />
                  Login
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
