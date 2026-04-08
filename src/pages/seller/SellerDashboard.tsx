import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign, Package, Users, Star, TrendingUp, ArrowRight,
  Gavel, FileText, Eye, Plus, ClipboardCheck, ShoppingCart, Truck, AlertCircle, Award
} from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  {
    title: "Doanh thu tháng này",
    value: "1.284.500.000 ₫",
    icon: DollarSign,
    change: "+32,8%",
    sub: "so với tháng trước",
    color: "bg-gold",
  },
  {
    title: "Sản phẩm đang bán",
    value: "18",
    icon: Package,
    change: "+12,5%",
    sub: "2 mới tuần này",
    color: "bg-info",
  },
  {
    title: "Khách hàng hoạt động",
    value: "142",
    icon: Users,
    change: "+18,4%",
    sub: "tăng trưởng tốt",
    color: "bg-success",
  },
  {
    title: "Đánh giá trung bình",
    value: "4,82",
    icon: Star,
    change: "+2,1%",
    sub: "238 đánh giá",
    color: "bg-warning",
    showStar: true,
  },
];

const bestSelling = [
  { name: "Báo cáo tín dụng DN", revenue: 420, color: "bg-success" },
  { name: "Chỉ số thị trường CK", revenue: 310, color: "bg-info" },
  { name: "Dữ liệu tỷ giá realtime", revenue: 245, color: "bg-destructive" },
  { name: "DS DN niêm yết", revenue: 180, color: "bg-warning" },
  { name: "Dự báo kinh tế vĩ mô", revenue: 129, color: "bg-gold" },
];

const auctions = [
  {
    code: "AUC-2026-0412",
    name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025",
    startPrice: "500.000.000 ₫",
    currentPrice: "1.240.000.000 ₫",
    remaining: "2 ngày 14 giờ",
    bids: 24,
    live: true,
  },
  {
    code: "AUC-2026-0418",
    name: "Báo cáo tín dụng SME toàn quốc Q1/2026",
    startPrice: "300.000.000 ₫",
    currentPrice: "680.000.000 ₫",
    remaining: "5 ngày 2 giờ",
    bids: 18,
    live: true,
  },
];

const recentOrders = [
  {
    code: "ORD-2026-12847",
    name: "Báo cáo tín dụng DN Q1/2026",
    customer: "Ngân hàng TMCP Việt Nam",
    status: "Hoàn tất",
    statusColor: "bg-success",
    amount: "48.000.000 ₫",
  },
  {
    code: "ORD-2026-12846",
    name: "Dữ liệu tỷ giá realtime · 1 năm",
    customer: "CTCP Chứng khoán HCM",
    status: "Đang bàn giao",
    statusColor: "bg-info",
    amount: "120.000.000 ₫",
  },
  {
    code: "ORD-2026-12845",
    name: "Dự báo kinh tế vĩ mô 2026-2027",
    customer: "Vietnam Airlines",
    status: "Hoàn tất",
    statusColor: "bg-success",
    amount: "25.000.000 ₫",
  },
  {
    code: "ORD-2026-12844",
    name: "DS DN niêm yết HOSE/HNX",
    customer: "VNG Corporation",
    status: "Đang xử lý",
    statusColor: "bg-warning",
    amount: "18.000.000 ₫",
  },
];

const tasks = [
  {
    icon: ClipboardCheck,
    text: "3 sản phẩm chờ thẩm định",
    sub: "Hội đồng thẩm định sẽ đánh giá trong 3-5 ngày",
    color: "text-warning",
  },
  {
    icon: Truck,
    text: "5 đơn hàng chờ bàn giao",
    sub: "Xác nhận bàn giao để nhận thanh toán",
    color: "text-info",
  },
  {
    icon: ShoppingCart,
    text: "12 yêu cầu mua mới",
    sub: "Doanh nghiệp đang tìm dữ liệu phù hợp",
    color: "text-success",
  },
];

