import { prisma } from '@/lib/prisma';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingStatus,
  RoomStatus,
} from '../../../src/generated/prisma/client';
import {
  addDays,
  eachDayOfInterval,
  format,
  isSameDay,
  parseISO,
  startOfDay,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  BedDouble,
  Building2,
  CalendarDays,
  ChevronRight,
  Hotel,
  Search,
} from 'lucide-react';
import Link from 'next/link';

type CalendarPageProps = {
  searchParams?: {
    start?: string;
    days?: string;
  };
};

function getBookingStatusText(status: BookingStatus) {
  switch (status) {
    case 'PENDING':
      return 'Chờ xác nhận';
    case 'CONFIRMED':
      return 'Đã xác nhận';
    case 'CHECKED_IN':
      return 'Đang ở';
    case 'CHECKED_OUT':
      return 'Đã trả phòng';
    case 'CANCELLED':
      return 'Đã hủy';
    case 'NO_SHOW':
      return 'No-show';
    default:
      return status;
  }
}

function getBookingStatusClass(status: BookingStatus) {
  switch (status) {
    case 'PENDING':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'CONFIRMED':
      return 'border-blue-200 bg-blue-50 text-blue-700';
    case 'CHECKED_IN':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'CHECKED_OUT':
      return 'border-slate-200 bg-slate-50 text-slate-600';
    case 'CANCELLED':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    case 'NO_SHOW':
      return 'border-zinc-200 bg-zinc-100 text-zinc-700';
    default:
      return 'border-slate-200 bg-slate-50 text-slate-700';
  }
}

function getRoomStatusClass(status: RoomStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'MAINTENANCE':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'OUT_OF_SERVICE':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    default:
      return 'border-slate-200 bg-slate-50 text-slate-700';
  }
}

function getRoomStatusText(status: RoomStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'Hoạt động';
    case 'MAINTENANCE':
      return 'Bảo trì';
    case 'OUT_OF_SERVICE':
      return 'Ngưng dùng';
    default:
      return status;
  }
}

function isBookingOnDate(
  checkIn: Date,
  checkOut: Date,
  date: Date
) {
  const currentDate = startOfDay(date);
  const bookingStart = startOfDay(checkIn);
  const bookingEnd = startOfDay(checkOut);

  return currentDate >= bookingStart && currentDate < bookingEnd;
}

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const startValue = searchParams?.start || format(new Date(), 'yyyy-MM-dd');
  const daysValue = Number(searchParams?.days || 7);

  const totalDays = [7, 14, 30].includes(daysValue) ? daysValue : 7;

  const startDate = startOfDay(parseISO(startValue));
  const endDate = addDays(startDate, totalDays);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: addDays(endDate, -1),
  });

  const holdingStatuses: BookingStatus[] = [
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.CHECKED_IN,
  ];

  const rooms = await prisma.room.findMany({
    include: {
      hotel: true,
      roomType: true,
      bookingRooms: {
        where: {
          booking: {
            status: {
              in: holdingStatuses,
            },
            checkIn: {
              lt: endDate,
            },
            checkOut: {
              gt: startDate,
            },
          },
        },
        include: {
          booking: true,
        },
        orderBy: {
          booking: {
            checkIn: 'asc',
          },
        },
      },
    },
    orderBy: [
      {
        hotel: {
          name: 'asc',
        },
      },
      {
        roomNumber: 'asc',
      },
    ],
  });

  const totalRooms = rooms.length;
  const activeRooms = rooms.filter((room) => room.status === 'ACTIVE').length;
  const maintenanceRooms = rooms.filter(
    (room) => room.status === 'MAINTENANCE'
  ).length;

  const bookingsInRange = rooms.flatMap((room) =>
    room.bookingRooms.map((bookingRoom) => bookingRoom.booking)
  );

  const uniqueBookingCodes = new Set(
    bookingsInRange.map((booking) => booking.bookingCode)
  );

  return (
    <div className="space-y-6 m-3">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Lịch phòng</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Calendar View
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Xem lịch giữ phòng theo từng phòng thật. Mỗi dòng là một phòng,
              mỗi cột là một ngày. Booking chỉ hiển thị khi trạng thái còn giữ phòng.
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
              Xem lịch
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Tổng phòng
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {totalRooms}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Phòng thật toàn hệ thống
                </p>
              </div>

              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                <BedDouble className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Đang hoạt động
                </p>
                <p className="mt-3 text-3xl font-semibold text-emerald-700">
                  {activeRooms}
                </p>
                <p className="mt-1 text-xs text-emerald-700/70">
                  Có thể bán phòng
                </p>
              </div>

              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                <Hotel className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-blue-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Booking trong lịch
                </p>
                <p className="mt-3 text-3xl font-semibold text-blue-700">
                  {uniqueBookingCodes.size}
                </p>
                <p className="mt-1 text-xs text-blue-700/70">
                  Booking còn giữ phòng
                </p>
              </div>

              <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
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
                  Phòng bảo trì
                </p>
                <p className="mt-3 text-3xl font-semibold text-amber-700">
                  {maintenanceRooms}
                </p>
                <p className="mt-1 text-xs text-amber-700/70">
                  Không bán trên lịch
                </p>
              </div>

              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <BedDouble className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b bg-white px-6 py-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                <CalendarDays className="h-5 w-5 text-slate-500" />
                Lịch phòng từ {format(startDate, 'dd/MM/yyyy', { locale: vi })}
              </CardTitle>
              <CardDescription className="mt-1">
                Hiển thị {totalDays} ngày. Booking tính theo đêm, ngày check-out không còn giữ phòng.
              </CardDescription>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                Chờ xác nhận
              </Badge>
              <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">
                Đã xác nhận
              </Badge>
              <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                Đang ở
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-auto">
            <div className="min-w-[1100px]">
              <div
                className="grid border-b bg-slate-50"
                style={{
                  gridTemplateColumns: `280px repeat(${calendarDays.length}, minmax(120px, 1fr))`,
                }}
              >
                <div className="sticky left-0 z-20 border-r bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phòng
                </div>

                {calendarDays.map((day) => {
                  const isToday = isSameDay(day, new Date());

                  return (
                    <div
                      key={day.toISOString()}
                      className="border-r px-3 py-3 text-center last:border-r-0"
                    >
                      <p className="text-xs font-medium uppercase text-slate-500">
                        {format(day, 'EEE', { locale: vi })}
                      </p>
                      <p
                        className={
                          isToday
                            ? 'mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white'
                            : 'mt-1 text-sm font-semibold text-slate-900'
                        }
                      >
                        {format(day, 'dd')}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {format(day, 'MM/yyyy')}
                      </p>
                    </div>
                  );
                })}
              </div>

              {rooms.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-slate-500">
                  Chưa có phòng thật nào.
                </div>
              ) : (
                rooms.map((room) => (
                  <div
                    key={room.id}
                    className="grid border-b last:border-b-0"
                    style={{
                      gridTemplateColumns: `280px repeat(${calendarDays.length}, minmax(120px, 1fr))`,
                    }}
                  >
                    <div className="sticky left-0 z-10 border-r bg-white px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">
                          {room.roomNumber}
                        </div>

                        <div>
                          <p className="font-medium text-slate-950">
                            Phòng {room.roomNumber}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {room.hotel.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {room.roomType.name}
                          </p>

                          <Badge
                            variant="outline"
                            className={`mt-2 ${getRoomStatusClass(room.status)}`}
                          >
                            {getRoomStatusText(room.status)}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {calendarDays.map((day) => {
                      const bookingRoom = room.bookingRooms.find((item) =>
                        isBookingOnDate(
                          item.booking.checkIn,
                          item.booking.checkOut,
                          day
                        )
                      );

                      if (room.status !== RoomStatus.ACTIVE) {
                        return (
                          <div
                            key={day.toISOString()}
                            className="min-h-[96px] border-r bg-slate-50 px-2 py-3 last:border-r-0"
                          >
                            <div className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-center text-xs text-slate-400">
                              Không bán
                            </div>
                          </div>
                        );
                      }

                      if (!bookingRoom) {
                        return (
                          <div
                            key={day.toISOString()}
                            className="min-h-[96px] border-r px-2 py-3 last:border-r-0"
                          >
                            <div className="rounded-lg border border-dashed border-slate-200 px-2 py-2 text-center text-xs text-slate-400">
                              Trống
                            </div>
                          </div>
                        );
                      }

                      const booking = bookingRoom.booking;

                      return (
                        <div
                          key={day.toISOString()}
                          className="min-h-[96px] border-r bg-blue-50/30 px-2 py-3 last:border-r-0"
                        >
                          <Link
                            href={`/pms/bookings/${booking.bookingCode}`}
                            className="block rounded-xl border border-blue-100 bg-white p-2 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-xs font-semibold text-slate-950">
                                {booking.bookingCode}
                              </p>
                              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            </div>

                            <p className="mt-1 truncate text-xs text-slate-600">
                              {booking.guestName}
                            </p>

                            <Badge
                              variant="outline"
                              className={`mt-2 text-[10px] ${getBookingStatusClass(booking.status)}`}
                            >
                              {getBookingStatusText(booking.status)}
                            </Badge>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}