import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format, differenceInCalendarDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BookingStatus,
  BookingSource,
  PricingSource,
} from '../../../../src/generated/prisma/client';
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarDays,
  Mail,
  Phone,
  ReceiptText,
  User,
} from 'lucide-react';
import { BookingStatusActions } from './booking-status-actions';

type BookingDetailPageProps = {
  params: Promise<{
    bookingCode: string;
  }>;
};

function formatVND(amount: number | null | undefined) {
  if (!amount) return '-';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getStatusText(status: BookingStatus) {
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

function getStatusClass(status: BookingStatus) {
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

function getSourceText(source: BookingSource) {
  switch (source) {
    case 'DIRECT':
      return 'Direct';
    case 'WEBSITE':
      return 'Website';
    case 'PHONE':
      return 'Phone';
    case 'WALK_IN':
      return 'Walk-in';
    default:
      return source;
  }
}

function getPricingSourceText(source: PricingSource) {
  switch (source) {
    case 'RATE_PLAN':
      return 'Giá riêng';
    case 'BASE_PRICE':
      return 'Giá gốc';
    case 'MANUAL':
      return 'Giá nhập tay';
    default:
      return source;
  }
}

function getPricingSourceClass(source: PricingSource) {
  switch (source) {
    case 'RATE_PLAN':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'BASE_PRICE':
      return 'border-slate-200 bg-slate-50 text-slate-600';
    case 'MANUAL':
      return 'border-blue-200 bg-blue-50 text-blue-700';
    default:
      return 'border-slate-200 bg-slate-50 text-slate-600';
  }
}

export default async function BookingDetailPage({
  params,
}: BookingDetailPageProps) {
  const { bookingCode } = await params;

  const booking = await prisma.booking.findUnique({
    where: {
      bookingCode,
    },
    include: {
      hotel: true,
      bookingRooms: {
        include: {
          room: {
            include: {
              hotel: true,
              roomType: true,
            },
          },
          nightlyRates: {
            orderBy: {
              date: 'asc',
            },
          },
        },
      },
    },
  });

  if (!booking) {
    notFound();
  }

  const nights = differenceInCalendarDays(booking.checkOut, booking.checkIn);

  const totalAmount = booking.bookingRooms.reduce((total, bookingRoom) => {
    if (bookingRoom.totalAmount) {
      return total + bookingRoom.totalAmount;
    }

    const fallbackTotal = (bookingRoom.pricePerNight || 0) * nights;
    return total + fallbackTotal;
  }, 0);

  const totalRooms = booking.bookingRooms.length;

  return (
    <div className="space-y-6 m-3">
      <div>
        <Link
          href="/pms/bookings"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách booking
        </Link>
      </div>

      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Chi tiết booking</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                {booking.bookingCode}
              </h1>

              <Badge
                variant="outline"
                className={getStatusClass(booking.status)}
              >
                {getStatusText(booking.status)}
              </Badge>
            </div>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Booking của {booking.guestName} tại {booking.hotel.name}.
            </p>
          </div>

          <BookingStatusActions
            bookingCode={booking.bookingCode}
            currentStatus={booking.status}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-slate-500">Số đêm</p>
            <p className="mt-3 text-3xl font-semibold text-slate-950">
              {nights}
            </p>
            <p className="mt-1 text-xs text-slate-500">Đêm lưu trú</p>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-blue-50/40 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-blue-700">Số phòng</p>
            <p className="mt-3 text-3xl font-semibold text-blue-700">
              {totalRooms}
            </p>
            <p className="mt-1 text-xs text-blue-700/70">Phòng trong booking</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/40 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-emerald-700">Tổng tiền</p>
            <p className="mt-3 text-3xl font-semibold text-emerald-700">
              {formatVND(totalAmount)}
            </p>
            <p className="mt-1 text-xs text-emerald-700/70">Theo giá từng đêm</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/40 shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-medium text-amber-700">Nguồn</p>
            <p className="mt-3 text-2xl font-semibold text-amber-700">
              {getSourceText(booking.source)}
            </p>
            <p className="mt-1 text-xs text-amber-700/70">Nguồn booking</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <div className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-slate-500" />
                Thông tin khách
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Tên khách
                </p>
                <p className="mt-1 font-medium text-slate-950">
                  {booking.guestName}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <Phone className="h-3.5 w-3.5" />
                  Số điện thoại
                </p>
                <p className="mt-1 text-slate-950">
                  {booking.guestPhone || '-'}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </p>
                <p className="mt-1 text-slate-950">
                  {booking.guestEmail || '-'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarDays className="h-5 w-5 text-slate-500" />
                Thông tin lưu trú
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Tòa nhà
                </p>
                <p className="mt-1 font-medium text-slate-950">
                  {booking.hotel.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Check-in
                </p>
                <p className="mt-1 text-slate-950">
                  {format(booking.checkIn, 'dd/MM/yyyy', { locale: vi })}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Check-out
                </p>
                <p className="mt-1 text-slate-950">
                  {format(booking.checkOut, 'dd/MM/yyyy', { locale: vi })}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Ghi chú
                </p>
                <p className="mt-1 text-slate-950">
                  {booking.note || '-'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ReceiptText className="h-5 w-5 text-slate-500" />
              Chi tiết phòng & giá từng đêm
            </CardTitle>
            <CardDescription>
              Giá được lưu tại thời điểm tạo booking để tránh thay đổi lịch sử doanh thu.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {booking.bookingRooms.map((bookingRoom) => {
              const roomTotal =
                bookingRoom.totalAmount ||
                (bookingRoom.pricePerNight || 0) * nights;

              return (
                <div
                  key={bookingRoom.id}
                  className="rounded-2xl border bg-white p-5"
                >
                  <div className="flex flex-col gap-4 border-b pb-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <BedDouble className="h-5 w-5" />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-950">
                          Phòng {bookingRoom.room.roomNumber}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {bookingRoom.room.roomType.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {bookingRoom.room.hotel.name}
                        </p>
                      </div>
                    </div>

                    <div className="text-left md:text-right">
                      <p className="text-xs text-slate-500">Thành tiền</p>
                      <p className="mt-1 text-xl font-semibold text-slate-950">
                        {formatVND(roomTotal)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {bookingRoom.nights || nights} đêm · TB{' '}
                        {formatVND(bookingRoom.pricePerNight)}/đêm
                      </p>
                    </div>
                  </div>

                  {bookingRoom.nightlyRates.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {bookingRoom.nightlyRates.map((nightlyRate) => (
                        <div
                          key={nightlyRate.id}
                          className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3"
                        >
                          <div>
                            <p className="font-medium text-slate-950">
                              {format(nightlyRate.date, 'dd/MM/yyyy', {
                                locale: vi,
                              })}
                            </p>

                            <Badge
                              variant="outline"
                              className={`mt-1 ${getPricingSourceClass(
                                nightlyRate.source
                              )}`}
                            >
                              {getPricingSourceText(nightlyRate.source)}
                            </Badge>
                          </div>

                          <p className="font-semibold text-slate-950">
                            {formatVND(nightlyRate.price)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed p-4 text-sm text-slate-500">
                      Booking cũ chưa có dữ liệu giá từng đêm. Hệ thống đang dùng
                      giá trung bình để tính tổng tiền.
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}