import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Search, Plus, MessageSquare, Clock, Loader2, CheckCircle, XCircle, Eye,
  Paperclip, Send, RotateCcw, Download, FileSpreadsheet, FileJson, FileText,
  ExternalLink, CircleDot
} from "lucide-react";
import { toast } from "sonner";

type FeedbackStatus = "Đã gửi" | "Đã tiếp nhận" | "Đang xử lý" | "Đã xử lý" | "Đã thu hồi";
type FeedbackType = "Phản ánh" | "Kiến nghị";

interface StatusEvent { status: FeedbackStatus; date: string; }
interface FeedbackItem {
  id: string;
  type: FeedbackType;
  title: string;
  category: string;
  target: { label: string; href: string };
  status: FeedbackStatus;
  date: string;          // ngày gửi
  updatedAt: string;     // cập nhật gần nhất
  content?: string;
  attachments?: string[];
  result?: { content: string; by: string; at: string };
  history: StatusEvent[];
  unread?: boolean;
}

const initialData: FeedbackItem[] = [
  {
    id: "FB-001", type: "Kiến nghị",
    title: "Đề xuất thêm bộ lọc nâng cao cho trang sản phẩm",
    category: "Tính năng",
    target: { label: "Module: Sản phẩm", href: "/seller/products" },
    status: "Đã tiếp nhận",
    date: "08/04/2026", updatedAt: "09/04/2026 09:12",
    content: "Cần bổ sung bộ lọc theo khu vực, loại dữ liệu và mức giá.",
    attachments: ["mockup-filter.png"],
    result: { content: "Đã ghi nhận và đưa vào roadmap Q3/2026.", by: "CB. Nguyễn Văn A", at: "09/04/2026 09:12" },
    history: [
      { status: "Đã gửi", date: "08/04/2026 14:20" },
      { status: "Đã tiếp nhận", date: "09/04/2026 09:12" },
    ],
    unread: true,
  },
  {
    id: "FB-002", type: "Phản ánh",
    title: "Giao diện dashboard cần tối ưu cho mobile",
    category: "Giao diện",
    target: { label: "Dashboard người bán", href: "/seller" },
    status: "Đang xử lý",
    date: "05/04/2026", updatedAt: "07/04/2026 16:30",
    content: "Dashboard hiện tại không responsive tốt trên thiết bị di động.",
    attachments: ["screen-mobile.png", "screen-tablet.png"],
    history: [
      { status: "Đã gửi", date: "05/04/2026 10:00" },
      { status: "Đã tiếp nhận", date: "05/04/2026 14:45" },
      { status: "Đang xử lý", date: "07/04/2026 16:30" },
    ],
  },
  {
    id: "FB-003", type: "Kiến nghị",
    title: "Báo cáo doanh thu thiếu biểu đồ so sánh năm",
    category: "Tính năng",
    target: { label: "Báo cáo: Doanh thu", href: "/seller/reports" },
    status: "Đã xử lý",
    date: "01/04/2026", updatedAt: "07/04/2026 11:05",
    content: "Cần thêm biểu đồ so sánh doanh thu theo năm.",
    result: { content: "Đã cập nhật biểu đồ so sánh năm trong phiên bản v3.2.", by: "CB. Trần Thị B", at: "07/04/2026 11:05" },
    history: [
      { status: "Đã gửi", date: "01/04/2026 09:00" },
      { status: "Đã tiếp nhận", date: "01/04/2026 15:20" },
      { status: "Đang xử lý", date: "03/04/2026 08:40" },
      { status: "Đã xử lý", date: "07/04/2026 11:05" },
    ],
    unread: true,
  },
  {
    id: "FB-004", type: "Phản ánh",
    title: "Phản ánh tốc độ tải trang chậm khi truy cập CRM",
    category: "Hiệu năng",
    target: { label: "Module: CRM", href: "/seller/crm" },
    status: "Đã gửi",
    date: "03/04/2026", updatedAt: "03/04/2026 11:24",
    content: "Trang CRM mất trên 10 giây để tải xong.",
    history: [{ status: "Đã gửi", date: "03/04/2026 11:24" }],
  },
  {
    id: "FB-005", type: "Kiến nghị",
    title: "Kiến nghị cho phép xuất hóa đơn hàng loạt",
    category: "Tính năng",
    target: { label: "Module: Đơn hàng", href: "/seller/orders" },
    status: "Đã gửi",
    date: "07/04/2026", updatedAt: "07/04/2026 09:18",
    content: "Cho phép chọn nhiều hóa đơn và xuất cùng lúc.",
    attachments: ["yeu-cau.pdf"],
    history: [{ status: "Đã gửi", date: "07/04/2026 09:18" }],
  },
  {
    id: "FB-006", type: "Phản ánh",
    title: "Lỗi tải lại trang khi thay đổi bộ lọc Sandbox",
    category: "Hiệu năng",
    target: { label: "Sandbox: Dân cư", href: "/seller/sandbox" },
    status: "Đã thu hồi",
    date: "28/03/2026", updatedAt: "30/03/2026 10:00",
    content: "Khi đổi filter, trang bị reload toàn bộ.",
    history: [
      { status: "Đã gửi", date: "28/03/2026 09:00" },
      { status: "Đã thu hồi", date: "30/03/2026 10:00" },
    ],
  },
];

