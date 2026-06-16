import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default async function HotelsPage() {
  const hotels = await prisma.hotel.findMany({
    orderBy: {
      createdAt: "desc",
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">
          Tòa nhà
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Quản lý danh sách tòa nhà trong hệ thống PMS nội bộ.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {hotels.map((hotel) => (
          <Card key={hotel.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>{hotel.name}</CardTitle>
                  <p className="mt-1 text-sm text-slate-500">
                    {hotel.address || "Chưa có địa chỉ"}
                  </p>
                </div>

                <Badge variant="secondary">
                  Demo
                </Badge>
              </div>
            </CardHeader>

            <CardContent>
              <p className="text-sm text-slate-600">
                {hotel.description || "Chưa có mô tả"}
              </p>

              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                Slug: {hotel.slug}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}