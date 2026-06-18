'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sparkles } from 'lucide-react';
import { updateHousekeepingStatus } from './action';
import type { HousekeepingStatus } from '../../../src/generated/prisma/client';

type HousekeepingActionsProps = {
  roomId: string;
  currentStatus: HousekeepingStatus;
};

function getHousekeepingText(status: HousekeepingStatus) {
  switch (status) {
    case 'READY':
      return 'Sẵn sàng';
    case 'CLEAN':
      return 'Đã dọn';
    case 'DIRTY':
      return 'Cần dọn';
    case 'INSPECTING':
      return 'Đang kiểm tra';
    default:
      return status;
  }
}

export function HousekeepingActions({
  roomId,
  currentStatus,
}: HousekeepingActionsProps) {
  const [isPending, startTransition] = useTransition();

  const statuses: HousekeepingStatus[] = [
    'READY',
    'CLEAN',
    'DIRTY',
    'INSPECTING',
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isPending}>
          <Sparkles className="mr-2 h-4 w-4" />
          Dọn phòng
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {statuses.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={status === currentStatus}
            onClick={() => {
              startTransition(async () => {
                await updateHousekeepingStatus(roomId, status);
              });
            }}
          >
            Chuyển sang {getHousekeepingText(status)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}