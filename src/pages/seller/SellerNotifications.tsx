import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Bell, CheckCircle, TrendingUp, Search,
  ShoppingCart, Gavel, Star, AlertTriangle, DollarSign, Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

const stats = [
  { title: "Chưa đọc", value: 6, icon: Bell, color: "bg-gold" },
  { title: "Hôm nay", value: 6, icon: CheckCircle, color: "bg-success" },
  { title: "Tháng này", value: 284, icon: TrendingUp, color: "bg-info" },
];

const categories = [
  { label: "Tất cả", count: 30 },
  { label: "Chưa đọc", count: 6 },
  { label: "Sản phẩm", count: 2 },
  { label: "Đơn hàng & RFQ", count: 2 },
  { label: "Đấu giá", count: 1 },
  { label: "Khiếu nại", count: 1 },
  { label: "Tài chính", count: 2 },
  { label: "Hệ thống", count: 2 },
];

const categoryBadgeStyles: Record<string, string> = {
  "Đơn hàng & RFQ": "bg-success/15 text-success",
  "Đấu giá": "bg-warning/15 text-warning",
  "Sản phẩm": "bg-info/15 text-info",
  "Khiếu nại": "bg-destructive/15 text-destructive",
  "Tài chính": "bg-gold/15 text-gold",
  "Hệ thống": "bg-muted text-muted-foreground",
};

const notifications = [
  {
    icon: ShoppingCart,
    iconColor: "bg-success",
    title: "Đơn hàng mới #ORD-2026-04-12847",
    category: "Đơn hàng & RFQ",
    desc: "Ngân hàng TMCP VIB đã đặt mua 'Báo cáo tín dụng DN Q1/2026' · Giá trị 48M VND. Bàn giao trong 3 ngày.",
    time: "2 phút trước",
    unread: true,
  },
  {
    icon: Gavel,
    iconColor: "bg-warning",
    title: "Bid mới trên phiên AUC-2026-0412: 1,24 tỷ",
    category: "Đấu giá",
    desc: "Bidder #3 vừa đặt 1,24 tỷ (+50M so với bid trước). Phiên đã vượt reserve 800M → sẽ thành công.",
    time: "18 phút trước",
    unread: true,
  },
  {
    icon: ShoppingCart,
    iconColor: "bg-info",
    title: "RFQ mới phù hợp (AI Match 95%)",
    category: "Đơn hàng & RFQ",
    desc: "Ngân hàng VIB đăng yêu cầu 'Dữ liệu giao dịch thẻ tín dụng 2023-2025' · Ngân sách 2,5B VND.",
    time: "1 giờ trước",
    unread: true,
  },
  {
    icon: CheckCircle,
    iconColor: "bg-success",
    title: "Hội đồng đã thẩm định SP-TC-005",
    category: "Sản phẩm",
    desc: "Sản phẩm 'Dự báo kinh tế vĩ mô 2026-2027' đạt điểm 92,8/100 · Đủ điều kiện Gold. Chi tiết feedback tại trang thẩm định.",
    time: "2 giờ trước",
    unread: true,
  },
  {
    icon: Star,
    iconColor: "bg-gold",
    title: "Đánh giá mới 5★ từ SSI Securities",
    category: "Sản phẩm",
    desc: "Khách hàng đánh giá 5 sao cho SP-TC-006: 'Dữ liệu chất lượng xuất sắc, tích hợp nhanh, hỗ trợ tận tình'.",
    time: "3 giờ trước",
    unread: true,
  },
  {
    icon: AlertTriangle,
    iconColor: "bg-destructive",
    title: "Khiếu nại mới từ Techcombank",
    category: "Khiếu nại",
    desc: "Khách hàng phản ánh chất lượng dữ liệu SP-TC-003 có 3% bản ghi lỗi schema. Cần phản hồi trong 48h.",
    time: "4 giờ trước",
    unread: true,
  },
  {
    icon: DollarSign,
    iconColor: "bg-success",
    title: "Thanh toán tự động 185M về Vietcombank",
    category: "Tài chính",
    desc: "Đã rút 185.000.000 VND cho 8 đơn hàng hoàn tất (ORD-12798 đến ORD-12806).",
    time: "Hôm qua",
    unread: false,
  },
  {
    icon: TrendingUp,
    iconColor: "bg-info",
    title: "Doanh thu tháng 4/2026 +32% MoM",
    category: "Tài chính",
    desc: "Tăng trưởng mạnh nhờ 3 phiên đấu giá thành công và 8 đơn hàng enterprise mới.",
    time: "Hôm qua",
    unread: false,
  },
  {
    icon: AlertTriangle,
    iconColor: "bg-warning",
    title: "Đăng nhập mới từ thiết bị khác",
    category: "Hệ thống",
    desc: "Phát hiện đăng nhập từ IP 103.28.xx.xx (TP.HCM). Nếu không phải bạn, hãy đổi mật khẩu ngay.",
    time: "Hôm qua",
    unread: false,
  },
];

const SellerNotifications = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trung tâm thông báo</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <CheckCircle className="w-4 h-4" /> Đánh dấu tất cả đã đọc
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => navigate("/seller/settings", { state: { tab: "notifications" } })}>
            <Settings className="w-4 h-4" /> Cấu hình
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Sidebar filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Tìm thông báo..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="space-y-0.5">
            {categories.map((cat) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(cat.label)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors",
                  activeCategory === cat.label
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <span>{cat.label}</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[11px] h-5 px-1.5",
                    activeCategory === cat.label
                      ? "bg-white/20 text-primary-foreground"
                      : ""
                  )}
                >
                  {cat.count}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        {/* Notification list */}
        <div className="xl:col-span-3 space-y-2">
          {notifications.map((n, i) => (
            <div
              key={i}
              className={cn(
                "flex items-start gap-4 p-4 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50",
                n.unread ? "bg-card border-border" : "bg-muted/20 border-transparent"
              )}
            >
              <div className={`w-10 h-10 rounded-full ${n.iconColor} flex items-center justify-center shrink-0`}>
                <n.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-foreground">{n.title}</p>
                  {n.unread && <span className="w-2 h-2 rounded-full bg-success shrink-0" />}
                  {n.category && (
                    <Badge className={`${categoryBadgeStyles[n.category] || "bg-muted text-muted-foreground"} border-0 text-[11px]`}>
                      {n.category}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{n.desc}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0 whitespace-nowrap">{n.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SellerNotifications;
