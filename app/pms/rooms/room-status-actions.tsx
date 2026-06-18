'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { updateRoomStatus } from './action';

type RoomStatus = 'ACTIVE' | 'MAINTENANCE' | 'OUT_OF_SERVICE';

type RoomStatusActionsProps = {
  roomId: string;
  currentStatus: RoomStatus;
};

function getStatusText(status: RoomStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'Hoạt động';
    case 'MAINTENANCE':
      return 'Bảo trì';
    case 'OUT_OF_SERVICE':
      return 'Ngưng sử dụng';
    default:
      return status;
  }
}

export function RoomStatusActions({
  roomId,
  currentStatus,
}: RoomStatusActionsProps) {
  const availableTransitions: Record<RoomStatus, RoomStatus[]> = {
    ACTIVE: ['MAINTENANCE', 'OUT_OF_SERVICE'],
    MAINTENANCE: ['ACTIVE'],
    OUT_OF_SERVICE: ['ACTIVE'],
  };

  const nextStatuses = availableTransitions[currentStatus] || [];

  if (nextStatuses.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        Không thể thay đổi
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {nextStatuses.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={async () => {
              await updateRoomStatus(roomId, status);
            }}
          >
            Chuyển sang {getStatusText(status)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}