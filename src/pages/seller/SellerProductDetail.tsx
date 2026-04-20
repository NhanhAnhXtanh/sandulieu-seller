import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, DollarSign, ShoppingCart, Eye, TrendingUp,
  Star, CheckCircle, Database, FileText, Trash2, Send, Pencil, EyeOff,
  RotateCcw, Inbox, ThumbsUp, Ban, XCircle, CreditCard, Undo2, HardDrive
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { toast } from "sonner";

type ProductStatus =
  | "Nháp"
  | "Chờ tiếp nhận"
  | "Từ chối tiếp nhận"
  | "Chờ duyệt"
  | "Đang bán"
  | "Từ chối duyệt";

const revenueData = [
  { month: "T5/2025", revenue: 180 },
  { month: "T6/2025", revenue: 200 },
  { month: "T7/2025", revenue: 220 },
  { month: "T8/2025", revenue: 190 },
  { month: "T9/2025", revenue: 250 },
  { month: "T10/2025", revenue: 280 },
  { month: "T11/2025", revenue: 240 },
  { month: "T12/2025", revenue: 300 },
  { month: "T1/2026", revenue: 320 },
  { month: "T2/2026", revenue: 350 },
  { month: "T3/2026", revenue: 380 },
  { month: "T4/2026", revenue: 420 },
];

const topCustomers = [
  { rank: 1, name: "Ngân hàng TMCP Việt Nam", orders: "24 đơn", lastBuy: "Mua gần nhất 2 giờ trước", revenue: "1.152.000.000 ₫" },
  { rank: 2, name: "CTCP Chứng khoán SSI", orders: "18 đơn", lastBuy: "Mua gần nhất 5 giờ trước", revenue: "864.000.000 ₫" },
  { rank: 3, name: "VietinBank", orders: "14 đơn", lastBuy: "Mua gần nhất 1 ngày trước", revenue: "672.000.000 ₫" },
  { rank: 4, name: "Techcombank", orders: "12 đơn", lastBuy: "Mua gần nhất 2 ngày trước", revenue: "576.000.000 ₫" },
  { rank: 5, name: "MB Bank", orders: "10 đơn", lastBuy: "Mua gần nhất 3 ngày trước", revenue: "480.000.000 ₫" },
];

const competitors = [
  { name: "CIC Credit Report", rating: 4.7, price: "52.000.000 ₫" },
  { name: "VietCredit Platinum", rating: 4.5, price: "45.000.000 ₫" },
  { name: "FiinGroup Analytics", rating: 4.6, price: "50.000.000 ₫" },
];

const qualityMetrics = [
  { label: "Tính chính xác", score: 96, color: "bg-success" },
  { label: "Độ đầy đủ", score: 92, color: "bg-info" },
  { label: "Tính nhất quán", score: 95, color: "bg-info" },
  { label: "Tính kịp thời", score: 88, color: "bg-warning" },
  { label: "Hợp lệ (validity)", score: 98, color: "bg-success" },
  { label: "Tính độc nhất", score: 96, color: "bg-info" },
];

const reviews = [
  { author: "Nguyễn Văn Hùng", org: "VietinBank", date: "05/04/2026", stars: 5, content: "Dữ liệu rất chi tiết và chính xác. Hỗ trợ tốt cho việc đánh giá tín dụng doanh nghiệp SME." },
  { author: "Trần Thị Lan", org: "SSI", date: "01/04/2026", stars: 5, content: "Cập nhật kịp thời, schema rõ ràng. Đã tích hợp vào hệ thống scoring nội bộ thành công." },
  { author: "Lê Minh Đức", org: "Techcombank", date: "28/03/2026", stars: 4, content: "Nhìn chung tốt, tuy nhiên một số doanh nghiệp mới thành lập chưa có đủ dữ liệu lịch sử." },
  { author: "Phạm Quốc Bảo", org: "MB Bank", date: "20/03/2026", stars: 5, content: "Chất lượng dữ liệu vượt trội so với các sản phẩm tương tự trên thị trường." },
  { author: "Hoàng Thị Mai", org: "BIDV", date: "15/03/2026", stars: 4, content: "Tốt cho phân tích rủi ro. Mong muốn bổ sung thêm dữ liệu ngành nghề chi tiết hơn." },
];

