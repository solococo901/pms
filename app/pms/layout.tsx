import { PmsSidebar } from "@/components/pms/pms-sidebar"

export default function PmsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <PmsSidebar />

      <div className="flex-1">
        <div className="border-b bg-white px-4 py-3 lg:hidden">
          <p className="text-sm font-semibold text-slate-900">
            CityHouse PMS
          </p>
          <p className="text-xs text-slate-500">
            Internal Demo
          </p>
        </div>

        {children}
      </div>
    </div>
  )
}