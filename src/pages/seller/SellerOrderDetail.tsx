import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, FileText, FileSignature, Handshake, CreditCard, Wallet, Database,
  CheckCircle2, Clock, XCircle, Eye, Download, Edit3, MessageSquare, ShieldCheck,
  Building2, Calendar, Hash, Package, Link2, History, Copy, Receipt, KeyRound,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

type OrderStatus =
  | "awaiting_contract"
  | "negotiating"
  | "awaiting_signature"
  | "signed"
  | "awaiting_payment"
  | "paid"
  | "delivering"
  | "completed"
  | "cancelled";

const STEPS: { key: OrderStatus; label: string; icon: any }[] = [
  { key: "awaiting_contract", label: "Lập hợp đồng", icon: FileText },
  { key: "negotiating", label: "Thương thảo", icon: Handshake },
  { key: "awaiting_signature", label: "Ký hợp đồng", icon: FileSignature },
  { key: "awaiting_payment", label: "Thanh toán", icon: CreditCard },
  { key: "delivering", label: "Bàn giao dữ liệu", icon: Database },
  { key: "completed", label: "Hoàn thành", icon: CheckCircle2 },
];

const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  awaiting_contract:  { label: "Chờ lập hợp đồng",   className: "bg-muted text-foreground" },
  negotiating:        { label: "Đang thương thảo",   className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  awaiting_signature: { label: "Chờ ký hợp đồng",    className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  signed:             { label: "Đã ký hợp đồng",     className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  awaiting_payment:   { label: "Chờ thanh toán",     className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  paid:               { label: "Đã thanh toán",      className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  delivering:         { label: "Đang bàn giao",      className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  completed:          { label: "Hoàn thành",         className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  cancelled:          { label: "Từ chối / Hủy",      className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]" },
};

// Map status -> active step index (1-based concept). cancelled = -1.
const STEP_INDEX: Record<OrderStatus, number> = {
  awaiting_contract: 0,
  negotiating: 1,
  awaiting_signature: 2,
  signed: 2,
  awaiting_payment: 3,
  paid: 3,
  delivering: 4,
  completed: 5,
  cancelled: -1,
};

const mockOrder = {
  id: "ORD-20260401-002",
  createdAt: "01/04/2026 09:24",
  status: "negotiating" as OrderStatus,
  orderType: "Đặt mua qua đăng ký khai thác",
  registrationCode: "DK-20260330-018",
  buyer: {
    name: "Ngân hàng TMCP Á Châu",
    code: "ACB-DATA-01",
    contact: "Nguyễn Thị Mai — Giám đốc Dữ liệu",
    email: "mai.nt@acb.com.vn",
    phone: "0901 234 567",
  },
  seller: {
    name: "Công ty CP Dữ liệu Quốc gia",
    code: "NDC-SELLER",
    contact: "Trần Văn Hùng — Phụ trách kinh doanh",
  },
  product: {
    code: "SP-BDS-2025-003",
    name: "Dữ liệu thị trường BĐS TP.HCM 2025",
    exploitForm: "API trực tiếp",
    package: "Gói doanh nghiệp — 12 tháng",
    duration: "12 tháng kể từ ngày bàn giao",
    conditions: "Chỉ sử dụng nội bộ, không chia sẻ với bên thứ ba, không re-sale",
  },
  contract: {
    code: "HD-20260402-002",
    status: "Đang thương thảo (v3)",
    initialValue: 380_000_000,
    negotiatedValue: 350_000_000,
    finalValue: null as number | null,
    terms: [
      "Thời hạn khai thác: 12 tháng",
      "Hình thức bàn giao: API trực tiếp + Sandbox",
      "Cam kết SLA 99.5%",
      "Bảo mật dữ liệu theo Nghị định 13/2023/NĐ-CP",
    ],
    file: "HopDong_HD-20260402-002_v3.pdf",
    history: [
      { date: "01/04/2026 09:24", actor: "Hệ thống", note: "Tạo đơn từ đăng ký khai thác DK-20260330-018" },
      { date: "01/04/2026 14:10", actor: "Bên bán", note: "Lập hợp đồng phiên bản v1 — giá trị 380.000.000đ" },
      { date: "02/04/2026 08:32", actor: "Bên mua", note: "Đề nghị giảm giá còn 340.000.000đ, kéo dài SLA" },
      { date: "02/04/2026 16:45", actor: "Bên bán", note: "Phản hồi v2 — chốt giá 360.000.000đ" },
      { date: "03/04/2026 10:12", actor: "Bên mua", note: "Đề xuất v3 — 350.000.000đ kèm điều khoản hỗ trợ kỹ thuật" },
    ],
  },
  payment: {
    amount: 350_000_000,
    method: "Chuyển khoản qua cổng thanh toán Sàn",
    status: "Chưa thanh toán",
    paidAt: "—",
    txCode: "—",
    invoice: "—",
  },
  delivery: {
    method: "API trực tiếp + Sandbox",
    files: ["dataset_bds_hcm_2025_metadata.json"],
    apiEndpoint: "https://api.sandulieu.vn/v1/bds-hcm-2025",
    sandbox: "SBX-BDS-HCM-2025-ACB",
    deliveredAt: "—",
    expireAt: "—",
    handoverDoc: "—",
  },
  timeline: [
    { date: "01/04/2026 09:24", title: "Đăng ký khai thác được phê duyệt", done: true },
    { date: "01/04/2026 14:10", title: "Bên bán lập hợp đồng điện tử (v1)", done: true },
    { date: "02–03/04/2026",   title: "Hai bên thương thảo nội dung hợp đồng", done: true, current: true },
    { date: "—", title: "Ký hợp đồng điện tử bằng OTP", done: false },
    { date: "—", title: "Bên mua thực hiện thanh toán", done: false },
    { date: "—", title: "Hệ thống ghi nhận doanh thu", done: false },
    { date: "—", title: "Bàn giao dữ liệu / cấp quyền khai thác", done: false },
    { date: "—", title: "Hoàn thành đơn hàng", done: false },
  ],
};

const fmtVND = (v: number | null) =>
  v == null ? "—" : v.toLocaleString("vi-VN") + " đ";

const SellerOrderDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [order, setOrder] = useState({ ...mockOrder, id: id || mockOrder.id });
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [negotiateOpen, setNegotiateOpen] = useState(false);
  const [negotiateMsg, setNegotiateMsg] = useState("");

  const meta = STATUS_META[order.status];
  const activeIdx = STEP_INDEX[order.status];
  const cancelled = order.status === "cancelled";

  const advance = (next: OrderStatus, msg: string) => {
    setOrder(o => ({ ...o, status: next }));
    toast({ title: msg });
  };

  const renderActions = () => {
    switch (order.status) {
      case "awaiting_contract":
        return (
          <>
            <Button onClick={() => advance("negotiating", "Đã lập hợp đồng — chuyển sang thương thảo")}>
              <FileText className="w-4 h-4 mr-2" />Lập hợp đồng
            </Button>
          </>
        );
      case "negotiating":
        return (
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Edit3 className="w-4 h-4 mr-2" />Chỉnh sửa hợp đồng
            </Button>
            <Button variant="outline" onClick={() => setNegotiateOpen(true)}>
              <MessageSquare className="w-4 h-4 mr-2" />Gửi thương thảo
            </Button>
            <Button onClick={() => advance("awaiting_signature", "Đã chốt nội dung — chờ ký hợp đồng")}>
              <Handshake className="w-4 h-4 mr-2" />Chốt nội dung
            </Button>
          </>
        );
      case "awaiting_signature":
        return (
          <>
            <Button variant="outline">
              <Eye className="w-4 h-4 mr-2" />Xem bản hợp đồng
            </Button>
            <Button onClick={() => setOtpOpen(true)}>
              <KeyRound className="w-4 h-4 mr-2" />Ký hợp đồng (OTP)
            </Button>
          </>
        );
      case "signed":
        return (
          <>
            <Button variant="outline">
              <FileSignature className="w-4 h-4 mr-2" />Xem hợp đồng đã ký
            </Button>
            <Button onClick={() => advance("awaiting_payment", "Đã gửi yêu cầu thanh toán tới bên mua")}>
              <CreditCard className="w-4 h-4 mr-2" />Yêu cầu thanh toán
            </Button>
          </>
        );
      case "awaiting_payment":
        return (
          <>
            <Button variant="outline"><Receipt className="w-4 h-4 mr-2" />Gửi nhắc thanh toán</Button>
            <Button onClick={() => advance("paid", "Đã ghi nhận thanh toán và doanh thu")}>
              <Wallet className="w-4 h-4 mr-2" />Xác nhận đã thanh toán
            </Button>
          </>
        );
      case "paid":
        return (
          <Button onClick={() => advance("delivering", "Bắt đầu bàn giao dữ liệu")}>
            <Database className="w-4 h-4 mr-2" />Bàn giao dữ liệu
          </Button>
        );
      case "delivering":
        return (
          <Button onClick={() => advance("completed", "Đơn hàng đã hoàn thành")}>
            <CheckCircle2 className="w-4 h-4 mr-2" />Hoàn thành đơn hàng
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/seller/orders")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-foreground">{order.id}</h1>
              <Badge className={meta.className}>{meta.label}</Badge>
            </div>
            <p className="text-base text-muted-foreground mt-1">
              Tạo lúc {order.createdAt} · {order.orderType} · Đăng ký gốc {order.registrationCode}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <Button variant="outline"><Download className="w-4 h-4 mr-2" />Xuất đơn hàng</Button>
          {!cancelled && renderActions()}
        </div>
      </div>

      {/* Progress steps */}
      <Card>
        <CardContent className="p-6">
          {cancelled ? (
            <div className="flex items-center gap-3 text-[hsl(var(--destructive))]">
              <XCircle className="w-5 h-5" />
              <span className="font-medium">Đơn hàng đã bị từ chối / hủy</span>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              {STEPS.map((s, i) => {
                const done = i < activeIdx;
                const current = i === activeIdx;
                const Icon = s.icon;
                return (
                  <div key={s.key} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-2 min-w-0">
                      <div
                        className={
                          "w-11 h-11 rounded-full flex items-center justify-center border-2 " +
                          (done
                            ? "bg-[hsl(var(--success))] border-[hsl(var(--success))] text-[hsl(var(--success-foreground))]"
                            : current
                            ? "bg-primary border-primary text-primary-foreground"
                            : "bg-background border-border text-muted-foreground")
                        }
                      >
                        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                      </div>
                      <span
                        className={
                          "text-sm text-center " +
                          (current ? "font-semibold text-foreground" : "text-muted-foreground")
                        }
                      >
                        {s.label}
                      </span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div
                        className={
                          "h-0.5 flex-1 mx-2 " +
                          (i < activeIdx ? "bg-[hsl(var(--success))]" : "bg-border")
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: main sections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Thông tin chung */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Hash className="w-5 h-5 text-primary" />Thông tin chung đơn hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
              <InfoRow label="Mã đơn hàng" value={order.id} />
              <InfoRow label="Ngày tạo đơn" value={order.createdAt} />
              <InfoRow label="Trạng thái" value={<Badge className={meta.className}>{meta.label}</Badge>} />
              <InfoRow label="Loại giao dịch" value={order.orderType} />
              <InfoRow label="Bên mua" value={
                <div>
                  <div className="font-medium text-foreground flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />{order.buyer.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{order.buyer.contact}</div>
                  <div className="text-sm text-muted-foreground">{order.buyer.email} · {order.buyer.phone}</div>
                </div>
              } />
              <InfoRow label="Bên bán" value={
                <div>
                  <div className="font-medium text-foreground flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-muted-foreground" />{order.seller.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{order.seller.contact}</div>
                </div>
              } />
            </CardContent>
          </Card>

          {/* Sản phẩm */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />Thông tin sản phẩm / dữ liệu
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate(`/seller/products`)}>
                <Eye className="w-4 h-4 mr-2" />Xem chi tiết sản phẩm
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
              <InfoRow label="Mã sản phẩm" value={order.product.code} />
              <InfoRow label="Tên sản phẩm" value={order.product.name} />
              <InfoRow label="Hình thức khai thác" value={order.product.exploitForm} />
              <InfoRow label="Gói khai thác" value={order.product.package} />
              <InfoRow label="Thời hạn sử dụng" value={order.product.duration} />
              <InfoRow label="Điều kiện khai thác" value={order.product.conditions} />
            </CardContent>
          </Card>

          {/* Hợp đồng & thương thảo */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-primary" />Hợp đồng & thương thảo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="info">
                <TabsList>
                  <TabsTrigger value="info">Thông tin hợp đồng</TabsTrigger>
                  <TabsTrigger value="terms">Điều khoản đã thống nhất</TabsTrigger>
                  <TabsTrigger value="history">Lịch sử thương thảo</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 text-base">
                  <InfoRow label="Số hợp đồng" value={order.contract.code} />
                  <InfoRow label="Trạng thái hợp đồng" value={order.contract.status} />
                  <InfoRow label="Giá trị đề xuất ban đầu" value={fmtVND(order.contract.initialValue)} />
                  <InfoRow label="Giá trị thương thảo" value={fmtVND(order.contract.negotiatedValue)} />
                  <InfoRow label="Giá chốt cuối cùng" value={
                    <span className="font-semibold text-[hsl(var(--gold))]">
                      {fmtVND(order.contract.finalValue ?? order.contract.negotiatedValue)}
                    </span>
                  } />
                  <InfoRow label="File hợp đồng" value={
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span>{order.contract.file}</span>
                      <Button variant="ghost" size="sm"><Download className="w-3.5 h-3.5" /></Button>
                    </div>
                  } />
                </TabsContent>
                <TabsContent value="terms" className="mt-4 space-y-2">
                  {order.contract.terms.map((t, i) => (
                    <div key={i} className="flex items-start gap-2 text-base">
                      <CheckCircle2 className="w-4 h-4 mt-1 text-[hsl(var(--success))]" />
                      <span>{t}</span>
                    </div>
                  ))}
                </TabsContent>
                <TabsContent value="history" className="mt-4">
                  <div className="relative pl-5">
                    <div className="absolute left-1.5 top-1 bottom-1 w-px bg-border" />
                    {order.contract.history.map((h, i) => (
                      <div key={i} className="relative pb-4 last:pb-0">
                        <div className="absolute -left-3.5 top-1.5 w-2.5 h-2.5 rounded-full bg-primary" />
                        <div className="text-sm text-muted-foreground">{h.date} · {h.actor}</div>
                        <div className="text-base text-foreground">{h.note}</div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Thanh toán */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />Thanh toán & doanh thu
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
              <InfoRow label="Giá trị thanh toán" value={
                <span className="font-semibold text-foreground">{fmtVND(order.payment.amount)}</span>
              } />
              <InfoRow label="Phương thức thanh toán" value={order.payment.method} />
              <InfoRow label="Trạng thái thanh toán" value={
                <Badge className={
                  order.status === "paid" || order.status === "delivering" || order.status === "completed"
                    ? "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]"
                    : "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]"
                }>
                  {order.status === "paid" || order.status === "delivering" || order.status === "completed"
                    ? "Đã thanh toán" : order.payment.status}
                </Badge>
              } />
              <InfoRow label="Ngày thanh toán" value={order.payment.paidAt} />
              <InfoRow label="Mã giao dịch" value={order.payment.txCode} />
              <InfoRow label="Hóa đơn/chứng từ" value={
                <Button variant="link" className="p-0 h-auto" disabled={order.payment.invoice === "—"}>
                  <Receipt className="w-4 h-4 mr-1" />{order.payment.invoice}
                </Button>
              } />
              {(order.status === "paid" || order.status === "delivering" || order.status === "completed") && (
                <div className="col-span-2 p-3 rounded-lg bg-[hsl(var(--success))]/10 border border-[hsl(var(--success))]/30 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[hsl(var(--success))]" />
                  Hệ thống đã ghi nhận doanh thu {fmtVND(order.payment.amount)} cho đơn này.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bàn giao */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" />Bàn giao dữ liệu / khai thác
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
              <InfoRow label="Phương thức bàn giao" value={order.delivery.method} />
              <InfoRow label="Endpoint API" value={
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-muted-foreground" />
                  <code className="text-sm">{order.delivery.apiEndpoint}</code>
                  <Button variant="ghost" size="sm"><Copy className="w-3.5 h-3.5" /></Button>
                </div>
              } />
              <InfoRow label="Sandbox được cấp" value={order.delivery.sandbox} />
              <InfoRow label="File bàn giao" value={
                <ul className="space-y-1">
                  {order.delivery.files.map(f => (
                    <li key={f} className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />{f}
                    </li>
                  ))}
                </ul>
              } />
              <InfoRow label="Ngày bàn giao" value={order.delivery.deliveredAt} />
              <InfoRow label="Thời hạn khai thác" value={order.delivery.expireAt} />
              <InfoRow label="Biên bản bàn giao" value={order.delivery.handoverDoc} />
            </CardContent>
          </Card>
        </div>

        {/* Right: timeline */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />Tiến trình xử lý
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-5">
                <div className="absolute left-1.5 top-2 bottom-2 w-px bg-border" />
                {order.timeline.map((t, i) => (
                  <div key={i} className="relative pb-5 last:pb-0">
                    <div className={
                      "absolute -left-3.5 top-1 w-3 h-3 rounded-full border-2 " +
                      (t.done && !t.current
                        ? "bg-[hsl(var(--success))] border-[hsl(var(--success))]"
                        : t.current
                        ? "bg-primary border-primary"
                        : "bg-background border-border")
                    } />
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" />{t.date}
                    </div>
                    <div className={
                      "text-base " + (t.current ? "font-semibold text-foreground" : t.done ? "text-foreground" : "text-muted-foreground")
                    }>
                      {t.title}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tổng kết</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-base">
              <Row k="Giá trị đơn" v={<span className="font-semibold text-[hsl(var(--gold))]">{fmtVND(order.contract.negotiatedValue)}</span>} />
              <Row k="Hợp đồng" v={order.contract.code} />
              <Row k="Bên mua" v={order.buyer.name} />
              <Row k="Bên bán" v={order.seller.name} />
              <Separator />
              <Row k="Trạng thái" v={<Badge className={meta.className}>{meta.label}</Badge>} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* OTP Sign Dialog */}
      <Dialog open={otpOpen} onOpenChange={setOtpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ký hợp đồng điện tử bằng OTP</DialogTitle>
            <DialogDescription>
              Mã OTP đã được gửi tới số điện thoại đăng ký. Nhập mã 6 số để hoàn tất ký hợp đồng {order.contract.code}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Mã OTP</Label>
            <Input maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} placeholder="••••••" className="text-center tracking-[0.5em] text-lg" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOtpOpen(false)}>Hủy</Button>
            <Button onClick={() => { setOtpOpen(false); setOtp(""); advance("awaiting_payment", "Ký hợp đồng thành công — chờ thanh toán"); }}>
              <ShieldCheck className="w-4 h-4 mr-2" />Xác nhận ký
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Contract Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chỉnh sửa hợp đồng</DialogTitle>
            <DialogDescription>Cập nhật giá trị và điều khoản hợp đồng {order.contract.code}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label>Giá trị đề xuất (VND)</Label><Input type="number" defaultValue={order.contract.negotiatedValue} /></div>
            <div><Label>Ghi chú điều khoản</Label><Textarea rows={4} placeholder="Mô tả thay đổi điều khoản…" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Hủy</Button>
            <Button onClick={() => { setEditOpen(false); toast({ title: "Đã cập nhật bản hợp đồng mới" }); }}>Lưu phiên bản mới</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Negotiate Dialog */}
      <Dialog open={negotiateOpen} onOpenChange={setNegotiateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi thương thảo tới bên mua</DialogTitle>
          </DialogHeader>
          <Textarea rows={5} value={negotiateMsg} onChange={e => setNegotiateMsg(e.target.value)} placeholder="Nội dung trao đổi với bên mua…" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNegotiateOpen(false)}>Hủy</Button>
            <Button onClick={() => { setNegotiateOpen(false); setNegotiateMsg(""); toast({ title: "Đã gửi nội dung thương thảo" }); }}>Gửi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <div className="text-sm text-muted-foreground mb-1">{label}</div>
    <div className="text-base text-foreground">{value}</div>
  </div>
);

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex items-center justify-between">
    <span className="text-muted-foreground">{k}</span>
    <span className="text-foreground">{v}</span>
  </div>
);

export default SellerOrderDetail;
