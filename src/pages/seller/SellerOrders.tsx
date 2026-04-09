import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  FileText, Search, Download, Eye, Clock, CheckCircle, XCircle,
  Truck, ArrowUpRight, Package, DollarSign, TrendingUp, Filter,
  ThumbsUp, ThumbsDown, ArrowDownUp, Calendar
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger
} from "@/components/ui/popover";

const orderStats = [
  { label: "Tổng đơn tháng này", value: "157", icon: FileText, change: "+24", color: "text-[hsl(var(--info))]" },
  { label: "Đang xử lý", value: "13", icon: Clock, change: "4 ưu tiên", color: "text-[hsl(var(--warning))]" },
  { label: "Đã hoàn thành", value: "138", icon: CheckCircle, change: "88.5%", color: "text-[hsl(var(--success))]" },
  { label: "Doanh thu đơn hàng", value: "4.2 tỷ", icon: DollarSign, change: "+15%", color: "text-[hsl(var(--gold))]" },
];

const initialOrders = [
  { id: "ORD-20260401-001", product: "Dataset tín dụng ngân hàng Q1/2026", productCode: "SP-TD-2026-001", buyer: "CTCP Phân tích Dữ liệu Việt", date: "01/04/2026", amount: "120 triệu", amountNum: 120000000, status: "completed", format: "API", paymentMethod: "Ví", deliveryMethod: "API trực tiếp", deliveryDate: "02/04/2026", note: "" },
  { id: "ORD-20260401-002", product: "Dữ liệu BĐS TP.HCM 2025", productCode: "SP-BDS-2025-003", buyer: "Ngân hàng TMCP Á Châu", date: "01/04/2026", amount: "350 triệu", amountNum: 350000000, status: "processing", format: "File", paymentMethod: "Chuyển khoản", deliveryMethod: "Link download", deliveryDate: "", note: "" },
  { id: "ORD-20260402-003", product: "Dataset giao dịch TMĐT", productCode: "SP-TMDT-2026-008", buyer: "Shopee Data Team", date: "02/04/2026", amount: "85 triệu", amountNum: 85000000, status: "completed", format: "API", paymentMethod: "Ví", deliveryMethod: "API trực tiếp", deliveryDate: "03/04/2026", note: "" },
  { id: "ORD-20260402-004", product: "Dữ liệu y tế ẩn danh", productCode: "SP-YT-2025-010", buyer: "VinBigdata", date: "02/04/2026", amount: "200 triệu", amountNum: 200000000, status: "delivering", format: "File", paymentMethod: "Chuyển khoản", deliveryMethod: "Bàn giao trực tiếp", deliveryDate: "", note: "" },
  { id: "ORD-20260403-005", product: "IoT nông nghiệp dataset", productCode: "SP-IOT-2025-015", buyer: "TH True Milk", date: "03/04/2026", amount: "95 triệu", amountNum: 95000000, status: "pending", format: "Combo", paymentMethod: "Ví", deliveryMethod: "Link download", deliveryDate: "", note: "" },
  { id: "ORD-20260403-006", product: "Dữ liệu logistics vận tải", productCode: "SP-LOG-2026-002", buyer: "Viettel Post", date: "03/04/2026", amount: "150 triệu", amountNum: 150000000, status: "cancelled", format: "API", paymentMethod: "—", deliveryMethod: "—", deliveryDate: "", note: "Khách hàng yêu cầu hủy" },
  { id: "ORD-20260404-007", product: "Dataset tài chính doanh nghiệp", productCode: "SP-TC-2025-008", buyer: "FPT Data Services", date: "04/04/2026", amount: "280 triệu", amountNum: 280000000, status: "completed", format: "File", paymentMethod: "Chuyển khoản", deliveryMethod: "Link download", deliveryDate: "05/04/2026", note: "" },
  { id: "ORD-20260405-008", product: "Dữ liệu khí tượng thủy văn", productCode: "SP-KT-2026-003", buyer: "Bộ TN&MT", date: "05/04/2026", amount: "65 triệu", amountNum: 65000000, status: "rejected", format: "API", paymentMethod: "—", deliveryMethod: "—", deliveryDate: "", note: "Không đủ điều kiện xác minh" },
];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  completed: { label: "Hoàn thành", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  processing: { label: "Đang xử lý", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]", icon: Clock },
  delivering: { label: "Đang giao", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Truck },
  pending: { label: "Chờ duyệt", className: "bg-muted text-muted-foreground", icon: Clock },
  awaiting_payment: { label: "Chờ thanh toán", className: "bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]", icon: DollarSign },
  cancelled: { label: "Đã hủy", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: XCircle },
  rejected: { label: "Từ chối", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: ThumbsDown },
};

const SellerOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Dialogs
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<typeof initialOrders[0] | null>(null);
  const [approveOpen, setApproveOpen] = useState(false);
  const [approveTarget, setApproveTarget] = useState<string | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Filter & sort
  let filtered = statusFilter === "all" ? orders : orders.filter(o => o.status === statusFilter);

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(o =>
      o.id.toLowerCase().includes(q) || o.buyer.toLowerCase().includes(q)
    );
  }

  if (dateFrom) {
    filtered = filtered.filter(o => {
      const [d, m, y] = o.date.split("/");
      const oDate = new Date(`${y}-${m}-${d}`);
      return oDate >= new Date(dateFrom);
    });
  }
  if (dateTo) {
    filtered = filtered.filter(o => {
      const [d, m, y] = o.date.split("/");
      const oDate = new Date(`${y}-${m}-${d}`);
      return oDate <= new Date(dateTo);
    });
  }

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "price_asc": return a.amountNum - b.amountNum;
      case "price_desc": return b.amountNum - a.amountNum;
      case "date_asc": {
        const [d1, m1, y1] = a.date.split("/");
        const [d2, m2, y2] = b.date.split("/");
        return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime();
      }
      case "date_desc":
      default: {
        const [d1, m1, y1] = a.date.split("/");
        const [d2, m2, y2] = b.date.split("/");
        return new Date(`${y2}-${m2}-${d2}`).getTime() - new Date(`${y1}-${m1}-${d1}`).getTime();
      }
    }
  });

  const handleApprove = () => {
    if (approveTarget) {
      setOrders(prev => prev.map(o => o.id === approveTarget ? { ...o, status: "processing" } : o));
    }
    setApproveOpen(false);
    setApproveTarget(null);
  };

  const handleReject = () => {
    if (rejectTarget) {
      setOrders(prev => prev.map(o => o.id === rejectTarget ? { ...o, status: "rejected", note: rejectReason } : o));
    }
    setRejectOpen(false);
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    if (detailOrder && detailOrder.id === orderId) {
      setDetailOrder({ ...detailOrder, status: newStatus });
    }
  };

  const getStatusActions = (order: typeof initialOrders[0]) => {
    switch (order.status) {
      case "pending":
        return (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="text-[hsl(var(--success))] h-8 px-2" onClick={() => { setApproveTarget(order.id); setApproveOpen(true); }}>
              <ThumbsUp className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))] h-8 px-2" onClick={() => { setRejectTarget(order.id); setRejectOpen(true); }}>
              <ThumbsDown className="w-3.5 h-3.5" />
            </Button>
          </div>
        );
      case "processing":
        return (
          <Button variant="ghost" size="sm" className="text-[hsl(var(--warning))] h-8 px-2" onClick={() => handleStatusChange(order.id, "delivering")}>
            <Truck className="w-3.5 h-3.5" />
          </Button>
        );
      case "delivering":
        return (
          <Button variant="ghost" size="sm" className="text-[hsl(var(--success))] h-8 px-2" onClick={() => handleStatusChange(order.id, "completed")}>
            <CheckCircle className="w-3.5 h-3.5" />
          </Button>
        );
      default:
        return null;
    }
  };

  const getDetailStatusButton = (order: typeof initialOrders[0]) => {
    switch (order.status) {
      case "pending":
        return (
          <div className="flex gap-2">
            <Button className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" onClick={() => { setDetailOpen(false); setApproveTarget(order.id); setApproveOpen(true); }}>
              <ThumbsUp className="w-4 h-4 mr-2" />Duyệt đơn
            </Button>
            <Button variant="destructive" onClick={() => { setDetailOpen(false); setRejectTarget(order.id); setRejectOpen(true); }}>
              <ThumbsDown className="w-4 h-4 mr-2" />Từ chối
            </Button>
          </div>
        );
      case "processing":
        return (
          <Button className="bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" onClick={() => { handleStatusChange(order.id, "delivering"); setDetailOpen(false); }}>
            <Truck className="w-4 h-4 mr-2" />Đang bàn giao
          </Button>
        );
      case "delivering":
        return (
          <Button className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" onClick={() => { handleStatusChange(order.id, "completed"); setDetailOpen(false); }}>
            <CheckCircle className="w-4 h-4 mr-2" />Hoàn thành
          </Button>
        );
      default:
        return null;
    }
  };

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
                <Input
                  placeholder="Tìm mã đơn, khách mua..."
                  className="pl-9 h-10 text-base"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="default">
                    <Calendar className="w-4 h-4 mr-2" />Ngày đặt
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 space-y-3">
                  <div>
                    <Label className="text-sm">Từ ngày</Label>
                    <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm">Đến ngày</Label>
                    <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="mt-1" />
                  </div>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => { setDateFrom(""); setDateTo(""); }}>Xóa bộ lọc</Button>
                </PopoverContent>
              </Popover>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] h-10 text-base">
                  <ArrowDownUp className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sắp xếp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date_desc">Ngày đặt mới nhất</SelectItem>
                  <SelectItem value="date_asc">Ngày đặt cũ nhất</SelectItem>
                  <SelectItem value="price_desc">Giá giảm dần</SelectItem>
                  <SelectItem value="price_asc">Giá tăng dần</SelectItem>
                </SelectContent>
              </Select>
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
                  <SelectItem value="rejected">Từ chối</SelectItem>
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
                <TableHead className="text-base">Định dạng</TableHead>
                <TableHead className="text-base">Ngày đặt</TableHead>
                <TableHead className="text-base">Giá trị</TableHead>
                <TableHead className="text-base">Trạng thái</TableHead>
                <TableHead className="text-base">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(order => {
                const sc = statusConfig[order.status] || statusConfig["cancelled"];
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm text-[hsl(var(--info))]">{order.id}</TableCell>
                    <TableCell className="font-medium text-base text-foreground max-w-[220px] truncate">{order.product}</TableCell>
                    <TableCell className="text-muted-foreground text-base">{order.buyer}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-sm">{order.format}</Badge>
                    </TableCell>
                    <TableCell className="text-base text-muted-foreground">{order.date}</TableCell>
                    <TableCell className="font-semibold text-base text-foreground">{order.amount}</TableCell>
                    <TableCell>
                      <Badge className={sc.className}>
                        <sc.icon className="w-3 h-3 mr-1" />{sc.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-0">
                        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => { setDetailOrder(order); setDetailOpen(true); }}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        {getStatusActions(order)}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Không có đơn hàng nào</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Order detail dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Chi tiết đơn hàng {detailOrder?.id}
            </DialogTitle>
            <DialogDescription>Thông tin chi tiết về đơn hàng</DialogDescription>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-6">
              {/* Order info */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Thông tin đơn hàng</h3>
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Mã đơn</span>
                    <span className="font-mono font-medium text-foreground">{detailOrder.id}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Khách mua</span>
                    <span className="font-medium text-foreground">{detailOrder.buyer}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ngày đặt</span>
                    <span className="font-medium text-foreground">{detailOrder.date}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-muted-foreground">Trạng thái</span>
                    <Badge className={statusConfig[detailOrder.status]?.className}>
                      {statusConfig[detailOrder.status]?.label}
                    </Badge>
                  </div>
                  {detailOrder.note && (
                    <>
                      <Separator />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Ghi chú</span>
                        <span className="font-medium text-foreground text-right max-w-[250px]">{detailOrder.note}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Product info */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Thông tin sản phẩm</h3>
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Mã sản phẩm</span>
                    <span className="font-mono font-medium text-foreground">{detailOrder.productCode}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tên sản phẩm</span>
                    <span className="font-medium text-foreground text-right max-w-[250px]">{detailOrder.product}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Định dạng</span>
                    <Badge variant="outline">{detailOrder.format}</Badge>
                  </div>
                  <Separator />
                  <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => { setDetailOpen(false); navigate(`/seller/products/${detailOrder.productCode}`); }}>
                    <Eye className="w-4 h-4 mr-2" />Xem chi tiết sản phẩm
                  </Button>
                </div>
              </div>

              {/* Payment info */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Thông tin thanh toán</h3>
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Giá trị đơn</span>
                    <span className="font-bold text-[hsl(var(--success))] text-base">{detailOrder.amount}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phương thức thanh toán</span>
                    <span className="font-medium text-foreground">{detailOrder.paymentMethod}</span>
                  </div>
                </div>
              </div>

              {/* Delivery info */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Thông tin giao hàng</h3>
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Phương thức bàn giao</span>
                    <span className="font-medium text-foreground">{detailOrder.deliveryMethod}</span>
                  </div>
                  {detailOrder.deliveryDate && (
                    <>
                      <Separator />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Ngày bàn giao</span>
                        <span className="font-medium text-foreground">{detailOrder.deliveryDate}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Status action button */}
              {getDetailStatusButton(detailOrder) && (
                <div className="flex justify-end pt-2">
                  {getDetailStatusButton(detailOrder)}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve confirmation */}
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Duyệt đơn hàng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn duyệt đơn hàng <strong>{approveTarget}</strong>? Đơn hàng sẽ chuyển sang trạng thái "Đang xử lý".
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>Hủy</Button>
            <Button onClick={handleApprove}>Xác nhận duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Từ chối đơn hàng</DialogTitle>
            <DialogDescription>
              Từ chối đơn hàng <strong>{rejectTarget}</strong>. Vui lòng nhập lý do từ chối.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label>Lý do từ chối</Label>
            <Textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối đơn hàng..."
              className="mt-1 min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectOpen(false); setRejectReason(""); }}>Hủy</Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()}>Xác nhận từ chối</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerOrders;
