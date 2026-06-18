import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("Missing DIRECT_URL or DATABASE_URL")
}

const adapter = new PrismaPg({
  connectionString,
})

const prisma = new PrismaClient({ adapter })

function date(value: string) {
  return new Date(`${value}T00:00:00.000Z`)
}

async function main() {
  const elPino = await prisma.hotel.findUnique({
    where: {
      slug: "el-pino-realm",
    },
  })

  const cityOasis = await prisma.hotel.findUnique({
    where: {
      slug: "cityoasis",
    },
  })

  if (!elPino || !cityOasis) {
    throw new Error("Missing demo hotels. Please run prisma/seed.ts first.")
  }

  const elPinoRoom101 = await prisma.room.findUnique({
    where: {
      hotelId_roomNumber: {
        hotelId: elPino.id,
        roomNumber: "101",
      },
    },
  })

  const elPinoRoom201 = await prisma.room.findUnique({
    where: {
      hotelId_roomNumber: {
        hotelId: elPino.id,
        roomNumber: "201",
      },
    },
  })

  const cityOasisRoomA101 = await prisma.room.findUnique({
    where: {
      hotelId_roomNumber: {
        hotelId: cityOasis.id,
        roomNumber: "A101",
      },
    },
  })

  if (!elPinoRoom101 || !elPinoRoom201 || !cityOasisRoomA101) {
    throw new Error("Missing demo rooms. Please run prisma/seed.ts first.")
  }

  const booking1 = await prisma.booking.upsert({
    where: {
      bookingCode: "CH-DEMO-001",
    },
    update: {},
    create: {
      hotelId: elPino.id,
      bookingCode: "CH-DEMO-001",
      guestName: "Nguyễn Văn A",
      guestPhone: "0900000001",
      guestEmail: "demo1@example.com",
      checkIn: date("2026-06-20"),
      checkOut: date("2026-06-22"),
      status: "CONFIRMED",
      source: "WEBSITE",
      note: "Booking demo El Pino Studio.",
    },
  })

  const booking2 = await prisma.booking.upsert({
    where: {
      bookingCode: "CH-DEMO-002",
    },
    update: {},
    create: {
      hotelId: elPino.id,
      bookingCode: "CH-DEMO-002",
      guestName: "Trần Thị B",
      guestPhone: "0900000002",
      guestEmail: "demo2@example.com",
      checkIn: date("2026-06-21"),
      checkOut: date("2026-06-23"),
      status: "CONFIRMED",
      source: "PHONE",
      note: "Booking demo El Pino Deluxe.",
    },
  })

  const booking3 = await prisma.booking.upsert({
    where: {
      bookingCode: "CH-DEMO-003",
    },
    update: {},
    create: {
      hotelId: cityOasis.id,
      bookingCode: "CH-DEMO-003",
      guestName: "Lê Văn C",
      guestPhone: "0900000003",
      guestEmail: "demo3@example.com",
      checkIn: date("2026-06-20"),
      checkOut: date("2026-06-21"),
      status: "CONFIRMED",
      source: "DIRECT",
      note: "Booking demo CityOasis.",
    },
  })

  await prisma.bookingRoom.upsert({
    where: {
      bookingId_roomId: {
        bookingId: booking1.id,
        roomId: elPinoRoom101.id,
      },
    },
    update: {},
    create: {
      bookingId: booking1.id,
      roomId: elPinoRoom101.id,
      pricePerNight: 850000,
    },
  })

  await prisma.bookingRoom.upsert({
    where: {
      bookingId_roomId: {
        bookingId: booking2.id,
        roomId: elPinoRoom201.id,
      },
    },
    update: {},
    create: {
      bookingId: booking2.id,
      roomId: elPinoRoom201.id,
      pricePerNight: 1200000,
    },
  })

  await prisma.bookingRoom.upsert({
    where: {
      bookingId_roomId: {
        bookingId: booking3.id,
        roomId: cityOasisRoomA101.id,
      },
    },
    update: {},
    create: {
      bookingId: booking3.id,
      roomId: cityOasisRoomA101.id,
      pricePerNight: 750000,
    },
  })

  console.log("Booking seed completed")
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })