import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  ArrowLeft, FileSignature, Download, ShieldCheck, FilePlus2,
  Ban, FileCheck2, AlertTriangle, Lock, KeyRound, Send, Edit3,
  CheckCircle2, CreditCard, Truck, MessageSquare, XCircle
} from "lucide-react";
import { toast } from "sonner";
import {
  eContracts, computeLifecycle, formatVND, generateHash, trustedTimestamp,
  type Amendment, type ContractStatus, type ContractSubStatus
} from "@/data/eContracts";
import OtpSignDialog from "@/components/OtpSignDialog";

const statusColor: Record<ContractStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Đang thương thảo": "bg-info text-info-foreground",
  "Chờ ký": "bg-info text-info-foreground",
  "Chờ thanh toán": "bg-warning text-warning-foreground",
  "Chờ bàn giao": "bg-warning text-warning-foreground",
  "Có hiệu lực": "bg-success text-success-foreground",
  "Hết hiệu lực": "bg-muted text-muted-foreground",
};

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-3 text-sm py-1">
    <span className="text-muted-foreground">{label}</span>
    <span className="col-span-2 font-medium text-foreground">{value}</span>
  </div>
);

const SellerEContractDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const contract = useMemo(() => eContracts.find(c => c.id === id) || eContracts[0], [id]);
  const [, force] = useState(0);
  const refresh = () => force(x => x + 1);

  // Dialogs
  const [otpDialog, setOtpDialog] = useState<{
    open: boolean; party: "Bên mua" | "Bên bán"; signer: string; contact: string;
    onConfirmed: (info: { otpRef: string; signedAt: string; ip: string; device: string }) => void;
    title?: string;
  } | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    sla: contract.legal.sla,
    payment: contract.legal.payment,
    handover: contract.legal.handover,
    dispute: contract.legal.dispute,
    termination: contract.legal.termination,
  });

  const [negoteOpen, setNegoteOpen] = useState(false);
  const [negoteComment, setNegoteComment] = useState("");

  const [amendOpen, setAmendOpen] = useState(false);
  const [amendForm, setAmendForm] = useState<{ kind: Amendment["kind"]; title: string; reason: string; changes: string }>({
    kind: "Hợp đồng điều chỉnh", title: "", reason: "", changes: "",
  });
  const [amendFiles, setAmendFiles] = useState<{ name: string; size: number; type: string }[]>([]);

  const [termOpen, setTermOpen] = useState(false);
  const [termForm, setTermForm] = useState({ initiator: "Bên bán" as "Bên bán" | "Bên mua", reason: "Hai bên thỏa thuận", detail: "" });

  const [settleOpen, setSettleOpen] = useState(false);
  const [settleForm, setSettleForm] = useState({ paymentStatus: "Đã thanh toán đủ", handoverStatus: "Đã bàn giao đủ", remaining: "Không", completed: false });

  const live = computeLifecycle(contract);
  const isImmutable = contract.signatures.length >= 2;

  const addAudit = (user: string, action: string, ip = "-", device = "-", note?: string) => {
    contract.audit.push({
      id: String(Date.now() + Math.random()),
      user, action, timestamp: new Date().toLocaleString("vi-VN"),
      ip, device, note,
    });
  };

  // ===== STEP: Bên bán chỉnh sửa hợp đồng (chỉ khi Nháp / Đang thương thảo) =====
  const canEdit = contract.status === "Nháp" || contract.status === "Đang thương thảo";

  const saveEdit = () => {
    contract.legal = { ...contract.legal, ...editForm };
    addAudit(contract.seller.representative, "Bên bán chỉnh sửa nội dung hợp đồng");
    setEditOpen(false);
    toast.success("Đã lưu nội dung hợp đồng");
    refresh();
  };

  // ===== STEP: Bên bán gửi thương thảo =====
  const sendNegotiation = () => {
    contract.status = "Đang thương thảo";
    contract.subStatus = contract.negotiation.length > 0 ? "Seller đã gửi lại" : undefined;
    contract.negotiation.push({
      id: `N-${contract.negotiation.length + 1}`,
      by: "Bên bán",
      type: contract.negotiation.length > 0 ? "Gửi lại" : "Gửi thương thảo",
      comment: negoteComment || "Bên bán gửi hợp đồng để bên mua xem xét.",
      createdAt: new Date().toLocaleString("vi-VN"),
    });
    addAudit(contract.seller.representative, "Gửi thương thảo hợp đồng");
    setNegoteOpen(false);
    setNegoteComment("");
    toast.success("Đã gửi hợp đồng cho bên mua thương thảo");
    refresh();
  };

  // ===== STEP: Bên mua xác nhận hợp đồng → chuyển Chờ ký =====
  const buyerAccept = () => {
    contract.status = "Chờ ký";
    contract.subStatus = undefined;
    addAudit(contract.buyer.representative, "Bên mua xác nhận hợp đồng — chờ ký OTP");
    toast.success("Bên mua xác nhận hợp đồng. Chuyển sang Chờ ký OTP.");
    refresh();
  };
  const buyerReject = () => {
    contract.subStatus = "Buyer từ chối hợp đồng";
    addAudit(contract.buyer.representative, "Bên mua từ chối hợp đồng");
    toast.success("Bên mua đã từ chối hợp đồng");
    refresh();
  };
  const buyerRequestEdit = (sections: string[], comment: string) => {
    contract.status = "Đang thương thảo";
    contract.subStatus = "Buyer yêu cầu chỉnh sửa";
    contract.negotiation.push({
      id: `N-${contract.negotiation.length + 1}`,
      by: "Bên mua", type: "Yêu cầu chỉnh sửa",
      sections, comment,
      createdAt: new Date().toLocaleString("vi-VN"),
    });
    addAudit(contract.buyer.representative, `Yêu cầu chỉnh sửa: ${sections.join(", ")}`);
    toast.success("Đã gửi yêu cầu chỉnh sửa cho bên bán");
    refresh();
  };

  // ===== STEP: Ký OTP =====
  const finalizeContract = () => {
    contract.hash = generateHash();
    contract.timestamp = trustedTimestamp();
    contract.pdfUrl = `/contracts/${contract.id}.pdf`;
    contract.status = "Chờ thanh toán";
    contract.subStatus = undefined;
    addAudit("system", `Sinh trusted timestamp + integrity hash + PDF bất biến (${contract.hash})`);
    toast.success("Hợp đồng đã được sàn gắn timestamp + hash + PDF. Chuyển sang Chờ thanh toán.");
  };

  const signBuyer = () => {
    setOtpDialog({
      open: true, party: "Bên mua", signer: contract.buyer.representative, contact: contract.buyer.phone,
      title: "Bên mua ký xác nhận hợp đồng",
      onConfirmed: (info) => {
        contract.signatures.push({ party: "Bên mua", signer: contract.buyer.representative, ...info });
        addAudit(contract.buyer.representative, "Bên mua ký OTP", info.ip, info.device, info.otpRef);
        contract.subStatus = "Buyer đã ký";
        toast.success("Bên mua đã ký OTP thành công");
        if (contract.signatures.length >= 2) finalizeContract();
        refresh();
      },
    });
  };
  const signSeller = () => {
    setOtpDialog({
      open: true, party: "Bên bán", signer: contract.seller.representative, contact: contract.seller.phone,
      title: "Bên bán ký xác nhận hợp đồng",
      onConfirmed: (info) => {
        contract.signatures.push({ party: "Bên bán", signer: contract.seller.representative, ...info });
        addAudit(contract.seller.representative, "Bên bán ký OTP", info.ip, info.device, info.otpRef);
        contract.subStatus = "Seller đã ký";
        if (contract.signatures.length >= 2) finalizeContract();
        refresh();
      },
    });
  };

  // ===== STEP: Thanh toán =====
  const confirmPayment = () => {
    contract.payment = { paid: true, paidAt: new Date().toLocaleString("vi-VN"), method: "Chuyển khoản", txnRef: `FT${Date.now().toString().slice(-8)}` };
    contract.status = "Chờ bàn giao";
    addAudit(contract.buyer.representative, `Xác nhận thanh toán hợp đồng (${contract.payment.txnRef})`);
    toast.success("Đã ghi nhận thanh toán. Chuyển sang Chờ bàn giao.");
    refresh();
  };

  // ===== STEP: Bàn giao =====
  const sellerHandover = () => {
    const tokens =
      contract.product.format === "API" ? [`API key #ak_${Math.random().toString(16).slice(2, 6)}`, "Quota theo gói", "Version access"] :
      contract.product.format === "DB" ? ["Sandbox entitlement", "Connection string"] :
      ["Secure download token (24h)"];
    contract.handover = { delivered: true, deliveredAt: new Date().toLocaleString("vi-VN"), tokens, buyerConfirmed: false };
    contract.subStatus = "Chờ buyer xác nhận bàn giao";
    addAudit(contract.seller.representative, `Bàn giao ${contract.product.format}: ${tokens.join(", ")}`);
    toast.success("Đã bàn giao. Chờ bên mua xác nhận đã nhận.");
    refresh();
  };
  const buyerConfirmHandover = () => {
    if (!contract.handover) return;
    contract.handover.buyerConfirmed = true;
    contract.handover.buyerConfirmedAt = new Date().toLocaleString("vi-VN");
    contract.status = "Có hiệu lực";
    contract.subStatus = undefined;
    addAudit(contract.buyer.representative, "Xác nhận đã nhận bàn giao — hợp đồng có hiệu lực");
    toast.success("Hợp đồng đã có hiệu lực");
    refresh();
  };

  // ===== Amendment =====
  const submitAmendment = () => {
    if (!amendForm.title.trim() || !amendForm.changes.trim()) {
      toast.error("Vui lòng nhập tiêu đề và nội dung thay đổi");
      return;
    }
    const aid = `${amendForm.kind === "Phụ lục" ? "PL" : amendForm.kind === "Văn bản sửa đổi" ? "SĐ" : "ĐC"}-${String(contract.amendments.length + 1).padStart(3, "0")}`;
    const a: Amendment = {
      id: aid, kind: amendForm.kind, title: amendForm.title, reason: amendForm.reason, changes: amendForm.changes,
      createdAt: new Date().toLocaleString("vi-VN"), createdBy: contract.seller.representative,
      status: "Chờ bên mua ký", signatures: [], attachments: amendFiles,
    };
    contract.amendments.push(a);
    contract.subStatus = "Đang điều chỉnh";
    addAudit(contract.seller.representative, `Tạo ${amendForm.kind}: ${amendForm.title}`);
    setAmendOpen(false);
    setAmendForm({ kind: "Hợp đồng điều chỉnh", title: "", reason: "", changes: "" });
    setAmendFiles([]);
    toast.success(`${amendForm.kind} đã tạo, chờ bên mua ký OTP`);
    refresh();
  };

  const signAmendment = (a: Amendment, party: "Bên mua" | "Bên bán") => {
    const signer = party === "Bên mua" ? contract.buyer.representative : contract.seller.representative;
    const contact = party === "Bên mua" ? contract.buyer.phone : contract.seller.phone;
    setOtpDialog({
      open: true, party, signer, contact, title: `${party} ký ${a.kind}`,
      onConfirmed: (info) => {
        a.signatures.push({ party, signer, ...info });
        addAudit(signer, `${party} ký OTP ${a.kind} ${a.id}`, info.ip, info.device, info.otpRef);
        if (a.signatures.length >= 2) {
          a.status = "Có hiệu lực";
          a.hash = generateHash();
          a.timestamp = trustedTimestamp();
          contract.subStatus = undefined;
          addAudit("system", `Sinh hash + timestamp ${a.kind} ${a.id}`);
          toast.success(`${a.kind} đã có hiệu lực`);
        } else {
          a.status = party === "Bên mua" ? "Chờ bên bán ký" : "Chờ bên mua ký";
        }
        refresh();
      },
    });
  };

  // ===== Termination =====
  const submitTermination = () => {
    if (!termForm.detail.trim()) { toast.error("Vui lòng nhập nội dung chi tiết"); return; }
    contract.termination = {
      id: `TER-${Date.now().toString().slice(-4)}`,
      initiator: termForm.initiator, reason: termForm.reason, detail: termForm.detail,
      createdAt: new Date().toLocaleString("vi-VN"),
      status: "Chờ bên mua ký", signatures: [],
    };
    contract.subStatus = "Đang đề nghị chấm dứt";
    addAudit(termForm.initiator === "Bên bán" ? contract.seller.representative : contract.buyer.representative, `Đề nghị chấm dứt: ${termForm.reason}`);
    setTermOpen(false);
    toast.success("Đã gửi đề nghị chấm dứt, chờ ký OTP hai bên");
    refresh();
  };

  const signTermination = (party: "Bên mua" | "Bên bán") => {
    const t = contract.termination!;
    const signer = party === "Bên mua" ? contract.buyer.representative : contract.seller.representative;
    const contact = party === "Bên mua" ? contract.buyer.phone : contract.seller.phone;
    setOtpDialog({
      open: true, party, signer, contact, title: `${party} ký chấm dứt hợp đồng`,
      onConfirmed: (info) => {
        t.signatures.push({ party, signer, ...info });
        addAudit(signer, `${party} ký OTP chấm dứt hợp đồng`, info.ip, info.device, info.otpRef);
        if (t.signatures.length >= 2) {
          t.status = "Đã chấm dứt";
          t.hash = generateHash();
          t.timestamp = trustedTimestamp();
          contract.status = "Hết hiệu lực";
          contract.subStatus = "Đã chấm dứt";
          addAudit("system", `Sinh termination hash + timestamp ${t.hash}`);
          const tokens =
            contract.product.format === "API" ? ["API key", "Gateway access", "Quota"] :
            contract.product.format === "DB" ? ["Sandbox entitlement"] : ["Download token"];
          contract.revoked = { at: new Date().toLocaleString("vi-VN"), tokens };
          addAudit("system", `Thu hồi quyền khai thác: ${tokens.join(", ")}`);
          toast.success("Hợp đồng đã chấm dứt, hệ thống tự động thu hồi quyền khai thác");
        } else {
          t.status = party === "Bên mua" ? "Chờ bên bán ký" : "Chờ bên mua ký";
        }
        refresh();
      },
    });
  };

  // ===== Settlement =====
  const canSettle = (live.status === "Hết hiệu lực" || contract.subStatus === "Đã chấm dứt") && !contract.settlement;

  const submitSettlement = () => {
    contract.settlement = {
      id: `TL-${Date.now().toString().slice(-4)}`,
      contractId: contract.id,
      effectiveFrom: contract.effectiveFrom,
      effectiveTo: contract.effectiveTo || "—",
      paymentStatus: settleForm.paymentStatus,
      handoverStatus: settleForm.handoverStatus,
      remainingObligations: settleForm.remaining,
      completed: settleForm.completed,
      status: "Chờ bên mua ký", signatures: [],
    };
    contract.subStatus = "Đang đề nghị thanh lý";
    addAudit(contract.seller.representative, "Tạo biên bản thanh lý hợp đồng");
    setSettleOpen(false);
    toast.success("Đã tạo biên bản thanh lý, chờ ký OTP hai bên");
    refresh();
  };

  const signSettlement = (party: "Bên mua" | "Bên bán") => {
    const s = contract.settlement!;
    const signer = party === "Bên mua" ? contract.buyer.representative : contract.seller.representative;
    const contact = party === "Bên mua" ? contract.buyer.phone : contract.seller.phone;
    setOtpDialog({
      open: true, party, signer, contact, title: `${party} ký biên bản thanh lý`,
      onConfirmed: (info) => {
        s.signatures.push({ party, signer, ...info });
        addAudit(signer, `${party} ký OTP biên bản thanh lý`, info.ip, info.device, info.otpRef);
        if (s.signatures.length >= 2) {
          s.status = "Đã thanh lý";
          s.hash = generateHash();
          s.timestamp = trustedTimestamp();
          contract.subStatus = "Đã thanh lý";
          addAudit("system", `Sinh hash + timestamp biên bản thanh lý ${s.hash}`);
          toast.success("Đã hoàn tất thanh lý hợp đồng");
        } else {
          s.status = party === "Bên mua" ? "Chờ bên bán ký" : "Chờ bên mua ký";
        }
        refresh();
      },
    });
  };

  // ====== UI ======
  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/seller/e-contracts")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
      </button>

      {/* Header */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <FileSignature className="w-5 h-5 text-info" />
              <span className="font-mono font-semibold text-info">{contract.id}</span>
              <span className="text-sm text-muted-foreground">· GD <Link to={`/transactions/${contract.txnId}/confirm`} className="text-info hover:underline">{contract.txnId}</Link></span>
              <Badge className={statusColor[live.status]}>{live.status}</Badge>
              {live.subStatus && <Badge variant="outline">{live.subStatus}</Badge>}
              {isImmutable && <Badge variant="outline" className="gap-1"><Lock className="w-3 h-3" /> Bất biến</Badge>}
            </div>
            <CardTitle className="text-xl">{contract.product.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Tạo: {contract.createdAt} · Hiệu lực: {contract.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${contract.effectiveFrom} → ${contract.effectiveTo}`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {canEdit && (
              <Button variant="outline" onClick={() => setEditOpen(true)} className="gap-2">
                <Edit3 className="w-4 h-4" /> Chỉnh sửa hợp đồng
              </Button>
            )}
            {canEdit && (
              <Button onClick={() => setNegoteOpen(true)} className="gap-2">
                <Send className="w-4 h-4" /> Gửi thương thảo hợp đồng
              </Button>
            )}
            {contract.status === "Chờ ký" && contract.signatures.every(s => s.party !== "Bên mua") && (
              <Button onClick={signBuyer} className="gap-2"><KeyRound className="w-4 h-4" /> Bên mua ký OTP</Button>
            )}
            {contract.status === "Chờ ký" && contract.signatures.some(s => s.party === "Bên mua") && contract.signatures.every(s => s.party !== "Bên bán") && (
              <Button onClick={signSeller} className="gap-2"><KeyRound className="w-4 h-4" /> Bên bán ký OTP</Button>
            )}
            {contract.status === "Chờ thanh toán" && (
              <Button onClick={confirmPayment} className="gap-2"><CreditCard className="w-4 h-4" /> Xác nhận thanh toán</Button>
            )}
            {contract.status === "Chờ bàn giao" && !contract.handover?.delivered && (
              <Button onClick={sellerHandover} className="gap-2"><Truck className="w-4 h-4" /> Bàn giao dữ liệu/API</Button>
            )}
            {contract.status === "Chờ bàn giao" && contract.handover?.delivered && !contract.handover.buyerConfirmed && (
              <Badge variant="outline" className="gap-1"><CheckCircle2 className="w-3 h-3" /> Chờ bên mua xác nhận đã nhận</Badge>
            )}
            {isImmutable && (
              <Button variant="outline" className="gap-2" onClick={() => toast.success("Đang tải PDF hợp đồng đã ký...")}>
                <Download className="w-4 h-4" /> Tải PDF
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Buyer-side actions when contract is "Đang thương thảo" */}
      {contract.status === "Đang thương thảo" && contract.subStatus !== "Buyer yêu cầu chỉnh sửa" && (
        <Card className="border-info bg-info/5">
          <CardContent className="p-3 flex flex-wrap items-center gap-2 text-sm">
            <MessageSquare className="w-4 h-4 text-info" />
            <span className="flex-1">Mô phỏng phía bên mua xem hợp đồng:</span>
            <Button size="sm" onClick={buyerAccept} className="gap-1"><CheckCircle2 className="w-3 h-3" /> Bên mua xác nhận</Button>
            <Button size="sm" variant="outline" onClick={() => buyerRequestEdit(["SLA", "Thanh toán"], "Đề nghị giảm phí, gia hạn thanh toán 30 ngày, nâng SLA lên 99.9%.")} className="gap-1">
              <Edit3 className="w-3 h-3" /> Yêu cầu chỉnh sửa
            </Button>
            <Button size="sm" variant="outline" className="text-destructive hover:text-destructive gap-1" onClick={buyerReject}>
              <XCircle className="w-3 h-3" /> Từ chối
            </Button>
          </CardContent>
        </Card>
      )}

      {live.subStatus === "Sắp hết hiệu lực" && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-3 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-warning" /> Hợp đồng sắp hết hiệu lực. Cân nhắc tạo phụ lục gia hạn hoặc chuẩn bị thanh lý.
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="content">
        <TabsList>
          <TabsTrigger value="content">Nội dung hợp đồng</TabsTrigger>
          <TabsTrigger value="negotiation">Thương thảo ({contract.negotiation.length})</TabsTrigger>
          <TabsTrigger value="signatures">Chữ ký ({contract.signatures.length}/2)</TabsTrigger>
          <TabsTrigger value="payment">Thanh toán & Bàn giao</TabsTrigger>
          <TabsTrigger value="amendments">Phụ lục / Điều chỉnh ({contract.amendments.length})</TabsTrigger>
          <TabsTrigger value="termination">Chấm dứt / Thanh lý</TabsTrigger>
          <TabsTrigger value="audit">Audit log ({contract.audit.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">A. Bên bán</CardTitle></CardHeader>
              <CardContent>
                <Row label="Tên" value={contract.seller.name} />
                <Row label="MST" value={contract.seller.taxCode} />
                <Row label="Đại diện" value={contract.seller.representative} />
                <Row label="Email" value={contract.seller.email} />
                <Row label="SĐT" value={contract.seller.phone} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">A. Bên mua</CardTitle></CardHeader>
              <CardContent>
                <Row label="Tên" value={contract.buyer.name} />
                <Row label="MST" value={contract.buyer.taxCode} />
                <Row label="Đại diện" value={contract.buyer.representative} />
                <Row label="Email" value={contract.buyer.email} />
                <Row label="SĐT" value={contract.buyer.phone} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">B. Sản phẩm dữ liệu (snapshot, bất biến)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Row label="Tên sản phẩm" value={contract.product.name} />
              <Row label="Mã SP" value={contract.product.productId} />
              <Row label="Phiên bản" value={contract.product.version} />
              <Row label="Định dạng" value={contract.product.format} />
              <Row label="Chính sách khai thác" value={contract.product.exploitPolicy} />
              <Row label="Chính sách phiên bản" value={contract.product.versionPolicy} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">C. Quyền sử dụng dữ liệu</CardTitle></CardHeader>
            <CardContent>
              <Row label="Mục đích sử dụng" value={contract.legal.purpose} />
              <Row label="AI policy" value={contract.legal.ai} />
              <Row label="Export policy" value={contract.legal.exportPolicy} />
              <Row label="Redistribution policy" value={contract.legal.redistribution} />
              <Row label="Thời hạn sử dụng" value={contract.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${contract.effectiveFrom} → ${contract.effectiveTo}`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">D. Điều khoản (bên bán có thể chỉnh sửa)</CardTitle></CardHeader>
            <CardContent>
              <Row label="Bảo mật" value={contract.legal.confidentiality} />
              <Row label="Dữ liệu cá nhân" value={contract.legal.personalData} />
              <Row label="SLA" value={contract.legal.sla} />
              <Row label="Thanh toán" value={contract.legal.payment} />
              <Row label="Bàn giao" value={contract.legal.handover} />
              <Row label="Tranh chấp" value={contract.legal.dispute} />
              <Row label="Chấm dứt" value={contract.legal.termination} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">E. Giá trị hợp đồng (snapshot)</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              <Row label="Giá trị" value={formatVND(contract.pricing.value)} />
              <Row label="VAT" value={`${contract.pricing.vat}%`} />
              <Row label="Tổng thanh toán" value={<span className="text-info font-bold">{formatVND(contract.pricing.total)}</span>} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="negotiation" className="mt-4 space-y-3">
          {contract.negotiation.length === 0 && <p className="text-sm text-muted-foreground">Chưa có lượt thương thảo nào.</p>}
          {contract.negotiation.map(n => (
            <Card key={n.id}>
              <CardContent className="p-4 space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{n.by}</Badge>
                  <Badge>{n.type}</Badge>
                  <span className="text-xs text-muted-foreground ml-auto">{n.createdAt}</span>
                </div>
                {n.sections && n.sections.length > 0 && (
                  <p className="text-xs">Section yêu cầu: <span className="font-medium">{n.sections.join(", ")}</span></p>
                )}
                <p>{n.comment}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="signatures" className="mt-4 space-y-3">
          {contract.signatures.length === 0 && (
            <p className="text-sm text-muted-foreground">Chưa có chữ ký. Bên mua ký OTP trước, sau đó bên bán ký OTP để hợp đồng chuyển sang Chờ thanh toán.</p>
          )}
          {contract.signatures.map((s, i) => (
            <Card key={i}>
              <CardContent className="p-4 grid grid-cols-2 gap-3 text-sm">
                <Row label="Bên" value={<Badge>{s.party}</Badge>} />
                <Row label="Người ký" value={s.signer} />
                <Row label="Thời điểm" value={s.signedAt} />
                <Row label="Mã OTP" value={<span className="font-mono">{s.otpRef}</span>} />
                <Row label="IP" value={s.ip} />
                <Row label="Thiết bị" value={s.device} />
              </CardContent>
            </Card>
          ))}
          {contract.hash && (
            <Card className="border-success bg-success/5">
              <CardContent className="p-4 text-sm space-y-1">
                <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="w-4 h-4 text-success" /> Sàn dữ liệu xác nhận</p>
                <p className="font-mono text-xs">Integrity Hash (SHA-256): {contract.hash}</p>
                <p className="text-xs text-muted-foreground">Trusted Timestamp: {contract.timestamp}</p>
                {contract.pdfUrl && <p className="text-xs">PDF bất biến: <span className="font-mono">{contract.pdfUrl}</span></p>}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="payment" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><CreditCard className="w-4 h-4 text-info" /> Thanh toán</CardTitle>
                <Badge variant="outline">{contract.payment?.paid ? "Đã thanh toán" : (contract.status === "Chờ thanh toán" ? "Chờ bên mua thanh toán" : "Chưa thanh toán")}</Badge>
              </CardHeader>
              <CardContent className="text-sm space-y-3">
                {!contract.payment && contract.status !== "Chờ thanh toán" && (
                  <p className="text-muted-foreground">Hợp đồng cần đủ 2 chữ ký OTP trước khi sinh QR thanh toán.</p>
                )}
                {!contract.payment?.paid && contract.status === "Chờ thanh toán" && (
                  <div className="flex gap-4 items-start">
                    <div className="shrink-0 p-2 bg-white border rounded-lg">
                      <img
                        alt="QR thanh toán hợp đồng"
                        className="w-36 h-36"
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`VietQR|VCB|0011001234567|CTCP%20Du%20lieu%20Tai%20chinh%20Viet|${contract.pricing.total}|${contract.id}`)}`}
                      />
                    </div>
                    <div className="space-y-1 text-sm flex-1">
                      <p className="font-semibold">Mã QR VietQR cho hợp đồng <span className="font-mono text-info">{contract.id}</span></p>
                      <p>Ngân hàng: <span className="font-medium">Vietcombank — 0011 0012 34567</span></p>
                      <p>Đơn vị thụ hưởng: <span className="font-medium">{contract.seller.name}</span></p>
                      <p>Số tiền: <span className="font-bold text-info">{formatVND(contract.pricing.total)}</span></p>
                      <p>Nội dung: <span className="font-mono">{contract.id}</span></p>
                      <p className="text-xs text-muted-foreground">Bên mua quét QR & thanh toán — hệ thống tự động đối soát theo nội dung chuyển khoản và chuyển trạng thái.</p>
                      <Button size="sm" variant="outline" className="mt-2" onClick={confirmPayment}>Mô phỏng bên mua đã thanh toán QR</Button>
                    </div>
                  </div>
                )}
                {contract.payment && (
                  <>
                    <Row label="Trạng thái" value={contract.payment.paid ? "Đã thanh toán (auto map từ QR)" : "Chưa thanh toán"} />
                    <Row label="Phương thức" value={contract.payment.method || "—"} />
                    <Row label="Mã giao dịch" value={<span className="font-mono">{contract.payment.txnRef}</span>} />
                    <Row label="Thời điểm" value={contract.payment.paidAt || "—"} />
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Truck className="w-4 h-4 text-info" /> Bàn giao dữ liệu/API</CardTitle>
                {contract.status === "Chờ bàn giao" && !contract.handover?.delivered && (
                  <Button size="sm" onClick={sellerHandover}>Bàn giao</Button>
                )}
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                {!contract.handover && <p className="text-muted-foreground">Chưa bàn giao. Sau khi thanh toán xong, bên bán cấp quyền khai thác cho bên mua.</p>}
                {contract.handover && (
                  <>
                    <Row label="Đã bàn giao" value={contract.handover.delivered ? "Có" : "Chưa"} />
                    <Row label="Thời điểm" value={contract.handover.deliveredAt || "—"} />
                    <Row label="Tokens / quyền" value={(contract.handover.tokens || []).join(", ")} />
                    <Row label="Buyer xác nhận" value={contract.handover.buyerConfirmed ? `Đã xác nhận (${contract.handover.buyerConfirmedAt})` : "Chưa xác nhận (chờ bên mua)"} />
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="amendments" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button disabled={!isImmutable || contract.status === "Hết hiệu lực"} onClick={() => setAmendOpen(true)} className="gap-2">
              <FilePlus2 className="w-4 h-4" /> Tạo phụ lục / điều chỉnh
            </Button>
          </div>
          {!isImmutable && <p className="text-sm text-muted-foreground">Chỉ có thể tạo phụ lục/điều chỉnh sau khi hợp đồng có hiệu lực.</p>}
          {contract.amendments.map(a => (
            <Card key={a.id}>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Badge variant="outline">{a.kind}</Badge>
                  <span className="font-mono text-info">{a.id}</span>
                  <span>· {a.title}</span>
                </CardTitle>
                <Badge>{a.status}</Badge>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row label="Lý do" value={a.reason || "—"} />
                <Row label="Nội dung thay đổi" value={a.changes} />
                <Row label="Tạo lúc" value={`${a.createdAt} · ${a.createdBy}`} />
                {a.attachments && a.attachments.length > 0 && (
                  <Row label="Đính kèm" value={a.attachments.map(f => f.name).join(", ")} />
                )}
                <div className="flex gap-2 pt-2">
                  {a.status === "Chờ bên mua ký" && (
                    <Button size="sm" onClick={() => signAmendment(a, "Bên mua")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên mua ký OTP</Button>
                  )}
                  {a.status === "Chờ bên bán ký" && (
                    <Button size="sm" onClick={() => signAmendment(a, "Bên bán")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên bán ký OTP</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="termination" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base">Chấm dứt trước hạn</CardTitle>
                {!contract.termination && (
                  <Button size="sm" variant="outline" disabled={!isImmutable || contract.subStatus === "Đã chấm dứt"} onClick={() => setTermOpen(true)} className="gap-2">
                    <Ban className="w-3 h-3" /> Đề nghị chấm dứt
                  </Button>
                )}
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                {!contract.termination && <p className="text-muted-foreground">Chưa có đề nghị chấm dứt.</p>}
                {contract.termination && (
                  <>
                    <Row label="Bên đề nghị" value={contract.termination.initiator} />
                    <Row label="Lý do" value={contract.termination.reason} />
                    <Row label="Chi tiết" value={contract.termination.detail} />
                    <Row label="Trạng thái" value={<Badge>{contract.termination.status}</Badge>} />
                    <div className="flex gap-2 pt-2">
                      {contract.termination.status === "Chờ bên mua ký" && (
                        <Button size="sm" onClick={() => signTermination("Bên mua")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên mua ký OTP</Button>
                      )}
                      {contract.termination.status === "Chờ bên bán ký" && (
                        <Button size="sm" onClick={() => signTermination("Bên bán")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên bán ký OTP</Button>
                      )}
                    </div>
                  </>
                )}
                {contract.revoked && (
                  <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-xs">
                    <p className="font-semibold text-destructive flex items-center gap-1 mb-1"><Ban className="w-3 h-3" /> Đã thu hồi quyền khai thác</p>
                    <p>Thời điểm: {contract.revoked.at}</p>
                    <p>Tokens bị thu hồi: {contract.revoked.tokens.join(", ")}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base">Biên bản thanh lý</CardTitle>
                {canSettle && (
                  <Button size="sm" variant="outline" onClick={() => setSettleOpen(true)} className="gap-2">
                    <FileCheck2 className="w-3 h-3" /> Tạo biên bản
                  </Button>
                )}
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                {!contract.settlement && <p className="text-muted-foreground">Có thể tạo biên bản thanh lý sau khi hợp đồng hết hiệu lực hoặc đã chấm dứt.</p>}
                {contract.settlement && (
                  <>
                    <Row label="Mã" value={<span className="font-mono">{contract.settlement.id}</span>} />
                    <Row label="Hiệu lực" value={`${contract.settlement.effectiveFrom} → ${contract.settlement.effectiveTo}`} />
                    <Row label="Thanh toán" value={contract.settlement.paymentStatus} />
                    <Row label="Bàn giao" value={contract.settlement.handoverStatus} />
                    <Row label="Nghĩa vụ còn lại" value={contract.settlement.remainingObligations} />
                    <Row label="Hoàn tất" value={contract.settlement.completed ? "Đã xác nhận hoàn tất" : "Chưa xác nhận"} />
                    <Row label="Trạng thái" value={<Badge>{contract.settlement.status}</Badge>} />
                    <div className="flex gap-2 pt-2">
                      {contract.settlement.status === "Chờ bên mua ký" && (
                        <Button size="sm" onClick={() => signSettlement("Bên mua")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên mua ký OTP</Button>
                      )}
                      {contract.settlement.status === "Chờ bên bán ký" && (
                        <Button size="sm" onClick={() => signSettlement("Bên bán")} className="gap-2"><KeyRound className="w-3 h-3" /> Bên bán ký OTP</Button>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời điểm</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Hành động</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>Ghi chú</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...contract.audit].reverse().map(e => (
                    <TableRow key={e.id}>
                      <TableCell className="text-sm whitespace-nowrap">{e.timestamp}</TableCell>
                      <TableCell className="text-sm">{e.user}</TableCell>
                      <TableCell className="text-sm">{e.action}</TableCell>
                      <TableCell className="text-xs font-mono">{e.ip}</TableCell>
                      <TableCell className="text-xs">{e.device}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{e.note || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit dialog (bên bán chỉnh sửa điều khoản) */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa nội dung hợp đồng</DialogTitle>
            <DialogDescription>
              Bên bán chỉ được chỉnh sửa: SLA, thanh toán, bàn giao, tranh chấp, chấm dứt.
              Snapshot sản phẩm/giá/quyền sử dụng được khoá bất biến.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            <div><Label className="text-xs">SLA</Label><Textarea rows={2} value={editForm.sla} onChange={e => setEditForm({ ...editForm, sla: e.target.value })} /></div>
            <div><Label className="text-xs">Điều khoản thanh toán</Label><Textarea rows={2} value={editForm.payment} onChange={e => setEditForm({ ...editForm, payment: e.target.value })} /></div>
            <div><Label className="text-xs">Điều khoản bàn giao</Label><Textarea rows={2} value={editForm.handover} onChange={e => setEditForm({ ...editForm, handover: e.target.value })} /></div>
            <div><Label className="text-xs">Điều khoản tranh chấp</Label><Textarea rows={2} value={editForm.dispute} onChange={e => setEditForm({ ...editForm, dispute: e.target.value })} /></div>
            <div><Label className="text-xs">Điều khoản chấm dứt</Label><Textarea rows={2} value={editForm.termination} onChange={e => setEditForm({ ...editForm, termination: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Hủy</Button>
            <Button onClick={saveEdit}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send negotiation dialog */}
      <Dialog open={negoteOpen} onOpenChange={setNegoteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi thương thảo hợp đồng</DialogTitle>
            <DialogDescription>Gửi cho bên mua xem xét. Trạng thái hợp đồng sẽ chuyển sang "Đang thương thảo".</DialogDescription>
          </DialogHeader>
          <Textarea rows={4} placeholder="Ghi chú gửi bên mua (tuỳ chọn)..." value={negoteComment} onChange={e => setNegoteComment(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNegoteOpen(false)}>Hủy</Button>
            <Button onClick={sendNegotiation}>Gửi thương thảo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Amendment dialog */}
      <Dialog open={amendOpen} onOpenChange={setAmendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo phụ lục / điều chỉnh</DialogTitle>
            <DialogDescription>Hợp đồng gốc luôn bất biến. Mọi thay đổi sẽ tạo bản riêng có version, hash và OTP riêng.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Loại</Label>
              <Select value={amendForm.kind} onValueChange={(v) => setAmendForm({ ...amendForm, kind: v as Amendment["kind"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hợp đồng điều chỉnh">Hợp đồng điều chỉnh</SelectItem>
                  <SelectItem value="Văn bản sửa đổi">Văn bản sửa đổi</SelectItem>
                  <SelectItem value="Phụ lục">Phụ lục hợp đồng</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Tiêu đề *</Label><Input value={amendForm.title} onChange={e => setAmendForm({ ...amendForm, title: e.target.value })} /></div>
            <div><Label className="text-xs">Lý do</Label><Input value={amendForm.reason} onChange={e => setAmendForm({ ...amendForm, reason: e.target.value })} /></div>
            <div><Label className="text-xs">Nội dung thay đổi *</Label><Textarea rows={4} value={amendForm.changes} onChange={e => setAmendForm({ ...amendForm, changes: e.target.value })} /></div>
            <div>
              <Label className="text-xs">Tệp đính kèm</Label>
              <Input type="file" multiple onChange={e => {
                const files = Array.from(e.target.files || []).map(f => ({ name: f.name, size: f.size, type: f.type }));
                setAmendFiles(prev => [...prev, ...files]);
              }} />
              {amendFiles.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">
                  {amendFiles.map((f, i) => (
                    <li key={i} className="flex items-center justify-between bg-muted/40 rounded px-2 py-1">
                      <span className="truncate">{f.name} <span className="text-muted-foreground">({(f.size/1024).toFixed(1)} KB)</span></span>
                      <Button variant="ghost" size="sm" className="h-6 px-2" onClick={() => setAmendFiles(prev => prev.filter((_, idx) => idx !== i))}>Xóa</Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAmendOpen(false)}>Hủy</Button>
            <Button onClick={submitAmendment}>Tạo & gửi ký OTP</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Termination dialog */}
      <Dialog open={termOpen} onOpenChange={setTermOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Đề nghị chấm dứt hợp đồng trước hạn</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Bên đề nghị</Label>
              <Select value={termForm.initiator} onValueChange={(v) => setTermForm({ ...termForm, initiator: v as "Bên bán" | "Bên mua" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bên bán">Bên bán</SelectItem>
                  <SelectItem value="Bên mua">Bên mua</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Lý do</Label>
              <Select value={termForm.reason} onValueChange={(v) => setTermForm({ ...termForm, reason: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Vi phạm hợp đồng","Hai bên thỏa thuận","Không còn nhu cầu","Vi phạm dữ liệu cá nhân","Vi phạm bảo mật","Khác"].map(r => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Nội dung chi tiết *</Label>
              <Textarea rows={3} value={termForm.detail} onChange={e => setTermForm({ ...termForm, detail: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTermOpen(false)}>Hủy</Button>
            <Button onClick={submitTermination}>Gửi đề nghị</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settlement dialog */}
      <Dialog open={settleOpen} onOpenChange={setSettleOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tạo biên bản thanh lý</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Trạng thái thanh toán</Label><Input value={settleForm.paymentStatus} onChange={e => setSettleForm({ ...settleForm, paymentStatus: e.target.value })} /></div>
            <div><Label className="text-xs">Trạng thái bàn giao</Label><Input value={settleForm.handoverStatus} onChange={e => setSettleForm({ ...settleForm, handoverStatus: e.target.value })} /></div>
            <div><Label className="text-xs">Nghĩa vụ còn lại</Label><Textarea rows={2} value={settleForm.remaining} onChange={e => setSettleForm({ ...settleForm, remaining: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={settleForm.completed} onCheckedChange={(v) => setSettleForm({ ...settleForm, completed: v === true })} />
              Xác nhận hoàn tất các nghĩa vụ
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettleOpen(false)}>Hủy</Button>
            <Button onClick={submitSettlement}>Tạo & gửi ký OTP</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* OTP global */}
      {otpDialog && (
        <OtpSignDialog
          open={otpDialog.open}
          onOpenChange={(v) => setOtpDialog(prev => prev ? { ...prev, open: v } : prev)}
          party={otpDialog.party}
          signer={otpDialog.signer}
          contact={otpDialog.contact}
          title={otpDialog.title}
          channel="sms"
          onConfirmed={otpDialog.onConfirmed}
        />
      )}
    </div>
  );
};

export default SellerEContractDetail;
