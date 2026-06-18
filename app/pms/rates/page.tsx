import { prisma } from '@/lib/prisma';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { addDays, eachDayOfInterval, format, parseISO, startOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  Banknote,
  Building2,
  CalendarDays,
  DollarSign,
  Hotel,
  Search,
} from 'lucide-react';
import { upsertRoomTypeRate } from './action';

type RatesPageProps = {
  searchParams?: {
    start?: string;
    days?: string;
  };
};

function formatVND(amount: number | null | undefined) {
  if (!amount) return '-';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function RatesPage({ searchParams }: RatesPageProps) {
  const startValue = searchParams?.start || format(new Date(), 'yyyy-MM-dd');
  const daysValue = Number(searchParams?.days || 7);
  const totalDays = [7, 14, 30].includes(daysValue) ? daysValue : 7;

  const startDate = startOfDay(parseISO(startValue));
  const endDate = addDays(startDate, totalDays);

  const days = eachDayOfInterval({
    start: startDate,
    end: addDays(endDate, -1),
  });

  const roomTypes = await prisma.roomType.findMany({
    include: {
      hotel: true,
      rates: {
        where: {
          date: {
            gte: startDate,
            lt: endDate,
          },
        },
        orderBy: {
          date: 'asc',
        },
      },
      rooms: true,
    },
    orderBy: [
      {
        hotel: {
          name: 'asc',
        },
      },
      {
        name: 'asc',
      },
    ],
  });

  const totalRoomTypes = roomTypes.length;
  const totalRates = roomTypes.reduce((total, roomType) => total + roomType.rates.length, 0);
  const roomTypesWithoutBasePrice = roomTypes.filter((roomType) => !roomType.basePrice).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Giá phòng</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Rate Plan
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Quản lý giá theo ngày cho từng loại phòng. Nếu một ngày chưa có giá riêng,
              hệ thống sẽ dùng giá cơ bản của loại phòng.
            </p>
          </div>

          <form className="flex flex-col gap-3 rounded-xl border bg-slate-50 p-4 sm:flex-row sm:items-end">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Ngày bắt đầu
              </label>
              <input
                type="date"
                name="start"
                defaultValue={startValue}
                className="h-10 rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Số ngày
              </label>
              <select
                name="days"
                defaultValue={totalDays}
                className="h-10 rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
              >
                <option value="7">7 ngày</option>
                <option value="14">14 ngày</option>
                <option value="30">30 ngày</option>
              </select>
            </div>

            <Button type="submit" className="h-10">
              <Search className="mr-2 h-4 w-4" />
              Xem giá
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Loại phòng
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {totalRoomTypes}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Đang có trong hệ thống
                </p>
              </div>

              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                <Hotel className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Giá theo ngày
                </p>
                <p className="mt-3 text-3xl font-semibold text-emerald-700">
                  {totalRates}
                </p>
                <p className="mt-1 text-xs text-emerald-700/70">
                  Giá riêng trong khoảng đang xem
                </p>
              </div>

              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                <CalendarDays className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-amber-700">
                  Thiếu giá cơ bản
                </p>
                <p className="mt-3 text-3xl font-semibold text-amber-700">
                  {roomTypesWithoutBasePrice}
                </p>
                <p className="mt-1 text-xs text-amber-700/70">
                  Nên bổ sung trong loại phòng
                </p>
              </div>

              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <Banknote className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b bg-white px-6 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <DollarSign className="h-5 w-5 text-slate-500" />
            Bảng giá theo ngày
          </CardTitle>
          <CardDescription>
            Nhập giá vào từng ngày để ghi đè giá cơ bản của loại phòng.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-auto">
            <div className="min-w-[1200px]">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="sticky left-0 z-20 w-[280px] bg-slate-50 px-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Loại phòng
                    </TableHead>

                    {days.map((day) => (
                      <TableHead
                        key={day.toISOString()}
                        className="min-w-[180px] text-center text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        <div>{format(day, 'EEE', { locale: vi })}</div>
                        <div className="mt-1 text-sm text-slate-900">
                          {format(day, 'dd/MM')}
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {roomTypes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={days.length + 1}
                        className="h-32 text-center text-sm text-slate-500"
                      >
                        Chưa có loại phòng nào.
                      </TableCell>
                    </TableRow>
                  ) : (
                    roomTypes.map((roomType) => (
                      <TableRow key={roomType.id} className="hover:bg-slate-50/60">
                        <TableCell className="sticky left-0 z-10 bg-white px-6 py-4">
                          <div>
                            <p className="font-semibold text-slate-950">
                              {roomType.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {roomType.hotel.name}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600">
                                {roomType.rooms.length} phòng
                              </Badge>
                              <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">
                                Base: {formatVND(roomType.basePrice)}
                              </Badge>
                            </div>
                          </div>
                        </TableCell>

                        {days.map((day) => {
                          const rate = roomType.rates.find(
                            (item) =>
                              format(item.date, 'yyyy-MM-dd') ===
                              format(day, 'yyyy-MM-dd')
                          );

                          return (
                            <TableCell key={day.toISOString()} className="p-3 align-top">
                              <form action={upsertRoomTypeRate} className="space-y-2 rounded-xl border bg-white p-3 shadow-sm">
                                <input type="hidden" name="hotelId" value={roomType.hotelId} />
                                <input type="hidden" name="roomTypeId" value={roomType.id} />
                                <input
                                  type="hidden"
                                  name="date"
                                  value={format(day, 'yyyy-MM-dd')}
                                />

                                <div>
                                  <label className="mb-1 block text-xs text-slate-500">
                                    Giá bán
                                  </label>
                                  <input
                                    name="price"
                                    type="number"
                                    defaultValue={rate?.price || roomType.basePrice || ''}
                                    className="h-9 w-full rounded-md border px-2 text-sm outline-none focus:border-slate-400"
                                    placeholder="Nhập giá"
                                  />
                                </div>

                                <div>
                                  <label className="mb-1 block text-xs text-slate-500">
                                    Ghi chú
                                  </label>
                                  <input
                                    name="note"
                                    type="text"
                                    defaultValue={rate?.note || ''}
                                    className="h-9 w-full rounded-md border px-2 text-sm outline-none focus:border-slate-400"
                                    placeholder="Weekend, lễ..."
                                  />
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                  {rate ? (
                                    <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                                      Giá riêng
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600">
                                      Giá gốc
                                    </Badge>
                                  )}

                                  <Button type="submit" size="sm">
                                    Lưu
                                  </Button>
                                </div>
                              </form>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}