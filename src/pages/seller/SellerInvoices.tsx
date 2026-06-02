import { useState, useRef, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PeriodFilter, defaultPeriod, type PeriodValue } from "@/components/PeriodFilter";
import { Search, Eye, Download, FileText, Printer, Plus, CheckCircle, Send, FileCode, MailCheck, MailX, Wallet, X, ScanLine, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { invoices, sellerInfo, statusConfig, type Invoice, type InvoiceStatus } from "@/data/invoices";

// Buyers in the seller's CRM (lookup by MST)
type BuyerRecord = { taxCode: string; name: string; address: string; email: string; rep: string };
const buyerDirectory: BuyerRecord[] = [
  { taxCode: "0123456789", name: "CTCP Phân tích DL Việt", address: "123 Nguyễn Huệ, Q.1, TP.HCM", email: "ketoan@dlviet.vn", rep: "Nguyễn Văn An" },
  { taxCode: "0301234567", name: "Ngân hàng ACB", address: "442 Nguyễn Thị Minh Khai, Q.3, TP.HCM", email: "invoice@acb.com.vn", rep: "Lê Thị Hồng" },
  { taxCode: "0102345678", name: "FPT Data Services", address: "FPT Tower, Cầu Giấy, Hà Nội", email: "finance@fpt.com.vn", rep: "Phạm Minh Đức" },
  { taxCode: "0100233583", name: "VPBank", address: "89 Láng Hạ, Đống Đa, Hà Nội", email: "invoice@vpbank.com.vn", rep: "Vũ Hoàng Nam" },
  { taxCode: "0312345678", name: "Shopee Data Team", address: "Tòa nhà Etown, Q.Tân Bình, TP.HCM", email: "data@shopee.vn", rep: "Hoàng Văn Bình" },
];

// Paid orders awaiting invoice — selectable in step 2
type PaidOrder = {
  id: string; buyerTaxCode: string; type: Invoice["type"]; paidAt: string;
  items: { name: string; unit: string; qty: number; unitPrice: number; suggestedVat: number }[];
};
const paidOrdersByBuyer: PaidOrder[] = [
  { id: "ĐH-2026-021", buyerTaxCode: "0123456789", type: "Gói dữ liệu", paidAt: "12/05/2026", items: [{ name: "Dataset tín dụng SME Q2/2026", unit: "Gói", qty: 1, unitPrice: 52000000, suggestedVat: 8 }] },
  { id: "ĐH-2026-024", buyerTaxCode: "0123456789", type: "Khai thác API", paidAt: "20/05/2026", items: [{ name: "API tra cứu lịch sử tín dụng (6 tháng)", unit: "Gói", qty: 1, unitPrice: 36000000, suggestedVat: 8 }] },
  { id: "ĐH-2026-030", buyerTaxCode: "0301234567", type: "Phân tích dữ liệu", paidAt: "18/05/2026", items: [{ name: "Phân tích danh mục cho vay tiêu dùng", unit: "Dự án", qty: 1, unitPrice: 88000000, suggestedVat: 10 }] },
  { id: "ĐH-2026-033", buyerTaxCode: "0102345678", type: "Gói dữ liệu", paidAt: "22/05/2026", items: [{ name: "Dataset bất động sản miền Bắc", unit: "Gói", qty: 1, unitPrice: 42000000, suggestedVat: 8 }] },
  { id: "ĐH-2026-040", buyerTaxCode: "0100233583", type: "Khai thác API", paidAt: "25/05/2026", items: [{ name: "API thẩm định khách hàng vay (12 tháng)", unit: "Gói", qty: 1, unitPrice: 145000000, suggestedVat: 8 }] },
  { id: "ĐH-2026-041", buyerTaxCode: "0312345678", type: "Gói dữ liệu", paidAt: "28/05/2026", items: [{ name: "Dataset hành vi mua sắm Q1/2026", unit: "Gói", qty: 1, unitPrice: 31000000, suggestedVat: 8 }] },
];
const formatVND = (n: number) => n.toLocaleString("vi-VN") + " ₫";

// KPI selection drives a strict subset (bypassing time filter)
type KpiKey = "all" | "total" | "pending" | "issued" | "cancelled" | "totalValue";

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
  const [createStep, setCreateStep] = useState<"buyer" | "orders" | "preview">("buyer");

  // Step 1 — buyer / MST
  const [taxCode, setTaxCode] = useState<string>(fromOrder?.buyerTaxCode || "");
  const [buyerInfo, setBuyerInfo] = useState<BuyerRecord | null>(null);
  const [invoiceEmail, setInvoiceEmail] = useState<string>("");
  const [taxPopoverOpen, setTaxPopoverOpen] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Step 2 — orders & VAT
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [vatByOrder, setVatByOrder] = useState<Record<string, number>>({});

  const pickBuyer = (b: BuyerRecord) => {
    setTaxCode(b.taxCode);
    setBuyerInfo(b);
    setInvoiceEmail(b.email);
    setSelectedOrderIds([]);
    setVatByOrder({});
    setTaxPopoverOpen(false);
  };
  const lookupTaxCode = (code: string) => {
    setTaxCode(code);
    const found = buyerDirectory.find(b => b.taxCode === code.trim());
    if (found) { setBuyerInfo(found); setInvoiceEmail(found.email); }
    else { setBuyerInfo(null); setInvoiceEmail(""); }
    setSelectedOrderIds([]); setVatByOrder({});
  };
  const runOcr = () => {
    setOcrLoading(true);
    setTimeout(() => {
      const demo = buyerDirectory[0];
      pickBuyer(demo);
      setOcrLoading(false);
      toast.success(`OCR đã nhận diện MST ${demo.taxCode}`);
    }, 900);
  };

  const buyerOrders = useMemo(
    () => buyerInfo ? paidOrdersByBuyer.filter(o => o.buyerTaxCode === buyerInfo.taxCode) : [],
    [buyerInfo]
  );
  const selectedOrders = useMemo(
    () => buyerOrders.filter(o => selectedOrderIds.includes(o.id)),
    [buyerOrders, selectedOrderIds]
  );
  const previewRows = useMemo(() => {
    return selectedOrders.flatMap(o => {
      const vat = vatByOrder[o.id] ?? o.items[0]?.suggestedVat ?? 8;
      return o.items.map(it => {
        const amount = it.qty * it.unitPrice;
        return { orderId: o.id, name: it.name, unit: it.unit, qty: it.qty, unitPrice: it.unitPrice, vat, amount, taxAmount: Math.round(amount * vat / 100) };
      });
    });
  }, [selectedOrders, vatByOrder]);
  const previewSubtotal = previewRows.reduce((s, r) => s + r.amount, 0);
  const previewTax = previewRows.reduce((s, r) => s + r.taxAmount, 0);
  const previewTotal = previewSubtotal + previewTax;

  const listRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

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
      case "total": return invoices;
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
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const issued = invoices.filter(i => i.status === "Đã xuất").length;
  const pending = invoices.filter(i => i.status === "Chờ xuất").length;
  const cancelled = invoices.filter(i => i.status === "Hủy" || i.status === "Điều chỉnh").length;
  const totalValue = invoices.filter(i => i.status === "Đã xuất" || i.status === "Điều chỉnh").reduce((s, i) => s + i.totalNumber, 0);

  const openKpi = (key: KpiKey) => {
    setKpiMode(key);
    setTimeout(() => {
      const target = key === "all" ? tableRef.current : listRef.current;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };
  const backToOverview = () => setKpiMode("all");

  const resetCreate = () => {
    setCreateStep("buyer");
    setTaxCode(""); setBuyerInfo(null); setInvoiceEmail("");
    setSelectedOrderIds([]); setVatByOrder({});
  };
  const handleCreateClose = () => {
    setShowCreate(false);
    resetCreate();
  };

  const kpis: { key: KpiKey; label: string; value: string | number; color: string; icon: typeof FileText; isMoney?: boolean }[] = [
    { key: "total", label: "Tổng hóa đơn", value: invoices.length, color: "text-foreground", icon: FileText },
    { key: "pending", label: "Chờ xuất", value: pending, color: "text-[hsl(var(--warning))]", icon: Printer },
    { key: "issued", label: "Đã xuất", value: issued, color: "text-[hsl(var(--success))]", icon: CheckCircle },
    { key: "cancelled", label: "Hủy/Điều chỉnh", value: cancelled, color: "text-[hsl(var(--destructive))]", icon: FileCode },
    { key: "totalValue", label: "Tổng giá trị hóa đơn", value: totalValue.toLocaleString("vi-VN") + " ₫", color: "text-primary", icon: Wallet, isMoney: true },
  ];

  const kpiLabel: Record<KpiKey, string> = {
    all: "Tất cả hóa đơn",
    total: "Tất cả hóa đơn",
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
        <Button className="gap-2" onClick={() => { resetCreate(); setShowCreate(true); }}>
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
                <SelectTrigger><SelectValue placeholder="Khách hàng" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả khách hàng</SelectItem>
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

      <Card ref={tableRef}>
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
              {paged.map(inv => (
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
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>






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
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {[
              { key: "buyer", label: "1. Xác thực MST" },
              { key: "orders", label: "2. Chọn đơn hàng & VAT" },
              { key: "preview", label: "3. Hóa đơn GTGT" },
            ].map((s, i) => {
              const order = ["buyer", "orders", "preview"];
              const reached = order.indexOf(createStep) >= order.indexOf(s.key);
              return (
                <div key={s.key} className="flex items-center gap-2">
                  <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    createStep === s.key ? "bg-primary text-primary-foreground" : reached ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                  )}>
                    {reached && createStep !== s.key ? <CheckCircle className="w-3.5 h-3.5" /> : null}
                    {s.label}
                  </div>
                  {i < 2 && <div className="w-6 h-px bg-border" />}
                </div>
              );
            })}
          </div>

          {/* STEP 1 — Buyer / Tax Code lookup with OCR */}
          {createStep === "buyer" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-base font-semibold text-foreground">Xác thực thông tin Mã số thuế</p>
                  <p className="text-xs text-muted-foreground">Tra cứu MST đã cập nhật từ thông tin Khách hàng trên hệ thống hoặc nhập trực tiếp.</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2" onClick={runOcr} disabled={ocrLoading}>
                  {ocrLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
                  Sử dụng OCR
                </Button>
              </div>

              <div>
                <Label>Mã số thuế khách hàng *</Label>
                <div className="flex gap-2 mt-1">
                  <Popover open={taxPopoverOpen} onOpenChange={setTaxPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" role="combobox" className="flex-1 justify-between font-normal">
                        {taxCode ? (
                          <span className="font-mono text-foreground">{taxCode}{buyerInfo ? ` — ${buyerInfo.name}` : ""}</span>
                        ) : (
                          <span className="text-muted-foreground">Tra cứu hoặc nhập MST...</span>
                        )}
                        <ChevronsUpDown className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[480px] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Nhập MST hoặc tên doanh nghiệp..." onValueChange={(v) => { if (/^\d{6,}$/.test(v)) lookupTaxCode(v); }} />
                        <CommandList>
                          <CommandEmpty>Không tìm thấy khách hàng phù hợp</CommandEmpty>
                          <CommandGroup heading="Khách hàng đã cập nhật">
                            {buyerDirectory.map(b => (
                              <CommandItem key={b.taxCode} value={`${b.taxCode} ${b.name}`} onSelect={() => pickBuyer(b)}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{b.name}</span>
                                  <span className="text-xs text-muted-foreground font-mono">MST: {b.taxCode}</span>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {buyerInfo ? (
                <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[hsl(var(--success))]" />
                    <span className="text-sm font-medium text-foreground">Thông tin Khách hàng đã xác thực</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Tên khách hàng</Label>
                      <Input className="mt-1" value={buyerInfo.name} readOnly />
                    </div>
                    <div>
                      <Label>Người đại diện</Label>
                      <Input className="mt-1" value={buyerInfo.rep} readOnly />
                    </div>
                  </div>
                  <div>
                    <Label>Địa chỉ</Label>
                    <Input className="mt-1" value={buyerInfo.address} readOnly />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Email nhận hóa đơn *</Label>
                      <Input className="mt-1" value={invoiceEmail} onChange={e => setInvoiceEmail(e.target.value)} placeholder="email@company.com" />
                      <p className="text-xs text-muted-foreground mt-1">Gợi ý từ thông tin Khách hàng, có thể chỉnh sửa.</p>
                    </div>
                    <div>
                      <Label>Hình thức thanh toán</Label>
                      <Select defaultValue="ck">
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ck">Chuyển khoản</SelectItem>
                          <SelectItem value="vi">Ví điện tử</SelectItem>
                          <SelectItem value="tm">Tiền mặt</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Chọn MST từ danh sách hoặc dùng OCR để hệ thống tự động điền thông tin khách hàng.
                </p>
              )}
            </div>
          )}

          {/* STEP 2 — Select paid, uninvoiced orders + VAT */}
          {createStep === "orders" && buyerInfo && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm">
                <p className="text-foreground">Khách hàng: <span className="font-medium">{buyerInfo.name}</span> • <span className="font-mono">MST {buyerInfo.taxCode}</span></p>
                <p className="text-xs text-muted-foreground mt-1">Hiển thị các đơn hàng đã hoàn thành thanh toán và chưa xuất hóa đơn.</p>
              </div>

              {buyerOrders.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground border border-dashed rounded-lg">
                  Khách hàng này chưa có đơn hàng nào chờ xuất hóa đơn.
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px]"></TableHead>
                        <TableHead>Mã đơn hàng</TableHead>
                        <TableHead>Loại</TableHead>
                        <TableHead>Sản phẩm / Dịch vụ</TableHead>
                        <TableHead>Ngày thanh toán</TableHead>
                        <TableHead className="text-right">Giá trị</TableHead>
                        <TableHead className="w-[140px]">Thuế suất VAT</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {buyerOrders.map(o => {
                        const checked = selectedOrderIds.includes(o.id);
                        const vat = vatByOrder[o.id] ?? o.items[0]?.suggestedVat ?? 8;
                        const subtotal = o.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
                        return (
                          <TableRow key={o.id} className={cn(checked && "bg-primary/5")}>
                            <TableCell>
                              <Checkbox checked={checked} onCheckedChange={(v) => {
                                setSelectedOrderIds(prev => v ? [...prev, o.id] : prev.filter(id => id !== o.id));
                                if (v && vatByOrder[o.id] === undefined) {
                                  setVatByOrder(prev => ({ ...prev, [o.id]: o.items[0]?.suggestedVat ?? 8 }));
                                }
                              }} />
                            </TableCell>
                            <TableCell className="font-mono text-sm">{o.id}</TableCell>
                            <TableCell><Badge variant="outline" className="text-xs">{o.type}</Badge></TableCell>
                            <TableCell className="text-sm">{o.items[0]?.name}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{o.paidAt}</TableCell>
                            <TableCell className="text-right text-sm font-semibold">{formatVND(subtotal)}</TableCell>
                            <TableCell>
                              <Select value={String(vat)} onValueChange={(v) => setVatByOrder(prev => ({ ...prev, [o.id]: Number(v) }))} disabled={!checked}>
                                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="0">0%</SelectItem>
                                  <SelectItem value="5">5%</SelectItem>
                                  <SelectItem value="8">8% (gợi ý)</SelectItem>
                                  <SelectItem value="10">10%</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}

              {selectedOrders.length > 0 && (
                <div className="p-3 rounded-lg bg-muted/50 text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Đã chọn <strong className="text-foreground">{selectedOrders.length}</strong> đơn hàng</span>
                  <span className="text-foreground">Tổng tạm tính: <strong>{formatVND(previewSubtotal)}</strong> • VAT: <strong>{formatVND(previewTax)}</strong> • Tổng: <strong className="text-primary">{formatVND(previewTotal)}</strong></span>
                </div>
              )}

              <div>
                <Label>Ghi chú hóa đơn</Label>
                <Textarea className="mt-1" placeholder="Ghi chú thêm (tùy chọn)" rows={2} />
              </div>
            </div>
          )}

          {/* STEP 3 — VAT Invoice preview (standard form) */}
          {createStep === "preview" && buyerInfo && (
            <div className="space-y-4">
              <div className="border rounded-lg p-5 space-y-4 bg-card">
                <div className="text-center border-b pb-3">
                  <p className="text-lg font-bold text-foreground">HÓA ĐƠN GIÁ TRỊ GIA TĂNG</p>
                  <p className="text-xs text-muted-foreground">Ký hiệu: <span className="font-mono">1C26TVN</span> • Số: <span className="font-mono">(tự động cấp)</span></p>
                  <p className="text-xs text-muted-foreground">Ngày {new Date().toLocaleDateString("vi-VN")}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Bên bán</p>
                    <p className="font-medium text-foreground">{sellerInfo.name}</p>
                    <p className="text-xs text-muted-foreground">MST: <span className="font-mono">{sellerInfo.taxCode}</span></p>
                    <p className="text-xs text-muted-foreground">{sellerInfo.address}</p>
                    <p className="text-xs text-muted-foreground">TK: {sellerInfo.bank}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Khách hàng</p>
                    <p className="font-medium text-foreground">{buyerInfo.name}</p>
                    <p className="text-xs text-muted-foreground">MST: <span className="font-mono">{buyerInfo.taxCode}</span></p>
                    <p className="text-xs text-muted-foreground">{buyerInfo.address}</p>
                    <p className="text-xs text-muted-foreground">Email: {invoiceEmail || "—"}</p>
                  </div>
                </div>

                <Separator />

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs w-[40px]">STT</TableHead>
                      <TableHead className="text-xs">Tên hàng hóa / dịch vụ</TableHead>
                      <TableHead className="text-xs">ĐVT</TableHead>
                      <TableHead className="text-xs text-right">SL</TableHead>
                      <TableHead className="text-xs text-right">Đơn giá</TableHead>
                      <TableHead className="text-xs text-right">VAT</TableHead>
                      <TableHead className="text-xs text-right">Thành tiền</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-xs text-center text-muted-foreground py-4">Chưa chọn đơn hàng</TableCell></TableRow>
                    ) : previewRows.map((r, idx) => (
                      <TableRow key={`${r.orderId}-${idx}`}>
                        <TableCell className="text-xs">{idx + 1}</TableCell>
                        <TableCell className="text-xs">
                          <div>{r.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{r.orderId}</div>
                        </TableCell>
                        <TableCell className="text-xs">{r.unit}</TableCell>
                        <TableCell className="text-xs text-right">{r.qty}</TableCell>
                        <TableCell className="text-xs text-right">{formatVND(r.unitPrice)}</TableCell>
                        <TableCell className="text-xs text-right">{r.vat}%</TableCell>
                        <TableCell className="text-xs text-right font-medium">{formatVND(r.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="p-3 rounded-lg bg-muted space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Cộng tiền hàng</span><span className="font-medium text-foreground">{formatVND(previewSubtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Tiền thuế GTGT</span><span className="font-medium text-foreground">{formatVND(previewTax)}</span></div>
                  <Separator />
                  <div className="flex justify-between"><span className="font-semibold text-foreground">Tổng tiền thanh toán</span><span className="font-bold text-primary">{formatVND(previewTotal)}</span></div>
                </div>

                <p className="text-xs text-muted-foreground italic">Người mua hàng và Người bán hàng ký số theo quy định.</p>
              </div>
            </div>
          )}

          <DialogFooter>
            {createStep !== "buyer" && (
              <Button variant="outline" onClick={() => setCreateStep(createStep === "preview" ? "orders" : "buyer")}>Quay lại</Button>
            )}
            {createStep === "buyer" && (
              <Button onClick={() => setCreateStep("orders")} disabled={!buyerInfo || !invoiceEmail}>Tiếp tục</Button>
            )}
            {createStep === "orders" && (
              <Button onClick={() => setCreateStep("preview")} disabled={selectedOrders.length === 0}>Xem trước hóa đơn</Button>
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
