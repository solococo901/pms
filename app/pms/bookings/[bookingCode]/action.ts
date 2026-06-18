'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { BookingStatus } from '../../../../src/generated/prisma/client';

export async function updateBookingStatus(
  bookingCode: string,
  nextStatus: BookingStatus
) {
  const booking = await prisma.booking.findUnique({
    where: {
      bookingCode,
    },
  });

  if (!booking) {
    throw new Error('Không tìm thấy booking');
  }

  const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
    PENDING: ['CONFIRMED', 'CANCELLED', 'NO_SHOW'],
    CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'NO_SHOW'],
    CHECKED_IN: ['CHECKED_OUT'],
    CHECKED_OUT: [],
    CANCELLED: [],
    NO_SHOW: [],
  };

  const nextStatuses = allowedTransitions[booking.status] || [];

  if (!nextStatuses.includes(nextStatus)) {
    throw new Error('Không thể chuyển sang trạng thái này');
  }

  await prisma.booking.update({
    where: {
      bookingCode,
    },
    data: {
      status: nextStatus,
    },
  });

  revalidatePath('/pms/bookings');
  revalidatePath(`/pms/bookings/${bookingCode}`);
  revalidatePath('/pms/availability');
  revalidatePath('/pms/bookings/new');
}