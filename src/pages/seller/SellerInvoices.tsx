import { useState, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { PeriodFilter, defaultPeriod, type PeriodValue } from "@/components/PeriodFilter";
import { Search, Eye, Download, FileText, Printer, Plus, CheckCircle, Send, FileCode, MailCheck, MailX, Wallet, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { invoices, statusConfig, type Invoice, type InvoiceStatus } from "@/data/invoices";

// KPI selection drives a strict subset (bypassing time filter)
type KpiKey = "all" | "pending" | "issued" | "cancelled" | "totalValue";

const SellerInvoices = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fromOrder = location.state?.fromOrder;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [buyerFilter, setBuyerFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [period, setPeriod] = useState<PeriodValue>(defaultPeriod());
  const [kpiMode, setKpiMode] = useState<KpiKey>("all");
  const [showCreate, setShowCreate] = useState(!!fromOrder);
  const [createStep, setCreateStep] = useState<"info" | "items" | "preview">("info");
  const listRef = useRef<HTMLDivElement>(null);

  const buyers = Array.from(new Set(invoices.map(i => i.buyer)));

  // Parse "DD/MM/YYYY"
  const parseDMY = (s: string) => {
    const [d, m, y] = s.split("/").map(Number);
    return new Date(y, m - 1, d);
  };
  const inPeriod = (d: Date) => {
    if (period.type === "month") return d.getMonth() + 1 === period.month && d.getFullYear() === period.year;
    if (period.type === "quarter") return Math.floor(d.getMonth() / 3) + 1 === period.quarter && d.getFullYear() === period.year;
    return d.getFullYear() === period.year;
  };

  // KPI-mode subset (ignores period & search/status/etc.)
  const kpiSubset = useMemo(() => {
    switch (kpiMode) {
      case "pending": return invoices.filter(i => i.status === "Chờ xuất");
      case "issued": return invoices.filter(i => i.status === "Đã xuất");
      case "cancelled": return invoices.filter(i => i.status === "Hủy" || i.status === "Điều chỉnh");
      case "totalValue": return invoices.filter(i => i.status === "Đã xuất" || i.status === "Điều chỉnh");
      default: return invoices;
    }
  }, [kpiMode]);

  const filtered = useMemo(() => {
    // KPI mode: strict subset, NO time/search/status filters applied
    if (kpiMode !== "all") return kpiSubset;
    // Overview: apply all filters including period
    return invoices.filter(inv => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || inv.buyer.toLowerCase().includes(q) || inv.id.toLowerCase().includes(q) || inv.orderId.toLowerCase().includes(q) || inv.buyerTaxCode.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || inv.status === statusFilter;
      const matchBuyer = buyerFilter === "all" || inv.buyer === buyerFilter;
      const matchType = typeFilter === "all" || inv.type === typeFilter;
      const matchPeriod = inv.date ? inPeriod(parseDMY(inv.date)) : true;
      return matchSearch && matchStatus && matchBuyer && matchType && matchPeriod;
    });
  }, [kpiMode, kpiSubset, searchQuery, statusFilter, buyerFilter, typeFilter, period]);

  const issued = invoices.filter(i => i.status === "Đã xuất").length;
  const pending = invoices.filter(i => i.status === "Chờ xuất").length;
  const cancelled = invoices.filter(i => i.status === "Hủy" || i.status === "Điều chỉnh").length;
  const totalValue = invoices.filter(i => i.status === "Đã xuất" || i.status === "Điều chỉnh").reduce((s, i) => s + i.totalNumber, 0);

  const openKpi = (key: KpiKey) => {
    setKpiMode(key);
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const backToOverview = () => setKpiMode("all");

  const handleCreateClose = () => {
    setShowCreate(false);
    setCreateStep("info");
  };

  const kpis: { key: KpiKey; label: string; value: string | number; color: string; icon: typeof FileText; isMoney?: boolean }[] = [
    { key: "all", label: "Tổng hóa đơn", value: invoices.length, color: "text-foreground", icon: FileText },
    { key: "pending", label: "Chờ xuất", value: pending, color: "text-[hsl(var(--warning))]", icon: Printer },
    { key: "issued", label: "Đã xuất", value: issued, color: "text-[hsl(var(--success))]", icon: CheckCircle },
    { key: "cancelled", label: "Hủy/Điều chỉnh", value: cancelled, color: "text-[hsl(var(--destructive))]", icon: FileCode },
    { key: "totalValue", label: "Tổng giá trị hóa đơn", value: totalValue.toLocaleString("vi-VN") + " ₫", color: "text-primary", icon: Wallet, isMoney: true },
  ];

  const kpiLabel: Record<KpiKey, string> = {
    all: "Tất cả hóa đơn",
    pending: "Hóa đơn chờ xuất",
    issued: "Hóa đơn đã xuất",
    cancelled: "Hóa đơn hủy / điều chỉnh",
    totalValue: "Hóa đơn đóng góp tổng giá trị",
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-8 h-8" /> Quản lý hóa đơn GTGT
          </h1>
          <p className="text-base text-muted-foreground mt-2">Tạo, xuất và quản lý hóa đơn GTGT cho các giao dịch dịch vụ dữ liệu</p>
        </div>
        <Button className="gap-2" onClick={() => { setShowCreate(true); setCreateStep("info"); }}>
          <Plus className="w-4 h-4" /> Lập hóa đơn
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpis.map(k => (
          <Card
            key={k.label}
            className={cn(
              "cursor-pointer hover:shadow-md transition-shadow",
              kpiMode === k.key && k.key !== "all" && "ring-2 ring-primary"
            )}
            onClick={() => openKpi(k.key)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{k.label}</p>
                <k.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <p className={cn("font-bold mt-2", k.isMoney ? "text-xl" : "text-2xl", k.color)}>{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter card - only in overview mode */}
      {kpiMode === "all" ? (
        <Card ref={listRef}>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Mã ĐH, mã HĐ, MST, tên DN..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue placeholder="Trạng thái" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="Đã xuất">Đã xuất</SelectItem>
                  <SelectItem value="Chờ xuất">Chờ xuất</SelectItem>
                  <SelectItem value="Nháp">Nháp</SelectItem>
                  <SelectItem value="Hủy">Hủy</SelectItem>
                  <SelectItem value="Điều chỉnh">Điều chỉnh</SelectItem>
                </SelectContent>
              </Select>
              <Select value={buyerFilter} onValueChange={setBuyerFilter}>
                <SelectTrigger><SelectValue placeholder="Người mua" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả người mua</SelectItem>
                  {buyers.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger><SelectValue placeholder="Loại hóa đơn" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả loại</SelectItem>
                  <SelectItem value="Gói dữ liệu">Gói dữ liệu</SelectItem>
                  <SelectItem value="Khai thác API">Khai thác API</SelectItem>
                  <SelectItem value="Phân tích dữ liệu">Phân tích dữ liệu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Thời gian xuất:</span>
              <PeriodFilter value={period} onChange={setPeriod} />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card ref={listRef}>
          <CardContent className="p-4 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Badge className="text-sm bg-primary/15 text-primary hover:bg-primary/20">Đang xem: {kpiLabel[kpiMode]}</Badge>
              <span className="text-sm text-muted-foreground">({filtered.length} hóa đơn — không áp dụng bộ lọc thời gian)</span>
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={backToOverview}>
              <X className="w-4 h-4" /> Quay lại tổng quan
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã hóa đơn</TableHead>
                <TableHead>Mã đơn hàng</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Sản phẩm/Dịch vụ</TableHead>
                <TableHead className="text-right">Tổng thanh toán (sau thuế)</TableHead>
                <TableHead>Ngày xuất</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="w-[88px]">File</TableHead>
                <TableHead>Tình trạng gửi</TableHead>
                <TableHead className="text-right w-[72px]">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(inv => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-sm">{inv.id}</TableCell>
                  <TableCell className="text-sm">{inv.orderId}</TableCell>
                  <TableCell className="font-medium text-foreground text-sm">
                    <div>{inv.buyer}</div>
                    <div className="text-xs text-muted-foreground font-mono">MST: {inv.buyerTaxCode}</div>
                  </TableCell>
                  <TableCell className="text-sm max-w-[220px]">
                    <Badge variant="outline" className="text-xs mb-1">{inv.type}</Badge>
                    <div className="text-xs text-muted-foreground truncate">{inv.items[0]?.name}</div>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-right">{inv.total}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{inv.status === "Đã xuất" || inv.status === "Điều chỉnh" ? inv.date : "—"}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[inv.status])}>{inv.status}</Badge></TableCell>
                  <TableCell className="w-[88px]">
                    {inv.status === "Đã xuất" || inv.status === "Điều chỉnh" ? (
                      <div className="flex flex-col gap-1">
                        <Button variant="ghost" size="sm" className="h-6 px-2 gap-1 text-xs justify-start" onClick={() => toast.success("Đang tải PDF...")}>
                          <Download className="w-3 h-3" /> PDF
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 px-2 gap-1 text-xs justify-start" onClick={() => toast.success("Đang tải XML...")}>
                          <FileCode className="w-3 h-3" /> XML
                        </Button>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell>
                    {inv.status === "Đã xuất" || inv.status === "Điều chỉnh" ? (
                      inv.sent ? (
                        <Badge variant="outline" className="text-xs gap-1 border-[hsl(var(--success))]/30 text-[hsl(var(--success))]">
                          <MailCheck className="w-3 h-3" /> Đã gửi
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs gap-1 border-[hsl(var(--warning))]/30 text-[hsl(var(--warning))]">
                          <MailX className="w-3 h-3" /> Chưa gửi
                        </Badge>
                      )
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Xem chi tiết"
                      aria-label="Xem chi tiết hóa đơn"
                      onClick={() => navigate(`/seller/invoices/${inv.id}`)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={10} className="text-center text-sm text-muted-foreground py-8">Không tìm thấy hóa đơn phù hợp</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>



      {/* Invoice Detail Dialog */}
      <Dialog open={!!selectedInvoice} onOpenChange={open => !open && setSelectedInvoice(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedInvoice && (
            <>
              <DialogHeader><DialogTitle>Chi tiết hóa đơn {selectedInvoice.id}</DialogTitle></DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Mã đơn hàng</p><p className="font-medium text-foreground">{selectedInvoice.orderId}</p></div>
                  <div><p className="text-muted-foreground">Bên mua</p><p className="font-medium text-foreground">{selectedInvoice.buyer}</p></div>
                  <div><p className="text-muted-foreground">Mã số thuế</p><p className="font-mono font-medium text-foreground">{selectedInvoice.buyerTaxCode}</p></div>
                  <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedInvoice.status])}>{selectedInvoice.status}</Badge></div>
                  <div className="col-span-2"><p className="text-muted-foreground">Địa chỉ</p><p className="font-medium text-foreground">{selectedInvoice.buyerAddress}</p></div>
                </div>
                <Separator />
                <div>
                  <p className="font-semibold text-foreground mb-2">Chi tiết hàng hóa/dịch vụ</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Tên</TableHead>
                        <TableHead className="text-xs">ĐVT</TableHead>
                        <TableHead className="text-xs text-right">SL</TableHead>
                        <TableHead className="text-xs text-right">Đơn giá</TableHead>
                        <TableHead className="text-xs text-right">Thành tiền</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.items.map((item, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-xs">{item.name}</TableCell>
                          <TableCell className="text-xs">{item.unit}</TableCell>
                          <TableCell className="text-xs text-right">{item.qty}</TableCell>
                          <TableCell className="text-xs text-right">{item.price}</TableCell>
                          <TableCell className="text-xs text-right font-medium">{item.amount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="p-3 rounded-lg bg-muted space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Giá trước thuế</span><span className="font-medium text-foreground">{selectedInvoice.amount}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Thuế VAT (8%)</span><span className="font-medium text-foreground">{selectedInvoice.tax}</span></div>
                  <div className="flex justify-between border-t pt-1 mt-1"><span className="font-semibold text-foreground">Tổng cộng</span><span className="font-bold text-foreground">{selectedInvoice.total}</span></div>
                </div>
                {selectedInvoice.serial && <div><p className="text-muted-foreground">Ký hiệu HĐ</p><p className="font-mono font-medium text-foreground">{selectedInvoice.serial}</p></div>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Invoice Dialog - Multi-step */}
      <Dialog open={showCreate} onOpenChange={handleCreateClose}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              {fromOrder ? "Xuất hóa đơn từ đơn hàng" : "Lập hóa đơn mới"}
            </DialogTitle>
          </DialogHeader>

          {/* Steps indicator */}
          <div className="flex items-center gap-2 mb-4">
            {[
              { key: "info", label: "1. Thông tin bên mua" },
              { key: "items", label: "2. Hàng hóa / Dịch vụ" },
              { key: "preview", label: "3. Xem trước & Xuất" },
            ].map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                  createStep === s.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {createStep === s.key || ["items", "preview"].indexOf(createStep) > ["info", "items", "preview"].indexOf(s.key) 
                    ? <CheckCircle className="w-3.5 h-3.5" /> : null}
                  {s.label}
                </div>
                {i < 2 && <div className="w-6 h-px bg-border" />}
              </div>
            ))}
          </div>

          {createStep === "info" && (
            <div className="space-y-4">
              {fromOrder && (
                <div className="p-3 rounded-lg bg-info/10 border border-info/20 text-sm">
                  <p className="font-medium text-foreground">Từ đơn hàng: <span className="font-mono text-[hsl(var(--info))]">{fromOrder.id}</span></p>
                  <p className="text-muted-foreground mt-1">{fromOrder.product} • {fromOrder.amount}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tên bên mua *</Label>
                  <Input className="mt-1" placeholder="Tên tổ chức / cá nhân" defaultValue={fromOrder?.buyer || ""} />
                </div>
                <div>
                  <Label>Mã số thuế *</Label>
                  <Input className="mt-1" placeholder="VD: 0123456789" />
                </div>
              </div>
              <div>
                <Label>Địa chỉ *</Label>
                <Input className="mt-1" placeholder="Địa chỉ đầy đủ" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Email nhận hóa đơn</Label>
                  <Input className="mt-1" placeholder="email@company.com" />
                </div>
                <div>
                  <Label>Hình thức thanh toán</Label>
                  <Select>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ck">Chuyển khoản</SelectItem>
                      <SelectItem value="vi">Ví điện tử</SelectItem>
                      <SelectItem value="tm">Tiền mặt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {createStep === "items" && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border space-y-3">
                <p className="text-sm font-semibold text-foreground">Hàng hóa / Dịch vụ #1</p>
                <div>
                  <Label>Tên hàng hóa / dịch vụ *</Label>
                  <Input className="mt-1" placeholder="VD: Dataset tín dụng ngân hàng Q1/2026" defaultValue={fromOrder?.product || ""} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label>Đơn vị tính</Label>
                    <Select>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="goi">Gói</SelectItem>
                        <SelectItem value="thang">Tháng</SelectItem>
                        <SelectItem value="luot">Lượt gọi</SelectItem>
                        <SelectItem value="duan">Dự án</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Số lượng</Label>
                    <Input className="mt-1" type="number" defaultValue={1} />
                  </div>
                  <div>
                    <Label>Đơn giá (VNĐ)</Label>
                    <Input className="mt-1" placeholder="0" />
                  </div>
                </div>
              </div>
              <Button variant="outline" className="w-full gap-2">
                <Plus className="w-4 h-4" /> Thêm dòng hàng hóa
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Thuế suất VAT</Label>
                  <Select defaultValue="8">
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0%</SelectItem>
                      <SelectItem value="5">5%</SelectItem>
                      <SelectItem value="8">8%</SelectItem>
                      <SelectItem value="10">10%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Ghi chú hóa đơn</Label>
                  <Textarea className="mt-1" placeholder="Ghi chú thêm (tùy chọn)" rows={2} />
                </div>
              </div>
            </div>
          )}

          {createStep === "preview" && (
            <div className="space-y-4">
              <div className="border rounded-lg p-4 space-y-3">
                <div className="text-center border-b pb-3">
                  <p className="text-lg font-bold text-foreground">HÓA ĐƠN GIÁ TRỊ GIA TĂNG</p>
                  <p className="text-xs text-muted-foreground">(Bản xem trước)</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Bên bán</p>
                    <p className="font-medium text-foreground">CTCP Dữ liệu Tài chính Việt</p>
                    <p className="text-xs text-muted-foreground">MST: 0100000000</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Bên mua</p>
                    <p className="font-medium text-foreground">{fromOrder?.buyer || "—"}</p>
                  </div>
                </div>
                <Separator />
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">STT</TableHead>
                      <TableHead className="text-xs">Tên hàng hóa/dịch vụ</TableHead>
                      <TableHead className="text-xs text-right">Thành tiền</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="text-xs">1</TableCell>
                      <TableCell className="text-xs">{fromOrder?.product || "Sản phẩm dữ liệu"}</TableCell>
                      <TableCell className="text-xs text-right font-medium">{fromOrder?.amount || "—"}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div className="p-3 rounded-lg bg-muted space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Cộng tiền hàng</span><span className="font-medium text-foreground">{fromOrder?.amount || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Thuế VAT (8%)</span><span className="font-medium text-foreground">—</span></div>
                  <Separator />
                  <div className="flex justify-between"><span className="font-semibold text-foreground">Tổng thanh toán</span><span className="font-bold text-foreground">{fromOrder?.amount || "—"}</span></div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            {createStep !== "info" && (
              <Button variant="outline" onClick={() => setCreateStep(createStep === "preview" ? "items" : "info")}>Quay lại</Button>
            )}
            {createStep === "info" && (
              <Button onClick={() => setCreateStep("items")}>Tiếp tục</Button>
            )}
            {createStep === "items" && (
              <Button onClick={() => setCreateStep("preview")}>Xem trước</Button>
            )}
            {createStep === "preview" && (
              <>
                <Button variant="secondary" onClick={() => { handleCreateClose(); toast.success("Đã lưu nháp hóa đơn"); }}>Lưu nháp</Button>
                <Button onClick={() => { handleCreateClose(); toast.success("Đã phát hành hóa đơn thành công"); }} className="gap-2">
                  <Send className="w-4 h-4" /> Phát hành hóa đơn
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerInvoices;
