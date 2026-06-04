import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft, DollarSign, ShoppingCart, Eye, TrendingUp,
  Star, CheckCircle, Database, Send, Pencil, Ban, PlayCircle,
  History, MessageSquare, Plus, FileText, Shield, RefreshCcw, Tag
} from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { toast } from "sonner";

type ProductStatus = "Nháp" | "Chờ thẩm định" | "Đang bán" | "Từ chối" | "Ngừng bán";

const revenueData = [
  { month: "T5/2025", revenue: 180 }, { month: "T6/2025", revenue: 200 },
  { month: "T7/2025", revenue: 220 }, { month: "T8/2025", revenue: 190 },
  { month: "T9/2025", revenue: 250 }, { month: "T10/2025", revenue: 280 },
  { month: "T11/2025", revenue: 240 }, { month: "T12/2025", revenue: 300 },
  { month: "T1/2026", revenue: 320 }, { month: "T2/2026", revenue: 350 },
  { month: "T3/2026", revenue: 380 }, { month: "T4/2026", revenue: 420 },
];

const topCustomers = [
  { rank: 1, name: "Ngân hàng TMCP Việt Nam", orders: "24 đơn", lastBuy: "Mua gần nhất 2 giờ trước", revenue: "1.152.000.000 ₫" },
  { rank: 2, name: "CTCP Chứng khoán SSI", orders: "18 đơn", lastBuy: "Mua gần nhất 5 giờ trước", revenue: "864.000.000 ₫" },
  { rank: 3, name: "VietinBank", orders: "14 đơn", lastBuy: "Mua gần nhất 1 ngày trước", revenue: "672.000.000 ₫" },
];

type Reply = { id: number; author: string; date: string; content: string };
type ReviewSource = "purchased" | "sandbox";
const initialReviews: Array<{ id: number; author: string; org: string; orgType: string; source: ReviewSource; packageInfo: string; date: string; stars: number; content: string; replies: Reply[] }> = [
  { id: 1, author: "Nguyễn Văn Hùng", org: "VietinBank", orgType: "Doanh nghiệp", source: "purchased", packageInfo: "Gói Doanh nghiệp · 12 tháng · 10.000 request/tháng", date: "05/04/2026", stars: 5, content: "Dữ liệu rất chi tiết và chính xác. Hỗ trợ tốt cho việc đánh giá tín dụng doanh nghiệp SME.", replies: [{ id: 1, author: "Bên bán", date: "06/04/2026", content: "Cảm ơn anh đã tin tưởng sử dụng sản phẩm. Chúng tôi sẽ tiếp tục cải tiến chất lượng." }] },
  { id: 2, author: "Trần Thị Lan", org: "SSI", orgType: "Doanh nghiệp", source: "purchased", packageInfo: "Gói Doanh nghiệp · 6 tháng · 5.000 request/tháng", date: "01/04/2026", stars: 5, content: "Cập nhật kịp thời, schema rõ ràng. Đã tích hợp vào hệ thống scoring nội bộ thành công.", replies: [] },
  { id: 3, author: "Lê Minh Đức", org: "Techcombank", orgType: "Doanh nghiệp", source: "sandbox", packageInfo: "Dùng thử Sandbox · 14 ngày · 1.000 request", date: "28/03/2026", stars: 4, content: "Nhìn chung tốt, tuy nhiên một số doanh nghiệp mới thành lập chưa có đủ dữ liệu lịch sử.", replies: [] },
];

const initialChangelog = [
  { date: "02/04/2026", version: "v2.3.0", versionName: "Bổ sung doanh nghiệp công nghệ Q1/2026", note: "Bổ sung 12.000 doanh nghiệp mới ngành công nghệ. Cập nhật điểm tín dụng quý 1/2026." },
  { date: "15/01/2026", version: "v2.2.0", versionName: "Tối ưu schema response", note: "Tối ưu schema response, giảm 30% kích thước payload. Bổ sung trường ngành nghề chi tiết VSIC cấp 4." },
  { date: "10/10/2025", version: "v2.1.0", versionName: "Cập nhật chuẩn S&P", note: "Cập nhật xếp hạng theo chuẩn S&P mới. Thêm chỉ số nợ xấu nhóm 5." },
];

