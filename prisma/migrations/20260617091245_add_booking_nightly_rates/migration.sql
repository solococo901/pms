-- CreateEnum
CREATE TYPE "PricingSource" AS ENUM ('BASE_PRICE', 'RATE_PLAN', 'MANUAL');

-- AlterTable
ALTER TABLE "BookingRoom" ADD COLUMN     "nights" INTEGER,
ADD COLUMN     "totalAmount" INTEGER;

-- CreateTable
CREATE TABLE "BookingRoomNightlyRate" (
    "id" TEXT NOT NULL,
    "bookingRoomId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "price" INTEGER NOT NULL,
    "source" "PricingSource" NOT NULL DEFAULT 'BASE_PRICE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BookingRoomNightlyRate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BookingRoomNightlyRate_bookingRoomId_date_key" ON "BookingRoomNightlyRate"("bookingRoomId", "date");

-- AddForeignKey
ALTER TABLE "BookingRoomNightlyRate" ADD CONSTRAINT "BookingRoomNightlyRate_bookingRoomId_fkey" FOREIGN KEY ("bookingRoomId") REFERENCES "BookingRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;
