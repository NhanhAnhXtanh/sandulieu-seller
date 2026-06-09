import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  MessageSquare, Clock, AlertTriangle, CheckCircle2, Plus, Filter,
  Box, ClipboardCheck, ShoppingCart, FileText, Tag, RefreshCcw, Headphones, AlertOctagon,
  Paperclip, Smile, Image as ImageIcon, AtSign, ChevronDown, Building2, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PeriodFilter, defaultPeriod } from "@/components/PeriodFilter";


export type TicketStatus = "Mới" | "Đang xử lý" | "Đóng" | "Chờ xác nhận GD" | "Tạo giao dịch" | "Từ chối" | "Hết hạn";
export type TicketPriority = "Thấp" | "Trung bình" | "Cao" | "Khẩn cấp";

export interface Ticket {
  id: string; product: string; productId: string;
  requester: string; requestDate: string; status: TicketStatus;
  updatedAt: string; assignee: string;
  priority: TicketPriority;
  category: string;
}

// Categories shown in the "Loại ticket" sidebar from the design
export type TicketKind =
  | "Sandbox" | "Yêu cầu khai thác" | "Đơn hàng" | "Hợp đồng"
  | "Báo giá" | "Gia hạn" | "Hỗ trợ kỹ thuật" | "Khiếu nại / Chất lượng";

interface TicketRich extends Ticket {
  kind: TicketKind;
  title: string;
  productCode?: string;
  buyerOrg?: string;
}

export const ticketsSeed: TicketRich[] = [
  { id: "TK-2024-0001", kind: "Sandbox", title: "Sandbox API doanh nghiệp bị timeout khi query lớn",
    product: "API thông tin doanh nghiệp", productId: "1", productCode: "API-DN-001",
    requester: "Nguyễn Văn B (Bộ Kế hoạch và Đầu tư)", buyerOrg: "Bộ Kế hoạch và Đầu tư",
    requestDate: "28/05/2024", status: "Mới", updatedAt: "10:15 31/05/2024",
    assignee: "Chưa phân công", priority: "Cao", category: "Sandbox" },
  { id: "TK-2024-0002", kind: "Yêu cầu khai thác", title: "Yêu cầu mở quyền truy cập API",
    product: "API tín dụng doanh nghiệp", productId: "1", productCode: "API-TD-002",
    requester: "Trần Thị Lan (SSI)", requestDate: "29/05/2024",
    status: "Đang xử lý", updatedAt: "09:20 31/05/2024",
    assignee: "Trần Thị Mai", priority: "Trung bình", category: "Yêu cầu khai thác" },
  { id: "TK-2024-0045", kind: "Đơn hàng", title: "Bổ sung chỉnh sửa điều khoản hợp đồng",
    product: "Đơn hàng: DH-2024-0045", productId: "2", productCode: "DH-2024-0045",
    requester: "Sở Tài nguyên & Môi trường", requestDate: "30/05/2024",
    status: "Chờ xác nhận GD", updatedAt: "15:30 30/05/2024",
    assignee: "Phạm Văn B", priority: "Cao", category: "Đơn hàng" },
  { id: "TK-2024-0032", kind: "Hợp đồng", title: "Gia hạn dịch vụ khai thác API",
    product: "Hợp đồng: HD-2024-0032", productId: "3", productCode: "HD-2024-0032",
    requester: "Công ty TNHH ABC", requestDate: "30/05/2024",
    status: "Đang xử lý", updatedAt: "11:05 30/05/2024",
    assignee: "Trần Thị Mai", priority: "Trung bình", category: "Hợp đồng" },
  { id: "TK-2024-0287", kind: "Báo giá", title: "Thương thảo giá gói dữ liệu đất đai",
    product: "Báo giá: BAO-GIA-0287", productId: "4", productCode: "BAO-GIA-0287",
    requester: "Sở Xây dựng Đà Nẵng", requestDate: "29/05/2024",
    status: "Đóng", updatedAt: "10:40 29/05/2024",
    assignee: "Phạm Văn B", priority: "Thấp", category: "Báo giá" },
  { id: "TK-2024-DANGKYKD-002", kind: "Hỗ trợ kỹ thuật", title: "Lỗi kết nối API",
    product: "Sản phẩm: API-DANGKYKD-002", productId: "5", productCode: "API-DANGKYKD-002",
    requester: "Sở Kế hoạch và Đầu tư", requestDate: "28/05/2024",
    status: "Hết hạn", updatedAt: "16:20 28/05/2024",
    assignee: "Trần Thị Mai", priority: "Cao", category: "Hỗ trợ kỹ thuật" },
  // === Tickets được tạo tự động từ Nhu cầu mua (RFQ) khi chào giá được chọn ===
  { id: "TKT-2025-0091", kind: "Báo giá", title: "Thương thảo chào giá NCM-2025-0043 — Chỉ số ESG HoSE",
    product: "NCM-2025-0043: Dữ liệu chỉ số ESG doanh nghiệp niêm yết HoSE",
    productId: "ncm-0043", productCode: "NCM-2025-0043",
    requester: "Quỹ Đầu tư Xanh ASEAN", buyerOrg: "Quỹ Đầu tư Xanh ASEAN",
    requestDate: "06/06/2026", status: "Đang xử lý", updatedAt: "09:45 09/06/2026",
    assignee: "Phạm Văn B", priority: "Cao", category: "Báo giá" },
  { id: "TKT-2025-0087", kind: "Báo giá", title: "Thương thảo chào giá NCM-2025-0040 — Sản lượng lúa gạo ĐBSCL",
    product: "NCM-2025-0040: Dữ liệu sản lượng lúa gạo theo huyện ĐBSCL 2020–2024",
    productId: "ncm-0040", productCode: "NCM-2025-0040",
    requester: "Bộ Nông nghiệp & PTNT", buyerOrg: "Bộ Nông nghiệp & PTNT",
    requestDate: "05/06/2026", status: "Đang xử lý", updatedAt: "14:20 08/06/2026",
    assignee: "Trần Thị Mai", priority: "Trung bình", category: "Báo giá" },
];