const initialLifecycle = [
  { date: "12/01/2025 09:30", actor: "Nguyễn Văn A (Bên bán)", action: "Tạo sản phẩm", note: "Khởi tạo bản nháp ban đầu" },
  { date: "12/01/2025 14:15", actor: "Nguyễn Văn A (Bên bán)", action: "Lưu nháp", note: "" },
  { date: "13/01/2025 08:20", actor: "Nguyễn Văn A (Bên bán)", action: "Gửi thẩm định", note: "Hoàn thiện đầy đủ thông tin" },
  { date: "15/01/2025 10:45", actor: "Hội đồng thẩm định", action: "Duyệt", note: "Đạt yêu cầu chất lượng dữ liệu (94,2/100)" },
  { date: "02/04/2026 16:00", actor: "Nguyễn Văn A (Bên bán)", action: "Cập nhật phiên bản v2.3.0", note: "Bổ sung dữ liệu doanh nghiệp công nghệ" },
];

const SellerProductDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const customerView = searchParams.get("customerView") === "1";
  const initialStatus = (searchParams.get("status") as ProductStatus) || "Đang bán";
  const productFormat = (searchParams.get("format") as "file" | "db" | "api") || "api";
  // demo: assume there ARE customers using the old version (so toggling off "keepOld" should error)
  const customersOnOldVersion = 7;

  const [status, setStatus] = useState<ProductStatus>(initialStatus);
  const [stoppedBySeller, setStoppedBySeller] = useState(true);
  const [reviews, setReviews] = useState(initialReviews);
  const [changelog, setChangelog] = useState(initialChangelog);
  const [lifecycle, setLifecycle] = useState(initialLifecycle);
  const [replyDraft, setReplyDraft] = useState<Record<number, string>>({});
  const [editingReply, setEditingReply] = useState<{ reviewId: number; replyId: number } | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [versionDialog, setVersionDialog] = useState(false);
  const [newVersion, setNewVersion] = useState({
    code: "", name: "", note: "", keepOld: true,
    fileData: "", dictionary: "", baseUrl: "", schema: "", apiDoc: ""
  });

  useEffect(() => {
    if (window.location.hash === "#reviews") {
      setTimeout(() => {
        document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean; title: string; desc: string; needNote?: boolean; noteLabel?: string; action: (note?: string) => void;
  }>({ open: false, title: "", desc: "", action: () => {} });
  const [confirmNote, setConfirmNote] = useState("");

  const addLifecycle = (action: string, note = "") =>
    setLifecycle(prev => [...prev, {
      date: new Date().toLocaleString("vi-VN"),
      actor: "Nguyễn Văn A (Bên bán)", action, note,
    }]);

  const handleConfirm = () => {
    confirmDialog.action(confirmNote);
    setConfirmDialog(prev => ({ ...prev, open: false }));
    setConfirmNote("");
  };

  const openCustomerView = () => {
    const url = `/seller/products/${id ?? "1"}?customerView=1&status=${encodeURIComponent(status)}`;
    window.open(url, "_blank");
  };

  const getButtons = () => {
    const btns: { label: string; icon: typeof Eye; variant?: "default" | "outline"; onClick: () => void }[] = [];
    if (status === "Đang bán") {
      btns.push({ label: "Xem như khách hàng", icon: Eye, onClick: openCustomerView });
      btns.push({ label: "Chỉnh sửa", icon: Pencil, onClick: () => navigate("/seller/products/new") });
      btns.push({
        label: "Ngừng bán", icon: Ban,
        onClick: () => setConfirmDialog({
          open: true, title: "Xác nhận ngừng bán",
          desc: "Sản phẩm sẽ chuyển sang trạng thái Ngừng bán và không còn hiển thị trên Sàn.",
          needNote: true, noteLabel: "Lý do ngừng bán",
          action: (note) => { setStatus("Ngừng bán"); setStoppedBySeller(true); addLifecycle("Ngừng bán (bên bán)", note || ""); toast.success("Đã ngừng bán sản phẩm"); }
        })
      });
    }
    if (status === "Nháp") {
      btns.push({ label: "Xem như khách hàng", icon: Eye, onClick: openCustomerView });
      btns.push({ label: "Chỉnh sửa", icon: Pencil, onClick: () => navigate("/seller/products/new") });
      btns.push({
        label: "Gửi thẩm định", icon: Send,
        onClick: () => setConfirmDialog({
          open: true, title: "Xác nhận gửi thẩm định",
          desc: "Sản phẩm sẽ được gửi đến hội đồng thẩm định.",
          action: () => { setStatus("Chờ thẩm định"); addLifecycle("Gửi thẩm định"); toast.success("Đã gửi thẩm định"); }
        })
      });
    }
    if (status === "Chờ thẩm định") {
      btns.push({ label: "Xem như khách hàng", icon: Eye, onClick: openCustomerView });
    }
    if (status === "Từ chối") {
      btns.push({ label: "Chỉnh sửa", icon: Pencil, onClick: () => navigate("/seller/products/new") });
    }
    if (status === "Ngừng bán" && stoppedBySeller) {
      btns.push({
        label: "Mở bán", icon: PlayCircle,
        onClick: () => setConfirmDialog({
          open: true, title: "Xác nhận mở bán lại",
          desc: "Sản phẩm sẽ được mở bán trở lại trên Sàn.",
          action: () => { setStatus("Đang bán"); addLifecycle("Mở bán lại"); toast.success("Đã mở bán sản phẩm"); }
        })
      });
    }
    return btns;
  };

  const buttons = customerView ? [] : getButtons();

  const statusBadgeClass: Record<ProductStatus, string> = {
    "Nháp": "bg-info text-info-foreground",
    "Chờ thẩm định": "bg-warning text-warning-foreground",
    "Đang bán": "bg-success text-success-foreground",
    "Từ chối": "bg-destructive text-destructive-foreground",
    "Ngừng bán": "bg-muted text-muted-foreground",
  };

  const handleSubmitReply = (reviewId: number) => {
    const text = (replyDraft[reviewId] || "").trim();
    if (!text) return;
    const date = new Date().toLocaleDateString("vi-VN");
    setReviews(prev => prev.map(r => r.id === reviewId
      ? { ...r, replies: [...r.replies, { id: Date.now(), author: "Bên bán", date, content: text }] }
      : r));
    setReplyDraft(prev => ({ ...prev, [reviewId]: "" }));
    toast.success("Đã gửi phản hồi");
  };

  const handleSaveEditReply = () => {
    if (!editingReply) return;
    const text = editDraft.trim();
    if (!text) return;
    setReviews(prev => prev.map(r => r.id === editingReply.reviewId
      ? { ...r, replies: r.replies.map(rep => rep.id === editingReply.replyId ? { ...rep, content: text } : rep) }
      : r));
    setEditingReply(null);
    setEditDraft("");
    toast.success("Đã cập nhật phản hồi");
  };

  const handleSaveVersion = () => {
    if (!newVersion.code.trim() || !newVersion.name.trim() || !newVersion.note.trim()) {
      toast.error("Vui lòng nhập đầy đủ Mã, Tên phiên bản và Nội dung cập nhật");
      return;
    }
    if (productFormat !== "api" && !newVersion.fileData.trim()) {
      toast.error("Vui lòng cung cấp File dữ liệu");
      return;
    }
    if (productFormat === "api" && (!newVersion.baseUrl.trim() || !newVersion.schema.trim())) {
      toast.error("Vui lòng cung cấp Base URL và Schema response mẫu");
      return;
    }
    if (!newVersion.keepOld && customersOnOldVersion > 0) {
      toast.error(`Không thể hủy phiên bản cũ — đang có ${customersOnOldVersion} khách hàng sử dụng. Bắt buộc giữ phiên bản cũ.`);
      return;
    }
    const date = new Date().toLocaleDateString("vi-VN");
    setChangelog(prev => [{ date, version: newVersion.code, versionName: newVersion.name, note: newVersion.note }, ...prev]);
    addLifecycle(`Cập nhật phiên bản ${newVersion.code} - ${newVersion.name}`, newVersion.keepOld ? "Giữ nguyên phiên bản cũ" : "Hủy phiên bản cũ");
    toast.success("Đã cập nhật phiên bản mới (không cần duyệt lại)");
    setVersionDialog(false);
    setNewVersion({ code: "", name: "", note: "", keepOld: true, fileData: "", dictionary: "", baseUrl: "", schema: "", apiDoc: "" });
  };

  return (
    <div className="space-y-6">
      {!customerView && (
        searchParams.get("from") === "order" ? (
          <button onClick={() => navigate(`/seller/orders/${searchParams.get("orderId")}`)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Quay lại Chi tiết đơn hàng
          </button>
        ) : searchParams.get("from") === "ratings" ? (
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Quay lại Đánh giá chất lượng
          </button>
        ) : (
          <Link to="/seller/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Quay lại Sản phẩm của tôi
          </Link>
        )
      )}

      {customerView && (
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-3">
          <p className="text-sm text-warning font-medium">👁 Đang xem ở chế độ khách hàng (tab xem trước)</p>
        </div>
      )}

      {/* Hero */}
      <div className="bg-navy-gradient rounded-xl p-8 text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-start justify-between gap-6">
          <div className="flex gap-5">
            <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Database className="w-8 h-8 text-gold" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="text-sm opacity-80">SP-TC-001</span>
                <Badge className={statusBadgeClass[status]}>{status}</Badge>
                {!customerView && <Badge className="bg-warning text-warning-foreground">Best Seller</Badge>}
              </div>
              <h1 className="text-3xl font-bold mb-1">Báo cáo tín dụng doanh nghiệp toàn diện</h1>
              <p className="text-base opacity-80 max-w-2xl">
                Phân tích tín dụng 360° cho doanh nghiệp · 842.000 DN trong CSDL · Cập nhật hàng tuần.
              </p>
              <div className="flex items-center gap-6 mt-4 flex-wrap">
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
                    <Star className="w-4 h-4 text-warning fill-warning" /> 4,9/5 ({reviews.length} reviews)
                  </p>
                </div>
              </div>
            </div>
          </div>
          {buttons.length > 0 && (
            <div className="flex flex-col gap-2 shrink-0">
              {buttons.map(btn => (
                <Button key={btn.label} variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 gap-2" onClick={btn.onClick}>
                  <btn.icon className="w-4 h-4" /> {btn.label}
                </Button>
              ))}
              {status === "Đang bán" && !customerView && (
                <Button variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 gap-2" onClick={() => setVersionDialog(true)}>
                  <RefreshCcw className="w-4 h-4" /> Cập nhật phiên bản
                </Button>
              )}
            </div>
          )}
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

      {/* Revenue chart - seller only */}
      {!customerView && (
        <Card>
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
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `${v}tr`} />
                <Tooltip formatter={(v: number) => [`${v} triệu ₫`, "Doanh thu"]} contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Trạng thái sản phẩm - hiển thị ở chế độ khách hàng */}
      {customerView && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Trạng thái sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {[
              { label: "Trạng thái", value: status, dot: true },
              { label: "Ngày đăng", value: "12/01/2025" },
              { label: "Cập nhật lần cuối", value: "02/04/2026" },
              { label: "Tần suất cập nhật", value: "Hàng quý" },
              { label: "Số bản ghi", value: "842.000" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-base py-3 first:pt-0 last:pb-0">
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
      )}

      {/* Product info - reorganized matching wizard steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thông tin sản phẩm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Section 1: General info */}
          <section>
            <p className="font-semibold text-base mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-info" /> 1. Thông tin chung</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div><p className="text-xs text-muted-foreground mb-1">Loại sản phẩm</p><p className="text-sm font-medium">Gói dữ liệu</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Loại dịch vụ</p><p className="text-sm font-medium">Bộ dữ liệu</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Gói dịch vụ</p><p className="text-sm font-medium">Doanh nghiệp</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Lĩnh vực</p><p className="text-sm font-medium">Tài chính - Ngân hàng</p></div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Tag</p>
                <div className="flex flex-wrap gap-1">
                  {["Tín dụng", "Doanh nghiệp", "Xếp hạng"].map(t => (
                    <Badge key={t} variant="outline" className="text-xs gap-1"><Tag className="w-3 h-3" />{t}</Badge>
                  ))}
                </div>
              </div>
              <div><p className="text-xs text-muted-foreground mb-1">Nguồn gốc dữ liệu</p><p className="text-sm font-medium">Tổng hợp từ NHNN, GDT, CIC</p></div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold mb-1">Tổng quan</p>
                <p className="text-sm text-foreground">Báo cáo tín dụng doanh nghiệp toàn diện cung cấp phân tích 360° về sức khỏe tín dụng của hơn 842.000 doanh nghiệp đang hoạt động tại Việt Nam.</p>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Nội dung bộ dữ liệu</p>
                <div className="grid grid-cols-2 gap-2">
                  {["842.000 doanh nghiệp đang hoạt động", "Điểm tín dụng 0-1000 (cập nhật hàng tuần)", "Xếp hạng AAA → CCC theo chuẩn S&P", "Lịch sử thanh toán 5 năm gần nhất", "Nợ xấu nhóm 1-5", "Doanh thu & lợi nhuận 3 năm"].map((it, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm"><CheckCircle className="w-4 h-4 text-success shrink-0" /><span>{it}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Data structure */}
          <section className="pt-4 border-t">
            <p className="font-semibold text-base mb-3 flex items-center gap-2"><Database className="w-4 h-4 text-info" /> 2. Cấu trúc dữ liệu</p>
            {productFormat === "api" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><p className="text-xs text-muted-foreground mb-1">Định dạng dữ liệu</p><p className="text-sm font-medium">API</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Hình thức khai thác</p><p className="text-sm font-medium">API Gateway</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Kiểu API</p><p className="text-sm font-medium">REST</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Cơ chế xác thực</p><p className="text-sm font-medium">OAuth2</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Tần suất cập nhật</p><p className="text-sm font-medium">Thời gian thực</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Base URL</p><p className="text-sm font-medium break-all">https://api.sandulieu.gov.vn/credit/v2</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Rate limit</p><p className="text-sm font-medium">1.000 req/phút</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Định dạng response</p><p className="text-sm font-medium">JSON</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Tài liệu API</p><p className="text-sm font-medium text-info underline cursor-pointer">api-docs.pdf</p></div>
              </div>
            ) : productFormat === "file" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><p className="text-xs text-muted-foreground mb-1">Định dạng dữ liệu</p><p className="text-sm font-medium">File</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Hình thức khai thác</p><p className="text-sm font-medium">Tải xuống</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Tần suất cập nhật</p><p className="text-sm font-medium">Hàng quý</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Loại file</p><p className="text-sm font-medium">CSV</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">File dữ liệu</p><p className="text-sm font-medium text-info underline cursor-pointer">data-v2.3.csv</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Data dictionary</p><p className="text-sm font-medium text-info underline cursor-pointer">data-dictionary.pdf</p></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><p className="text-xs text-muted-foreground mb-1">Định dạng dữ liệu</p><p className="text-sm font-medium">DB</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Hình thức khai thác</p><p className="text-sm font-medium">Khai thác qua Sandbox</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Tần suất cập nhật</p><p className="text-sm font-medium">Hàng tháng</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">DB nguồn</p><p className="text-sm font-medium">PostgreSQL · prod-db.cic.gov.vn / credit_db / public</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">File dữ liệu</p><p className="text-sm font-medium text-info underline cursor-pointer">dump-v2.3.sql</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Data dictionary</p><p className="text-sm font-medium text-info underline cursor-pointer">schema-doc.pdf</p></div>
              </div>
            )}
          </section>

          {/* Section 3: Pricing */}
          <section className="pt-4 border-t">
            <p className="font-semibold text-base mb-3 flex items-center gap-2"><DollarSign className="w-4 h-4 text-info" /> 3. Giá bán</p>
            {productFormat === "api" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><p className="text-xs text-muted-foreground mb-1">Giới hạn sử dụng</p><p className="text-sm font-medium">Phiên bản hiện tại và các phiên bản cập nhật</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Hình thức giá</p><p className="text-sm font-medium">Theo mức sử dụng</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Giá tham chiếu</p><p className="text-sm font-medium">2.000 ₫ / lượt gọi</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">VAT</p><p className="text-sm font-medium">Đã bao gồm</p></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><p className="text-xs text-muted-foreground mb-1">Giới hạn sử dụng</p><p className="text-sm font-medium">Phiên bản hiện tại và các phiên bản cập nhật</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Hình thức giá</p><p className="text-sm font-medium">Giá cố định</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Giá tham chiếu</p><p className="text-sm font-medium">48.000.000 ₫</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">Đơn vị tính</p><p className="text-sm font-medium">VND/bộ/quý</p></div>
                <div><p className="text-xs text-muted-foreground mb-1">VAT</p><p className="text-sm font-medium">Đã bao gồm</p></div>
              </div>
            )}
          </section>

          {/* Section 4: Policies */}
          <section className="pt-4 border-t">
            <p className="font-semibold text-base mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-info" /> 4. Chính sách</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div><p className="text-xs text-muted-foreground mb-1">Mục đích sử dụng</p><p className="text-sm font-medium">Thương mại</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Chính sách AI</p><p className="text-sm font-medium">Cho phép huấn luyện AI</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Chia sẻ dữ liệu</p><p className="text-sm font-medium">Không cho phép chia sẻ lại</p></div>
              <div className="col-span-full"><p className="text-xs text-muted-foreground mb-1">Giấy phép sử dụng</p><p className="text-sm font-medium">Giấy phép thương mại — đính kèm <span className="text-info underline cursor-pointer">license.pdf</span></p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Thời hạn dùng thử</p><p className="text-sm font-medium">30 ngày</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Chu kỳ thanh toán</p><p className="text-sm font-medium">Tháng</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Hoàn tiền</p><p className="text-sm font-medium">Có hỗ trợ</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Thời hạn hoàn tiền</p><p className="text-sm font-medium">7 ngày</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Mức hoàn tiền tối đa</p><p className="text-sm font-medium">100%</p></div>
              <div className="col-span-full"><p className="text-xs text-muted-foreground mb-1">Điều kiện hoàn tiền</p><p className="text-sm font-medium">Áp dụng khi dữ liệu sai schema &gt; 5% hoặc API downtime &gt; 1% trong tháng.</p></div>
            </div>
          </section>
        </CardContent>
      </Card>

      {/* Changelog - visible to both seller & customer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><RefreshCcw className="w-4 h-4" /> Lịch sử cập nhật phiên bản</CardTitle>
          <p className="text-sm text-muted-foreground">{changelog.length} phiên bản</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {changelog.map((c, i) => (
            <div key={i} className="flex gap-4 p-3 border rounded-lg">
              <div className="shrink-0 text-center min-w-[100px]">
                <Badge variant="outline" className="font-mono">{c.version}</Badge>
                <p className="text-xs text-muted-foreground mt-1">{c.date}</p>
              </div>
              <div className="min-w-0">
                {c.versionName && <p className="text-sm font-semibold mb-0.5">{c.versionName}</p>}
                <p className="text-sm text-foreground">{c.note}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Top customers - seller only */}
      {!customerView && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top khách hàng khai thác dữ liệu</CardTitle>
            <p className="text-sm text-muted-foreground">Xếp theo doanh thu 12 tháng</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCustomers.map((c) => (
              <div key={c.rank} className="flex items-center gap-4 p-3 border rounded-lg">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">{c.rank}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.orders} · {c.lastBuy}</p>
                </div>
                <p className="font-bold text-success text-sm">{c.revenue}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Reviews with reply */}
      <Card id="reviews">
        <CardHeader>
          <CardTitle className="text-lg">Đánh giá sản phẩm</CardTitle>
          <p className="text-sm text-muted-foreground">{reviews.length} đánh giá · Trung bình 4,9/5</p>
        </CardHeader>
        <CardContent className="space-y-5">
          {reviews.map((r, i) => (
            <div key={r.id} className={i > 0 ? "pt-4 border-t" : ""}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-2 flex-1">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">{r.author.charAt(0)}</div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{r.author} <span className="text-xs font-normal text-muted-foreground">· {r.org}</span></p>
                      <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">{r.orgType}</span>
                    </div>
                    <div>
                      {r.source === "purchased" ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-success/10 text-success font-medium">✓ Đã xác minh sử dụng</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-info/10 text-info font-medium">Đánh giá từ môi trường Sandbox</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{r.packageInfo}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground shrink-0 ml-2">{r.date}</p>
              </div>
              <div className="flex items-center gap-0.5 mb-1 ml-10">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star key={si} className={`w-3.5 h-3.5 ${si < r.stars ? "text-warning fill-warning" : "text-muted"}`} />
                ))}
              </div>
              <p className="text-sm text-foreground ml-10">{r.content}</p>

              {r.replies.length > 0 && (
                <div className="ml-10 mt-2 space-y-2">
                  {r.replies.map(rep => (
                    <div key={rep.id} className="p-3 bg-muted/40 border-l-2 border-info rounded">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-info flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Phản hồi từ bên bán · {rep.date}</p>
                        {!customerView && editingReply?.replyId !== rep.id && (
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-xs gap-1" onClick={() => { setEditingReply({ reviewId: r.id, replyId: rep.id }); setEditDraft(rep.content); }}>
                            <Pencil className="w-3 h-3" /> Sửa
                          </Button>
                        )}
                      </div>
                      {editingReply?.replyId === rep.id ? (
                        <div className="space-y-2">
                          <Textarea value={editDraft} onChange={(e) => setEditDraft(e.target.value)} rows={2} />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleSaveEditReply}>Lưu</Button>
                            <Button size="sm" variant="outline" onClick={() => { setEditingReply(null); setEditDraft(""); }}>Hủy</Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm">{rep.content}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!customerView && (
                <div className="ml-10 mt-2 space-y-2">
                  <Textarea
                    placeholder={r.replies.length > 0 ? "Gửi phản hồi tiếp theo..." : "Viết phản hồi cho đánh giá này..."}
                    value={replyDraft[r.id] || ""}
                    onChange={(e) => setReplyDraft(prev => ({ ...prev, [r.id]: e.target.value }))}
                    rows={2}
                  />
                  <Button size="sm" onClick={() => handleSubmitReply(r.id)} className="gap-1">
                    <Send className="w-3 h-3" /> Gửi phản hồi
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Lifecycle - seller only */}
      {!customerView && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><History className="w-4 h-4" /> Tiến trình vòng đời sản phẩm</CardTitle>
            <p className="text-sm text-muted-foreground">Lịch sử thao tác (chỉ hiển thị với bên bán)</p>
          </CardHeader>
          <CardContent>
            <div className="relative pl-6 space-y-4">
              <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
              {[...lifecycle].reverse().map((e, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[18px] top-1.5 w-3 h-3 rounded-full bg-info border-2 border-background" />
                  <p className="text-sm font-semibold">{e.action}</p>
                  <p className="text-xs text-muted-foreground">{e.date} · {e.actor}</p>
                  {e.note && <p className="text-sm mt-1 text-muted-foreground italic">Ghi chú: {e.note}</p>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Confirm Dialog */}
      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => { setConfirmDialog(prev => ({ ...prev, open })); if (!open) setConfirmNote(""); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmDialog.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          {confirmDialog.needNote && (
            <div className="space-y-2">
              <Label>{confirmDialog.noteLabel}</Label>
              <Textarea value={confirmNote} onChange={(e) => setConfirmNote(e.target.value)} placeholder="Nhập ghi chú..." />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Version update dialog */}
      <Dialog open={versionDialog} onOpenChange={setVersionDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Cập nhật phiên bản mới</DialogTitle>
            <DialogDescription>Cập nhật phiên bản dữ liệu mới không yêu cầu thẩm định lại. Để chỉnh sửa thông tin/giá/cấu hình, sử dụng nút "Chỉnh sửa" (sẽ phải gửi duyệt lại).</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Mã phiên bản <span className="text-destructive">*</span></Label>
                <Input value={newVersion.code} onChange={(e) => setNewVersion(p => ({ ...p, code: e.target.value }))} placeholder="v2.4.0" />
              </div>
              <div>
                <Label>Tên phiên bản <span className="text-destructive">*</span></Label>
                <Input value={newVersion.name} onChange={(e) => setNewVersion(p => ({ ...p, name: e.target.value }))} placeholder="VD: Bổ sung dữ liệu Q2/2026" />
              </div>
            </div>
            <div>
              <Label>Nội dung cập nhật <span className="text-destructive">*</span></Label>
              <Textarea value={newVersion.note} onChange={(e) => setNewVersion(p => ({ ...p, note: e.target.value }))} placeholder="Mô tả những thay đổi trong phiên bản này..." rows={3} />
            </div>

            {(productFormat === "file" || productFormat === "db") && (
              <>
                <div>
                  <Label>File dữ liệu <span className="text-destructive">*</span></Label>
                  <Input value={newVersion.fileData} onChange={(e) => setNewVersion(p => ({ ...p, fileData: e.target.value }))} placeholder={productFormat === "db" ? "dump-v2.4.sql" : "data-v2.4.csv"} />
                </div>
                <div>
                  <Label>Data dictionary</Label>
                  <Input value={newVersion.dictionary} onChange={(e) => setNewVersion(p => ({ ...p, dictionary: e.target.value }))} placeholder="data-dictionary-v2.4.pdf" />
                </div>
              </>
            )}

            {productFormat === "api" && (
              <>
                <div>
                  <Label>Base URL <span className="text-destructive">*</span></Label>
                  <Input value={newVersion.baseUrl} onChange={(e) => setNewVersion(p => ({ ...p, baseUrl: e.target.value }))} placeholder="https://api.sandulieu.gov.vn/credit/v2" />
                </div>
                <div>
                  <Label>Schema response mẫu <span className="text-destructive">*</span></Label>
                  <Textarea value={newVersion.schema} onChange={(e) => setNewVersion(p => ({ ...p, schema: e.target.value }))} placeholder='{"company_id":"...","credit_score":850,...}' rows={3} />
                </div>
                <div>
                  <Label>Tài liệu API</Label>
                  <Input value={newVersion.apiDoc} onChange={(e) => setNewVersion(p => ({ ...p, apiDoc: e.target.value }))} placeholder="api-spec-v2.4.yaml" />
                </div>
              </>
            )}

            <div className="flex items-start gap-3 p-3 bg-muted/30 rounded">
              <input type="checkbox" id="keepOld" className="mt-1" checked={newVersion.keepOld} onChange={(e) => setNewVersion(p => ({ ...p, keepOld: e.target.checked }))} />
              <Label htmlFor="keepOld" className="cursor-pointer leading-snug">
                Giữ nguyên phiên bản cũ (khách đang dùng có thể tiếp tục sử dụng)
                {!newVersion.keepOld && customersOnOldVersion > 0 && (
                  <span className="block text-xs text-destructive mt-1">⚠ Đang có {customersOnOldVersion} khách hàng sử dụng phiên bản cũ — bắt buộc giữ phiên bản cũ.</span>
                )}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVersionDialog(false)}>Hủy</Button>
            <Button onClick={handleSaveVersion} className="gap-1"><Plus className="w-4 h-4" /> Phát hành phiên bản</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerProductDetail;
