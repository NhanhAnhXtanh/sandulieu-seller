import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, DollarSign, ShoppingCart, Eye, TrendingUp,
  Star, CheckCircle, Database, Trash2, Send, Pencil, EyeOff,
  RotateCcw, Inbox, ThumbsUp, Ban, XCircle, CreditCard, Undo2, HardDrive,
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";

type ProductStatus =
  | "Nháp" | "Chờ tiếp nhận" | "Từ chối tiếp nhận"
  | "Chờ duyệt" | "Đang bán" | "Từ chối duyệt";

const revenueData = [
  { month: "T5/2025", revenue: 120 }, { month: "T6/2025", revenue: 145 },
  { month: "T7/2025", revenue: 168 }, { month: "T8/2025", revenue: 152 },
  { month: "T9/2025", revenue: 190 }, { month: "T10/2025", revenue: 215 },
  { month: "T11/2025", revenue: 198 }, { month: "T12/2025", revenue: 240 },
  { month: "T1/2026", revenue: 268 }, { month: "T2/2026", revenue: 295 },
  { month: "T3/2026", revenue: 320 }, { month: "T4/2026", revenue: 360 },
];

const topCustomers = [
  { rank: 1, name: "Ngân hàng TMCP Việt Nam", orders: "1.2M lượt gọi", lastBuy: "Gọi gần nhất 2 phút trước", revenue: "4.200.000.000 ₫" },
  { rank: 2, name: "CTCP Chứng khoán SSI", orders: "850K lượt gọi", lastBuy: "Gọi gần nhất 5 phút trước", revenue: "2.975.000.000 ₫" },
  { rank: 3, name: "VietinBank", orders: "620K lượt gọi", lastBuy: "Gọi gần nhất 1 giờ trước", revenue: "2.170.000.000 ₫" },
  { rank: 4, name: "Techcombank", orders: "480K lượt gọi", lastBuy: "Gọi gần nhất 2 giờ trước", revenue: "1.680.000.000 ₫" },
  { rank: 5, name: "MB Bank", orders: "320K lượt gọi", lastBuy: "Gọi gần nhất 4 giờ trước", revenue: "1.120.000.000 ₫" },
];

const competitors = [
  { name: "CIC Credit API", rating: 4.7, price: "4.000 ₫/lượt" },
  { name: "VietCredit Open API", rating: 4.5, price: "3.800 ₫/lượt" },
  { name: "FiinGroup REST API", rating: 4.6, price: "4.200 ₫/lượt" },
];

const qualityMetrics = [
  { label: "Uptime SLA", score: 99, color: "bg-success" },
  { label: "Tốc độ phản hồi", score: 95, color: "bg-info" },
  { label: "Tỷ lệ thành công", score: 98, color: "bg-success" },
  { label: "Độ chính xác dữ liệu", score: 96, color: "bg-info" },
  { label: "Bảo mật API", score: 97, color: "bg-success" },
  { label: "Tính ổn định", score: 94, color: "bg-info" },
];

const reviews = [
  { author: "Nguyễn Văn Hùng", org: "VietinBank", date: "05/04/2026", stars: 5, content: "API ổn định, độ trễ thấp <100ms. Tài liệu rõ ràng, dễ tích hợp." },
  { author: "Trần Thị Lan", org: "SSI", date: "01/04/2026", stars: 5, content: "Rate limit cao, đáp ứng tốt nhu cầu realtime. OAuth 2.0 chuẩn, an toàn." },
  { author: "Lê Minh Đức", org: "Techcombank", date: "28/03/2026", stars: 4, content: "Tốt, mong muốn bổ sung webhook và batch endpoint cho khối lượng lớn." },
  { author: "Phạm Quốc Bảo", org: "MB Bank", date: "20/03/2026", stars: 5, content: "Schema response nhất quán, phiên bản hóa rõ ràng. Đội support phản hồi nhanh." },
];

