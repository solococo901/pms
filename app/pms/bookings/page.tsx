import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
    BookingSource,
    BookingStatus,
} from '../../../src/generated/prisma/client';
import {
    Building2,
    CalendarDays,
    Filter,
    Hotel,
    PlusCircle,
    ReceiptText,
    Search,
    User,
} from 'lucide-react';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

type BookingsPageProps = {
    searchParams?: Promise<{
        q?: string;
        hotelId?: string;
        status?: string;
        from?: string;
        to?: string;
        page?: string;
        pageSize?: string;
    }>;
};

function formatVND(amount: number | null | undefined) {
    if (!amount) return '0đ';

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

export default async function BookingsPage({
    searchParams,
}: BookingsPageProps) {
    const params = searchParams ? await searchParams : {};

    const q = params.q?.trim() || '';
    const hotelId = params.hotelId || '';
    const status = params.status || '';
    const from = params.from || '';
    const to = params.to || '';

    const currentPage = Math.max(Number(params.page || 1), 1);
    const selectedPageSize = Number(params.pageSize || 10);
    const pageSize = [10, 20, 50].includes(selectedPageSize)
        ? selectedPageSize
        : 10;

    const skip = (currentPage - 1) * pageSize;

    const hotels = await prisma.hotel.findMany({
        orderBy: {
            name: 'asc',
        },
    });

    const where = {
        ...(q
            ? {
                OR: [
                    {
                        bookingCode: {
                            contains: q,
                            mode: 'insensitive' as const,
                        },
                    },
                    {
                        guestName: {
                            contains: q,
                            mode: 'insensitive' as const,
                        },
                    },
                    {
                        guestPhone: {
                            contains: q,
                            mode: 'insensitive' as const,
                        },
                    },
                    {
                        guestEmail: {
                            contains: q,
                            mode: 'insensitive' as const,
                        },
                    },
                ],
            }
            : {}),

        ...(hotelId
            ? {
                hotelId,
            }
            : {}),

        ...(status
            ? {
                status: status as BookingStatus,
            }
            : {}),

        ...(from || to
            ? {
                checkIn: {
                    ...(from
                        ? {
                            gte: new Date(from),
                        }
                        : {}),
                    ...(to
                        ? {
                            lte: new Date(to),
                        }
                        : {}),
                },
            }
            : {}),
    };

    const [totalItems, bookings] = await Promise.all([
        prisma.booking.count({
            where,
        }),

        prisma.booking.findMany({
            where,
            skip,
            take: pageSize,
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
            orderBy: {
                createdAt: 'desc',
            },
        }),
    ]);

    const totalPages = Math.max(Math.ceil(totalItems / pageSize), 1);
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const totalBookings = totalItems;

    const confirmedBookings = bookings.filter(
        (booking) => booking.status === BookingStatus.CONFIRMED
    ).length;

    const checkedInBookings = bookings.filter(
        (booking) => booking.status === BookingStatus.CHECKED_IN
    ).length;

    const cancelledBookings = bookings.filter(
        (booking) => booking.status === BookingStatus.CANCELLED
    ).length;

    const totalRevenue = bookings.reduce((total, booking) => {
        if (
            booking.status === BookingStatus.CANCELLED ||
            booking.status === BookingStatus.NO_SHOW
        ) {
            return total;
        }

        const bookingTotal = booking.bookingRooms.reduce((sum, bookingRoom) => {
            return sum + (bookingRoom.totalAmount || 0);
        }, 0);

        return total + bookingTotal;
    }, 0);

    function buildPageHref(pageNumber: number) {
        const query = new URLSearchParams();

        if (q) query.set('q', q);
        if (hotelId) query.set('hotelId', hotelId);
        if (status) query.set('status', status);
        if (from) query.set('from', from);
        if (to) query.set('to', to);
        if (pageSize !== 10) query.set('pageSize', String(pageSize));

        query.set('page', String(pageNumber));

        return `/pms/bookings?${query.toString()}`;
    }

    return (
        <div className="space-y-6 m-3">
            <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Building2 className="h-4 w-4" />
                            <span>CityHouse PMS</span>
                            <span>/</span>
                            <span>Booking</span>
                        </div>

                        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                            Danh sách booking
                        </h1>

                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                            Quản lý booking theo tòa nhà, trạng thái, ngày check-in và thông tin khách.
                        </p>
                    </div>

                    <Button asChild>
                        <Link href="/pms/bookings/new">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Tạo booking
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card className="border-slate-200 bg-white shadow-sm">
                    <CardContent className="p-5">
                        <p className="text-sm font-medium text-slate-500">Tổng booking</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-950">
                            {totalBookings}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Theo bộ lọc hiện tại</p>
                    </CardContent>
                </Card>

                <Card className="border-blue-100 bg-blue-50/40 shadow-sm">
                    <CardContent className="p-5">
                        <p className="text-sm font-medium text-blue-700">Đã xác nhận</p>
                        <p className="mt-3 text-3xl font-semibold text-blue-700">
                            {confirmedBookings}
                        </p>
                        <p className="mt-1 text-xs text-blue-700/70">Booking confirmed</p>
                    </CardContent>
                </Card>

                <Card className="border-emerald-100 bg-emerald-50/40 shadow-sm">
                    <CardContent className="p-5">
                        <p className="text-sm font-medium text-emerald-700">Đang ở</p>
                        <p className="mt-3 text-3xl font-semibold text-emerald-700">
                            {checkedInBookings}
                        </p>
                        <p className="mt-1 text-xs text-emerald-700/70">Khách checked-in</p>
                    </CardContent>
                </Card>

                <Card className="border-rose-100 bg-rose-50/40 shadow-sm">
                    <CardContent className="p-5">
                        <p className="text-sm font-medium text-rose-700">Đã hủy</p>
                        <p className="mt-3 text-3xl font-semibold text-rose-700">
                            {cancelledBookings}
                        </p>
                        <p className="mt-1 text-xs text-rose-700/70">
                            Booking cancelled
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-slate-200 bg-white shadow-sm">
                <CardHeader className="border-b px-6 py-5">
                    <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                        <Filter className="h-5 w-5 text-slate-500" />
                        Bộ lọc booking
                    </CardTitle>
                    <CardDescription>
                        Tìm kiếm nhanh theo mã booking, tên khách, số điện thoại hoặc email.
                    </CardDescription>
                </CardHeader>

                <CardContent className="p-6">
                    <form className="grid gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1fr_auto]">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Từ khóa
                            </label>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    name="q"
                                    defaultValue={q}
                                    className="h-10 w-full rounded-md border pl-9 pr-3 text-sm outline-none focus:border-slate-400"
                                    placeholder="Mã booking, tên khách, SĐT..."
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Tòa nhà
                            </label>
                            <select
                                name="hotelId"
                                defaultValue={hotelId}
                                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
                            >
                                <option value="">Tất cả tòa nhà</option>
                                {hotels.map((hotel) => (
                                    <option key={hotel.id} value={hotel.id}>
                                        {hotel.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Trạng thái
                            </label>
                            <select
                                name="status"
                                defaultValue={status}
                                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
                            >
                                <option value="">Tất cả</option>
                                <option value="PENDING">Chờ xác nhận</option>
                                <option value="CONFIRMED">Đã xác nhận</option>
                                <option value="CHECKED_IN">Đang ở</option>
                                <option value="CHECKED_OUT">Đã trả phòng</option>
                                <option value="CANCELLED">Đã hủy</option>
                                <option value="NO_SHOW">No-show</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Check-in từ
                            </label>
                            <input
                                name="from"
                                type="date"
                                defaultValue={from}
                                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Check-in đến
                            </label>
                            <input
                                name="to"
                                type="date"
                                defaultValue={to}
                                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Số dòng
                            </label>
                            <select
                                name="pageSize"
                                defaultValue={pageSize}
                                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
                            >
                                <option value="10">10 dòng</option>
                                <option value="20">20 dòng</option>
                                <option value="50">50 dòng</option>
                            </select>
                        </div>

                        <div className="flex items-end gap-2">
                            <Button type="submit" className="h-10">
                                Lọc
                            </Button>

                            <Button type="button" variant="outline" className="h-10" asChild>
                                <Link href="/pms/bookings">Xóa</Link>
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card className="overflow-hidden border-slate-200 bg-white shadow-sm">
                <CardHeader className="border-b bg-white px-6 py-5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                                <ReceiptText className="h-5 w-5 text-slate-500" />
                                Kết quả booking
                            </CardTitle>
                            <CardDescription className="mt-1">
                                Hiển thị {totalBookings} booking. Tổng doanh thu theo bộ lọc: {formatVND(totalRevenue)}.
                            </CardDescription>
                        </div>

                        <Badge
                            variant="outline"
                            className="border-emerald-200 bg-emerald-50 text-emerald-700"
                        >
                            Doanh thu: {formatVND(totalRevenue)}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50 hover:bg-slate-50">
                                    <TableHead className="h-12 px-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Booking
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Khách
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Tòa nhà
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Ngày ở
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Phòng
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Nguồn
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Trạng thái
                                    </TableHead>
                                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Tổng tiền
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {bookings.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="h-32 text-center text-sm text-slate-500"
                                        >
                                            Không tìm thấy booking phù hợp.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    bookings.map((booking) => {
                                        const rooms = booking.bookingRooms
                                            .map((bookingRoom) => bookingRoom.room.roomNumber)
                                            .join(', ');

                                        const roomTypes = booking.bookingRooms
                                            .map((bookingRoom) => bookingRoom.room.roomType.name)
                                            .join(', ');

                                        const bookingTotal = booking.bookingRooms.reduce(
                                            (sum, bookingRoom) => {
                                                return sum + (bookingRoom.totalAmount || 0);
                                            },
                                            0
                                        );

                                        return (
                                            <TableRow
                                                key={booking.id}
                                                className="hover:bg-slate-50/80"
                                            >
                                                <TableCell className="px-6 py-4">
                                                    <Link
                                                        href={`/pms/bookings/${booking.bookingCode}`}
                                                        className="font-semibold text-slate-950 hover:underline"
                                                    >
                                                        {booking.bookingCode}
                                                    </Link>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        Tạo {format(booking.createdAt, 'dd/MM/yyyy HH:mm', {
                                                            locale: vi,
                                                        })}
                                                    </p>
                                                </TableCell>

                                                <TableCell className="py-4">
                                                    <div className="flex items-start gap-2">
                                                        <User className="mt-0.5 h-4 w-4 text-slate-400" />
                                                        <div>
                                                            <p className="font-medium text-slate-950">
                                                                {booking.guestName}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                {booking.guestPhone || booking.guestEmail || '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="py-4">
                                                    <div className="flex items-start gap-2">
                                                        <Hotel className="mt-0.5 h-4 w-4 text-slate-400" />
                                                        <div>
                                                            <p className="font-medium text-slate-950">
                                                                {booking.hotel.name}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                {booking.hotel.slug}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="py-4">
                                                    <div className="flex items-start gap-2">
                                                        <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
                                                        <div className="text-sm">
                                                            <p className="font-medium text-slate-950">
                                                                {format(booking.checkIn, 'dd/MM/yyyy', {
                                                                    locale: vi,
                                                                })}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                →{' '}
                                                                {format(booking.checkOut, 'dd/MM/yyyy', {
                                                                    locale: vi,
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="py-4">
                                                    <p className="font-medium text-slate-950">
                                                        {rooms || '-'}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {roomTypes || '-'}
                                                    </p>
                                                </TableCell>

                                                <TableCell className="py-4 text-sm text-slate-600">
                                                    {getSourceText(booking.source)}
                                                </TableCell>

                                                <TableCell className="py-4">
                                                    <Badge
                                                        variant="outline"
                                                        className={getStatusClass(booking.status)}
                                                    >
                                                        {getStatusText(booking.status)}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="py-4 text-right font-semibold text-slate-950">
                                                    {formatVND(bookingTotal)}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>

                        <div className="flex flex-col gap-3 border-t px-6 py-4 md:flex-row md:items-center md:justify-between">
                            <p className="text-sm text-slate-500">
                                Hiển thị trang {safeCurrentPage}/{totalPages} · Tổng {totalItems} booking
                            </p>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    disabled={safeCurrentPage <= 1}
                                >
                                    <Link href={buildPageHref(Math.max(safeCurrentPage - 1, 1))}>
                                        Trước
                                    </Link>
                                </Button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages })
                                        .slice(0, 5)
                                        .map((_, index) => {
                                            const pageNumber = index + 1;

                                            return (
                                                <Button
                                                    key={pageNumber}
                                                    variant={pageNumber === safeCurrentPage ? 'default' : 'outline'}
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link href={buildPageHref(pageNumber)}>
                                                        {pageNumber}
                                                    </Link>
                                                </Button>
                                            );
                                        })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    disabled={safeCurrentPage >= totalPages}
                                >
                                    <Link href={buildPageHref(Math.min(safeCurrentPage + 1, totalPages))}>
                                        Sau
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}