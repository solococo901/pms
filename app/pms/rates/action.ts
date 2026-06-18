'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { startOfDay } from 'date-fns';

export async function upsertRoomTypeRate(formData: FormData) {
  const hotelId = String(formData.get('hotelId') || '');
  const roomTypeId = String(formData.get('roomTypeId') || '');
  const dateValue = String(formData.get('date') || '');
  const priceValue = String(formData.get('price') || '');
  const note = String(formData.get('note') || '');

  if (!hotelId || !roomTypeId || !dateValue || !priceValue) {
    throw new Error('Thiếu thông tin giá phòng');
  }

  const price = Number(priceValue);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Giá phòng không hợp lệ');
  }

  const date = startOfDay(new Date(dateValue));

  await prisma.roomTypeRate.upsert({
    where: {
      roomTypeId_date: {
        roomTypeId,
        date,
      },
    },
    create: {
      hotelId,
      roomTypeId,
      date,
      price,
      note: note || null,
    },
    update: {
      price,
      note: note || null,
    },
  });

  revalidatePath('/pms/rates');
  revalidatePath('/pms/bookings/new');
}

export async function deleteRoomTypeRate(rateId: string) {
  await prisma.roomTypeRate.delete({
    where: {
      id: rateId,
    },
  });

  revalidatePath('/pms/rates');
  revalidatePath('/pms/bookings/new');
}