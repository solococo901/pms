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
import { BookingStatus, RoomStatus } from '../../../src/generated/prisma/client';
import { addDays, format, parseISO, startOfDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Search,
  Wrench,
} from 'lucide-react';

type AvailabilityPageProps = {
  searchParams?: {
    date?: string;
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

function getAvailabilityBadge(availableRooms: number) {
  if (availableRooms > 0) {
    return (
      <Badge
        variant="outline"
        className="border-emerald-200 bg-emerald-50 text-emerald-700"
      >
        Còn phòng
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="border-rose-200 bg-rose-50 text-rose-700"
    >
      Hết phòng
    </Badge>
  );
}

export default async function AvailabilityPage({
  searchParams,
}: AvailabilityPageProps) {
  const selectedDateValue = searchParams?.date || format(new Date(), 'yyyy-MM-dd');

  const selectedDate = startOfDay(parseISO(selectedDateValue));
  const nextDate = addDays(selectedDate, 1);

  const holdingStatuses: BookingStatus[] = [
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.CHECKED_IN,
  ];

  const hotels = await prisma.hotel.findMany({
    include: {
      roomTypes: {
        include: {
          rooms: {
            include: {
              bookingRooms: {
                where: {
                  booking: {
                    status: {
                      in: holdingStatuses,
                    },
                    checkIn: {
                      lt: nextDate,
                    },
                    checkOut: {
                      gt: selectedDate,
                    },
                  },
                },
                include: {
                  booking: true,
                },
              },
            },
            orderBy: {
              roomNumber: 'asc',
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });

  const rows = hotels.flatMap((hotel) =>
    hotel.roomTypes.map((roomType) => {
      const allRooms = roomType.rooms;

      const activeRooms = allRooms.filter(
        (room) => room.status === RoomStatus.ACTIVE
      );

      const occupiedRooms = activeRooms.filter(
        (room) => room.bookingRooms.length > 0
      );

      const availableRooms = activeRooms.filter(
        (room) => room.bookingRooms.length === 0
      );

      const maintenanceRooms = allRooms.filter(
        (room) => room.status === RoomStatus.MAINTENANCE
      );

      const outOfServiceRooms = allRooms.filter(
        (room) => room.status === RoomStatus.OUT_OF_SERVICE
      );

      return {
        hotel,
        roomType,
        activeRooms,
        occupiedRooms,
        availableRooms,
        maintenanceRooms,
        outOfServiceRooms,
      };
    })
  );

  const totalActiveRooms = rows.reduce(
    (total, row) => total + row.activeRooms.length,
    0
  );

  const totalOccupiedRooms = rows.reduce(
    (total, row) => total + row.occupiedRooms.length,
    0
  );

  const totalAvailableRooms = rows.reduce(
    (total, row) => total + row.availableRooms.length,
    0
  );

  const totalMaintenanceRooms = rows.reduce(
    (total, row) => total + row.maintenanceRooms.length,
    0
  );

  return (
    <div className="space-y-6 m-3">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Tồn phòng</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Tồn phòng theo ngày
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Kiểm tra số phòng còn có thể bán theo từng tòa nhà và loại phòng.
              Phòng bảo trì hoặc ngưng sử dụng sẽ không được tính vào tồn phòng.
            </p>
          </div>

          <form className="flex flex-col gap-3 rounded-xl border bg-slate-50 p-4 sm:flex-row sm:items-end">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Ngày cần kiểm tra
              </label>
              <input
                type="date"
                name="date"
                defaultValue={selectedDateValue}
                className="h-10 rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <Button type="submit" className="h-10">
              <Search className="mr-2 h-4 w-4" />
              Kiểm tra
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
                  Phòng hoạt động
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {totalActiveRooms}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Tổng phòng được phép bán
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
                  Còn trống
                </p>
                <p className="mt-3 text-3xl font-semibold text-emerald-700">
                  {totalAvailableRooms}
                </p>
                <p className="mt-1 text-xs text-emerald-700/70">
                  Có thể tạo booking
                </p>
              </div>

              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-blue-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Đã giữ phòng
                </p>
                <p className="mt-3 text-3xl font-semibold text-blue-700">
                  {totalOccupiedRooms}
                </p>
                <p className="mt-1 text-xs text-blue-700/70">
                  Có booking trong ngày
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
                  Đang bảo trì
                </p>
                <p className="mt-3 text-3xl font-semibold text-amber-700">
                  {totalMaintenanceRooms}
                </p>
                <p className="mt-1 text-xs text-amber-700/70">
                  Không tính vào tồn bán
                </p>
              </div>

              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <Wrench className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b bg-white px-6 py-5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
            <DoorOpen className="h-5 w-5 text-slate-500" />
            Tồn phòng ngày {format(selectedDate, 'dd/MM/yyyy', { locale: vi })}
          </CardTitle>
          <CardDescription>
            Booking được tính là giữ phòng nếu trạng thái là PENDING, CONFIRMED hoặc CHECKED_IN.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="h-12 px-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tòa nhà
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Loại phòng
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Giá cơ bản
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Đang bán
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Đã giữ
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Còn trống
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Bảo trì
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Trạng thái
                  </TableHead>
                  <TableHead className="px-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phòng trống
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-32 text-center text-sm text-slate-500"
                    >
                      Chưa có dữ liệu loại phòng.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow
                      key={row.roomType.id}
                      className="border-b last:border-0 hover:bg-slate-50/80"
                    >
                      <TableCell className="px-6 py-4">
                        <div>
                          <p className="font-medium text-slate-950">
                            {row.hotel.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {row.hotel.slug}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="py-4">
                        <div>
                          <p className="font-medium text-slate-950">
                            {row.roomType.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Tối đa {row.roomType.maxGuests} khách
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="py-4 font-medium text-slate-900">
                        {formatVND(row.roomType.basePrice)}
                      </TableCell>

                      <TableCell className="py-4">
                        <span className="font-semibold text-slate-950">
                          {row.activeRooms.length}
                        </span>
                      </TableCell>

                      <TableCell className="py-4">
                        <span className="font-semibold text-blue-700">
                          {row.occupiedRooms.length}
                        </span>
                      </TableCell>

                      <TableCell className="py-4">
                        <span className="font-semibold text-emerald-700">
                          {row.availableRooms.length}
                        </span>
                      </TableCell>

                      <TableCell className="py-4">
                        <span className="font-semibold text-amber-700">
                          {row.maintenanceRooms.length}
                        </span>
                      </TableCell>

                      <TableCell className="py-4">
                        {getAvailabilityBadge(row.availableRooms.length)}
                      </TableCell>

                      <TableCell className="px-6 py-4">
                        {row.availableRooms.length > 0 ? (
                          <div className="flex max-w-[280px] flex-wrap gap-1.5">
                            {row.availableRooms.map((room) => (
                              <Badge
                                key={room.id}
                                variant="outline"
                                className="border-slate-200 bg-white text-slate-700"
                              >
                                {room.roomNumber}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}