import { prisma } from '@/lib/prisma';
import { NewBookingForm } from './new-booking-form';
import { Building2, PlusCircle } from 'lucide-react';

export default async function NewBookingPage() {
  const hotels = await prisma.hotel.findMany({
    orderBy: {
      name: 'asc',
    },
  });

  return (
    <div className="space-y-6 m-3">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Tạo booking</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Tạo booking mới
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Chọn ngày lưu trú, tòa nhà và phòng còn trống. Giá phòng sẽ tự động lấy
              từ Rate Plan nếu ngày đó có giá riêng.
            </p>
          </div>

          <div className="hidden rounded-2xl bg-slate-900 p-3 text-white md:block">
            <PlusCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      <NewBookingForm
        hotels={hotels.map((hotel) => ({
          id: hotel.id,
          name: hotel.name,
        }))}
      />
    </div>
  );
}