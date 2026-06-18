'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { updateBookingStatus } from './action';

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'
  | 'NO_SHOW';

type BookingStatusActionsProps = {
  bookingCode: string;
  currentStatus: BookingStatus;
};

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

export function BookingStatusActions({
  bookingCode,
  currentStatus,
}: BookingStatusActionsProps) {
  const [isPending, startTransition] = useTransition();

  const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
    PENDING: ['CONFIRMED', 'CANCELLED', 'NO_SHOW'],
    CONFIRMED: ['CHECKED_IN', 'CANCELLED', 'NO_SHOW'],
    CHECKED_IN: ['CHECKED_OUT'],
    CHECKED_OUT: [],
    CANCELLED: [],
    NO_SHOW: [],
  };

  const nextStatuses = allowedTransitions[currentStatus] || [];

  if (nextStatuses.length === 0) {
    return (
      <Button variant="outline" size="sm" disabled>
        Trạng thái cuối
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isPending}>
          Cập nhật trạng thái
          <MoreHorizontal className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {nextStatuses.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => {
              startTransition(async () => {
                await updateBookingStatus(bookingCode, status);
              });
            }}
          >
            Chuyển sang {getStatusText(status)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}