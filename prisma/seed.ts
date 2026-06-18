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

async function main() {
  const elPino = await prisma.hotel.upsert({
    where: {
      slug: "el-pino-realm",
    },
    update: {},
    create: {
      name: "CityHouse - El Pino Realm",
      slug: "el-pino-realm",
      address: "Quận 1, TP. Hồ Chí Minh",
      description: "Tòa nhà demo cho hệ thống PMS CityHouse.",
    },
  })

  const cityOasis = await prisma.hotel.upsert({
    where: {
      slug: "cityoasis",
    },
    update: {},
    create: {
      name: "CityHouse - CityOasis",
      slug: "cityoasis",
      address: "TP. Hồ Chí Minh",
      description: "Tòa nhà demo cho hệ thống PMS CityHouse.",
    },
  })

  const elPinoStudio = await prisma.roomType.upsert({
    where: {
      hotelId_slug: {
        hotelId: elPino.id,
        slug: "studio",
      },
    },
    update: {},
    create: {
      hotelId: elPino.id,
      name: "Studio",
      slug: "studio",
      description: "Phòng Studio tiêu chuẩn.",
      basePrice: 850000,
      areaSqm: 28,
      maxGuests: 2,
      bedType: "Queen bed",
    },
  })

  const elPinoDeluxe = await prisma.roomType.upsert({
    where: {
      hotelId_slug: {
        hotelId: elPino.id,
        slug: "deluxe",
      },
    },
    update: {},
    create: {
      hotelId: elPino.id,
      name: "Deluxe",
      slug: "deluxe",
      description: "Phòng Deluxe rộng rãi hơn Studio.",
      basePrice: 1200000,
      areaSqm: 35,
      maxGuests: 2,
      bedType: "King bed",
    },
  })

  const cityOasisStudio = await prisma.roomType.upsert({
    where: {
      hotelId_slug: {
        hotelId: cityOasis.id,
        slug: "studio",
      },
    },
    update: {},
    create: {
      hotelId: cityOasis.id,
      name: "Studio",
      slug: "studio",
      description: "Phòng Studio tiêu chuẩn tại CityOasis.",
      basePrice: 750000,
      areaSqm: 25,
      maxGuests: 2,
      bedType: "Queen bed",
    },
  })

  const rooms = [
    {
      hotelId: elPino.id,
      roomTypeId: elPinoStudio.id,
      roomNumber: "101",
      floor: "1",
    },
    {
      hotelId: elPino.id,
      roomTypeId: elPinoStudio.id,
      roomNumber: "102",
      floor: "1",
    },
    {
      hotelId: elPino.id,
      roomTypeId: elPinoDeluxe.id,
      roomNumber: "201",
      floor: "2",
    },
    {
      hotelId: elPino.id,
      roomTypeId: elPinoDeluxe.id,
      roomNumber: "202",
      floor: "2",
    },
    {
      hotelId: cityOasis.id,
      roomTypeId: cityOasisStudio.id,
      roomNumber: "A101",
      floor: "1",
    },
    {
      hotelId: cityOasis.id,
      roomTypeId: cityOasisStudio.id,
      roomNumber: "A102",
      floor: "1",
    },
    {
      hotelId: cityOasis.id,
      roomTypeId: cityOasisStudio.id,
      roomNumber: "A201",
      floor: "2",
    },
  ]

  for (const room of rooms) {
    await prisma.room.upsert({
      where: {
        hotelId_roomNumber: {
          hotelId: room.hotelId,
          roomNumber: room.roomNumber,
        },
      },
      update: {},
      create: room,
    })
  }

  console.log("Seed completed")
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })