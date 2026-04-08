import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Activity, AlertOctagon, Users, FileText, Filter, Download,
  Search, DollarSign, Eye, Shield, Settings, UserPlus, Clock
} from "lucide-react";

const events = [
  {
    action: "product.price.update", role: "Owner", user: "Trần Thị Mai",
    desc: "Cập nhật giá từ 45M → 48M VNĐ",
    target: "SP-TC-001", ip: "14.237.82.14", time: "05/04/2026 14:32:18",
    icon: DollarSign, severity: "info",
  },
  {
    action: "rfq.offer.submit", role: "Sales Manager", user: "Nguyễn Quang Huy",
    desc: "Gửi chào giá 2,28B tới VIB",
    target: "RFQ-2026-04-0842", ip: "14.237.82.15", time: "05/04/2026 14:28:42",
    icon: FileText, severity: "info",
  },
  {
    action: "schema.update", role: "Data Engineer", user: "Phạm Văn Minh",
    desc: "Thêm field 'source_timestamp' vào schema v2.4",
    target: "SP-TC-003", ip: "14.237.82.18", time: "05/04/2026 14:15:08",
    icon: Settings, severity: "info",
  },
  {
    action: "payout.withdraw", role: "Billing", user: "Lê Thị Hà",
    desc: "Rút 185M VNĐ về ngân hàng",
    target: "Vietcombank ••3847", ip: "14.237.82.12", time: "05/04/2026 13:42:15",
    icon: DollarSign, severity: "info",
  },
  {
    action: "team.invite", role: "Owner", user: "Trần Thị Mai",
    desc: "Mời thành viên mới với role Support Agent",
    target: "vu.dc@dltc.vn", ip: "14.237.82.14", time: "05/04/2026 12:08:30",
    icon: UserPlus, severity: "info",
  },
  {
    action: "storefront.seo.update", role: "Content Manager", user: "Hoàng Thị Lan",
    desc: "Cập nhật meta description và keywords",
    target: "storefront", ip: "14.237.82.22", time: "05/04/2026 11:32:45",
    icon: Eye, severity: "info",
  },
  {
    action: "policy.create", role: "Owner", user: "Trần Thị Mai",
    desc: "Tạo policy mới cho Enterprise tier",
    target: "enterprise-license", ip: "14.237.82.14", time: "05/04/2026 10:45:20",
    icon: Shield, severity: "info",
  },
  {
    action: "auth.failed", role: "System", user: "System",
    desc: "5 lần đăng nhập thất bại, đã khóa IP",
    target: "unknown@attacker.ru", ip: "203.x.x.x", time: "05/04/2026 09:18:08",
    icon: AlertOctagon, severity: "critical",
  },
  {
    action: "customer.view", role: "Sales Manager", user: "Nguyễn Quang Huy",
    desc: "Xem hồ sơ khách hàng",
    target: "CUST-001 (VCB)", ip: "14.237.82.15", time: "05/04/2026 08:52:12",
    icon: Eye, severity: "info",
  },
  {
    action: "payout.scheduled", role: "System", user: "System",
    desc: "Chạy lịch rút tiền tự động (Thứ 2)",
    target: "auto-payout", ip: "internal", time: "05/04/2026 08:15:00",
    icon: Clock, severity: "info",
  },
];

const SellerAuditLog = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Audit log hoạt động</h1>
          <p className="text-base text-muted-foreground mt-2">
            Lịch sử đầy đủ mọi hành động trên tài khoản bên bán · Ghi chuỗi NDAChain · Lưu trữ 7 năm
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="text-base h-10">
            <Filter className="w-4 h-4 mr-2" /> Bộ lọc
          </Button>
          <Button variant="outline" className="text-base h-10">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Events hôm nay", value: "284", icon: Activity },
          { label: "Critical events", value: "1", icon: AlertOctagon },
          { label: "Thành viên active", value: "5", icon: Users },
          { label: "Tổng 30 ngày", value: "8.420", icon: FileText },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-3xl font-bold mt-1">{s.value}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <s.icon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Activity feed */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">Activity feed</h2>
              <p className="text-base text-muted-foreground">Sắp xếp theo thời gian mới nhất · Mọi action đều immutable</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Tìm theo user, action, target..." className="pl-9 h-10 text-base" />
              </div>
              <Select>
                <SelectTrigger className="w-40 h-10 text-base">
                  <SelectValue placeholder="Tất cả severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả severity</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-44 h-10 text-base">
                  <SelectValue placeholder="Tất cả users" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả users</SelectItem>
                  <SelectItem value="mai">Trần Thị Mai</SelectItem>
                  <SelectItem value="huy">Nguyễn Quang Huy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            {events.map((e, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 p-4 rounded-lg border ${
                  e.severity === "critical" ? "border-destructive/50 bg-destructive/5" : ""
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  e.severity === "critical" ? "bg-destructive/10" : "bg-muted"
                }`}>
                  <e.icon className={`w-4 h-4 ${e.severity === "critical" ? "text-destructive" : "text-muted-foreground"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <code className="text-sm text-muted-foreground">{e.action}</code>
                    <Badge variant="outline" className="text-xs">{e.role}</Badge>
                    {e.severity === "critical" && (
                      <Badge variant="destructive" className="text-xs">CRITICAL</Badge>
                    )}
                  </div>
                  <p className="text-base mt-1">
                    <span className="font-bold">{e.user}</span> · {e.desc}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Target: <code>{e.target}</code> · IP: <code>{e.ip}</code> · {e.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerAuditLog;