const SellerProductDetail = () => {
  const navigate = useNavigate();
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
    toast.success("Đã xóa sản phẩm");
    navigate("/seller/products");
  };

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
      btns.push({
        label: "Chỉnh sửa", icon: Pencil,
        onClick: () => navigate("/seller/products/new"),
      });
    }

    if (status === "Chờ tiếp nhận") {
      btns.push({
        label: "Tiếp nhận", icon: Inbox,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận tiếp nhận", desc: "Đăng ký sẽ chuyển sang Chờ duyệt.", action: () => handleStatusChange("Chờ duyệt", "Đã tiếp nhận đăng ký") }),
      });
      btns.push({
        label: "Từ chối tiếp nhận", icon: XCircle,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận từ chối tiếp nhận", desc: "Đăng ký sẽ chuyển sang Từ chối tiếp nhận.", action: () => handleStatusChange("Từ chối tiếp nhận", "Đã từ chối tiếp nhận") }),
      });
      btns.push({
        label: "Thu hồi gửi duyệt", icon: RotateCcw,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi gửi duyệt", desc: "Đăng ký sẽ thu hồi về Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi gửi duyệt") }),
      });
    }

    if (status === "Chờ duyệt") {
      btns.push({
        label: "Duyệt", icon: ThumbsUp,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận duyệt", desc: "Đăng ký sẽ được duyệt và mở bán.", action: () => handleStatusChange("Đang bán", "Đã duyệt và mở bán sản phẩm") }),
      });
      btns.push({
        label: "Từ chối duyệt", icon: Ban,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận từ chối duyệt", desc: "Đăng ký sẽ chuyển sang Từ chối duyệt.", action: () => handleStatusChange("Từ chối duyệt", "Đã từ chối duyệt") }),
      });
      btns.push({
        label: "Thu hồi đăng ký", icon: RotateCcw,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi đăng ký", desc: "Đăng ký chưa được duyệt sẽ được thu hồi về Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi đăng ký") }),
      });
    }

    if (status === "Đang bán") {
      btns.push({
        label: "Thu hồi đăng ký", icon: RotateCcw,
        onClick: () => setConfirmDialog({ open: true, title: "Xác nhận thu hồi đăng ký", desc: "Sản phẩm sẽ ngừng bán và quay về trạng thái Nháp.", action: () => handleStatusChange("Nháp", "Đã thu hồi đăng ký") }),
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
      <Link to="/seller/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Quay lại Sản phẩm của tôi
      </Link>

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
                <span className="text-sm opacity-80">SP-TC-001</span>
                <Badge className={statusBadgeClass[status]}>{status}</Badge>
                <Badge className="bg-warning text-warning-foreground">Best Seller</Badge>
              </div>
              <h1 className="text-3xl font-bold mb-1">Báo cáo tín dụng doanh nghiệp toàn diện</h1>
              <p className="text-base opacity-80 mb-2">(Comprehensive Corporate Credit Report)</p>
              <p className="text-base opacity-80 max-w-2xl">
                Phân tích tín dụng 360° cho doanh nghiệp · 842.000 DN trong cơ sở dữ liệu · Cập nhật hàng tuần · Phù hợp cho ngân hàng, tổ chức tài chính, quỹ đầu tư.
              </p>
              <div className="flex items-center gap-6 mt-4">
                <div>
                  <p className="text-sm opacity-60">Giá</p>
                  <p className="text-xl font-bold text-gold">48.000.000 ₫/bộ/quý</p>
                </div>
                <div>
                  <p className="text-sm opacity-60">Đã bán</p>
                  <p className="font-bold">142 lượt</p>
                </div>
                {!customerView && (
                  <div>
                    <p className="text-sm opacity-60">Doanh thu 2026</p>
                    <p className="font-bold">2.840.000.000 ₫</p>
                  </div>
                )}
                <div>
                  <p className="text-sm opacity-60">Đánh giá</p>
                  <p className="font-bold flex items-center gap-1">
                    <Star className="w-4 h-4 text-warning fill-warning" /> 4,9/5 (48 reviews)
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

      {/* Stats - hidden in customer view */}
      {!customerView && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { title: "Doanh thu tháng", value: "420.000.000 ₫", icon: DollarSign, change: "+18,5%", color: "bg-gold" },
            { title: "Đơn hàng tháng", value: "24", icon: ShoppingCart, change: "+12,2%", color: "bg-info" },
            { title: "Lượt xem", value: "12.480", icon: Eye, change: "+32,1%", color: "bg-success" },
            { title: "Tỷ lệ chuyển đổi", value: "8,4%", icon: TrendingUp, change: "+2,4%", color: "bg-warning" },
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

      {/* Revenue chart + Product status */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {!customerView && (
          <Card className="xl:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Doanh thu 12 tháng</CardTitle>
                  <p className="text-sm text-muted-foreground">Tổng: 2.840.000.000 ₫ · Trung bình: 236.666.666 ₫/tháng</p>
                </div>
                <Badge variant="outline" className="text-success border-success gap-1">
                  <TrendingUp className="w-3 h-3" /> +32% YoY
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="hsl(var(--muted-foreground))"
                    tickFormatter={(v) => `${v}tr`}
                    domain={[0, 500]}
                    ticks={[0, 100, 200, 300, 400, 500]}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${value} triệu ₫`, "Doanh thu"]}
                    labelStyle={{ fontWeight: 600 }}
                    contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-4 gap-4 pt-4 border-t mt-4">
                {[
                  { label: "Khách mới", value: "18", sub: "+6 tháng này", color: "text-success" },
                  { label: "Khách quay lại", value: "72%", sub: "+8% YoY", color: "text-success" },
                  { label: "Giá trị TB/đơn", value: "20.000.000 ₫", sub: "", color: "" },
                  { label: "Lifetime value", value: "142.000.000 ₫", sub: "", color: "" },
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
            <CardTitle className="text-lg">Trạng thái sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Trạng thái", value: status, dot: true },
              { label: "Ngày đăng", value: "12/01/2025" },
              { label: "Cập nhật lần cuối", value: "02/04/2026" },
              { label: "Tần suất cập nhật", value: "Hàng tuần" },
              { label: "Số bản ghi", value: "842.000" },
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

      {/* Product info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin sản phẩm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Meta info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Lĩnh vực</p>
              <p className="text-sm font-medium">Tài chính - Ngân hàng</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Danh mục</p>
              <p className="text-sm font-medium">Tín dụng doanh nghiệp</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Tag</p>
              <div className="flex flex-wrap gap-1">
                {["Tín dụng", "Doanh nghiệp", "Xếp hạng"].map(t => (
                  <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Định dạng dữ liệu</p>
              <p className="text-sm font-medium">API, CSV</p>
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
                <p className="text-sm font-medium">Chuyển khoản, Ví điện tử</p>
                <p className="text-xs text-muted-foreground">Vietcombank · Đã bao gồm VAT 10%</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                <Undo2 className="w-4 h-4 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Chính sách hoàn tiền</p>
                <p className="text-sm font-medium">Hoàn 100% trong 7 ngày</p>
                <p className="text-xs text-muted-foreground">Áp dụng khi dữ liệu sai schema &gt; 5%</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
                <HardDrive className="w-4 h-4 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Kho lưu trữ</p>
                <p className="text-sm font-medium">Kho Sàn DLQG · 50 GB</p>
                <p className="text-xs text-muted-foreground">Khu vực Hà Nội · Lưu 12 tháng</p>
              </div>
            </div>
          </div>
          {/* Detail */}
          <div>
            <p className="font-semibold text-sm mb-2">Tổng quan</p>
            <p className="text-sm text-foreground">
              <strong>Báo cáo tín dụng doanh nghiệp toàn diện</strong> cung cấp phân tích 360° về sức khỏe tín dụng của hơn 842.000 doanh nghiệp đang hoạt động tại Việt Nam. Bao gồm điểm tín dụng (0-1000), xếp hạng AAA→CCC theo chuẩn S&P, lịch sử thanh toán, nợ xấu, và các chỉ số tài chính trọng yếu.
            </p>
          </div>
          <div>
            <p className="font-semibold text-sm mb-2">Nội dung bộ dữ liệu</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "842.000 doanh nghiệp đang hoạt động",
                "Điểm tín dụng 0-1000 (cập nhật hàng tuần)",
                "Xếp hạng AAA → CCC theo chuẩn S&P",
                "Lịch sử thanh toán 5 năm gần nhất",
                "Nợ xấu nhóm 1-5 (nếu có)",
                "Doanh thu & lợi nhuận 3 năm",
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

      {/* Top customers + Competitors — hidden in customer view */}
      {!customerView && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Top khách hàng mua sản phẩm này</CardTitle>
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
              <CardTitle className="text-lg">Đối thủ cạnh tranh</CardTitle>
              <p className="text-sm text-muted-foreground">Sản phẩm tương tự trên Sàn</p>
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

      {/* Data Quality */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-lg">Chất lượng dữ liệu (Hội đồng thẩm định)</CardTitle>
            <p className="text-sm text-muted-foreground">Điểm tổng: <strong>94,2/100</strong></p>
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
          <CardTitle className="text-lg">Đánh giá sản phẩm</CardTitle>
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

      {/* Confirm Dialog */}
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

export default SellerProductDetail;
