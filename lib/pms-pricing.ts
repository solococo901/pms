import { prisma } from '@/lib/prisma';
import {
  addDays,
  differenceInCalendarDays,
  format,
  startOfDay,
} from 'date-fns';

export async function calculateRoomStayPrice({
  roomId,
  checkIn,
  checkOut,
}: {
  roomId: string;
  checkIn: Date;
  checkOut: Date;
}) {
  const checkInDate = startOfDay(checkIn);
  const checkOutDate = startOfDay(checkOut);

  const nights = differenceInCalendarDays(checkOutDate, checkInDate);

  if (nights <= 0) {
    throw new Error('Ngày check-out phải lớn hơn ngày check-in');
  }

  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
    include: {
      hotel: true,
      roomType: {
        include: {
          rates: {
            where: {
              date: {
                gte: checkInDate,
                lt: checkOutDate,
              },
            },
          },
        },
      },
    },
  });

  if (!room) {
    throw new Error('Không tìm thấy phòng');
  }

  const basePrice = room.roomType.basePrice || 0;

  if (basePrice <= 0) {
    throw new Error('Loại phòng chưa có giá cơ bản');
  }

  const nightlyPrices = Array.from({ length: nights }).map((_, index) => {
    const date = addDays(checkInDate, index);
    const dateKey = format(date, 'yyyy-MM-dd');

    const rate = room.roomType.rates.find(
      (item) => format(item.date, 'yyyy-MM-dd') === dateKey
    );

    const price = rate?.price || basePrice;

    return {
      date,
      dateKey,
      price,
      source: rate ? 'RATE_PLAN' : 'BASE_PRICE',
    };
  });

  const totalAmount = nightlyPrices.reduce(
    (total, item) => total + item.price,
    0
  );

  const averagePricePerNight = Math.round(totalAmount / nights);

  return {
    room,
    nights,
    nightlyPrices,
    totalAmount,
    averagePricePerNight,
  };
}