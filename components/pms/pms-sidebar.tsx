import Link from "next/link"
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  CalendarDays,
  ClipboardList,
  Settings,
} from "lucide-react"

const menuItems = [
  {
    title: "Dashboard",
    href: "/pms/dashboard",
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
    icon: BedDouble,
  },
  {
    title: "Tồn phòng",
    href: "/pms/inventory",
    icon: CalendarDays,
  },
  {
    title: "Booking",
    href: "/pms/reservations",
    icon: ClipboardList,
  },
  {
    title: "Cài đặt",
    href: "/pms/settings",
    icon: Settings,
  },
]

export function PmsSidebar() {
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

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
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