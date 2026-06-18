'use server';

import { prisma } from '@/lib/prisma';
import { calculateRoomStayPrice } from '@/lib/pms-pricing';
import { redirect } from 'next/navigation';
import {
  BookingSource,
  BookingStatus,
  PricingSource,
  RoomStatus,
} from '../../../../src/generated/prisma/client';

function generateBookingCode() {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replaceAll('-', '');
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();

  return `CH-${datePart}-${randomPart}`;
}

export async function createBooking(formData: FormData) {
  const guestName = String(formData.get('guestName') || '').trim();
  const guestPhone = String(formData.get('guestPhone') || '').trim();
  const guestEmail = String(formData.get('guestEmail') || '').trim();
  const source = String(formData.get('source') || 'DIRECT') as BookingSource;
  const hotelId = String(formData.get('hotelId') || '');
  const roomId = String(formData.get('roomId') || '');
  const checkInValue = String(formData.get('checkIn') || '');
  const checkOutValue = String(formData.get('checkOut') || '');
  const note = String(formData.get('note') || '').trim();

  if (!guestName || !hotelId || !roomId || !checkInValue || !checkOutValue) {
    throw new Error('Thiếu thông tin tạo booking');
  }

  const checkIn = new Date(checkInValue);
  const checkOut = new Date(checkOutValue);

  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
    include: {
      roomType: true,
    },
  });

  if (!room) {
    throw new Error('Không tìm thấy phòng');
  }

  if (room.status !== RoomStatus.ACTIVE) {
    throw new Error('Phòng này hiện không thể bán');
  }

  if (room.hotelId !== hotelId) {
    throw new Error('Phòng không thuộc tòa nhà đã chọn');
  }

  const holdingStatuses: BookingStatus[] = [
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.CHECKED_IN,
  ];

  const overlappedBooking = await prisma.bookingRoom.findFirst({
    where: {
      roomId,
      booking: {
        status: {
          in: holdingStatuses,
        },
        checkIn: {
          lt: checkOut,
        },
        checkOut: {
          gt: checkIn,
        },
      },
    },
    include: {
      booking: true,
    },
  });

  if (overlappedBooking) {
    throw new Error('Phòng này đã có booking trong khoảng ngày đã chọn');
  }

  const pricing = await calculateRoomStayPrice({
    roomId,
    checkIn,
    checkOut,
  });

  const bookingCode = generateBookingCode();

  await prisma.booking.create({
    data: {
      hotelId,
      bookingCode,
      guestName,
      guestPhone: guestPhone || null,
      guestEmail: guestEmail || null,
      checkIn,
      checkOut,
      status: BookingStatus.CONFIRMED,
      source,
      note: note || null,

      bookingRooms: {
        create: {
          roomId,
          pricePerNight: pricing.averagePricePerNight,
          totalAmount: pricing.totalAmount,
          nights: pricing.nights,

          nightlyRates: {
            create: pricing.nightlyPrices.map((item) => ({
              date: item.date,
              price: item.price,
              source: item.source as PricingSource,
            })),
          },
        },
      },
    },
  });

  redirect(`/pms/bookings/${bookingCode}`);
}