const statusConfig: Record<FeedbackStatus, { color: string; icon: any }> = {
  "Đã gửi":       { color: "bg-blue-100 text-blue-700 border-blue-200",      icon: Send },
  "Đã tiếp nhận": { color: "bg-indigo-100 text-indigo-700 border-indigo-200", icon: CheckCircle },
  "Đang xử lý":   { color: "bg-amber-100 text-amber-700 border-amber-200",   icon: Loader2 },
  "Đã xử lý":     { color: "bg-green-100 text-green-700 border-green-200",   icon: CheckCircle },
  "Đã thu hồi":   { color: "bg-muted text-muted-foreground border-border",   icon: XCircle },
};

const PENDING: FeedbackStatus[] = ["Đã gửi", "Đã tiếp nhận"];

const SellerFeedback = () => {
  const [data, setData] = useState<FeedbackItem[]>(initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [rangeFilter, setRangeFilter] = useState<string>("30");
  const [createDialog, setCreateDialog] = useState(false);
  const [detailDialog, setDetailDialog] = useState<FeedbackItem | null>(null);

  const filtered = useMemo(() => data.filter(f => {
    const q = search.toLowerCase();
    const matchSearch = !q || f.title.toLowerCase().includes(q) || f.id.toLowerCase().includes(q) || f.target.label.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === "all" ? true :
      statusFilter === "pending" ? PENDING.includes(f.status) :
      f.status === statusFilter;
    const matchType = typeFilter === "all" || f.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  }), [data, search, statusFilter, typeFilter]);

  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const handleRecall = (item: FeedbackItem) => {
    const at = new Date().toLocaleString("vi-VN");
    setData(prev => prev.map(f => f.id === item.id ? {
      ...f, status: "Đã thu hồi", updatedAt: at,
      history: [...f.history, { status: "Đã thu hồi", date: at }]
    } : f));
    toast.success(`Đã thu hồi bản ghi ${item.id}`);
  };

  const openDetail = (f: FeedbackItem) => {
    setDetailDialog(f);
    if (f.unread) setData(prev => prev.map(x => x.id === f.id ? { ...x, unread: false } : x));
  };

  const handleExport = (format: "csv" | "json" | "excel") => {
    const exportData = filtered.map(f => ({
      "Mã": f.id, "Loại": f.type, "Tiêu đề": f.title, "Phân loại": f.category,
      "Đối tượng": f.target.label, "Trạng thái": f.status,
      "Ngày gửi": f.date, "Cập nhật": f.updatedAt,
    }));
    let content: string, mimeType: string, ext: string;
    if (format === "json") {
      content = JSON.stringify(exportData, null, 2);
      mimeType = "application/json"; ext = "json";
    } else {
      const headers = Object.keys(exportData[0] ?? {});
      const sep = format === "excel" ? "\t" : ",";
      const rows = exportData.map(r => headers.map(h => `"${(r as any)[h]}"`).join(sep));
      content = [headers.join(sep), ...rows].join("\n");
      mimeType = format === "excel" ? "application/vnd.ms-excel" : "text/csv";
      ext = format === "excel" ? "xls" : "csv";
    }
    const blob = new Blob(["\uFEFF" + content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `phan-anh-kien-nghi.${ext}`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã kết xuất dữ liệu định dạng ${ext.toUpperCase()}`);
  };

  const canRecall = (s: FeedbackStatus) => PENDING.includes(s);

  const kpis = [
    { key: "all",       label: "Tổng",        value: data.length,                                                    icon: MessageSquare, tone: "bg-primary/10 text-primary" },
    { key: "pending",   label: "Chờ xử lý",   value: data.filter(f => PENDING.includes(f.status)).length,            icon: Clock,         tone: "bg-blue-100 text-blue-700" },
    { key: "Đang xử lý",label: "Đang xử lý",  value: data.filter(f => f.status === "Đang xử lý").length,             icon: Loader2,       tone: "bg-amber-100 text-amber-700" },
    { key: "Đã xử lý",  label: "Đã xử lý",    value: data.filter(f => f.status === "Đã xử lý").length,               icon: CheckCircle,   tone: "bg-green-100 text-green-700" },
    { key: "Đã thu hồi",label: "Đã thu hồi",  value: data.filter(f => f.status === "Đã thu hồi").length,             icon: XCircle,       tone: "bg-muted text-muted-foreground" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Phản ánh & Kiến nghị</h1>
          <p className="text-base text-muted-foreground mt-1">
            Gửi và theo dõi tiến trình xử lý phản ánh, kiến nghị tới cán bộ Sàn dữ liệu
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Kết xuất
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                <FileText className="w-4 h-4 mr-2" /> Xuất CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("excel")}>
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Xuất Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("json")}>
                <FileJson className="w-4 h-4 mr-2" /> Xuất JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button className="gap-2" onClick={() => setCreateDialog(true)}>
            <Plus className="w-4 h-4" /> Tạo phản ánh / kiến nghị
          </Button>
        </div>
      </div>

      {/* KPI – 5 thẻ */}
      <div className="grid grid-cols-5 gap-4">
        {kpis.map(s => {
          const active = statusFilter === s.key;
          return (
            <Card
              key={s.key}
              onClick={() => { setStatusFilter(s.key); setPage(1); }}
              className={`cursor-pointer transition hover:shadow-md ${active ? "ring-2 ring-primary" : ""}`}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.tone}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm theo mã, tiêu đề, đối tượng..."
            className="pl-9 h-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-48 h-10"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Mọi trạng thái</SelectItem>
            <SelectItem value="pending">Chờ xử lý</SelectItem>
            <SelectItem value="Đang xử lý">Đang xử lý</SelectItem>
            <SelectItem value="Đã xử lý">Đã xử lý</SelectItem>
            <SelectItem value="Đã thu hồi">Đã thu hồi</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
          <SelectTrigger className="w-40 h-10"><SelectValue placeholder="Loại" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Mọi loại</SelectItem>
            <SelectItem value="Phản ánh">Phản ánh</SelectItem>
            <SelectItem value="Kiến nghị">Kiến nghị</SelectItem>
          </SelectContent>
        </Select>
        <Select value={rangeFilter} onValueChange={setRangeFilter}>
          <SelectTrigger className="w-44 h-10"><SelectValue placeholder="Khoảng thời gian" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 ngày qua</SelectItem>
            <SelectItem value="30">30 ngày qua</SelectItem>
            <SelectItem value="90">90 ngày qua</SelectItem>
            <SelectItem value="custom">Tùy chọn ngày…</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Mã</TableHead>
                <TableHead>Tiêu đề</TableHead>
                <TableHead className="w-36">Phân loại</TableHead>
                <TableHead className="w-56">Đối tượng</TableHead>
                <TableHead className="w-36">Trạng thái</TableHead>
                <TableHead className="w-40">Cập nhật</TableHead>
                <TableHead className="w-28 text-center">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(fb => {
                const sc = statusConfig[fb.status];
                return (
                  <TableRow key={fb.id}>
                    <TableCell className="font-mono text-sm">{fb.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{fb.title}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={fb.type === "Phản ánh" ? "border-rose-200 text-rose-700 bg-rose-50" : "border-violet-200 text-violet-700 bg-violet-50"}>
                          {fb.type}
                        </Badge>
                        {fb.attachments && fb.attachments.length > 0 && (
                          <span className="inline-flex items-center text-xs text-muted-foreground gap-1">
                            <Paperclip className="w-3.5 h-3.5" /> {fb.attachments.length}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{fb.category}</Badge></TableCell>
                    <TableCell>
                      <a href={fb.target.href} className="text-primary hover:underline inline-flex items-center gap-1 text-sm">
                        {fb.target.label} <ExternalLink className="w-3 h-3" />
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${sc.color} border gap-1`} variant="outline">
                        <sc.icon className="w-3 h-3" /> {fb.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{fb.updatedAt}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <div className="relative">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(fb)} title="Xem chi tiết">
                            <Eye className="w-4 h-4" />
                          </Button>
                          {fb.unread && (
                            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-background" />
                          )}
                        </div>
                        {canRecall(fb.status) && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleRecall(fb)} title="Thu hồi">
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tạo phản ánh / kiến nghị mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Loại</label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn loại..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phan-anh">Phản ánh</SelectItem>
                    <SelectItem value="kien-nghi">Kiến nghị</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Phân loại</label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn phân loại..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="feature">Tính năng</SelectItem>
                    <SelectItem value="ui">Giao diện</SelectItem>
                    <SelectItem value="perf">Hiệu năng</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Đối tượng</label>
              <Input className="mt-1" placeholder="Sản phẩm / module / báo cáo liên quan..." />
            </div>
            <div>
              <label className="text-sm font-medium">Tiêu đề</label>
              <Input className="mt-1" placeholder="Mô tả ngắn gọn vấn đề..." />
            </div>
            <div>
              <label className="text-sm font-medium">Nội dung chi tiết</label>
              <Textarea className="mt-1 min-h-[120px]" placeholder="Mô tả chi tiết phản ánh hoặc kiến nghị của bạn..." />
            </div>
            <Button variant="outline" className="gap-2"><Paperclip className="w-4 h-4" /> Đính kèm tệp minh chứng</Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Hủy</Button>
            <Button className="gap-2" onClick={() => { setCreateDialog(false); toast.success("Đã gửi phản ánh / kiến nghị"); }}>
              <Send className="w-4 h-4" /> Gửi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailDialog} onOpenChange={(open) => !open && setDetailDialog(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {detailDialog && (() => {
            const sc = statusConfig[detailDialog.status];
            return (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-muted-foreground">{detailDialog.id}</span>
                    <Badge className={`${sc.color} border gap-1`} variant="outline">
                      <sc.icon className="w-3 h-3" /> {detailDialog.status}
                    </Badge>
                  </div>
                  <DialogTitle className="mt-2 text-xl">{detailDialog.title}</DialogTitle>
                </DialogHeader>

                {/* Thông tin tóm tắt */}
                <div className="grid grid-cols-4 gap-3 mt-2">
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Loại</p>
                    <p className="text-sm font-medium mt-1">{detailDialog.type}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Phân loại</p>
                    <p className="text-sm font-medium mt-1">{detailDialog.category}</p>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Đối tượng</p>
                    <a href={detailDialog.target.href} className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1 mt-1">
                      {detailDialog.target.label} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-xs text-muted-foreground">Ngày gửi</p>
                    <p className="text-sm font-medium mt-1">{detailDialog.date}</p>
                  </div>
                </div>

                {/* Nội dung */}
                <div className="mt-2">
                  <p className="text-sm font-medium mb-2">Nội dung</p>
                  <div className="rounded-lg border p-3 bg-muted/30 text-sm whitespace-pre-line">
                    {detailDialog.content}
                  </div>
                  {detailDialog.attachments && detailDialog.attachments.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium mb-2">Tệp đính kèm</p>
                      <div className="flex flex-wrap gap-2">
                        {detailDialog.attachments.map(a => (
                          <a key={a} href="#" className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border bg-background hover:bg-muted text-sm">
                            <Paperclip className="w-3.5 h-3.5" /> {a}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Kết quả xử lý */}
                {detailDialog.result && (
                  <div>
                    <p className="text-sm font-medium mb-2">Kết quả xử lý</p>
                    <div className="rounded-lg border-l-4 border-primary p-3 bg-primary/5">
                      <p className="text-sm">{detailDialog.result.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {detailDialog.result.by} · {detailDialog.result.at}
                      </p>
                    </div>
                  </div>
                )}

                {/* Lịch sử trạng thái - dạng ngang */}
                <div>
                  <p className="text-sm font-medium mb-4">Lịch sử trạng thái</p>
                  {(() => {
                    const historyMap = new Map(detailDialog.history.map(h => [h.status, h.date]));
                    const isRecalled = detailDialog.history.some(h => h.status === "Đã thu hồi");
                    const steps: FeedbackStatus[] = isRecalled
                      ? ["Đã gửi", "Đã thu hồi"]
                      : ["Đã gửi", "Đã tiếp nhận", "Đang xử lý", "Đã xử lý"];
                    const reachedIdx = steps.reduce((acc, s, i) => historyMap.has(s) ? i : acc, -1);
                    return (
                      <div className="flex items-start w-full">
                        {steps.map((s, idx) => {
                          const reached = idx <= reachedIdx;
                          const Icon = statusConfig[s].icon;
                          const date = historyMap.get(s);
                          const stepColors: Record<FeedbackStatus, { circle: string; label: string; line: string }> = {
                            "Đã gửi":       { circle: "bg-blue-100 border-blue-500 text-blue-600",       label: "text-blue-700",   line: "bg-blue-500" },
                            "Đã tiếp nhận": { circle: "bg-indigo-100 border-indigo-500 text-indigo-600", label: "text-indigo-700", line: "bg-indigo-500" },
                            "Đang xử lý":   { circle: "bg-amber-100 border-amber-500 text-amber-600",    label: "text-amber-700",  line: "bg-amber-500" },
                            "Đã xử lý":     { circle: "bg-green-100 border-green-500 text-green-600",    label: "text-green-700",  line: "bg-green-500" },
                            "Đã thu hồi":   { circle: "bg-red-100 border-red-500 text-red-600",          label: "text-red-700",    line: "bg-red-500" },
                          };
                          const c = stepColors[s];
                          return (
                            <div key={s} className="flex items-start flex-1 min-w-0">
                              <div className="flex flex-col items-center flex-1 min-w-0">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                                  reached ? c.circle : "bg-muted border-border text-muted-foreground"
                                }`}>
                                  <Icon className="w-5 h-5" />
                                </div>
                                <p className={`mt-2 text-sm font-medium text-center ${reached ? c.label : "text-muted-foreground"}`}>{s}</p>
                                <p className="text-xs text-muted-foreground text-center mt-0.5">{date || "—"}</p>
                              </div>
                              {idx < steps.length - 1 && (
                                <div className={`h-0.5 flex-1 mt-5 ${idx < reachedIdx ? stepColors[steps[idx + 1]].line : "bg-border"}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                <DialogFooter>
                  {canRecall(detailDialog.status) && (
                    <Button variant="destructive" className="gap-2 mr-auto" onClick={() => { handleRecall(detailDialog); setDetailDialog(null); }}>
                      <RotateCcw className="w-4 h-4" /> Thu hồi
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setDetailDialog(null)}>Đóng</Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerFeedback;
