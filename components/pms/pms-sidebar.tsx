"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  CalendarDays,
  ClipboardList,
  Settings,
  DoorOpen,
} from "lucide-react"

const menuItems = [
  {
    title: "Dashboard",
    href: "/pms",
    icon: LayoutDashboard,
  },
  {
    title: "Tòa nhà",
    href: "/pms/hotels",
    icon: Building2,
  },
  {
    title: "Loại phòng",
    href: "/pms/room-types",
    icon: BedDouble,
  },
  {
    title: "Phòng thật",
    href: "/pms/rooms",
    icon: DoorOpen,
  },
  {
    title: "Tồn phòng",
    href: "/pms/availability",
    icon: CalendarDays,
  },
  {
    title: "Lịch phòng",
    href: "/pms/calendar",
    icon: CalendarDays,
  },
  {
    title: "Booking",
    href: "/pms/bookings",
    icon: ClipboardList,
  },
  {
    title: "Cài đặt",
    href: "/pms/settings",
    icon: Settings,
  },
]

export function PmsSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden min-h-screen w-64 border-r bg-white lg:block">
      <div className="border-b p-6">
        <div className="text-lg font-bold text-slate-950">
          CityHouse PMS
        </div>
        <div className="mt-1 text-xs text-slate-500">
          Internal Demo
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon

          const isActive =
            item.href === "/pms"
              ? pathname === "/pms"
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                isActive
                  ? "bg-slate-950 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}