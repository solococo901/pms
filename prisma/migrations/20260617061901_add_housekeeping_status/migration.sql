-- CreateEnum
CREATE TYPE "HousekeepingStatus" AS ENUM ('READY', 'CLEAN', 'DIRTY', 'INSPECTING');

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "housekeepingStatus" "HousekeepingStatus" NOT NULL DEFAULT 'READY';
