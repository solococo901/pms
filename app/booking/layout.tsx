import { BookingHeader } from "@/components/booking/booking-header"

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-white">
      <BookingHeader />
      <main>{children}</main>
    </div>
  )
}