const statusBadge: Record<TicketStatus, string> = {
  "Mới": "bg-info text-info-foreground",
  "Đang xử lý": "bg-warning text-warning-foreground",
  "Đóng": "bg-success text-success-foreground",
  "Chờ xác nhận GD": "bg-warning text-warning-foreground",
  "Tạo giao dịch": "bg-success text-success-foreground",
  "Từ chối": "bg-destructive text-destructive-foreground",
  "Hết hạn": "bg-muted text-muted-foreground",
};

const priorityColor: Record<TicketPriority, string> = {
  "Thấp": "text-muted-foreground",
  "Trung bình": "text-info",
  "Cao": "text-destructive font-semibold",
  "Khẩn cấp": "text-destructive font-bold",
};

const kindIcon: Record<TicketKind, { icon: typeof Box; color: string; bg: string }> = {
  "Sandbox":            { icon: Box,            color: "text-info",        bg: "bg-info/10" },
  "Yêu cầu khai thác":  { icon: ClipboardCheck, color: "text-success",     bg: "bg-success/10" },
  "Đơn hàng":           { icon: ShoppingCart,   color: "text-gold",        bg: "bg-gold/10" },
  "Hợp đồng":           { icon: FileText,       color: "text-info",        bg: "bg-info/10" },
  "Báo giá":            { icon: Tag,            color: "text-destructive", bg: "bg-destructive/10" },
  "Gia hạn":            { icon: RefreshCcw,     color: "text-info",        bg: "bg-info/10" },
  "Hỗ trợ kỹ thuật":    { icon: Headphones,     color: "text-success",     bg: "bg-success/10" },
  "Khiếu nại / Chất lượng": { icon: AlertOctagon, color: "text-destructive", bg: "bg-destructive/10" },
};

const KIND_OPTIONS: TicketKind[] = [
  "Sandbox", "Yêu cầu khai thác", "Đơn hàng", "Hợp đồng",
  "Báo giá", "Gia hạn", "Hỗ trợ kỹ thuật", "Khiếu nại / Chất lượng",
];

