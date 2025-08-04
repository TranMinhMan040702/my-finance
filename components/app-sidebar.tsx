"use client"

import {
  BarChart3,
  CreditCard,
  DollarSign,
  Home,
  PiggyBank,
  Settings,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Quản lý thu",
    icon: TrendingUp,
    items: [
      {
        title: "Thu nhập",
        url: "/income",
        icon: DollarSign,
      },
      {
        title: "Nguồn thu",
        url: "/income-sources",
        icon: PiggyBank,
      },
    ],
  },
  {
    title: "Quản lý chi",
    icon: TrendingDown,
    items: [
      {
        title: "Chi tiêu",
        url: "/expenses",
        icon: CreditCard,
      },
      {
        title: "Tính chất chi tiêu",
        url: "/expense-nature",
        icon: Settings,
      },
      {
        title: "Loại chi tiêu",
        url: "/expense-types",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Quản lý ví",
    url: "/wallets",
    icon: Wallet,
  },
  {
    title: "Quản lý quỹ",
    url: "/funds",
    icon: PiggyBank,
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <DollarSign className="h-6 w-6" />
          <span className="font-semibold">Quản lý tài chính</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {item.items ? (
                    <>
                      <SidebarGroupLabel className="px-2 py-1 font-semibold bg-blue-100 text-blue-800 rounded">
                        <item.icon className="h-4 w-4 mr-2" />
                        {item.title}
                      </SidebarGroupLabel>
                      <SidebarMenu className="ml-4">
                        {item.items.map((subItem) => (
                          <SidebarMenuItem key={subItem.title}>
                            <SidebarMenuButton asChild isActive={pathname === subItem.url}>
                              <Link href={subItem.url}>
                                <subItem.icon className="h-4 w-4" />
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </SidebarMenu>
                    </>
                  ) : (
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
