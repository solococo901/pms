import Link from "next/link"
import { prisma } from "@/lib/prisma"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export const dynamic = "force-dynamic"

function formatCurrency(value: number | null) {
  if (!value) return "Chưa cập nhật"

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value)
}

export default async function RoomTypesPage() {
  const roomTypes = await prisma.roomType.findMany({
    include: {
      hotel: true,
      rooms: true,
    },
    orderBy: [
      {
        hotel: {
          name: "asc",
        },
      },
      {
        createdAt: "asc",
      },
    ],
  })

  const totalRoomTypes = roomTypes.length

  const totalPhysicalRooms = roomTypes.reduce((total, roomType) => {
    return total + roomType.rooms.length
  }, 0)

  const averageBasePrice =
    roomTypes.length > 0
      ? Math.round(
          roomTypes.reduce((total, roomType) => {
            return total + (roomType.basePrice || 0)
          }, 0) / roomTypes.length
        )
      : 0

  return (
    <main className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              CityHouse PMS Demo
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Loại phòng
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Quản lý các loại phòng theo từng tòa nhà: giá cơ bản, diện tích,
              sức chứa và số phòng thật bên trong.
            </p>
          </div>

          <Button>Thêm loại phòng</Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tổng loại phòng</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {totalRoomTypes}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Loại phòng đang khai báo
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tổng phòng thật</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {totalPhysicalRooms}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Phòng vật lý thuộc các loại phòng
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Giá cơ bản trung bình</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(averageBasePrice)}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Dựa trên giá cơ bản của RoomType
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách loại phòng</CardTitle>
          </CardHeader>

          <CardContent>
            {roomTypes.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <p className="text-sm text-slate-600">
                  Chưa có loại phòng nào trong hệ thống.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Loại phòng
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Tòa nhà
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Giá cơ bản
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Diện tích
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Sức chứa
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Số phòng
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-700">
                        Thao tác
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y bg-white">
                    {roomTypes.map((roomType) => (
                      <tr key={roomType.id}>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold text-slate-900">
                              {roomType.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              /{roomType.slug}
                            </p>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          <Link
                            href={`/pms/hotels/${roomType.hotel.slug}`}
                            className="font-medium hover:underline"
                          >
                            {roomType.hotel.name}
                          </Link>
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {formatCurrency(roomType.basePrice)}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {roomType.areaSqm
                            ? `${roomType.areaSqm} m²`
                            : "Chưa cập nhật"}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {roomType.maxGuests} khách
                        </td>

                        <td className="px-4 py-3">
                          <Badge variant="secondary">
                            {roomType.rooms.length} phòng
                          </Badge>
                        </td>

                        <td className="px-4 py-3">
                          <Link href={`/pms/hotels/${roomType.hotel.slug}`}>
                            <Button variant="outline" size="sm">
                              Xem tòa nhà
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}