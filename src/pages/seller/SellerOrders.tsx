import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  FileText, Search, Download, Eye, Clock, CheckCircle, XCircle,
  Truck, ArrowUpRight, Package, DollarSign, TrendingUp, Filter, Gavel
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

const orderStats = [
  { label: "Tổng đơn tháng này", value: "157", icon: FileText, change: "+24", color: "text-[hsl(var(--info))]" },
  { label: "Đang xử lý", value: "13", icon: Clock, change: "4 ưu tiên", color: "text-[hsl(var(--warning))]" },
  { label: "Đã hoàn thành", value: "138", icon: CheckCircle, change: "88.5%", color: "text-[hsl(var(--success))]" },
  { label: "Doanh thu đơn hàng", value: "4.2 tỷ", icon: DollarSign, change: "+15%", color: "text-[hsl(var(--gold))]" },
];

const orders = [
  { id: "ORD-20260409-009", product: "Giao dịch TMĐT Shopee/Lazada Q1/2026", buyer: "Công ty của bạn", date: "09/04/2026", amount: "400 triệu", status: "awaiting_payment", type: "Đấu giá", isAuction: true },
  { id: "ORD-20260401-001", product: "Dataset tín dụng ngân hàng Q1/2026", buyer: "CTCP Phân tích Dữ liệu Việt", date: "01/04/2026", amount: "120 triệu", status: "completed", type: "API", isAuction: false },
  { id: "ORD-20260401-002", product: "Dữ liệu BĐS TP.HCM 2025", buyer: "Ngân hàng TMCP Á Châu", date: "01/04/2026", amount: "350 triệu", status: "processing", type: "File", isAuction: false },
  { id: "ORD-20260402-003", product: "Dataset giao dịch TMĐT", buyer: "Shopee Data Team", date: "02/04/2026", amount: "85 triệu", status: "completed", type: "API", isAuction: false },
  { id: "ORD-20260402-004", product: "Dữ liệu y tế ẩn danh", buyer: "VinBigdata", date: "02/04/2026", amount: "200 triệu", status: "delivering", type: "File", isAuction: false },
  { id: "ORD-20260403-005", product: "IoT nông nghiệp dataset", buyer: "TH True Milk", date: "03/04/2026", amount: "95 triệu", status: "pending", type: "Combo", isAuction: false },
  { id: "ORD-20260403-006", product: "Dữ liệu logistics vận tải", buyer: "Viettel Post", date: "03/04/2026", amount: "150 triệu", status: "cancelled", type: "API", isAuction: false },
  { id: "ORD-20260404-007", product: "Dataset tài chính doanh nghiệp", buyer: "FPT Data Services", date: "04/04/2026", amount: "280 triệu", status: "completed", type: "File", isAuction: false },
  { id: "ORD-20260405-008", product: "Dữ liệu khí tượng thủy văn", buyer: "Bộ TN&MT", date: "05/04/2026", amount: "65 triệu", status: "processing", type: "API", isAuction: false },
];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  completed: { label: "Hoàn thành", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  processing: { label: "Đang xử lý", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]", icon: Clock },
  delivering: { label: "Đang giao", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Truck },
  pending: { label: "Chờ duyệt", className: "bg-muted text-muted-foreground", icon: Clock },
  awaiting_payment: { label: "Chờ thanh toán", className: "bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]", icon: DollarSign },
  cancelled: { label: "Đã hủy", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: XCircle },
};

const SellerOrders = () => {
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = statusFilter === "all" ? orders : orders.filter(o => o.status === statusFilter);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đơn hàng nhận được</h1>
          <p className="text-base text-muted-foreground mt-2">Quản lý và theo dõi đơn hàng từ khách mua dữ liệu</p>
        </div>
        <Button variant="outline"><Download className="w-4 h-4 mr-2" />Xuất báo cáo</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {orderStats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3 text-[hsl(var(--success))]" />
                    <span className="text-sm text-[hsl(var(--success))]">{stat.change}</span>
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Danh sách đơn hàng</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Tìm đơn hàng..." className="pl-9 h-10 text-base" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] h-10 text-base">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="awaiting_payment">Chờ thanh toán</SelectItem>
                  <SelectItem value="pending">Chờ duyệt</SelectItem>
                  <SelectItem value="processing">Đang xử lý</SelectItem>
                  <SelectItem value="delivering">Đang giao</SelectItem>
                  <SelectItem value="completed">Hoàn thành</SelectItem>
                  <SelectItem value="cancelled">Đã hủy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base">Mã đơn</TableHead>
                <TableHead className="text-base">Sản phẩm</TableHead>
                <TableHead className="text-base">Khách mua</TableHead>
                <TableHead className="text-base">Loại</TableHead>
                <TableHead className="text-base">Ngày đặt</TableHead>
                <TableHead className="text-base">Giá trị</TableHead>
                <TableHead className="text-base">Trạng thái</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(order => {
                const sc = statusConfig[order.status];
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm text-[hsl(var(--info))]">{order.id}</TableCell>
                    <TableCell className="font-medium text-base text-foreground max-w-[220px] truncate">{order.product}</TableCell>
                    <TableCell className="text-muted-foreground text-base">{order.buyer}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline" className="text-sm">{order.type}</Badge>
                        {order.isAuction && (
                          <Badge className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] text-xs">
                            <Gavel className="w-3 h-3 mr-0.5" />Đấu giá
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-base text-muted-foreground">{order.date}</TableCell>
                    <TableCell className="font-semibold text-base text-foreground">{order.amount}</TableCell>
                    <TableCell>
                      <Badge className={sc.className}>
                        <sc.icon className="w-3 h-3 mr-1" />{sc.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerOrders;
