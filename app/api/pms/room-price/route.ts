import { NextResponse } from 'next/server';
import { calculateRoomStayPrice } from '@/lib/pms-pricing';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const roomId = searchParams.get('roomId');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');

    if (!roomId || !checkIn || !checkOut) {
      return NextResponse.json(
        {
          message: 'Thiếu roomId, checkIn hoặc checkOut',
        },
        {
          status: 400,
        }
      );
    }

    const result = await calculateRoomStayPrice({
      roomId,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
    });

    return NextResponse.json({
      nights: result.nights,
      totalAmount: result.totalAmount,
      averagePricePerNight: result.averagePricePerNight,
      nightlyPrices: result.nightlyPrices.map((item) => ({
        date: item.dateKey,
        price: item.price,
        source: item.source,
      })),
      room: {
        id: result.room.id,
        roomNumber: result.room.roomNumber,
        roomTypeName: result.room.roomType.name,
      },
    });
  } catch (error) {
    console.error('ROOM_PRICE_ERROR', error);

    return NextResponse.json(
      {
        message: 'Không thể tính giá phòng',
      },
      {
        status: 500,
      }
    );
  }
}