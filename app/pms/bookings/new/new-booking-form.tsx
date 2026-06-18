'use client';

import { useEffect, useMemo, useState } from 'react';
import { createBooking } from './actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  CalendarDays,
  Hotel,
  Loader2,
  Phone,
  ReceiptText,
  User,
} from 'lucide-react';

type HotelOption = {
  id: string;
  name: string;
};

type AvailableRoom = {
  id: string;
  roomNumber: string;
  roomTypeName: string;
  basePrice: number | null;
  areaSqm: number | null;
  maxGuests: number;
};

type PricePreview = {
  nights: number;
  totalAmount: number;
  averagePricePerNight: number;
  nightlyPrices: {
    date: string;
    price: number;
    source: 'RATE_PLAN' | 'BASE_PRICE';
  }[];
};

function formatVND(amount: number | null | undefined) {
  if (!amount) return '-';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function NewBookingForm({ hotels }: { hotels: HotelOption[] }) {
  const [hotelId, setHotelId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  const [rooms, setRooms] = useState<AvailableRoom[]>([]);
  const [pricePreview, setPricePreview] = useState<PricePreview | null>(null);

  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);

  const canLoadRooms = useMemo(() => {
    return Boolean(hotelId && checkIn && checkOut);
  }, [hotelId, checkIn, checkOut]);

  useEffect(() => {
    async function loadRooms() {
      if (!canLoadRooms) {
        setRooms([]);
        setRoomId('');
        setPricePreview(null);
        return;
      }

      setIsLoadingRooms(true);
      setRoomId('');
      setPricePreview(null);

      try {
        const params = new URLSearchParams({
          hotelId,
          checkIn,
          checkOut,
        });

        const response = await fetch(`/api/pms/available-rooms?${params.toString()}`);
        const data = await response.json();

        setRooms(data.rooms || []);
      } catch (error) {
        console.error(error);
        setRooms([]);
      } finally {
        setIsLoadingRooms(false);
      }
    }

    loadRooms();
  }, [hotelId, checkIn, checkOut, canLoadRooms]);

  useEffect(() => {
    async function loadPrice() {
      if (!roomId || !checkIn || !checkOut) {
        setPricePreview(null);
        return;
      }

      setIsLoadingPrice(true);

      try {
        const params = new URLSearchParams({
          roomId,
          checkIn,
          checkOut,
        });

        const response = await fetch(`/api/pms/room-price?${params.toString()}`);
        const data = await response.json();

        setPricePreview(data);
      } catch (error) {
        console.error(error);
        setPricePreview(null);
      } finally {
        setIsLoadingPrice(false);
      }
    }

    loadPrice();
  }, [roomId, checkIn, checkOut]);

  const selectedRoom = rooms.find((room) => room.id === roomId);

  return (
    <form action={createBooking} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-slate-500" />
              Thông tin khách
            </CardTitle>
            <CardDescription>
              Nhập thông tin cơ bản của khách đặt phòng.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Tên khách
              </label>
              <input
                name="guestName"
                required
                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
                placeholder="Ví dụ: Nguyễn Văn A"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Số điện thoại
              </label>
              <input
                name="guestPhone"
                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
                placeholder="090..."
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                name="guestEmail"
                type="email"
                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
                placeholder="guest@email.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nguồn booking
              </label>
              <select
                name="source"
                defaultValue="DIRECT"
                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
              >
                <option value="DIRECT">Direct</option>
                <option value="WEBSITE">Website</option>
                <option value="PHONE">Phone</option>
                <option value="WALK_IN">Walk-in</option>
              </select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="h-5 w-5 text-slate-500" />
              Thông tin lưu trú
            </CardTitle>
            <CardDescription>
              Chọn ngày, tòa nhà và phòng còn trống.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Check-in
              </label>
              <input
                name="checkIn"
                type="date"
                required
                value={checkIn}
                onChange={(event) => setCheckIn(event.target.value)}
                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Check-out
              </label>
              <input
                name="checkOut"
                type="date"
                required
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
                className="h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Tòa nhà
              </label>
              <select
                name="hotelId"
                required
                value={hotelId}
                onChange={(event) => setHotelId(event.target.value)}
                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400"
              >
                <option value="">Chọn tòa nhà</option>
                {hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Phòng còn trống
              </label>
              <select
                name="roomId"
                required
                value={roomId}
                onChange={(event) => setRoomId(event.target.value)}
                disabled={!canLoadRooms || isLoadingRooms}
                className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50"
              >
                <option value="">
                  {isLoadingRooms
                    ? 'Đang tải phòng...'
                    : canLoadRooms
                      ? 'Chọn phòng'
                      : 'Chọn ngày và tòa nhà trước'}
                </option>

                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    Phòng {room.roomNumber} - {room.roomTypeName} - {formatVND(room.basePrice)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Ghi chú
              </label>
              <textarea
                name="note"
                rows={4}
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-slate-400"
                placeholder="Yêu cầu đặc biệt, ghi chú nội bộ..."
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="sticky top-6 border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ReceiptText className="h-5 w-5 text-slate-500" />
              Tóm tắt giá
            </CardTitle>
            <CardDescription>
              Giá được lấy từ Rate Plan nếu có.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {selectedRoom ? (
              <div className="rounded-xl border bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-slate-900 p-2 text-white">
                    <Hotel className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-950">
                      Phòng {selectedRoom.roomNumber}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {selectedRoom.roomTypeName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Tối đa {selectedRoom.maxGuests} khách
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-4 text-sm text-slate-500">
                Chưa chọn phòng.
              </div>
            )}

            {isLoadingPrice ? (
              <div className="flex items-center gap-2 rounded-xl border p-4 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tính giá...
              </div>
            ) : pricePreview ? (
              <div className="space-y-4">
                <div className="rounded-xl border bg-white p-4">
                  <p className="text-sm text-slate-500">Tổng tiền</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">
                    {formatVND(pricePreview.totalAmount)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {pricePreview.nights} đêm · Trung bình {formatVND(pricePreview.averagePricePerNight)}/đêm
                  </p>
                </div>

                <div className="space-y-2">
                  {pricePreview.nightlyPrices.map((item) => (
                    <div
                      key={item.date}
                      className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{item.date}</p>
                        <Badge
                          variant="outline"
                          className={
                            item.source === 'RATE_PLAN'
                              ? 'mt-1 border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'mt-1 border-slate-200 bg-slate-50 text-slate-600'
                          }
                        >
                          {item.source === 'RATE_PLAN' ? 'Giá riêng' : 'Giá gốc'}
                        </Badge>
                      </div>

                      <p className="font-semibold text-slate-950">
                        {formatVND(item.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-4 text-sm text-slate-500">
                Chọn ngày và phòng để xem giá.
              </div>
            )}

            <Button type="submit" className="w-full">
              <Phone className="mr-2 h-4 w-4" />
              Tạo booking
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}