const SellerDashboard = () => {
  const maxRevenue = Math.max(...bestSelling.map((p) => p.revenue));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Chào mừng trở lại, Trần Thị Mai 🌟
          </h1>
          <p className="text-base text-muted-foreground mt-2">
            Tổng quan hoạt động kinh doanh dữ liệu của CTCP Dữ liệu Tài chính Việt
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Eye className="w-4 h-4" /> Xem cửa hàng
          </Button>
          <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
            <Plus className="w-4 h-4" /> Đăng sản phẩm mới
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
               <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground flex items-center gap-1">
                    {stat.value}
                    {stat.showStar && <Star className="w-5 h-5 text-warning fill-warning" />}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-success flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> {stat.change}
                    </span>
                    <span className="text-sm text-muted-foreground">{stat.sub}</span>
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue + Best selling */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue chart area */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Doanh thu 12 tháng gần nhất</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Doanh thu thuần sau phí nền tảng (5%) và thuế
                </p>
              </div>
              <Badge variant="outline" className="text-success border-success gap-1">
                <TrendingUp className="w-3 h-3" /> +32,8% MoM
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">9.842.000.000 ₫</p>
            <p className="text-sm text-muted-foreground mb-4">· 12 tháng</p>

            {/* Simulated chart */}
            <div className="h-32 flex items-end gap-1">
              {[40, 45, 50, 42, 55, 60, 52, 65, 70, 75, 80, 95].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-info/20 rounded-t hover:bg-info/40 transition-colors relative group"
                  style={{ height: `${h}%` }}
                >
                  <div className="absolute inset-x-0 bottom-0 bg-info rounded-t" style={{ height: `${h * 0.7}%` }} />
                </div>
              ))}
            </div>

            {/* Bottom stats */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">Tổng giao dịch</p>
                <p className="text-xl font-bold">2.847</p>
                <p className="text-sm text-success">+28% YoY</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Giá trị TB / giao dịch</p>
                <p className="text-xl font-bold">3.458.000 ₫</p>
                <p className="text-sm text-success">+5,2% YoY</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Khách hàng quay lại</p>
                <p className="text-xl font-bold">68%</p>
                <p className="text-sm text-success">Tốt</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best selling */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Sản phẩm bán chạy</CardTitle>
            <p className="text-sm text-muted-foreground">Theo doanh thu (triệu VND)</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {bestSelling.map((p) => (
              <div key={p.name} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{p.name}</span>
                  <span className="font-semibold">{p.revenue}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${p.color}`}
                    style={{ width: `${(p.revenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Auctions + Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Auctions */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gavel className="w-5 h-5 text-warning" />
                <div>
                  <CardTitle className="text-lg">Phiên đấu giá đang diễn ra</CardTitle>
                  <p className="text-sm text-muted-foreground">2 sản phẩm của bạn đang được đấu giá</p>
                </div>
              </div>
              <Button variant="link" className="gap-1 text-info">
                Xem tất cả <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {auctions.map((auction) => (
              <div key={auction.code} className="flex items-start gap-4 p-4 rounded-lg border bg-card">
                <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                  <Gavel className="w-6 h-6 text-warning" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-muted-foreground">{auction.code}</span>
                    <Badge className="bg-destructive text-destructive-foreground text-[11px] gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-destructive-foreground animate-pulse" />
                      LIVE · {auction.bids} lượt đặt
                    </Badge>
                  </div>
                  <p className="text-base font-semibold text-foreground">{auction.name}</p>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Giá khởi điểm</p>
                      <p className="text-base font-medium">{auction.startPrice}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Giá hiện tại</p>
                      <p className="text-base font-bold text-success">{auction.currentPrice}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Kết thúc sau</p>
                      <p className="text-base font-medium">{auction.remaining}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Tasks */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-warning" />
              <CardTitle className="text-lg">Việc cần làm</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.map((task, i) => (
              <div key={i} className="p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors cursor-pointer">
                <p className={`font-semibold text-base ${task.color}`}>{task.text}</p>
                <p className="text-sm text-muted-foreground mt-1">{task.sub}</p>
              </div>
            ))}
          </CardContent>

          {/* Seller rank */}
          <CardContent className="pt-4 border-t">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Award className="w-5 h-5 text-warning" />
                <p className="font-semibold">Hạng seller</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-2">
                <Award className="w-8 h-8 text-gold" />
              </div>
              <p className="text-lg font-bold text-foreground">Platinum Seller</p>
              <p className="text-xs text-muted-foreground">Top 5% nhà cung cấp dữ liệu</p>
              <div className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Đánh giá</span>
                  <span className="font-medium">4,82/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tỷ lệ hoàn thành</span>
                  <span className="font-medium">98,4%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Thời gian phản hồi</span>
                  <span className="font-medium">&lt; 2 giờ</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Đơn hàng gần đây</CardTitle>
              <p className="text-sm text-muted-foreground">Giao dịch mua bán sản phẩm dữ liệu trong 7 ngày qua</p>
            </div>
            <Button variant="link" className="gap-1 text-info">
              Xem tất cả <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentOrders.map((order) => (
            <div key={order.code} className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm text-muted-foreground">{order.code}</span>
                  <Badge className={`${order.statusColor} text-primary-foreground text-[11px]`}>
                    {order.status}
                  </Badge>
                </div>
                <p className="text-base font-semibold text-foreground">{order.name}</p>
                <p className="text-sm text-muted-foreground">{order.customer}</p>
              </div>
              <p className="text-lg font-bold text-info shrink-0">{order.amount}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerDashboard;
