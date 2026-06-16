import { PmsSidebar } from "@/components/pms/pms-sidebar"
import { PmsHeader } from "@/components/pms/pms-header"

export default function PmsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex">
        <PmsSidebar />

        <div className="flex min-h-screen flex-1 flex-col">
          <PmsHeader />

          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}