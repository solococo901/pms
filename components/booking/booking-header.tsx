import Link from "next/link"

export function BookingHeader() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/booking" className="font-bold text-slate-950">
          CityHouse Booking Demo
        </Link>

        <nav className="flex items-center gap-6 text-sm text-slate-600">
          <Link href="/booking">Trang chủ</Link>
          <Link href="/booking/hotels">Tòa nhà</Link>
          <Link href="/booking/search">Tìm phòng</Link>
          <Link href="/pms/dashboard">PMS</Link>
        </nav>
      </div>
    </header>
  )
}