const SellerApiProductDetail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id } = useParams();
  const [status, setStatus] = useState<ProductStatus>("Đang bán");
  const [customerView, setCustomerView] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean; title: string; desc: string; action: () => void;
  }>({ open: false, title: "", desc: "", action: () => {} });

  const handleStatusChange = (newStatus: ProductStatus, msg: string) => {
    setStatus(newStatus);
    toast.success(msg);
    setConfirmDialog(prev => ({ ...prev, open: false }));
  };

  const handleDelete = () => {
    toast.success("Đã xóa dịch vụ API");
    navigate("/seller/products");
  };

  const handleEdit = () => navigate(`/seller/api-products/${id ?? "API-TC-001"}/edit`);

  const getButtons = () => {
    const btns: { label: string; icon: typeof Eye; onClick: () => void }[] = [];
    if (["Đang bán", "Nháp", "Chờ tiếp nhận", "Chờ duyệt"].includes(status)) {
      btns.push({
        label: "Xem như khách hàng", icon: customerView ? EyeOff : Eye,
        onClick: () => setCustomerView(!customerView),
      });
    }
    if (["Nháp", "Từ chối tiếp nhận", "Từ chối duyệt"].includes(status)) {
      btns.push({
        label: "Gửi duyệt", icon: Send,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận gửi duyệt", desc: "Đăng ký sẽ được gửi đến đơn vị tiếp nhận.", action: () => handleStatusChange("Chờ tiếp nhận", "Đã gửi duyệt") }),
      });
    }
    if (["Đang bán", "Nháp", "Từ chối tiếp nhận", "Từ chối duyệt"].includes(status)) {
      btns.push({ label: "Chỉnh sửa", icon: Pencil, onClick: handleEdit });
    }
    if (status === "Chờ tiếp nhận") {
      btns.push(
        { label: "Tiếp nhận", icon: Inbox, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận tiếp nhận", desc: "Đăng ký sẽ chuyển sang Chờ duyệt.", action: () => handleStatusChange("Chờ duyệt", "Đã tiếp nhận đăng ký") }) },
        { label: "Từ chối tiếp nhận", icon: XCircle, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận từ chối tiếp nhận", desc: "Đăng ký sẽ chuyển sang Từ chối tiếp nhận.", action: () => handleStatusChange("Từ chối tiếp nhận", "Đã từ chối tiếp nhận") }) },
        { label: "Thu hồi gửi duyệt", icon: RotateCcw, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi gửi duyệt", desc: "Đăng ký sẽ thu hồi về Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi gửi duyệt") }) },
      );
    }
    if (status === "Chờ duyệt") {
      btns.push(
        { label: "Duyệt", icon: ThumbsUp, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận duyệt", desc: "Đăng ký sẽ được duyệt và mở bán.", action: () => handleStatusChange("Đang bán", "Đã duyệt và mở bán dịch vụ API") }) },
        { label: "Từ chối duyệt", icon: Ban, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận từ chối duyệt", desc: "Đăng ký sẽ chuyển sang Từ chối duyệt.", action: () => handleStatusChange("Từ chối duyệt", "Đã từ chối duyệt") }) },
        { label: "Thu hồi đăng ký", icon: RotateCcw, onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi đăng ký", desc: "Đăng ký chưa được duyệt sẽ được thu hồi về Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi đăng ký") }) },
      );
    }
    if (status === "Đang bán") {
      btns.push({
        label: "Thu hồi đăng ký", icon: RotateCcw,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi đăng ký", desc: "Dịch vụ API sẽ ngừng bán và quay về Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi đăng ký") }),
      });
    }
    if (["Nháp", "Chờ duyệt", "Từ chối duyệt"].includes(status)) {
      btns.push({
        label: "Xóa", icon: Trash2,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận xóa", desc: "Bạn có chắc chắn muốn xóa đăng ký này? Hành động không thể hoàn tác.", action: handleDelete }),
      });
    }
    return btns;
  };

  const buttons = getButtons();

  const statusBadgeClass: Record<ProductStatus, string> = {
    "Nháp": "bg-info text-info-foreground",
    "Chờ tiếp nhận": "bg-warning text-warning-foreground",
    "Từ chối tiếp nhận": "bg-destructive text-destructive-foreground",
    "Chờ duyệt": "bg-warning text-warning-foreground",
    "Đang bán": "bg-success text-success-foreground",
    "Từ chối duyệt": "bg-destructive text-destructive-foreground",
  };

  return (
    <div className="space-y-6">
      {searchParams.get("from") === "order" ? (
        <button onClick={() => navigate(`/seller/orders/${searchParams.get("orderId")}`)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại Chi tiết đơn hàng
        </button>
      ) : (
        <Link to="/seller/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại Sản phẩm của tôi
        </Link>
      )}

      {customerView && (
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-3 flex items-center justify-between">
          <p className="text-sm text-warning font-medium">👁 Đang xem ở chế độ khách hàng</p>
          <Button size="sm" variant="outline" onClick={() => setCustomerView(false)}>Thoát chế độ xem</Button>
        </div>
      )}

      {/* Hero */}
      <div className="bg-navy-gradient rounded-xl p-8 text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-start justify-between">
          <div className="flex gap-5">
            <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Database className="w-8 h-8 text-gold" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="text-sm opacity-80">{id ?? "API-TC-001"}</span>
                <Badge className={statusBadgeClass[status]}>{status}</Badge>
                <Badge className="bg-warning text-warning-foreground">Top API</Badge>
              </div>
              <h1 className="text-3xl font-bold mb-1">API tra cứu điểm tín dụng SME realtime</h1>
              <p className="text-base opacity-80 mb-2">(SME Credit Score Realtime API)</p>
              <p className="text-base opacity-80 max-w-2xl">
                REST API tra cứu điểm tín dụng doanh nghiệp SME · Phản hồi &lt;100ms · Rate limit 1000 req/phút · OAuth 2.0 · Phù hợp cho ngân hàng, fintech, công ty cho thuê tài chính.
              </p>
              <div className="flex items-center gap-6 mt-4">
                <div>
                  <p className="text-sm opacity-60">Giá</p>
                  <p className="text-xl font-bold text-gold">3.500 ₫/lượt gọi</p>
                </div>
                <div>
                  <p className="text-sm opacity-60">Lượt gọi</p>
                  <p className="font-bold">1.2M lượt</p>
                </div>
                {!customerView && (
                  <div>
                    <p className="text-sm opacity-60">Doanh thu 2026</p>
                    <p className="font-bold">4.200.000.000 ₫</p>
                  </div>
                )}
                <div>
                  <p className="text-sm opacity-60">Đánh giá</p>
                  <p className="font-bold flex items-center gap-1">
                    <Star className="w-4 h-4 text-warning fill-warning" /> 4,9/5 (62 reviews)
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            {buttons.map(btn => (
              <Button key={btn.label} variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 gap-2" onClick={btn.onClick}>
                <btn.icon className="w-4 h-4" /> {btn.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      {!customerView && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { title: "Doanh thu tháng", value: "360.000.000 ₫", icon: DollarSign, change: "+22,5%", color: "bg-gold" },
            { title: "Lượt gọi tháng", value: "102.857", icon: ShoppingCart, change: "+15,2%", color: "bg-info" },
            { title: "Lượt xem tài liệu", value: "8.420", icon: Eye, change: "+28,1%", color: "bg-success" },
            { title: "Tỷ lệ thành công", value: "98,4%", icon: TrendingUp, change: "+0,4%", color: "bg-warning" },
          ].map((s) => (
            <Card key={s.title}>
              <CardContent className="p-5 flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.title}</p>
                  <p className="text-3xl font-bold mt-1">{s.value}</p>
                  <p className="text-sm text-success mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {s.change}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-5 h-5 text-primary-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Revenue chart + Status */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {!customerView && (
          <Card className="xl:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Doanh thu 12 tháng</CardTitle>
                  <p className="text-sm text-muted-foreground">Tổng: 2.691.000.000 ₫ · Trung bình: 224.250.000 ₫/tháng</p>
                </div>
                <Badge variant="outline" className="text-success border-success gap-1">
                  <TrendingUp className="w-3 h-3" /> +35% YoY
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `${v}tr`} domain={[0, 400]} ticks={[0, 100, 200, 300, 400]} />
                  <Tooltip formatter={(value: number) => [`${value} triệu ₫`, "Doanh thu"]} labelStyle={{ fontWeight: 600 }} contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-4 gap-4 pt-4 border-t mt-4">
                {[
                  { label: "Khách mới", value: "12", sub: "+4 tháng này", color: "text-success" },
                  { label: "Khách quay lại", value: "85%", sub: "+5% YoY", color: "text-success" },
                  { label: "Giá TB/lượt", value: "3.500 ₫", sub: "", color: "" },
                  { label: "Lifetime value", value: "320.000.000 ₫", sub: "", color: "" },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <p className="text-xs text-muted-foreground">{m.label}</p>
                    <p className="text-lg font-bold">{m.value}</p>
                    {m.sub && <p className={`text-xs ${m.color}`}>{m.sub}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className={customerView ? "xl:col-span-3" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Trạng thái dịch vụ API</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Trạng thái", value: status, dot: true },
              { label: "Ngày đăng", value: "12/01/2025" },
              { label: "Cập nhật lần cuối", value: "02/04/2026" },
              { label: "Phiên bản API", value: "v2.3.1" },
              { label: "Endpoint", value: "/v2/sme/credit-score" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                {item.dot ? (
                  <span className="flex items-center gap-1.5 font-medium text-success">
                    <span className="w-2 h-2 rounded-full bg-success" /> {item.value}
                  </span>
                ) : (
                  <span className="font-medium">{item.value}</span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* API info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin dịch vụ API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Lĩnh vực</p>
              <p className="text-sm font-medium">Tài chính - Ngân hàng</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Danh mục</p>
              <p className="text-sm font-medium">Tín dụng SME</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Tag</p>
              <div className="flex flex-wrap gap-1">
                {["Credit Scoring", "Realtime", "REST"].map(t => (
                  <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Giao thức / Auth</p>
              <p className="text-sm font-medium">REST · OAuth 2.0</p>
            </div>
          </div>

          {/* Technical specs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Rate limit</p>
              <p className="text-sm font-medium">1000 req/phút</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">SLA Uptime</p>
              <p className="text-sm font-medium">99,9%</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Độ trễ trung bình</p>
              <p className="text-sm font-medium">&lt; 100 ms</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Định dạng phản hồi</p>
              <p className="text-sm font-medium">JSON</p>
            </div>
          </div>

          {/* Payment / Refund / Storage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-info/10 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Thông tin thanh toán</p>
                <p className="text-sm font-medium">Trả trước theo gói lượt gọi</p>
                <p className="text-xs text-muted-foreground">Vietcombank · Đã bao gồm VAT 10%</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                <Undo2 className="w-4 h-4 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Chính sách hoàn tiền</p>
                <p className="text-sm font-medium">Hoàn lượt gọi lỗi 5xx</p>
                <p className="text-xs text-muted-foreground">Áp dụng khi tỉ lệ lỗi &gt; 1%/tháng</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                <HardDrive className="w-4 h-4 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Kho lưu trữ log</p>
                <p className="text-sm font-medium">Kho Sàn DLQG · 30 GB</p>
                <p className="text-xs text-muted-foreground">Lưu log truy cập 12 tháng</p>
              </div>
            </div>
          </div>

          <div>
            <p className="font-semibold text-sm mb-2">Tổng quan</p>
            <p className="text-sm text-foreground">
              <strong>API tra cứu điểm tín dụng SME realtime</strong> cung cấp khả năng truy vấn điểm tín dụng (0-1000) cùng xếp hạng AAA→CCC cho hơn 842.000 doanh nghiệp SME tại Việt Nam. Phản hồi &lt;100ms, hỗ trợ OAuth 2.0, rate limit 1000 req/phút, phù hợp cho luồng KYC, scoring, và quản trị rủi ro tín dụng realtime.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-2">Tính năng nổi bật</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Endpoint REST chuẩn JSON",
                "OAuth 2.0 + API Key fallback",
                "Rate limit 1000 req/phút",
                "Phản hồi trung bình < 100 ms",
                "Webhook callback (tuỳ chọn)",
                "Sandbox môi trường thử nghiệm",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top customers + Competitors */}
      {!customerView && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Top khách hàng sử dụng API này</CardTitle>
              <p className="text-sm text-muted-foreground">Xếp theo doanh thu 12 tháng</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {topCustomers.map((c) => (
                <div key={c.rank} className="flex items-center gap-4 p-3 border rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                    {c.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.orders} · {c.lastBuy}</p>
                  </div>
                  <p className="font-bold text-success text-sm">{c.revenue}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">API cạnh tranh</CardTitle>
              <p className="text-sm text-muted-foreground">Dịch vụ tương tự trên Sàn</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {competitors.map((c) => (
                <div key={c.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Star className="w-3 h-3 text-warning fill-warning" /> {c.rating}
                    </p>
                  </div>
                  <p className="font-medium text-sm">{c.price}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quality */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-lg">Chất lượng dịch vụ API (Hội đồng thẩm định)</CardTitle>
            <p className="text-sm text-muted-foreground">Điểm tổng: <strong>96,5/100</strong></p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {qualityMetrics.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-bold">{m.score}/100</span>
                </div>
                <Progress value={m.score} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Đánh giá dịch vụ API</CardTitle>
          <p className="text-sm text-muted-foreground">{reviews.length} đánh giá · Trung bình 4,9/5</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {reviews.map((r, i) => (
            <div key={i} className={i > 0 ? "pt-4 border-t" : ""}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {r.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{r.author}</p>
                    <p className="text-xs text-muted-foreground">{r.org}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{r.date}</p>
              </div>
              <div className="flex items-center gap-0.5 mb-1 ml-10">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star key={si} className={`w-3.5 h-3.5 ${si < r.stars ? "text-warning fill-warning" : "text-muted"}`} />
                ))}
              </div>
              <p className="text-sm text-foreground ml-10">{r.content}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmDialog.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDialog.action}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerApiProductDetail;
