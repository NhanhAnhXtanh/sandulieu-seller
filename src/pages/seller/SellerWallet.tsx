import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Upload, DollarSign, Receipt, TrendingUp, FileText } from "lucide-react";

const withdrawals = [
  { id: "PO-2026-04-0824", bank: "Vietcombank ••••3847", date: "05/04/2026 · ORD-12847", amount: "+48.000.000 ₫", fee: "0 ₫" },
  { id: "PO-2026-04-0818", bank: "Vietcombank ••••3847", date: "02/04/2026 · ORD-12824+2", amount: "+120.000.000 ₫", fee: "0 ₫" },
  { id: "PO-2026-04-0812", bank: "Techcombank ••••9821", date: "01/04/2026 · ORD-12812+5", amount: "+185.000.000 ₫", fee: "0 ₫" },
  { id: "PO-2026-03-0798", bank: "Vietcombank ••••3847", date: "28/03/2026 · ORD-12798+3", amount: "+82.000.000 ₫", fee: "0 ₫" },
  { id: "PO-2026-03-0791", bank: "Vietcombank ••••3847", date: "25/03/2026 · ORD-12745+8", amount: "+245.000.000 ₫", fee: "0 ₫" },
];

const SellerWallet = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ví & Rút tiền</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý số dư, rút tiền tự động về ngân hàng và báo cáo thuế
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="text-base h-10">
            <FileText className="w-4 h-4 mr-2" /> Xuất sao kê
          </Button>
          <Button className="text-base h-10">
            <Upload className="w-4 h-4 mr-2" /> Rút tiền
          </Button>
        </div>
      </div>

      {/* Hero balance banner */}
      <div className="rounded-xl bg-navy-gradient text-primary-foreground p-8">
        <div className="grid grid-cols-3 gap-8">
          <div>
            <p className="text-sm opacity-70">Số dư khả dụng</p>
            <p className="text-4xl font-bold mt-1">284.500.000 ₫</p>
            <p className="text-sm opacity-60 mt-1">Có thể rút ngay</p>
          </div>
          <div>
            <p className="text-sm opacity-70">Đang chờ về ví</p>
            <p className="text-4xl font-bold mt-1">148.200.000 ₫</p>
            <p className="text-sm opacity-60 mt-1">T+3 sau bàn giao</p>
          </div>
          <div>
            <p className="text-sm opacity-70">Tổng thu 2026</p>
            <p className="text-4xl font-bold mt-1">9.842.000.000 ₫</p>
            <p className="text-sm text-emerald-300 mt-1">↑ 28,4% YoY</p>
          </div>
        </div>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Đã rút tháng này", value: "680.000.000 ₫", icon: Upload },
          { label: "Phí nền tảng SDL", value: "49.210.000 ₫", icon: Receipt },
          { label: "Thuế VAT giữ lại", value: "787.360.000 ₫", icon: DollarSign },
          { label: "Lãi tiền gửi", value: "4.280.000 ₫", icon: TrendingUp },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <s.icon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Withdrawal history */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Lịch sử rút tiền</CardTitle>
              <CardDescription className="text-base">
                Tự động theo lịch hàng tuần · Thứ 2 và Thứ 5
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {withdrawals.map((w) => (
                <div key={w.id} className="flex items-center gap-4 p-4 rounded-lg border">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="text-sm text-muted-foreground">{w.id}</code>
                      <Badge variant="outline" className="text-xs border-emerald-500 text-emerald-600">Hoàn tất</Badge>
                    </div>
                    <p className="text-base font-semibold mt-0.5">{w.bank}</p>
                    <p className="text-sm text-muted-foreground">{w.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-emerald-600">{w.amount}</p>
                    <p className="text-sm text-muted-foreground">Phí: {w.fee}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Auto-withdraw config */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Cấu hình rút tự động</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Tài khoản mặc định</p>
                <div className="mt-2 p-3 rounded-lg border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-semibold">Vietcombank</p>
                    <p className="text-sm text-muted-foreground">•••• 3847 · CTCP Dữ liệu Tài chính Việt</p>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lịch rút tự động</p>
                <Badge className="mt-1 bg-info text-info-foreground">Thứ 2 & Thứ 5</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ngưỡng tối thiểu</p>
                <p className="text-base font-semibold mt-1">10.000.000 ₫</p>
              </div>
              <Button variant="outline" className="w-full text-base h-10">Chỉnh sửa cấu hình</Button>
            </CardContent>
          </Card>

          {/* Tax report */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Báo cáo thuế 2026</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">VAT đầu ra</span>
                <span className="font-semibold">787.360.000 ₫</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Thuế TNDN</span>
                <span className="font-semibold">1.722.600.000 ₫</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Đã nộp</span>
                <span className="font-semibold italic">1.850.000.000 ₫</span>
              </div>
              <Button variant="outline" className="w-full text-base h-10 mt-2">
                <FileText className="w-4 h-4 mr-2" /> Tải bảng kê thuế
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SellerWallet;
