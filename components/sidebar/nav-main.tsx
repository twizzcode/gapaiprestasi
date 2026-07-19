"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

function isActivePath(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(`${url}/`)
}

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon: React.ReactNode
    description?: string
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const pathname = usePathname()
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

  return (
    <SidebarGroup className="px-2 py-3">
      <SidebarGroupLabel className="mb-2 px-2 text-sm font-normal text-muted-foreground">Platform</SidebarGroupLabel>
      <SidebarMenu className="gap-1.5">
        {items.map((item) => {
          const hasItems = !!item.items?.length
          const isActive = hasItems
            ? item.items?.some((subItem) => isActivePath(pathname, subItem.url))
            : isActivePath(pathname, item.url)

          if (hasItems) {
            return (
              <Collapsible
                key={item.title}
                open={openItems[item.title] ?? isActive}
                onOpenChange={(open) =>
                  setOpenItems((items) => ({ ...items, [item.title]: open }))
                }
                render={<SidebarMenuItem />}
              >
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={isActive}
                  className="h-11 gap-2.5 rounded-lg px-2 py-1.5 data-active:bg-sidebar-accent aria-expanded:[&>svg:last-child]:rotate-90"
                  render={<CollapsibleTrigger />}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground [&_svg]:size-4">
                    {item.icon}
                  </span>
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate font-semibold">{item.title}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {item.description ?? item.title}
                    </span>
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="ml-auto size-4 shrink-0 transition-transform" />
                </SidebarMenuButton>
                <CollapsibleContent>
                  <SidebarMenuSub className="ml-[3.25rem] mr-0">
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          isActive={isActivePath(pathname, subItem.url)}
                          render={<Link href={subItem.url} />}
                        >
                          <span>{subItem.title}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            )
          }

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={item.title}
                isActive={isActive}
                className="h-11 gap-2.5 rounded-lg px-2 py-1.5 data-active:bg-sidebar-accent"
                render={<Link href={item.url} />}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground [&_svg]:size-4">
                  {item.icon}
                </span>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-semibold">{item.title}</span>
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {item.description ?? item.title}
                  </span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
