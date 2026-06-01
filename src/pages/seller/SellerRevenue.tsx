import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  DollarSign, TrendingUp, FileText, Users, Download, Calendar
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { PeriodFilter, defaultPeriod } from "@/components/PeriodFilter";


const stats = [
  {
    title: "Doanh thu 2026",
    value: "9.842.000.000 ₫",
    icon: DollarSign,
    change: "+28,4%",
    sub: "so với 2025",
    color: "bg-gold",
  },
  {
    title: "Doanh thu thuần",
    value: "8.613.000.000 ₫",
    icon: TrendingUp,
    change: "+31,2%",
    sub: "sau phí & thuế",
    color: "bg-info",
  },
  {
    title: "Số giao dịch",
    value: "2.847",
    icon: FileText,
    change: "+42,1%",
    sub: "tăng trưởng mạnh",
    color: "bg-success",
  },
  {
    title: "Khách hàng quay lại",
    value: "68%",
    icon: Users,
    change: "+12,4%",
    sub: "trung thành",
    color: "bg-warning",
  },
];

const months = [
  { label: "T5/2025", short: "T5/25" },
  { label: "T6/2025", short: "T6/25" },
  { label: "T7/2025", short: "T7/25" },
  { label: "T8/2025", short: "T8/25" },
  { label: "T9/2025", short: "T9/25" },
  { label: "T10/2025", short: "T10/25" },
  { label: "T11/2025", short: "T11/25" },
  { label: "T12/2025", short: "T12/25" },
  { label: "T1/2026", short: "T1/26" },
  { label: "T2/2026", short: "T2/26" },
  { label: "T3/2026", short: "T3/26" },
  { label: "T4/2026", short: "T4/26" },
];
const chartData = [420, 480, 520, 490, 580, 650, 720, 810, 780, 850, 920, 980];

const productRevenue = [
  { name: "Báo cáo tín dụng DN", revenue: 2840, color: "bg-success" },
  { name: "Chỉ số thị trường CK", revenue: 1920, color: "bg-info" },
  { name: "Dữ liệu tỷ giá realtime", revenue: 1480, color: "bg-warning" },
  { name: "DS DN niêm yết", revenue: 1240, color: "bg-purple-500" },
  { name: "Dự báo kinh tế vĩ mô", revenue: 980, color: "bg-destructive" },
  { name: "Phân tích ngành NH", revenue: 820, color: "bg-gold" },
];

const topCustomers = [
  { rank: 1, name: "Ngân hàng TMCP Việt Nam", orders: 84, revenue: "1.240.000.000 ₫" },
  { rank: 2, name: "CTCP Chứng khoán SSI", orders: 62, revenue: "980.000.000 ₫" },
  { rank: 3, name: "VietinBank", orders: 48, revenue: "820.000.000 ₫" },
  { rank: 4, name: "Vingroup", orders: 42, revenue: "680.000.000 ₫" },
  { rank: 5, name: "VNG Corporation", orders: 36, revenue: "520.000.000 ₫" },
];

const taxItems = [
  { label: "VAT phải nộp", value: "787.360.000 ₫", sub: "8% trên doanh thu" },
  { label: "Thuế TNDN", value: "1.722.600.000 ₫", sub: "20% lợi nhuận" },
  { label: "Phí nền tảng SĐL", value: "492.100.000 ₫", sub: "5% giao dịch" },
  { label: "Thực nhận", value: "6.839.940.000 ₫", sub: "Sau mọi khoản phí", highlight: true },
];

const SellerRevenue = () => {
  const maxRevenue = Math.max(...productRevenue.map((p) => p.revenue));
  const maxChart = Math.max(...chartData);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Doanh thu & Báo cáo tài chính</h1>
          <p className="text-base text-muted-foreground mt-2">
            Phân tích doanh thu chi tiết, thuế và dự báo dựa trên AI
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select defaultValue="year">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="year">Năm 2026</SelectItem>
              <SelectItem value="quarter">Quý 2/2026</SelectItem>
              <SelectItem value="month">Tháng 4/2026</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Xuất báo cáo
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                 <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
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

      {/* Monthly Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Biểu đồ doanh thu theo tháng</CardTitle>
              <p className="text-sm text-muted-foreground">12 tháng gần nhất · Triệu VNĐ</p>
            </div>
            <Badge variant="outline" className="text-success border-success gap-1">
              <TrendingUp className="w-3 h-3" /> +32,8% MoM
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={months.map((m, i) => ({ name: m.label, value: chartData[i] }))}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}tr`}
                  width={50}
                />
                <Tooltip
                  formatter={(value: number) => [`${value.toLocaleString("vi-VN")} triệu ₫`, "Doanh thu"]}
                  labelStyle={{ fontWeight: 600 }}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(152, 60%, 42%)"
                  strokeWidth={3}
                  fill="url(#chartGrad)"
                  dot={{ r: 4, fill: "white", stroke: "hsl(152, 60%, 42%)", strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Product Revenue + Top Customers */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Product Revenue */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Doanh thu theo sản phẩm</CardTitle>
            <p className="text-sm text-muted-foreground">Top 6 sản phẩm bán chạy nhất (triệu đồng)</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {productRevenue.map((p) => (
              <div key={p.name} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{p.name}</span>
                  <span className="font-semibold">{p.revenue.toLocaleString("vi-VN")}</span>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${p.color}`}
                    style={{ width: `${(p.revenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Top khách hàng</CardTitle>
            <p className="text-sm text-muted-foreground">Theo giá trị giao dịch 2026</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {topCustomers.map((c) => (
              <div key={c.rank} className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-info/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-info">{c.rank}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.orders} đơn hàng</p>
                </div>
                <p className="text-sm font-bold text-info shrink-0">{c.revenue}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Tax & Obligations */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-info" />
            <div>
              <CardTitle className="text-lg">Thuế & Nghĩa vụ tài chính 2026</CardTitle>
              <p className="text-sm text-muted-foreground">Tự động tính toán dựa trên quy định hiện hành</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {taxItems.map((item) => (
              <div
                key={item.label}
                className={`p-4 rounded-lg border ${item.highlight ? "bg-success/5 border-success/30" : "bg-card"}`}
              >
                <p className={`text-sm ${item.highlight ? "text-success font-medium" : "text-muted-foreground"}`}>
                  {item.label}
                </p>
                <p className={`text-2xl font-bold mt-1 ${item.highlight ? "text-success" : "text-foreground"}`}>
                  {item.value}
                </p>
                <p className={`text-xs mt-1 ${item.highlight ? "text-success/70" : "text-muted-foreground"}`}>
                  {item.sub}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerRevenue;
