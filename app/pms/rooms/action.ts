'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import {
  HousekeepingStatus,
  RoomStatus,
} from '../../../src/generated/prisma/client';

export async function updateRoomStatus(roomId: string, status: RoomStatus) {
  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
  });

  if (!room) {
    throw new Error('Không tìm thấy phòng');
  }

  const allowedTransitions: Record<RoomStatus, RoomStatus[]> = {
    ACTIVE: ['MAINTENANCE', 'OUT_OF_SERVICE'],
    MAINTENANCE: ['ACTIVE'],
    OUT_OF_SERVICE: ['ACTIVE'],
  };

  const nextStatuses = allowedTransitions[room.status] || [];

  if (!nextStatuses.includes(status)) {
    throw new Error('Không thể chuyển sang trạng thái này');
  }

  await prisma.room.update({
    where: {
      id: roomId,
    },
    data: {
      status,
    },
  });

  revalidatePath('/pms/rooms');
  revalidatePath('/pms/availability');
  revalidatePath('/pms/bookings/new');
}

export async function updateHousekeepingStatus(
  roomId: string,
  housekeepingStatus: HousekeepingStatus
) {
  const room = await prisma.room.findUnique({
    where: {
      id: roomId,
    },
  });

  if (!room) {
    throw new Error('Không tìm thấy phòng');
  }

  await prisma.room.update({
    where: {
      id: roomId,
    },
    data: {
      housekeepingStatus,
    },
  });

  revalidatePath('/pms/rooms');
}