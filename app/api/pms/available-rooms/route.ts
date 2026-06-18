import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { BookingStatus, RoomStatus } from '../../../../src/generated/prisma/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const hotelId = searchParams.get('hotelId');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    if (!hotelId || !checkIn || !checkOut) {
      return NextResponse.json(
        {
          message: 'Thiếu hotelId, checkIn hoặc checkOut',
        },
        {
          status: 400,
        }
      );
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
      return NextResponse.json(
        {
          message: 'Ngày check-in hoặc check-out không hợp lệ',
        },
        {
          status: 400,
        }
      );
    }

    if (checkInDate >= checkOutDate) {
      return NextResponse.json(
        {
          message: 'Ngày check-out phải lớn hơn ngày check-in',
        },
        {
          status: 400,
        }
      );
    }

    const holdingStatuses: BookingStatus[] = [
      BookingStatus.PENDING,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    const availableRooms = await prisma.room.findMany({
      where: {
        status: RoomStatus.ACTIVE,

        roomType: {
          hotelId,
        },

        bookingRooms: {
          none: {
            booking: {
              status: {
                in: holdingStatuses,
              },
              checkIn: {
                lt: checkOutDate,
              },
              checkOut: {
                gt: checkInDate,
              },
            },
          },
        },
      },
      include: {
        roomType: {
          include: {
            hotel: true,
          },
        },
      },
      orderBy: [
        {
          roomType: {
            name: 'asc',
          },
        },
        {
          roomNumber: 'asc',
        },
      ],
    });

    return NextResponse.json({
      rooms: availableRooms.map((room) => ({
        id: room.id,
        roomNumber: room.roomNumber,
        status: room.status,
        roomTypeId: room.roomTypeId,
        roomTypeName: room.roomType.name,
        hotelId: room.roomType.hotel.id,
        hotelName: room.roomType.hotel.name,
        basePrice: room.roomType.basePrice,
        areaSqm: room.roomType.areaSqm,
        maxGuests: room.roomType.maxGuests,
      })),
    });
  } catch (error) {
    console.error('AVAILABLE_ROOMS_ERROR', error);

    return NextResponse.json(
      {
        message: 'Không thể lấy danh sách phòng còn trống',
      },
      {
        status: 500,
      }
    );
  }
}