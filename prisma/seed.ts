import "dotenv/config"
import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

const prisma = new PrismaClient({
  adapter,
})

async function main() {
  await prisma.hotel.upsert({
    where: {
      slug: "cityhouse-el-pino-realm",
    },
    update: {},
    create: {
      name: "CityHouse - El Pino Realm",
      slug: "cityhouse-el-pino-realm",
      address: "Quận 1, Thành phố Hồ Chí Minh",
      description: "Tòa nhà demo đầu tiên cho hệ thống PMS nội bộ.",
      image: null,
    },
  })

  await prisma.hotel.upsert({
    where: {
      slug: "cityhouse-cityoasis",
    },
    update: {},
    create: {
      name: "CityHouse - CityOasis",
      slug: "cityhouse-cityoasis",
      address: "Thành phố Hồ Chí Minh",
      description: "Tòa nhà demo thứ hai cho website booking.",
      image: null,
    },
  })

  console.log("Seed completed successfully.")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })