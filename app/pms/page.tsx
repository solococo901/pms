import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import {
  addDays,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  Hotel,
  PlusCircle,
  ReceiptText,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import {
  BookingStatus,
  HousekeepingStatus,
  RoomStatus,
} from '../../src/generated/prisma/client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

function formatVND(amount: number | null | undefined) {
  if (!amount) return '0đ';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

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

function StatCard({
  title,
  value,
  description,
  icon,
  tone = 'default',
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  tone?: 'default' | 'green' | 'blue' | 'amber' | 'red' | 'purple';
}) {
  const toneClass = {
    default: 'border-slate-200 bg-white',
    green: 'border-emerald-100 bg-emerald-50/40',
    blue: 'border-blue-100 bg-blue-50/40',
    amber: 'border-amber-100 bg-amber-50/40',
    red: 'border-rose-100 bg-rose-50/40',
    purple: 'border-violet-100 bg-violet-50/40',
  }[tone];

  const iconClass = {
    default: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-rose-100 text-rose-700',
    purple: 'bg-violet-100 text-violet-700',
  }[tone];

  const valueClass = {
    default: 'text-slate-950',
    green: 'text-emerald-700',
    blue: 'text-blue-700',
    amber: 'text-amber-700',
    red: 'text-rose-700',
    purple: 'text-violet-700',
  }[tone];

  return (
    <Card className={`shadow-sm ${toneClass}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <div className={`mt-3 text-3xl font-semibold tracking-tight ${valueClass}`}>
              {value}
            </div>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>

          <div className={`rounded-xl p-2.5 ${iconClass}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function PMSDashboardPage() {
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  const holdingStatuses: BookingStatus[] = [
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.CHECKED_IN,
  ];

  const [
    totalHotels,
    totalRooms,
    activeRooms,
    maintenanceRooms,
    dirtyRooms,
    todayArrivals,
    todayDepartures,
    stayingBookings,
    latestBookings,
    monthBookings,
  ] = await Promise.all([
    prisma.hotel.count(),

    prisma.room.count(),

    prisma.room.count({
      where: {
        status: RoomStatus.ACTIVE,
      },
    }),

    prisma.room.count({
      where: {
        status: RoomStatus.MAINTENANCE,
      },
    }),

    prisma.room.count({
      where: {
        housekeepingStatus: HousekeepingStatus.DIRTY,
      },
    }),

    prisma.booking.count({
      where: {
        status: {
          in: [BookingStatus.CONFIRMED, BookingStatus.PENDING],
        },
        checkIn: {
          gte: today,
          lt: tomorrow,
        },
      },
    }),

    prisma.booking.count({
      where: {
        status: BookingStatus.CHECKED_IN,
        checkOut: {
          gte: today,
          lt: tomorrow,
        },
      },
    }),

    prisma.booking.count({
      where: {
        status: BookingStatus.CHECKED_IN,
      },
    }),

    prisma.booking.findMany({
      take: 6,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        hotel: true,
        bookingRooms: {
          include: {
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
      },
    }),

    prisma.booking.findMany({
      where: {
        createdAt: {
          gte: monthStart,
          lte: monthEnd,
        },
        status: {
          notIn: [BookingStatus.CANCELLED, BookingStatus.NO_SHOW],
        },
      },
      include: {
        bookingRooms: true,
      },
    }),
  ]);

  const occupiedRoomsToday = await prisma.bookingRoom.count({
    where: {
      booking: {
        status: {
          in: holdingStatuses,
        },
        checkIn: {
          lt: tomorrow,
        },
        checkOut: {
          gt: today,
        },
      },
      room: {
        status: RoomStatus.ACTIVE,
      },
    },
  });

  const availableRoomsToday = Math.max(activeRooms - occupiedRoomsToday, 0);
  const occupancyRate =
    activeRooms > 0 ? Math.round((occupiedRoomsToday / activeRooms) * 100) : 0;

  const monthRevenue = monthBookings.reduce((total, booking) => {
    const bookingTotal = booking.bookingRooms.reduce((sum, bookingRoom) => {
      return sum + (bookingRoom.totalAmount || 0);
    }, 0);

    return total + bookingTotal;
  }, 0);

  return (
    <div className="space-y-6 m-3">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Dashboard</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Tổng quan vận hành
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Theo dõi tình hình phòng, booking, khách đang ở, phòng cần dọn và doanh thu tháng hiện tại.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/pms/bookings/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Tạo booking
              </Link>
            </Button>

            <Button variant="outline" asChild>
              <Link href="/pms/calendar">
                <CalendarDays className="mr-2 h-4 w-4" />
                Xem lịch phòng
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Tòa nhà"
          value={totalHotels}
          description="Tòa nhà đang quản lý"
          icon={<Hotel className="h-5 w-5" />}
        />

        <StatCard
          title="Phòng hoạt động"
          value={activeRooms}
          description={`Tổng ${totalRooms} phòng thật`}
          icon={<BedDouble className="h-5 w-5" />}
          tone="green"
        />

        <StatCard
          title="Còn trống hôm nay"
          value={availableRoomsToday}
          description={`${occupancyRate}% công suất đang giữ`}
          icon={<DoorOpen className="h-5 w-5" />}
          tone="blue"
        />

        <StatCard
          title="Doanh thu tháng"
          value={formatVND(monthRevenue)}
          description="Theo booking đã lưu giá"
          icon={<TrendingUp className="h-5 w-5" />}
          tone="purple"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Khách đến hôm nay"
          value={todayArrivals}
          description="Booking check-in hôm nay"
          icon={<Users className="h-5 w-5" />}
          tone="blue"
        />

        <StatCard
          title="Khách đi hôm nay"
          value={todayDepartures}
          description="Booking check-out hôm nay"
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="green"
        />

        <StatCard
          title="Khách đang ở"
          value={stayingBookings}
          description="Booking đang checked-in"
          icon={<Clock className="h-5 w-5" />}
          tone="amber"
        />

        <StatCard
          title="Phòng cần dọn"
          value={dirtyRooms}
          description={`${maintenanceRooms} phòng đang bảo trì`}
          icon={<Sparkles className="h-5 w-5" />}
          tone="red"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
          <CardHeader className="border-b bg-white px-6 py-5">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
              <ReceiptText className="h-5 w-5 text-slate-500" />
              Booking mới nhất
            </CardTitle>
            <CardDescription>
              6 booking được tạo gần nhất trên hệ thống.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            {latestBookings.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                Chưa có booking nào.
              </div>
            ) : (
              <div className="divide-y">
                {latestBookings.map((booking) => {
                  const rooms = booking.bookingRooms
                    .map((bookingRoom) => bookingRoom.room.roomNumber)
                    .join(', ');

                  const roomTypes = booking.bookingRooms
                    .map((bookingRoom) => bookingRoom.room.roomType.name)
                    .join(', ');

                  return (
                    <Link
                      key={booking.id}
                      href={`/pms/bookings/${booking.bookingCode}`}
                      className="block px-6 py-4 transition hover:bg-slate-50"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-slate-950">
                              {booking.bookingCode}
                            </p>

                            <Badge
                              variant="outline"
                              className={getBookingStatusClass(booking.status)}
                            >
                              {getBookingStatusText(booking.status)}
                            </Badge>
                          </div>

                          <p className="mt-1 text-sm text-slate-600">
                            {booking.guestName} · {booking.hotel.name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            Phòng {rooms || '-'} · {roomTypes || '-'}
                          </p>
                        </div>

                        <div className="text-sm text-slate-500 md:text-right">
                          <p>
                            {format(booking.checkIn, 'dd/MM/yyyy', {
                              locale: vi,
                            })}{' '}
                            →{' '}
                            {format(booking.checkOut, 'dd/MM/yyyy', {
                              locale: vi,
                            })}
                          </p>
                          <p className="mt-0.5 text-xs">
                            Tạo lúc{' '}
                            {format(booking.createdAt, 'dd/MM/yyyy HH:mm', {
                              locale: vi,
                            })}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Thao tác nhanh</CardTitle>
              <CardDescription>
                Các luồng vận hành thường dùng.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <Button className="w-full justify-start" asChild>
                <Link href="/pms/bookings/new">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Tạo booking mới
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/availability">
                  <DoorOpen className="mr-2 h-4 w-4" />
                  Kiểm tra tồn phòng
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/calendar">
                  <CalendarDays className="mr-2 h-4 w-4" />
                  Xem calendar
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/rooms">
                  <Wrench className="mr-2 h-4 w-4" />
                  Cập nhật phòng
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Tình hình hôm nay</CardTitle>
              <CardDescription>
                {format(today, 'EEEE, dd/MM/yyyy', { locale: vi })}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Phòng hoạt động</span>
                <span className="font-semibold text-slate-950">{activeRooms}</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Đang giữ phòng</span>
                <span className="font-semibold text-blue-700">{occupiedRoomsToday}</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Còn trống</span>
                <span className="font-semibold text-emerald-700">{availableRoomsToday}</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Cần dọn</span>
                <span className="font-semibold text-rose-700">{dirtyRooms}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}