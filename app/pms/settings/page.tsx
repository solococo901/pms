import Link from 'next/link';
import {
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  DoorOpen,
  Hotel,
  Info,
  LifeBuoy,
  Lock,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

function SettingRow({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-2 border-b py-4 last:border-b-0 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-medium text-slate-950">{label}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <Badge
        variant="outline"
        className="w-fit border-slate-200 bg-slate-50 text-slate-700"
      >
        {value}
      </Badge>
    </div>
  );
}

function StatusItem({
  label,
  description,
  tone = 'default',
}: {
  label: string;
  description: string;
  tone?: 'default' | 'green' | 'blue' | 'amber' | 'red';
}) {
  const toneClass = {
    default: 'border-slate-200 bg-slate-50 text-slate-700',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    blue: 'border-blue-200 bg-blue-50 text-blue-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-700',
    red: 'border-rose-200 bg-rose-50 text-rose-700',
  }[tone];

  return (
    <div className="rounded-xl border bg-white p-4">
      <Badge variant="outline" className={toneClass}>
        {label}
      </Badge>
      <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

export default function PMSSettingsPage() {
  return (
    <div className="m-3 space-y-6">
      <div className="rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Building2 className="h-4 w-4" />
              <span>CityHouse PMS</span>
              <span>/</span>
              <span>Cài đặt</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Cài đặt hệ thống
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Tổng hợp các quy tắc vận hành cốt lõi của PMS demo: trạng thái phòng,
              trạng thái booking, tồn phòng, housekeeping và rate plan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/pms/bookings/new">
                <ClipboardList className="mr-2 h-4 w-4" />
                Tạo booking
              </Link>
            </Button>

            <Button variant="outline" asChild>
              <Link href="/pms/calendar">
                <CalendarDays className="mr-2 h-4 w-4" />
                Xem lịch phòng
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Phiên bản demo
                </p>
                <p className="mt-3 text-2xl font-semibold text-slate-950">
                  PMS MVP
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Dành cho giai đoạn demo nội bộ
                </p>
              </div>

              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                <Settings className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 bg-emerald-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-emerald-700">
                  Tồn phòng
                </p>
                <p className="mt-3 text-2xl font-semibold text-emerald-700">
                  Room-based
                </p>
                <p className="mt-1 text-xs text-emerald-700/70">
                  Tính theo phòng thật
                </p>
              </div>

              <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                <DoorOpen className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-blue-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Giá phòng
                </p>
                <p className="mt-3 text-2xl font-semibold text-blue-700">
                  Rate Plan
                </p>
                <p className="mt-1 text-xs text-blue-700/70">
                  Giá theo từng ngày
                </p>
              </div>

              <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
                <CalendarDays className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/40 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-amber-700">
                  Housekeeping
                </p>
                <p className="mt-3 text-2xl font-semibold text-amber-700">
                  Enabled
                </p>
                <p className="mt-1 text-xs text-amber-700/70">
                  Theo từng phòng thật
                </p>
              </div>

              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Info className="h-5 w-5 text-slate-500" />
                Cấu hình vận hành
              </CardTitle>
              <CardDescription>
                Các quy tắc hiện đang áp dụng trong PMS demo.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <SettingRow
                label="Phạm vi demo"
                value="2 tòa nhà"
                description="Giai đoạn đầu tập trung vào El Pino Realm và CityOasis."
              />

              <SettingRow
                label="Loại tồn phòng"
                value="Theo phòng thật"
                description="Tồn phòng được tính từ Room kết hợp với BookingRoom."
              />

              <SettingRow
                label="Booking giữ phòng"
                value="PENDING / CONFIRMED / CHECKED_IN"
                description="Chỉ các trạng thái này mới chiếm tồn phòng."
              />

              <SettingRow
                label="Booking không giữ phòng"
                value="CHECKED_OUT / CANCELLED / NO_SHOW"
                description="Các trạng thái này không còn chiếm phòng trên tồn phòng."
              />

              <SettingRow
                label="Phòng được bán"
                value="ACTIVE"
                description="Chỉ phòng ACTIVE mới xuất hiện trong form tạo booking."
              />

              <SettingRow
                label="Phòng không bán"
                value="MAINTENANCE / OUT_OF_SERVICE"
                description="Phòng bảo trì hoặc ngưng sử dụng không được tính vào tồn bán."
              />

              <SettingRow
                label="Nguồn giá"
                value="Rate Plan → Base Price"
                description="Nếu có giá riêng theo ngày thì dùng Rate Plan, nếu không có thì dùng giá cơ bản."
              />
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-slate-500" />
                Quy tắc trạng thái booking
              </CardTitle>
              <CardDescription>
                Luồng trạng thái được phép trong PMS demo.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-4 p-6 md:grid-cols-2">
              <StatusItem
                label="PENDING → CONFIRMED"
                description="Booking chờ xác nhận có thể chuyển sang đã xác nhận."
                tone="blue"
              />

              <StatusItem
                label="PENDING → CANCELLED / NO_SHOW"
                description="Booking chờ xác nhận có thể hủy hoặc đánh dấu no-show."
                tone="amber"
              />

              <StatusItem
                label="CONFIRMED → CHECKED_IN"
                description="Booking đã xác nhận có thể check-in khi khách đến."
                tone="green"
              />

              <StatusItem
                label="CHECKED_IN → CHECKED_OUT"
                description="Booking đang ở có thể chuyển sang đã trả phòng."
                tone="default"
              />

              <StatusItem
                label="CANCELLED"
                description="Trạng thái cuối, không còn giữ phòng."
                tone="red"
              />

              <StatusItem
                label="NO_SHOW"
                description="Trạng thái cuối, khách không đến và không còn giữ phòng."
                tone="red"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Thao tác nhanh</CardTitle>
              <CardDescription>
                Điều hướng đến các màn vận hành chính.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <Button className="w-full justify-start" asChild>
                <Link href="/pms">
                  <Hotel className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/rooms">
                  <BedDouble className="mr-2 h-4 w-4" />
                  Quản lý phòng thật
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/availability">
                  <DoorOpen className="mr-2 h-4 w-4" />
                  Kiểm tra tồn phòng
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/rates">
                  <CalendarDays className="mr-2 h-4 w-4" />
                  Quản lý giá phòng
                </Link>
              </Button>

              <Button className="w-full justify-start" variant="outline" asChild>
                <Link href="/pms/bookings">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  Danh sách booking
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Wrench className="h-5 w-5 text-slate-500" />
                Trạng thái phòng
              </CardTitle>
              <CardDescription>
                Quy tắc vận hành phòng thật.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <StatusItem
                label="ACTIVE"
                description="Phòng hoạt động, được phép bán và nhận booking."
                tone="green"
              />

              <StatusItem
                label="MAINTENANCE"
                description="Phòng đang bảo trì, không xuất hiện trong tồn bán."
                tone="amber"
              />

              <StatusItem
                label="OUT_OF_SERVICE"
                description="Phòng ngưng sử dụng, không được bán trên hệ thống."
                tone="red"
              />
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <LifeBuoy className="h-5 w-5 text-slate-500" />
                Giai đoạn tiếp theo
              </CardTitle>
              <CardDescription>
                Các module nên làm sau khi lõi PMS ổn định.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="rounded-xl border bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  Website booking demo
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Kết nối tồn phòng PMS để khách đặt phòng từ website.
                </p>
              </div>

              <div className="rounded-xl border bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  Payment / Deposit
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Thêm trạng thái thanh toán, đặt cọc và công nợ booking.
                </p>
              </div>

              <div className="rounded-xl border bg-slate-50 p-4">
                <p className="font-medium text-slate-950">
                  User role
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Phân quyền admin, lễ tân, housekeeping và quản lý.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardContent className="flex items-start gap-3 p-5">
              <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
                <Lock className="h-5 w-5" />
              </div>

              <div>
                <p className="font-medium text-slate-950">
                  Lưu ý bảo mật
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Trang này hiện là cấu hình demo. Khi đưa vào vận hành thật,
                  cần thêm đăng nhập, phân quyền và audit log cho các thao tác quan trọng.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}