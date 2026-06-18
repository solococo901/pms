import type { ReactNode } from 'react';
import { prisma } from '@/lib/prisma';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { RoomStatusActions } from './room-status-actions';
import { HousekeepingActions } from './housekeeping-actions';
import {
  HousekeepingStatus,
  RoomStatus,
} from '../../../src/generated/prisma/client';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  Ban,
  BedDouble,
  Building2,
  CheckCircle2,
  DoorOpen,
  Sparkles,
  Wrench,
} from 'lucide-react';

function formatVND(amount: number | null | undefined) {
  if (!amount) return '-';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getStatusText(status: RoomStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'Hoạt động';
    case 'MAINTENANCE':
      return 'Bảo trì';
    case 'OUT_OF_SERVICE':
      return 'Ngưng sử dụng';
    default:
      return status;
  }
}

function getStatusClass(status: RoomStatus) {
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

function getHousekeepingText(status: HousekeepingStatus) {
  switch (status) {
    case 'READY':
      return 'Sẵn sàng';
    case 'CLEAN':
      return 'Đã dọn';
    case 'DIRTY':
      return 'Cần dọn';
    case 'INSPECTING':
      return 'Đang kiểm tra';
    default:
      return status;
  }
}

function getHousekeepingClass(status: HousekeepingStatus) {
  switch (status) {
    case 'READY':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'CLEAN':
      return 'border-blue-200 bg-blue-50 text-blue-700';
    case 'DIRTY':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    case 'INSPECTING':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    default:
      return 'border-slate-200 bg-slate-50 text-slate-700';
  }
}

function getSellStatus(status: RoomStatus) {
  if (status === 'ACTIVE') {
    return {
      label: 'Có thể bán',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }

  if (status === 'MAINTENANCE') {
    return {
      label: 'Tạm ngưng',
      className: 'border-amber-200 bg-amber-50 text-amber-700',
    };
  }

  return {
    label: 'Không bán',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
  };
}

function StatCard({
  title,
  value,
  description,
  icon,
  tone = 'default',
}: {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
  tone?: 'default' | 'green' | 'amber' | 'red' | 'blue';
}) {
  const toneClass = {
    default: 'border-slate-200 bg-white',
    green: 'border-emerald-100 bg-emerald-50/40',
    amber: 'border-amber-100 bg-amber-50/40',
    red: 'border-rose-100 bg-rose-50/40',
    blue: 'border-blue-100 bg-blue-50/40',
  }[tone];

  const iconClass = {
    default: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-rose-100 text-rose-700',
    blue: 'bg-blue-100 text-blue-700',
  }[tone];

  const valueClass = {
    default: 'text-slate-950',
    green: 'text-emerald-700',
    amber: 'text-amber-700',
    red: 'text-rose-700',
    blue: 'text-blue-700',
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

          <div className={`rounded-xl p-2.5 ${iconClass}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function RoomsPage() {
  const rooms = await prisma.room.findMany({
    include: {
      hotel: true,
      roomType: true,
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
  const maintenanceRooms = rooms.filter((room) => room.status === 'MAINTENANCE').length;
  const outOfServiceRooms = rooms.filter((room) => room.status === 'OUT_OF_SERVICE').length;
  const dirtyRooms = rooms.filter((room) => room.housekeepingStatus === 'DIRTY').length;

  return (
    <div className="space-y-6 m-3">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Vận hành phòng</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Phòng thật
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Quản lý danh sách phòng thật, trạng thái vận hành và trạng thái dọn phòng.
              Phòng bảo trì hoặc ngưng sử dụng sẽ không xuất hiện trong luồng bán phòng.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border bg-slate-50 p-4">
            <div className="min-w-[120px]">
              <p className="text-xs text-slate-500">Tổng phòng</p>
              <p className="mt-1 text-2xl font-semibold text-slate-950">
                {totalRooms}
              </p>
            </div>

            <div className="min-w-[120px]">
              <p className="text-xs text-slate-500">Cần dọn</p>
              <p className="mt-1 text-2xl font-semibold text-rose-700">
                {dirtyRooms}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Tổng phòng"
          value={totalRooms}
          description="Phòng thật toàn hệ thống"
          icon={<BedDouble className="h-5 w-5" />}
        />

        <StatCard
          title="Đang hoạt động"
          value={activeRooms}
          description="Có thể bán và nhận booking"
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="green"
        />

        <StatCard
          title="Bảo trì"
          value={maintenanceRooms}
          description="Tạm ẩn khỏi tồn phòng"
          icon={<Wrench className="h-5 w-5" />}
          tone="amber"
        />

        <StatCard
          title="Ngưng sử dụng"
          value={outOfServiceRooms}
          description="Không còn bán trên hệ thống"
          icon={<Ban className="h-5 w-5" />}
          tone="red"
        />

        <StatCard
          title="Cần dọn"
          value={dirtyRooms}
          description="Phòng cần housekeeping"
          icon={<Sparkles className="h-5 w-5" />}
          tone="blue"
        />
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b bg-white px-6 py-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                <DoorOpen className="h-5 w-5 text-slate-500" />
                Danh sách phòng
              </CardTitle>
              <CardDescription className="mt-1 text-sm">
                Hiển thị {totalRooms} phòng theo tòa nhà, loại phòng, trạng thái bán và housekeeping.
              </CardDescription>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                {activeRooms} hoạt động
              </Badge>
              <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                {maintenanceRooms} bảo trì
              </Badge>
              <Badge variant="outline" className="border-rose-200 bg-rose-50 text-rose-700">
                {dirtyRooms} cần dọn
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b bg-slate-50 hover:bg-slate-50">
                  <TableHead className="h-12 px-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phòng
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tòa nhà
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Loại phòng
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tầng
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Giá cơ bản
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Trạng thái
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Housekeeping
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Khả năng bán
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Ngày tạo
                  </TableHead>
                  <TableHead className="px-6 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Hành động
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rooms.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="h-32 text-center text-sm text-slate-500"
                    >
                      Chưa có phòng thật nào.
                    </TableCell>
                  </TableRow>
                ) : (
                  rooms.map((room) => {
                    const sellStatus = getSellStatus(room.status);

                    return (
                      <TableRow
                        key={room.id}
                        className="border-b last:border-0 hover:bg-slate-50/80"
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">
                              {room.roomNumber}
                            </div>

                            <div>
                              <p className="font-medium text-slate-950">
                                Phòng {room.roomNumber}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {room.id.slice(0, 8)}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="py-4">
                          <div>
                            <p className="font-medium text-slate-900">
                              {room.hotel.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {room.hotel.slug}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell className="py-4">
                          <p className="font-medium text-slate-900">
                            {room.roomType.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Tối đa {room.roomType.maxGuests} khách
                          </p>
                        </TableCell>

                        <TableCell className="py-4 text-sm text-slate-600">
                          {room.floor || '-'}
                        </TableCell>

                        <TableCell className="py-4 font-medium text-slate-900">
                          {formatVND(room.roomType.basePrice)}
                        </TableCell>

                        <TableCell className="py-4">
                          <Badge
                            variant="outline"
                            className={getStatusClass(room.status)}
                          >
                            {getStatusText(room.status)}
                          </Badge>
                        </TableCell>

                        <TableCell className="py-4">
                          <Badge
                            variant="outline"
                            className={getHousekeepingClass(room.housekeepingStatus)}
                          >
                            {getHousekeepingText(room.housekeepingStatus)}
                          </Badge>
                        </TableCell>

                        <TableCell className="py-4">
                          <Badge
                            variant="outline"
                            className={sellStatus.className}
                          >
                            {sellStatus.label}
                          </Badge>
                        </TableCell>

                        <TableCell className="py-4 text-sm text-slate-500">
                          {format(room.createdAt, 'dd/MM/yyyy', { locale: vi })}
                        </TableCell>

                        <TableCell className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <HousekeepingActions
                              roomId={room.id}
                              currentStatus={room.housekeepingStatus}
                            />

                            <RoomStatusActions
                              roomId={room.id}
                              currentStatus={room.status}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}