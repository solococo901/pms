import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function HotelsPage() {
  const hotels = await prisma.hotel.findMany({
    orderBy: {
      createdAt: "asc",
    },
  })

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              CityHouse PMS Demo
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Danh sách tòa nhà
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Quản lý các tòa nhà đang được kết nối vào hệ thống PMS demo.
            </p>
          </div>

          <Button>Thêm tòa nhà</Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {hotels.map((hotel) => (
            <Card key={hotel.id} className="overflow-hidden">
              <CardHeader className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl">
                      {hotel.name}
                    </CardTitle>
                    <p className="mt-1 text-sm text-slate-500">
                      /{hotel.slug}
                    </p>
                  </div>

                  <Badge variant="secondary">Đang hoạt động</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Địa chỉ
                  </p>
                  <p className="mt-1 text-sm text-slate-800">
                    {hotel.address || "Chưa cập nhật địa chỉ"}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Mô tả
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-800">
                    {hotel.description || "Chưa có mô tả"}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t pt-4">
                  <p className="text-xs text-slate-500">
                    Ngày tạo:{" "}
                    {new Date(hotel.createdAt).toLocaleDateString("vi-VN")}
                  </p>

                  <Link href={`/pms/hotels/${hotel.slug}`}>
                    <Button variant="outline" size="sm">
                      Xem chi tiết
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {hotels.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-sm text-slate-600">
                Chưa có tòa nhà nào trong hệ thống.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}