const SellerTickets = () => {
  const navigate = useNavigate();
  const [kind, setKind] = useState<"all" | TicketKind>("all");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [period, setPeriod] = useState(defaultPeriod());
  const [sort, setSort] = useState("Mới nhất");
  const [selectedId, setSelectedId] = useState<string>(ticketsSeed[0].id);
  const [replyTab, setReplyTab] = useState<"reply" | "note">("reply");
  const [replyText, setReplyText] = useState("");
  const [replyAttachments, setReplyAttachments] = useState<{ name: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => ticketsSeed.filter(t => {
    if (kind !== "all" && t.kind !== kind) return false;
    if (status !== "all" && t.status !== status) return false;
    if (priority !== "all" && t.priority !== priority) return false;
    if (productFilter !== "all" && t.productCode !== productFilter) return false;
    return true;
  }), [kind, status, priority, productFilter]);

  const selected = ticketsSeed.find(t => t.id === selectedId) ?? filtered[0] ?? ticketsSeed[0];

  const stats = [
    { title: "Ticket đang mở", value: ticketsSeed.filter(t => t.status === "Mới" || t.status === "Đang xử lý").length, delta: "↑ 2 so với tuần trước",
      icon: MessageSquare, color: "text-info", bg: "bg-info/10" },
    { title: "Chờ seller phản hồi", value: ticketsSeed.filter(t => t.status === "Mới").length, delta: "↑ 1 so với tuần trước",
      icon: Clock, color: "text-gold", bg: "bg-gold/10" },
    { title: "Quá hạn SLA", value: ticketsSeed.filter(t => t.status === "Hết hạn").length, delta: "↑ 1 so với tuần trước",
      icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
    { title: "Đã xử lý", value: 68, delta: "↑ 12 so với tuần trước",
      icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
  ];

  const products = Array.from(new Set(ticketsSeed.map(t => t.productCode).filter(Boolean))) as string[];
  const kindCount = (k: TicketKind) => ticketsSeed.filter(t => t.kind === k).length;

  const SelectedIcon = kindIcon[selected.kind].icon;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Quản lý ticket</h1>
          <p className="text-base text-muted-foreground mt-1">
            Trao đổi và hỗ trợ giữa bên mua và bên bán liên quan đến sản phẩm, hợp đồng, thanh toán, hỗ trợ kỹ thuật...
          </p>
        </div>
        <Button
          className="gap-2 bg-success text-success-foreground hover:bg-success/90"
          onClick={() => navigate("/seller/tickets/new")}
        >
          <Plus className="w-4 h-4" /> Tạo ticket mới
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.title}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", s.bg)}>
                  <s.icon className={cn("w-5 h-5", s.color)} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground truncate">{s.title}</p>
                  <p className="text-3xl font-bold mt-1">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.delta}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter bar */}
      <Card>
        <CardContent className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 items-end">
          <div>
            <Label className="text-xs">Loại ticket</Label>
            <Select value={kind} onValueChange={v => setKind(v as TicketKind | "all")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả loại ({ticketsSeed.length})</SelectItem>
                {KIND_OPTIONS.map(k => (
                  <SelectItem key={k} value={k}>{k} ({kindCount(k)})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Trạng thái</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {(["Mới","Đang xử lý","Chờ xác nhận GD","Tạo giao dịch","Đóng","Từ chối","Hết hạn"] as TicketStatus[]).map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Ưu tiên</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {(["Thấp","Trung bình","Cao","Khẩn cấp"] as TicketPriority[]).map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">SLA</Label>
            <Select defaultValue="all">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="ok">Trong hạn</SelectItem>
                <SelectItem value="warn">Sắp hết hạn</SelectItem>
                <SelectItem value="over">Quá hạn</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Sản phẩm / Dịch vụ</Label>
            <Select value={productFilter} onValueChange={setProductFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {products.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Thời gian</Label>
            <PeriodFilter value={period} onChange={setPeriod} triggerClassName="h-10 text-sm" />
          </div>

        </CardContent>
      </Card>

      {/* Split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: ticket list */}
        <Card className="lg:col-span-5">
          <CardContent className="p-0">
            <div className="flex items-center justify-between p-3 border-b">
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mới nhất">Mới nhất</SelectItem>
                  <SelectItem value="Cũ nhất">Cũ nhất</SelectItem>
                  <SelectItem value="Ưu tiên cao">Ưu tiên cao</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground">{filtered.length} ticket</span>
            </div>
            <div className="divide-y">
              {filtered.map(t => {
                const meta = kindIcon[t.kind];
                const Icon = meta.icon;
                const active = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={cn(
                      "w-full text-left p-4 hover:bg-muted/40 transition-colors flex gap-3",
                      active && "bg-info/5 border-l-4 border-info"
                    )}
                  >
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", meta.bg)}>
                      <Icon className={cn("w-5 h-5", meta.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Badge variant="outline" className="text-[10px] mb-1">{t.kind}</Badge>
                          <p className="font-semibold text-sm line-clamp-2">{t.title}</p>
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{t.updatedAt.split(" ")[0]}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">{t.product}</p>
                      <div className="flex items-center justify-between mt-2 gap-2">
                        <Badge className={cn("text-[10px]", statusBadge[t.status])}>{t.status}</Badge>
                        <span className={cn("text-xs", priorityColor[t.priority])}>{t.priority}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-10">Không có ticket phù hợp</p>
              )}
            </div>
            <div className="p-3 border-t text-center">
              <Button variant="ghost" size="sm" className="text-info">Xem thêm ticket</Button>
            </div>
          </CardContent>
        </Card>

        {/* Right: preview */}
        <Card className="lg:col-span-7">
          <CardContent className="p-0">
            {/* preview header */}
            <div className="p-5 border-b space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", kindIcon[selected.kind].bg)}>
                    <SelectedIcon className={cn("w-5 h-5", kindIcon[selected.kind].color)} />
                  </div>
                  <div className="min-w-0">
                    <Badge variant="outline" className="text-[10px] mb-1">{selected.kind}</Badge>
                    <h2 className="text-lg font-bold">{selected.title}</h2>
                  </div>
                </div>
                <Select defaultValue="action">
                  <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Thao tác" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="action" disabled>Thao tác</SelectItem>
                    <SelectItem value="view" onClick={() => navigate(`/seller/tickets/${selected.id}`)}>Xem chi tiết</SelectItem>
                    
                    <SelectItem value="close">Đóng ticket</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <span className="text-muted-foreground">ID Ticket: <span className="font-mono text-foreground">{selected.id}</span></span>
                <span className="text-muted-foreground">Ưu tiên: <Badge className={cn("ml-1 text-[10px]", priorityColor[selected.priority])}>{selected.priority}</Badge></span>
                <span className="text-muted-foreground">SLA: <span className="text-foreground">24 giờ</span></span>
                <span className="text-muted-foreground">Hết hạn: <span className="text-foreground">{selected.updatedAt}</span></span>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Sản phẩm / Dịch vụ</p>
                  <Link to={`/seller/products/${selected.productId}`} className="text-info hover:underline font-medium block truncate">
                    {selected.product}
                  </Link>
                  {selected.productCode && <p className="text-xs text-muted-foreground">Mã: {selected.productCode}</p>}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Đối tượng liên quan</p>
                  <p className="font-medium truncate">{selected.kind === "Sandbox" ? "Sandbox: SBX-2024-001" : selected.productCode}</p>
                  <p className="text-xs text-muted-foreground">Ngày tạo: {selected.requestDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Bên mua</p>
                  <p className="font-medium truncate">{selected.buyerOrg ?? selected.requester}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Người xử lý</p>
                  <p className="font-medium truncate">Trần Thị Mai</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="trao-doi" className="p-5">
              <TabsList>
                <TabsTrigger value="trao-doi">Trao đổi</TabsTrigger>
                <TabsTrigger value="info">Thông tin ticket</TabsTrigger>
                <TabsTrigger value="files">Tệp đính kèm</TabsTrigger>
                <TabsTrigger value="history">Lịch sử xử lý</TabsTrigger>
              </TabsList>
              <TabsContent value="trao-doi" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-info/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-info" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{selected.buyerOrg ?? selected.requester} <span className="text-muted-foreground font-normal">(Buyer)</span></p>
                        <span className="text-xs text-muted-foreground">{selected.updatedAt}</span>
                      </div>
                      <div className="mt-1 p-3 rounded-lg bg-muted text-sm">
                        Vui lòng hỗ trợ kiểm tra và phản hồi yêu cầu này sớm nhất. Trân trọng.
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-success" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">Seller <span className="text-muted-foreground font-normal">(Công ty Cổ phần Dữ liệu số)</span></p>
                        <span className="text-xs text-muted-foreground">{selected.updatedAt}</span>
                      </div>
                      <div className="mt-1 p-3 rounded-lg bg-success/5 text-sm">
                        Chúng tôi đã ghi nhận. Đội kỹ thuật đang kiểm tra hệ thống và sẽ phản hồi trong thời gian sớm nhất.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reply box */}
                <div className="border rounded-lg p-3 space-y-3">
                  <div className="flex gap-4 border-b pb-2">
                    <button
                      type="button"
                      onClick={() => setReplyTab("reply")}
                      className={cn("text-sm pb-1", replyTab === "reply" ? "font-semibold text-info border-b-2 border-info" : "text-muted-foreground")}
                    >Phản hồi</button>
                    <button
                      type="button"
                      onClick={() => setReplyTab("note")}
                      className={cn("text-sm pb-1", replyTab === "note" ? "font-semibold text-gold border-b-2 border-gold" : "text-muted-foreground")}
                    >Ghi chú nội bộ</button>
                  </div>
                  <Textarea
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder={replyTab === "note" ? "Nhập ghi chú nội bộ (chỉ bên bán nhìn thấy)..." : "Nhập nội dung phản hồi..."}
                    rows={3}
                    className="border-0 focus-visible:ring-0 p-0 resize-none"
                  />
                  {replyAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {replyAttachments.map((a, i) => (
                        <Badge key={i} variant="outline" className="gap-1 font-normal text-xs">
                          <Paperclip className="w-3 h-3" /> {a.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <input
                        ref={fileRef} type="file" multiple className="hidden"
                        onChange={e => {
                          if (!e.target.files) return;
                          const files = Array.from(e.target.files).map(f => ({ name: f.name }));
                          setReplyAttachments(prev => [...prev, ...files]);
                          if (fileRef.current) fileRef.current.value = "";
                        }}
                      />
                      <button type="button" title="Đính kèm tệp" onClick={() => fileRef.current?.click()}><Paperclip className="w-4 h-4 hover:text-foreground" /></button>
                      <button type="button" title="Chèn icon" onClick={() => setReplyText(t => t + " 🙂")}><Smile className="w-4 h-4 hover:text-foreground" /></button>
                      <button type="button" title="Đính kèm ảnh" onClick={() => fileRef.current?.click()}><ImageIcon className="w-4 h-4 hover:text-foreground" /></button>
                      <button type="button" title="Gắn thẻ người dùng" onClick={() => setReplyText(t => t + " @")}><AtSign className="w-4 h-4 hover:text-foreground" /></button>
                    </div>
                    <div className="flex items-center gap-2">
                      {replyTab === "reply" && (
                        <Button
                          variant="outline" size="sm"
                          onClick={() => { toast.success("Đã gửi yêu cầu bổ sung thông tin"); setReplyText(""); setReplyAttachments([]); }}
                        >
                          Yêu cầu thêm thông tin
                        </Button>
                      )}
                      <Button
                        size="sm"
                        className={cn("gap-1", replyTab === "note" ? "" : "bg-success text-success-foreground hover:bg-success/90")}
                        onClick={() => {
                          if (!replyText.trim() && replyAttachments.length === 0) { toast.error("Nội dung trống"); return; }
                          toast.success(replyTab === "note" ? "Đã lưu ghi chú nội bộ" : "Đã gửi phản hồi");
                          setReplyText(""); setReplyAttachments([]);
                          if (replyTab === "reply") navigate(`/seller/tickets/${selected.id}`);
                        }}
                      >
                        {replyTab === "note" ? "Lưu ghi chú" : <>Gửi phản hồi <ChevronDown className="w-3 h-3" /></>}
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="info" className="mt-4">
                <Button variant="link" className="px-0 text-info" onClick={() => navigate(`/seller/tickets/${selected.id}`)}>
                  Mở trang chi tiết ticket →
                </Button>
              </TabsContent>
              <TabsContent value="files" className="mt-4 text-sm text-muted-foreground">Chưa có tệp đính kèm.</TabsContent>
              <TabsContent value="history" className="mt-4 text-sm text-muted-foreground">Lịch sử xử lý sẽ hiển thị tại đây.</TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SellerTickets;
