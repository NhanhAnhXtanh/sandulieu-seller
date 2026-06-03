import { useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import { PeriodFilter, defaultPeriod, type PeriodValue } from "@/components/PeriodFilter";
import { toast } from "@/hooks/use-toast";
import {
  Upload, Download, Receipt, FileText, Search, Eye, CreditCard, QrCode,
  Wallet, Clock, Loader2, Snowflake, FileSpreadsheet, RotateCcw, XCircle,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from "recharts";

// ---------- Mock data ----------
const transactions = [
  { id: "GD24060001", order: "DH24060015", note: "Thanh toán đơn hàng - Sandbox Doanh nghiệp", method: "Chuyển khoản ngân hàng", amount: 22000000, status: "Đã thanh toán", date: "20/06/2024 10:15" },
  { id: "GD24060002", order: "DH24060016", note: "Thanh toán đơn hàng - API Dân cư", method: "Ví nội sàn", amount: 55000000, status: "Chờ thanh toán", date: "20/06/2024 11:20" },
  { id: "GD24060003", order: "DH24060017", note: "Thanh toán đơn hàng - Dữ liệu Đất đai", method: "Chuyển khoản ngân hàng", amount: 15000000, status: "Đang xử lý", date: "21/06/2024 14:05" },
  { id: "GD24060004", order: "RUT24060002", note: "Rút tiền về tài khoản ngân hàng", method: "Chuyển khoản ngân hàng", amount: -50000000, status: "Đã thanh toán", date: "22/06/2024 09:30" },
  { id: "GD24060005", order: "DH24060018", note: "Thanh toán đơn hàng - API Hộ tịch", method: "Thanh toán qua cổng", amount: 22000000, status: "Chờ thanh toán", date: "22/06/2024 10:45" },
  { id: "GD24060006", order: "DH24060019", note: "Thanh toán đơn hàng - Combo Tài chính", method: "Ví nội sàn", amount: 48000000, status: "Đã thanh toán", date: "23/06/2024 08:15" },
  { id: "GD24060007", order: "DH24060020", note: "Thanh toán đơn hàng - Dữ liệu BĐS", method: "Chuyển khoản ngân hàng", amount: 36000000, status: "Tạm giữ", date: "23/06/2024 13:50" },
  { id: "GD24060008", order: "DH24060021", note: "Thanh toán đơn hàng - API Y tế", method: "Khác", amount: 18000000, status: "Đang xử lý", date: "24/06/2024 09:10" },
  { id: "GD24060009", order: "DH24060022", note: "Thanh toán đơn hàng - Dataset GTVT", method: "Chuyển khoản ngân hàng", amount: 28000000, status: "Đã thanh toán", date: "24/06/2024 15:30" },
  { id: "GD24060010", order: "DH24060023", note: "Thanh toán đơn hàng - API Giáo dục", method: "Ví nội sàn", amount: 12000000, status: "Tạm giữ", date: "25/06/2024 10:05" },
  { id: "GD24060011", order: "DH24060024", note: "Thanh toán đơn hàng - Dữ liệu Du lịch", method: "Thanh toán qua cổng", amount: 31000000, status: "Chờ thanh toán", date: "25/06/2024 14:20" },
  { id: "GD24060012", order: "DH24060025", note: "Thanh toán đơn hàng - Combo Bán lẻ", method: "Chuyển khoản ngân hàng", amount: 64000000, status: "Đã thanh toán", date: "26/06/2024 09:45" },
  { id: "GD24060013", order: "DH24060026", note: "Hoàn tiền theo SLA - API Hộ tịch", method: "Chuyển khoản ngân hàng", amount: 8000000,  status: "Hoàn tiền",   date: "26/06/2024 11:10" },
  { id: "GD24060014", order: "DH24060027", note: "Hoàn tiền một phần theo tranh chấp - Dataset GTVT", method: "Ví nội sàn", amount: 5000000, status: "Hoàn tiền", date: "27/06/2024 09:00" },
  { id: "GD24060015", order: "DH24060028", note: "Giao dịch quá hạn thanh toán - API Dân cư", method: "Thanh toán qua cổng", amount: 14000000, status: "Đã hủy", date: "27/06/2024 15:25" },
  { id: "GD24060016", order: "DH24060029", note: "Buyer huỷ đơn hàng - Dữ liệu BĐS", method: "Chuyển khoản ngân hàng", amount: 9000000, status: "Đã hủy", date: "28/06/2024 10:40" },
];

const formatVnd = (v: number) => `${v.toLocaleString("vi-VN")}đ`;
const formatSignedVnd = (v: number) => `${v < 0 ? "-" : ""}${Math.abs(v).toLocaleString("vi-VN")}đ`;

// Parse "DD/MM/YYYY HH:mm" or "DD/MM/YYYY"
const parseTxDate = (s: string) => {
  const [datePart] = s.split(" ");
  const [d, m, y] = datePart.split("/").map(Number);
  return new Date(y, m - 1, d);
};

type StatusKey = "Đã thanh toán" | "Chờ thanh toán" | "Đang xử lý" | "Tạm giữ" | "Hoàn tiền" | "Đã hủy";
type KpiKey = "available" | "pending" | "processing" | "hold" | "refund" | "cancelled";

const kpiStatusMap: Record<KpiKey, StatusKey> = {
  available: "Đã thanh toán",
  pending:   "Chờ thanh toán",
  processing:"Đang xử lý",
  hold:      "Tạm giữ",
  refund:    "Hoàn tiền",
  cancelled: "Đã hủy",
};

// Status pill / chart colors
const statusColor: Record<StatusKey, string> = {
  "Đã thanh toán":  "hsl(var(--success))",
  "Chờ thanh toán": "hsl(var(--warning))",
  "Đang xử lý":     "hsl(var(--info))",
  "Tạm giữ":        "hsl(var(--primary))",
  "Hoàn tiền":      "hsl(217 91% 60%)",
  "Đã hủy":         "hsl(var(--destructive))",
};
const methodPalette = ["hsl(var(--info))", "hsl(var(--success))", "hsl(var(--primary))", "hsl(var(--warning))"];

const statusPill = (s: string) => {
  switch (s) {
    case "Đã thanh toán":  return "border-success/40 bg-success/10 text-success";
    case "Chờ thanh toán": return "border-warning/40 bg-warning/10 text-warning";
    case "Đang xử lý":     return "border-info/40 bg-info/10 text-info";
    case "Tạm giữ":        return "border-primary/40 bg-primary/10 text-primary";
    case "Hoàn tiền":      return "border-blue-400/40 bg-blue-50 text-blue-600";
    case "Đã hủy":         return "border-destructive/40 bg-destructive/10 text-destructive";
    default:               return "";
  }
};
const methodPill = (m: string) => {
  switch (m) {
    case "Chuyển khoản ngân hàng": return "border-info/40 bg-info/10 text-info";
    case "Ví nội sàn":              return "border-success/40 bg-success/10 text-success";
    case "Thanh toán qua cổng":     return "border-primary/40 bg-primary/10 text-primary";
    default:                        return "border-warning/40 bg-warning/10 text-warning";
  }
};

const SellerWallet = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const tableRef = useRef<HTMLDivElement | null>(null);

  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [depositMethod, setDepositMethod] = useState("");
  const [selectedTx, setSelectedTx] = useState<typeof transactions[0] | null>(null);

  // Demo data lives in 06/2024 — initialise the picker accordingly so the filter
  // visibly drives all dashboards (KPI, charts) and the transaction history table.
  const [period, setPeriod] = useState<PeriodValue>({ type: "month", month: 6, quarter: 2, year: 2024 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Period filter applies to dashboards (KPI, charts) + transaction history
  const inPeriod = (d: Date) => {
    if (period.type === "month")   return d.getMonth() + 1 === period.month && d.getFullYear() === period.year;
    if (period.type === "quarter") return Math.floor(d.getMonth() / 3) + 1 === period.quarter && d.getFullYear() === period.year;
    return d.getFullYear() === period.year;
  };
  const periodScoped = useMemo(
    () => transactions.filter(t => inPeriod(parseTxDate(t.date))),
    [period]
  );

  // ---- Derived aggregates from period-scoped transactions ----
  // Both donut charts must share the same total — just sliced differently
  // (by money status vs by payment method). We base them on the absolute amount
  // of every transaction in the scoped period.
  const sumAbs = (predicate: (t: typeof transactions[0]) => boolean) =>
    periodScoped.filter(predicate).reduce((s, t) => s + Math.abs(t.amount), 0);
  const countByStatus = (s: string) => periodScoped.filter(t => t.status === s).length;

  const paidIncome     = periodScoped.filter(t => t.status === "Đã thanh toán" && t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const withdrawTotal  = periodScoped.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const availableValue = Math.max(0, paidIncome - withdrawTotal);

  const paidValue      = sumAbs(t => t.status === "Đã thanh toán");
  const pendingValue   = sumAbs(t => t.status === "Chờ thanh toán");
  const processValue   = sumAbs(t => t.status === "Đang xử lý");
  const holdValue      = sumAbs(t => t.status === "Tạm giữ");
  const refundValue    = sumAbs(t => t.status === "Hoàn tiền");
  const cancelledValue = sumAbs(t => t.status === "Đã hủy");

  const walletTotal = paidValue + pendingValue + processValue + holdValue + refundValue + cancelledValue;
  const pct = (v: number) => walletTotal === 0 ? 0 : +((v / walletTotal) * 100).toFixed(1);

  const kpis: { key: KpiKey; label: string; value: number; sub: string; icon: any; tone: string; ring: string }[] = [
    { key: "available", label: "Số dư khả dụng",   value: availableValue,  sub: "Có thể rút",                                          icon: Wallet,    tone: "text-success",     ring: "border-success/40 bg-success/5" },
    { key: "pending",   label: "Chờ thanh toán",   value: pendingValue,    sub: `${countByStatus("Chờ thanh toán")} đơn hàng`,         icon: Clock,     tone: "text-warning",     ring: "border-warning/40 bg-warning/5" },
    { key: "processing",label: "Đang xử lý",       value: processValue,    sub: `${countByStatus("Đang xử lý")} giao dịch`,            icon: Loader2,   tone: "text-info",        ring: "border-info/40 bg-info/5" },
    { key: "hold",      label: "Tạm giữ",          value: holdValue,       sub: `${countByStatus("Tạm giữ")} giao dịch`,               icon: Snowflake, tone: "text-primary",     ring: "border-primary/40 bg-primary/5" },
    { key: "refund",    label: "Hoàn tiền",        value: refundValue,     sub: `${countByStatus("Hoàn tiền")} giao dịch`,             icon: RotateCcw, tone: "text-blue-600",    ring: "border-blue-400/40 bg-blue-50/60" },
    { key: "cancelled", label: "Đã hủy",           value: cancelledValue,  sub: `${countByStatus("Đã hủy")} giao dịch`,                icon: XCircle,   tone: "text-destructive", ring: "border-destructive/40 bg-destructive/5" },
  ];

  const statusDist = [
    { name: "Đã thanh toán",  value: paidValue,      pct: pct(paidValue),      color: statusColor["Đã thanh toán"] },
    { name: "Chờ thanh toán", value: pendingValue,   pct: pct(pendingValue),   color: statusColor["Chờ thanh toán"] },
    { name: "Đang xử lý",     value: processValue,   pct: pct(processValue),   color: statusColor["Đang xử lý"] },
    { name: "Tạm giữ",        value: holdValue,      pct: pct(holdValue),      color: statusColor["Tạm giữ"] },
    { name: "Hoàn tiền",      value: refundValue,    pct: pct(refundValue),    color: statusColor["Hoàn tiền"] },
    { name: "Đã hủy",         value: cancelledValue, pct: pct(cancelledValue), color: statusColor["Đã hủy"] },
  ];

  const methodAgg = (m: string) => sumAbs(t => t.method === m);
  const methodTotal = walletTotal; // same rows, just grouped differently → totals match
  const mPct = (v: number) => methodTotal === 0 ? 0 : +((v / methodTotal) * 100).toFixed(1);
  const methodDist = (["Chuyển khoản ngân hàng", "Ví nội sàn", "Thanh toán qua cổng", "Khác"] as const).map((m, i) => ({
    name: m, value: methodAgg(m), pct: mPct(methodAgg(m)), color: methodPalette[i],
  }));

  // ---- Transaction history (period + filters) ----
  const filtered = useMemo(() => {
    return periodScoped.filter(t => {
      if (search && !`${t.id} ${t.order} ${t.note}`.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (dateFilter) {
        const [yy, mm, dd] = dateFilter.split("-").map(Number);
        const d = parseTxDate(t.date);
        if (d.getFullYear() !== yy || d.getMonth() + 1 !== mm || d.getDate() !== dd) return false;
      }
      return true;
    });
  }, [periodScoped, search, statusFilter, dateFilter]);

  const pg = usePagination(filtered);

  const scrollToTable = (key?: KpiKey) => {
    setSearch(""); setDateFilter("");
    setStatusFilter(key ? kpiStatusMap[key] : "all");
    pg.setPage(1);
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const openOrder = (orderId: string) => {
    setSelectedTx(null);
    navigate(`/seller/orders/${orderId}`, { state: { from: location.pathname + location.search } });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Ví & Thanh toán</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý số dư, nạp tiền, rút tiền và lịch sử thanh toán
          </p>
        </div>
        <div className="flex gap-3 flex-wrap items-center">
          <PeriodFilter value={period} onChange={setPeriod} />
          <Button variant="outline" className="text-base h-10" onClick={() => {
            toast({ title: "Đang tạo file đối soát", description: "Hệ thống sẽ gửi link tải về email khi sẵn sàng." });
          }}>
            <FileSpreadsheet className="w-4 h-4 mr-2" /> Xem đối soát
          </Button>
          <Button variant="outline" className="text-base h-10" onClick={() => setShowPaymentRequest(true)}>
            <Receipt className="w-4 h-4 mr-2" /> Yêu cầu thanh toán
          </Button>
          <Button className="text-base h-10" onClick={() => setShowWithdraw(true)}>
            <Download className="w-4 h-4 mr-2" /> Rút tiền
          </Button>
        </div>
      </div>

      {/* KPI - Tổng quan ví */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Tổng quan ví</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
          {kpis.map(k => {
            const Icon = k.icon;
            return (
              <button
                key={k.key}
                onClick={() => scrollToTable(k.key)}
                className={`text-left rounded-xl border ${k.ring} p-5 transition-all hover:shadow-md hover:-translate-y-0.5`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-11 h-11 rounded-full bg-background flex items-center justify-center shrink-0 ${k.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{k.label}</p>
                    <p className="text-xl font-bold mt-1 truncate">{formatVnd(k.value)}</p>
                    <p className={`text-xs mt-1 ${k.tone}`}>{k.sub}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two donut charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <DonutCard
          title="Phân bổ theo trạng thái tiền"
          total={walletTotal}
          data={statusDist}
        />
        <DonutCard
          title="Phân bổ theo loại hình thanh toán"
          total={methodTotal}
          data={methodDist}
        />
      </div>

      {/* Transaction table */}
      <div ref={tableRef}>
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Lịch sử giao dịch</CardTitle>
            <CardDescription className="text-base">Tất cả giao dịch thu/chi qua ví</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => { setSearch(e.target.value); pg.setPage(1); }}
                  placeholder="Tìm kiếm mã giao dịch, đơn hàng, nội dung..."
                  className="pl-9 h-10 text-base"
                />
              </div>
              <Input
                type="date"
                value={dateFilter}
                onChange={e => { setDateFilter(e.target.value); pg.setPage(1); }}
                className="w-[180px] h-10"
              />
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); pg.setPage(1); }}>
                <SelectTrigger className="w-[200px] h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="Đã thanh toán">Đã thanh toán</SelectItem>
                  <SelectItem value="Chờ thanh toán">Chờ thanh toán</SelectItem>
                  <SelectItem value="Đang xử lý">Đang xử lý</SelectItem>
                  <SelectItem value="Tạm giữ">Tạm giữ</SelectItem>
                  <SelectItem value="Hoàn tiền">Hoàn tiền</SelectItem>
                  <SelectItem value="Đã hủy">Đã hủy</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="h-10" onClick={() => {
                toast({ title: "Đã xuất Excel", description: `Đã xuất ${filtered.length} giao dịch.` });
              }}>
                <Download className="w-4 h-4 mr-2" /> Xuất Excel
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã giao dịch</TableHead>
                  <TableHead>Đơn hàng</TableHead>
                  <TableHead>Nội dung</TableHead>
                  <TableHead>Loại hình thanh toán</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Trạng thái tiền</TableHead>
                  <TableHead>Ngày giao dịch</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pg.paged.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-sm">{t.id}</TableCell>
                    <TableCell>
                      {t.order.startsWith("DH") ? (
                        <button
                          className="text-info hover:underline font-medium"
                          onClick={() => openOrder(t.order)}
                        >
                          {t.order}
                        </button>
                      ) : (
                        <span className="font-mono text-sm">{t.order}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm max-w-[260px] truncate">{t.note}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${methodPill(t.method)}`}>{t.method}</Badge>
                    </TableCell>
                    <TableCell className={`font-bold ${t.amount < 0 ? "text-destructive" : "text-success"}`}>
                      {formatSignedVnd(t.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${statusPill(t.status)}`}>{t.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{t.date}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedTx(t)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {pg.paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      Không có giao dịch nào phù hợp
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <TablePagination
              page={pg.page} pageSize={pg.pageSize}
              total={filtered.length} totalPages={pg.totalPages}
              onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize}
            />
          </CardContent>
        </Card>
      </div>

      {/* Deposit Dialog */}
      <Dialog open={showDeposit} onOpenChange={setShowDeposit}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Nạp tiền vào ví</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Số tiền cần nạp (VNĐ)</Label>
              <Input placeholder="Nhập số tiền" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Hình thức nạp</Label>
              <Select value={depositMethod} onValueChange={setDepositMethod}>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn hình thức" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Chuyển khoản ngân hàng</SelectItem>
                  <SelectItem value="credit_card">Thẻ tín dụng / ghi nợ</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {depositMethod === "credit_card" && (
              <div className="space-y-3 p-4 rounded-lg border bg-muted/50">
                <div className="flex items-center gap-2 text-sm font-medium"><CreditCard className="w-4 h-4" /> Thông tin thẻ</div>
                <Input placeholder="XXXX XXXX XXXX XXXX" className="h-10" />
                <Input placeholder="NGUYEN VAN A" className="h-10" />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="MM/YY" className="h-10" />
                  <Input placeholder="CVV" className="h-10" type="password" />
                </div>
              </div>
            )}
            {depositMethod === "bank_transfer" && (
              <div className="p-4 rounded-lg border bg-muted/50 flex flex-col items-center gap-3">
                <div className="w-40 h-40 bg-background border-2 border-dashed rounded-lg flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-muted-foreground" />
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  <p>Vietcombank · <strong className="text-foreground">0316789012</strong></p>
                  <p>CTCP Sàn Dữ liệu Quốc gia</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDeposit(false); setDepositMethod(""); }}>Hủy</Button>
            <Button onClick={() => {
              setShowDeposit(false); setDepositMethod("");
              toast({ title: "Đã gửi yêu cầu nạp tiền", description: "Số dư sẽ được cập nhật sau khi giao dịch hoàn tất." });
            }}>
              <Download className="w-4 h-4 mr-2" /> Xác nhận nạp tiền
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Rút tiền từ ví</DialogTitle>
            <DialogDescription>Số dư khả dụng: <strong className="text-foreground">{formatVnd(availableValue)}</strong></DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Số tiền cần rút (VNĐ)</Label>
              <Input placeholder="Nhập số tiền" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Ngân hàng nhận</Label>
              <Select>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn ngân hàng" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vcb">Vietcombank</SelectItem>
                  <SelectItem value="tcb">Techcombank</SelectItem>
                  <SelectItem value="acb">ACB</SelectItem>
                  <SelectItem value="bidv">BIDV</SelectItem>
                  <SelectItem value="vtin">Vietinbank</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base">Số tài khoản nhận</Label>
              <Input placeholder="Nhập số tài khoản" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Tên chủ tài khoản</Label>
              <Input placeholder="Nhập tên chủ tài khoản" className="mt-1 h-10 text-base" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWithdraw(false)}>Hủy</Button>
            <Button onClick={() => {
              setShowWithdraw(false);
              toast({ title: "Đã gửi yêu cầu rút tiền", description: "Yêu cầu sẽ được xử lý trong vòng 1-2 ngày làm việc." });
            }}>
              <Upload className="w-4 h-4 mr-2" /> Xác nhận rút tiền
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Request Dialog */}
      <Dialog open={showPaymentRequest} onOpenChange={setShowPaymentRequest}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Tạo yêu cầu thanh toán</DialogTitle>
            <DialogDescription>Gửi yêu cầu thanh toán cho khách hàng đối với đơn hàng cụ thể.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Mã đơn hàng</Label>
              <Input placeholder="VD: DH24060015" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Số tiền (VNĐ)</Label>
              <Input placeholder="Nhập số tiền" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Hạn thanh toán</Label>
              <Input type="date" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Ghi chú</Label>
              <Textarea placeholder="Nội dung yêu cầu thanh toán..." className="mt-1 text-base" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentRequest(false)}>Hủy</Button>
            <Button onClick={() => {
              setShowPaymentRequest(false);
              toast({ title: "Đã gửi yêu cầu thanh toán", description: "Khách hàng sẽ nhận được thông báo qua email." });
            }}>
              <Receipt className="w-4 h-4 mr-2" /> Gửi yêu cầu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transaction Detail Dialog */}
      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chi tiết giao dịch</DialogTitle>
          </DialogHeader>
          {selectedTx && (
            <div className="p-4 rounded-lg bg-muted space-y-2">
              <Row label="Mã giao dịch" value={<span className="font-mono">{selectedTx.id}</span>} />
              <Separator />
              <Row label="Đơn hàng" value={<span className="font-mono">{selectedTx.order}</span>} />
              <Separator />
              <Row label="Nội dung" value={selectedTx.note} />
              <Separator />
              <Row label="Loại hình" value={selectedTx.method} />
              <Separator />
              <Row label="Số tiền" value={<span className={`font-bold ${selectedTx.amount < 0 ? "text-destructive" : "text-success"}`}>{formatSignedVnd(selectedTx.amount)}</span>} />
              <Separator />
              <Row label="Trạng thái" value={<Badge variant="outline" className={`text-xs ${statusPill(selectedTx.status)}`}>{selectedTx.status}</Badge>} />
              <Separator />
              <Row label="Ngày giao dịch" value={selectedTx.date} />
            </div>
          )}
          <DialogFooter>
            {selectedTx?.order?.startsWith("DH") && (
              <Button variant="outline" onClick={() => openOrder(selectedTx.order)}>
                <FileText className="w-4 h-4 mr-2" /> Xem đơn hàng
              </Button>
            )}
            <Button onClick={() => setSelectedTx(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-muted-foreground shrink-0">{label}</span>
    <span className="text-foreground text-right">{value}</span>
  </div>
);

const DonutCard = ({
  title, total, data,
}: {
  title: string; total: number;
  data: { name: string; value: number; pct: number; color: string }[];
}) => (
  <Card>
    <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
      <CardTitle className="text-lg">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="relative h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data} dataKey="value" nameKey="name"
                innerRadius={62} outerRadius={92} paddingAngle={2} stroke="none"
              >
                {data.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip
                formatter={(v: number) => formatVnd(v)}
                contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", backgroundColor: "hsl(var(--card))" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-[10px] text-muted-foreground leading-tight">Tổng cộng</p>
            <p className="text-xs font-semibold leading-tight">{formatVnd(total)}</p>
          </div>
        </div>
        <div className="space-y-2.5">
          {data.map((d) => (
            <div key={d.name} className="flex items-center gap-2 text-sm">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
              <span className="flex-1 truncate">{d.name}</span>
              <span className="font-semibold">{d.pct}%</span>
              <span className="text-muted-foreground tabular-nums w-[110px] text-right">{formatVnd(d.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </CardContent>
  </Card>
);

export default SellerWallet;
