import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft, FileText, FileSignature, Handshake, CreditCard, Wallet, Database,
  CheckCircle2, Clock, XCircle, Eye, Download, ShieldCheck,
  Building2, Calendar, Hash, Package, Link2, History, Copy, Receipt, ExternalLink,
  Plus, AlertCircle, RotateCcw, Loader2, PauseCircle, Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { getContractIdForOrder, subscribeContractDrafts } from "@/data/contractDrafts";

type PaymentStatusKey = "pending" | "processing" | "hold" | "paid" | "refund" | "cancelled";
const PAYMENT_STATUS_META: Record<PaymentStatusKey, { label: string; className: string }> = {
  pending:    { label: "Chờ thanh toán", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  processing: { label: "Đang xử lý",     className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  hold:       { label: "Tạm giữ",        className: "bg-muted text-foreground border" },
  paid:       { label: "Đã thanh toán",  className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  refund:     { label: "Hoàn tiền",      className: "bg-blue-500 text-white" },
  cancelled:  { label: "Đã hủy",         className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]" },
};

type OrderStatus =
  | "created"
  | "awaiting_payment"
  | "delivering"
  | "completed"
  | "cancelled"
  | "refunded";

const STEPS: { key: OrderStatus; label: string; icon: any }[] = [
  { key: "created",          label: "Tạo mới",        icon: Sparkles },
  { key: "awaiting_payment", label: "Chờ thanh toán", icon: CreditCard },
  { key: "delivering",       label: "Đang bàn giao",  icon: Database },
  { key: "completed",        label: "Hoàn thành",     icon: CheckCircle2 },
];

const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  created:          { label: "Tạo mới",         className: "bg-muted text-foreground border" },
  awaiting_payment: { label: "Chờ thanh toán",  className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  delivering:       { label: "Đang bàn giao",   className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  completed:        { label: "Hoàn thành",      className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  cancelled:        { label: "Đã hủy",          className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]" },
  refunded:         { label: "Hoàn tiền",       className: "bg-blue-500 text-white" },
};

const STEP_INDEX: Record<OrderStatus, number> = {
  created: 0,
  awaiting_payment: 1,
  delivering: 2,
  completed: 3,
  cancelled: -1,
  refunded: -1,
};

const mockOrder = {
  id: "ORD-20260401-002",
  createdAt: "01/04/2026 09:24",
  status: "awaiting_payment" as OrderStatus,
  orderType: "Đặt mua qua yêu cầu khai thác",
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
    refundPolicy: {
      allowed: true,
      withinDays: 7,
      note: "Cho phép hoàn tiền trong vòng 7 ngày kể từ ngày thanh toán nếu chưa bàn giao dữ liệu hoặc dữ liệu không đúng cam kết SLA. Phí xử lý hoàn tiền 2% giá trị đơn.",
    },
  },
  contract: {
    id: "HD-20260402-002",
    code: "HD-20260402-002",
    status: "Đang thương thảo (v3)",
    value: 350_000_000,
  },
  payment: {
    amount: 350_000_000,
    method: "Chuyển khoản qua cổng thanh toán Sàn",
    statusKey: "pending" as PaymentStatusKey,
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
    { date: "01/04/2026 09:24", title: "Yêu cầu khai thác được phê duyệt", done: true },
    { date: "01/04/2026 14:10", title: "Bên mua lập hợp đồng điện tử (v1)", done: true },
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
  const location = useLocation();
  const originFrom = (location.state as { from?: string } | null)?.from;
  const handleBack = () => (originFrom ? navigate(originFrom) : navigate(-1));
  const { id } = useParams();
  const [order, setOrder] = useState({ ...mockOrder, id: id || mockOrder.id });
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("sla_violation");
  const [refundType, setRefundType] = useState<"full" | "partial">("full");
  const [refundAmount, setRefundAmount] = useState<string>(String(mockOrder.payment.amount));
  const [refundNote, setRefundNote] = useState("");

  const meta = STATUS_META[order.status];
  const activeIdx = STEP_INDEX[order.status];
  const cancelled = order.status === "cancelled";
  const paidLike = order.status === "delivering" || order.status === "completed";
  const paymentMeta = PAYMENT_STATUS_META[order.payment.statusKey];

  // Ràng buộc 1-1: hợp đồng được tra cứu qua store lazy-create theo orderId.
  // Subscribe để re-render khi store thay đổi (vd. quay lại từ trang chi tiết HĐ vừa tạo).
  const [, forceTick] = useState(0);
  useEffect(() => {
    const unsub = subscribeContractDrafts(() => forceTick(x => x + 1));
    return () => { unsub; };
  }, []);
  const linkedContractId = getContractIdForOrder(order.id);
  const hasContract = !!linkedContractId;
  const backState = { from: `/seller/orders/${order.id}` };
  const goNewContract = () =>
    navigate(`/seller/e-contracts/new?orderId=${order.id}`, { state: backState });
  const goContractDetail = () =>
    navigate(`/seller/e-contracts/${linkedContractId}`, { state: backState });

  // Auto-transition theo nghiệp vụ:
  //  - Có hợp đồng được lập từ đơn → bump created sang awaiting_payment
  //  - Khi trạng thái tiền chuyển sang "paid" → bump awaiting_payment sang delivering
  //  - Khi trạng thái tiền chuyển sang "refund" → đặt đơn về "refunded"
  //  - Khi trạng thái tiền là "cancelled" → đặt đơn về "cancelled"
  useEffect(() => {
    setOrder(o => {
      let next: OrderStatus = o.status;
      if (o.status === "created" && hasContract) next = "awaiting_payment";
      if (o.status === "awaiting_payment" && o.payment.statusKey === "paid") next = "delivering";
      if (o.payment.statusKey === "refund" && o.status !== "refunded") next = "refunded";
      if (o.payment.statusKey === "cancelled" && o.status !== "cancelled") next = "cancelled";
      return next === o.status ? o : { ...o, status: next };
    });
  }, [hasContract, order.payment.statusKey]);

  // Điều kiện hiển thị nút Hoàn tiền:
  // 1) Đã thanh toán (status tiền = paid)
  // 2) Chính sách sản phẩm cho phép hoàn tiền
  // 3) Đơn chưa hoàn / chưa hủy
  const canRefund =
    order.product.refundPolicy.allowed &&
    order.payment.statusKey === "paid" &&
    order.status !== "cancelled";

  const advance = (next: OrderStatus, msg: string, paymentKey?: PaymentStatusKey) => {
    setOrder(o => ({
      ...o,
      status: next,
      payment: paymentKey ? { ...o.payment, statusKey: paymentKey } : o.payment,
    }));
    toast({ title: msg });
  };

  const submitRefund = () => {
    setOrder(o => ({
      ...o,
      payment: { ...o.payment, statusKey: "refund" },
    }));
    setRefundOpen(false);
    toast({
      title: "Đã gửi yêu cầu hoàn tiền",
      description: `Loại: ${refundType === "full" ? "Hoàn toàn bộ" : `Hoàn một phần ${Number(refundAmount).toLocaleString("vi-VN")} đ`}. Hệ thống sẽ xử lý theo SLA.`,
    });
  };

  // Theo nghiệp vụ mới: trạng thái Đơn hàng được cập nhật tự động khi:
  //  - created → awaiting_payment: ngay khi 1 hợp đồng được lập từ đơn (xem module Hợp đồng điện tử)
  //  - awaiting_payment → delivering: ngay khi đơn được thanh toán (Ví & Thanh toán)
  //  - delivering → completed: chỉ chuyển bằng tay khi Bên bán xác nhận hoàn thành
  // CTA mặc định ở đây chỉ còn 2 lệnh thủ công: nhắc thanh toán + xác nhận hoàn thành.
  const renderActions = () => {
    switch (order.status) {
      case "created":
        return (
          <Button
            variant="outline"
            onClick={() => navigate(`/seller/e-contracts/new?orderId=${order.id}`)}
          >
            <FileSignature className="w-4 h-4 mr-2" />Lập hợp đồng để chờ thanh toán
          </Button>
        );
      case "awaiting_payment":
        return (
          <Button variant="outline">
            <Receipt className="w-4 h-4 mr-2" />Gửi nhắc thanh toán
          </Button>
        );
      case "delivering":
        return (
          <Button onClick={() => advance("completed", "Đơn hàng đã hoàn thành")}>
            <CheckCircle2 className="w-4 h-4 mr-2" />Xác nhận hoàn thành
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
          <Button variant="ghost" size="icon" onClick={handleBack}>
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
          {canRefund && (
            <Button
              variant="outline"
              className="border-blue-400 text-blue-600 hover:bg-blue-50"
              onClick={() => setRefundOpen(true)}
            >
              <RotateCcw className="w-4 h-4 mr-2" />Hoàn tiền
            </Button>
          )}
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
        <div className="lg:col-span-2 space-y-6">
          {/* Thông tin chung */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Hash className="w-5 h-5 text-primary" />Thông tin chung đơn hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
              <InfoRow label="Ngày tạo đơn" value={order.createdAt} />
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


          {/* Thanh toán - đưa lên ngay dưới Thông tin chung */}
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
              <InfoRow label="Chính sách hoàn tiền" value={
                order.product.refundPolicy.allowed ? (
                  <span className="text-sm">
                    <Badge variant="outline" className="border-blue-400/40 bg-blue-50 text-blue-600 mr-2">Cho phép</Badge>
                    Trong {order.product.refundPolicy.withinDays} ngày kể từ ngày thanh toán
                  </span>
                ) : (
                  <Badge variant="outline" className="border-muted">Không áp dụng</Badge>
                )
              } />
              <InfoRow label="Ngày thanh toán" value={order.payment.paidAt} />
              <InfoRow label="Mã giao dịch" value={order.payment.txCode} />
              <InfoRow label="Hóa đơn/chứng từ" value={
                <Button variant="link" className="p-0 h-auto" disabled={order.payment.invoice === "—"}>
                  <Receipt className="w-4 h-4 mr-1" />{order.payment.invoice}
                </Button>
              } />
              {paidLike && (
                <div className="col-span-2 p-3 rounded-lg bg-[hsl(var(--success))]/10 border border-[hsl(var(--success))]/30 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[hsl(var(--success))]" />
                  Hệ thống đã ghi nhận doanh thu {fmtVND(order.payment.amount)} cho đơn này.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sản phẩm */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />Thông tin sản phẩm / dữ liệu
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => navigate(`/seller/products/${order.product.code}?from=order&orderId=${order.id}`)}>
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

          {/* Bàn giao - đưa ngay dưới Thông tin sản phẩm */}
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

          {/* Thông tin hợp đồng liên kết */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-primary" />Thông tin hợp đồng liên kết
              </CardTitle>
              {hasContract ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/seller/e-contracts/${linkedContractId}`)}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />Xem hợp đồng điện tử
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => navigate(`/seller/e-contracts/new?orderId=${order.id}`)}
                >
                  <Plus className="w-4 h-4 mr-2" />Lập hợp đồng
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {hasContract ? (
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-base">
                  <InfoRow label="Số hợp đồng" value={
                    <span className="font-medium text-foreground">{linkedContractId}</span>
                  } />
                  <InfoRow label="Trạng thái hợp đồng" value={
                    <Badge variant="outline" className="bg-success/10 text-success border-success/40">Đã ký</Badge>
                  } />

                  <InfoRow label="Giá trị hợp đồng" value={
                    <span className="font-semibold text-[hsl(var(--gold))]">{fmtVND(order.contract.value)}</span>
                  } />
                </div>
              ) : (
                <div className="flex items-start gap-3 p-4 rounded-lg border border-dashed bg-muted/30">
                  <AlertCircle className="w-5 h-5 mt-0.5 text-[hsl(var(--warning))]" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/40">
                        Chưa lập hợp đồng
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        Đơn hàng đã duyệt nhưng chưa có hợp đồng điện tử liên kết.
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Bấm <strong>Lập hợp đồng</strong> để khởi tạo hợp đồng (Nháp) trong module Hợp đồng điện tử,
                      đã prefill bên mua, bên bán, sản phẩm và giá trị đơn hàng. Mỗi đơn hàng chỉ có tối đa
                      1 hợp đồng gốc.
                    </p>
                  </div>
                </div>
              )}
              <div className="p-3 rounded-lg bg-muted/50 border text-sm text-muted-foreground flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  Mọi thao tác lập, thương thảo và ký hợp đồng được thực hiện tại module{" "}
                  <button
                    className="text-primary underline underline-offset-2"
                    onClick={() =>
                      hasContract
                        ? navigate(`/seller/e-contracts/${linkedContractId}`)
                        : navigate(`/seller/e-contracts/new?orderId=${order.id}`)
                    }
                  >
                    Hợp đồng điện tử
                  </button>
                  . Màn hình đơn hàng chỉ hiển thị thông tin tổng hợp.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Tổng kết trước, Tiến trình sau */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tổng kết</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-base">
              <Row k="Giá trị đơn" v={<span className="font-semibold text-[hsl(var(--gold))]">{fmtVND(order.payment.amount)}</span>} />
              {hasContract ? (
                <Row k="Hợp đồng" v={
                  <button
                    className="text-primary hover:underline inline-flex items-center gap-1"
                    onClick={() => navigate(`/seller/e-contracts/${linkedContractId}`)}
                  >
                    {linkedContractId}<ExternalLink className="w-3 h-3" />
                  </button>
                } />
              ) : (
                <Row k="Hợp đồng" v={
                  <Badge variant="outline" className="bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/40">
                    Chưa lập
                  </Badge>
                } />
              )}
              <Row k="Bên mua" v={order.buyer.name} />
              <Row k="Bên bán" v={order.seller.name} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />Tiến trình xử lý
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-5">
                <div className="absolute left-1.5 top-2 bottom-2 w-px bg-border" />
                {(() => {
                  const isPaid = order.payment.statusKey === "paid" || paidLike;
                  const isCompleted = order.status === "completed";
                  const steps = [
                    { date: order.timeline[0]?.date || "—", title: "Yêu cầu khai thác được phê duyệt", done: true, current: false },
                    { date: hasContract ? (order.timeline[1]?.date || "—") : "—", title: "Lập hợp đồng điện tử", done: hasContract, current: hasContract && !isPaid && !isCompleted },
                    { date: isPaid ? (order.payment.paidAt !== "—" ? order.payment.paidAt : "—") : "—", title: "Bên mua thanh toán", done: isPaid, current: isPaid && !isCompleted && order.status !== "delivering" ? false : (isPaid && order.status === "delivering" ? false : false) },
                    { date: order.status === "delivering" || isCompleted ? (order.delivery.deliveredAt !== "—" ? order.delivery.deliveredAt : "—") : "—", title: "Bàn giao dữ liệu / cấp quyền khai thác", done: order.status === "delivering" || isCompleted, current: order.status === "delivering" && !isCompleted },
                    { date: isCompleted ? (order.delivery.deliveredAt !== "—" ? order.delivery.deliveredAt : "—") : "—", title: "Hoàn thành đơn hàng", done: isCompleted, current: isCompleted },
                  ];
                  // Mark current as the last done step if no explicit current
                  const hasCurrent = steps.some(s => s.current);
                  if (!hasCurrent) {
                    for (let i = steps.length - 1; i >= 0; i--) {
                      if (steps[i].done) { steps[i].current = true; break; }
                    }
                  }
                  return steps.map((t, i) => (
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
                  ));
                })()}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>


      {/* Refund dialog */}
      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-blue-600" />Yêu cầu hoàn tiền đơn hàng
            </DialogTitle>
            <DialogDescription>
              Áp dụng chính sách hoàn tiền của sản phẩm: trong {order.product.refundPolicy.withinDays} ngày kể từ ngày thanh toán.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 rounded-md bg-muted/50 text-sm">
              <div className="font-medium text-foreground mb-1">Chính sách áp dụng</div>
              <div className="text-muted-foreground">{order.product.refundPolicy.note}</div>
            </div>
            <div className="space-y-2">
              <Label>Lý do hoàn tiền</Label>
              <RadioGroup value={refundReason} onValueChange={setRefundReason}>
                <div className="flex items-center gap-2"><RadioGroupItem value="sla_violation" id="r1" /><Label htmlFor="r1" className="font-normal">Dữ liệu không đạt SLA / sai cam kết</Label></div>
                <div className="flex items-center gap-2"><RadioGroupItem value="not_delivered" id="r2" /><Label htmlFor="r2" className="font-normal">Chưa bàn giao dữ liệu</Label></div>
                <div className="flex items-center gap-2"><RadioGroupItem value="buyer_request" id="r3" /><Label htmlFor="r3" className="font-normal">Bên mua yêu cầu hủy</Label></div>
                <div className="flex items-center gap-2"><RadioGroupItem value="other" id="r4" /><Label htmlFor="r4" className="font-normal">Khác</Label></div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label>Hình thức hoàn tiền</Label>
              <RadioGroup value={refundType} onValueChange={(v) => setRefundType(v as "full" | "partial")} className="flex gap-4">
                <div className="flex items-center gap-2"><RadioGroupItem value="full" id="t1" /><Label htmlFor="t1" className="font-normal">Hoàn toàn bộ ({fmtVND(order.payment.amount)})</Label></div>
                <div className="flex items-center gap-2"><RadioGroupItem value="partial" id="t2" /><Label htmlFor="t2" className="font-normal">Hoàn một phần</Label></div>
              </RadioGroup>
            </div>
            {refundType === "partial" && (
              <div className="space-y-2">
                <Label>Số tiền hoàn (đ)</Label>
                <Input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  max={order.payment.amount}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Ghi chú</Label>
              <Textarea value={refundNote} onChange={(e) => setRefundNote(e.target.value)} placeholder="Mô tả thêm về yêu cầu hoàn tiền..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundOpen(false)}>Hủy</Button>
            <Button onClick={submitRefund} className="bg-blue-600 hover:bg-blue-700 text-white">
              <RotateCcw className="w-4 h-4 mr-2" />Gửi yêu cầu hoàn tiền
            </Button>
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
