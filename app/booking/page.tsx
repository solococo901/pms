import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function BookingHomePage() {
  return (
    <section className="mx-auto grid min-h-[calc(100vh-64px)] max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
      <div>
        <div className="mb-4 text-sm font-semibold uppercase tracking-wide text-amber-700">
          CityHouse Demo
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-slate-950 md:text-6xl">
          Đặt phòng trực tiếp từ PMS nội bộ
        </h1>

        <p className="mt-6 max-w-xl text-lg text-slate-600">
          Website demo cho khách chọn tòa nhà, chọn ngày lưu trú và gửi booking trực tiếp về hệ thống PMS.
        </p>

        <div className="mt-8 flex gap-3">
          <Button asChild>
            <Link href="/booking/search">
              Tìm phòng
            </Link>
          </Button>

          <Button variant="outline" asChild>
            <Link href="/pms/dashboard">
              Vào PMS
            </Link>
          </Button>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-100 p-8">
        <div className="aspect-[4/3] rounded-2xl bg-slate-200" />
      </div>
    </section>
  )
}