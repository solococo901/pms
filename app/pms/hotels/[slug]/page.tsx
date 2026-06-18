import Link from "next/link"
import { notFound } from "next/navigation"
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

type HotelDetailPageProps = {
  params: Promise<{
    slug: string
  }>
}

function formatCurrency(value: number | null) {
  if (!value) return "Chưa cập nhật"

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value)
}

function getRoomStatusLabel(status: string) {
  switch (status) {
    case "ACTIVE":
      return "Đang hoạt động"
    case "MAINTENANCE":
      return "Bảo trì"
    case "OUT_OF_SERVICE":
      return "Ngưng sử dụng"
    default:
      return status
  }
}

export default async function HotelDetailPage({
  params,
}: HotelDetailPageProps) {
  const { slug } = await params

  const hotel = await prisma.hotel.findUnique({
    where: {
      slug,
    },
    include: {
      roomTypes: {
        include: {
          rooms: {
            orderBy: {
              roomNumber: "asc",
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
      rooms: true,
    },
  })

  if (!hotel) {
    notFound()
  }

  const totalRoomTypes = hotel.roomTypes.length
  const totalRooms = hotel.rooms.length
  const activeRooms = hotel.rooms.filter(
    (room) => room.status === "ACTIVE"
  ).length

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/pms/hotels"
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              ← Quay lại danh sách tòa nhà
            </Link>

            <div className="mt-4 flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {hotel.name}
              </h1>

              <Badge variant="secondary">Đang hoạt động</Badge>
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Quản lý thông tin, loại phòng và danh sách phòng thật của tòa nhà.
            </p>
          </div>

          <Button>Chỉnh sửa tòa nhà</Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tổng số loại phòng</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {totalRoomTypes}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Loại phòng đang có trong tòa nhà
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tổng số phòng thật</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {totalRooms}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Tổng số phòng vật lý đã khai báo
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Phòng đang hoạt động</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">
                {activeRooms}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Chưa bao gồm dữ liệu booking
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin tòa nhà</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Tên tòa nhà
              </p>
              <p className="mt-1 text-sm text-slate-900">{hotel.name}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Slug</p>
              <p className="mt-1 text-sm text-slate-900">{hotel.slug}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Địa chỉ</p>
              <p className="mt-1 text-sm text-slate-900">
                {hotel.address || "Chưa cập nhật"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Mô tả</p>
              <p className="mt-1 text-sm text-slate-900">
                {hotel.description || "Chưa có mô tả"}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Danh sách loại phòng
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Mỗi loại phòng bao gồm nhiều phòng thật bên trong.
              </p>
            </div>

            <Button>Thêm loại phòng</Button>
          </div>

          {hotel.roomTypes.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-sm text-slate-600">
                  Tòa nhà này chưa có loại phòng nào.
                </p>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4">
            {hotel.roomTypes.map((roomType) => (
              <Card key={roomType.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle>{roomType.name}</CardTitle>
                      <p className="mt-1 text-sm text-slate-500">
                        /{roomType.slug}
                      </p>
                    </div>

                    <Badge variant="outline">
                      {roomType.rooms.length} phòng
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-4">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Giá cơ bản
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatCurrency(roomType.basePrice)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Diện tích
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {roomType.areaSqm
                          ? `${roomType.areaSqm} m²`
                          : "Chưa cập nhật"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Số khách tối đa
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {roomType.maxGuests} khách
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Loại giường
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {roomType.bedType || "Chưa cập nhật"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-700">
                        Phòng thật
                      </p>

                      <Button variant="outline" size="sm">
                        Thêm phòng
                      </Button>
                    </div>

                    {roomType.rooms.length === 0 ? (
                      <div className="rounded-lg border border-dashed p-5 text-center">
                        <p className="text-sm text-slate-500">
                          Loại phòng này chưa có phòng thật.
                        </p>
                      </div>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-4">
                        {roomType.rooms.map((room) => (
                          <div
                            key={room.id}
                            className="rounded-lg border bg-white p-4"
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-lg font-bold text-slate-900">
                                {room.roomNumber}
                              </p>

                              <Badge variant="secondary">
                                {getRoomStatusLabel(room.status)}
                              </Badge>
                            </div>

                            <p className="mt-2 text-sm text-slate-500">
                              Tầng: {room.floor || "Chưa cập nhật"}
                            </p>

                            {room.note && (
                              <p className="mt-2 text-sm text-slate-500">
                                Ghi chú: {room.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}