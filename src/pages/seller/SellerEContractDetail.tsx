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
  ArrowLeft, FileSignature, Hash, Clock, Download, ShieldCheck, FilePlus2,
  Ban, FileCheck2, AlertTriangle, History, Lock, KeyRound
} from "lucide-react";
import { toast } from "sonner";
import {
  eContracts, computeLifecycle, formatVND, generateHash, trustedTimestamp,
  type EContract, type Amendment, type ContractStatus
} from "@/data/eContracts";
import OtpSignDialog from "@/components/OtpSignDialog";

const statusColor: Record<ContractStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Chờ bên mua ký": "bg-info text-info-foreground",
  "Chờ bên bán ký": "bg-info text-info-foreground",
  "Sắp có hiệu lực": "bg-warning text-warning-foreground",
  "Đang hiệu lực": "bg-success text-success-foreground",
  "Sắp hết hiệu lực": "bg-warning text-warning-foreground",
  "Hết hiệu lực": "bg-muted text-muted-foreground",
  "Đã chấm dứt": "bg-destructive text-destructive-foreground",
  "Đã thanh lý": "bg-muted text-muted-foreground",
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

  // OTP state
  const [otpDialog, setOtpDialog] = useState<{
    open: boolean; party: "Bên mua" | "Bên bán"; signer: string; contact: string;
    onConfirmed: (info: { otpRef: string; signedAt: string; ip: string; device: string }) => void;
    title?: string;
  } | null>(null);

  // Amendment dialog
  const [amendOpen, setAmendOpen] = useState(false);
  const [amendForm, setAmendForm] = useState<{ kind: Amendment["kind"]; title: string; reason: string; changes: string }>({
    kind: "Hợp đồng điều chỉnh", title: "", reason: "", changes: "",
  });
  const [amendFiles, setAmendFiles] = useState<{ name: string; size: number; type: string }[]>([]);

  // Termination
  const [termOpen, setTermOpen] = useState(false);
  const [termForm, setTermForm] = useState({ initiator: "Bên bán" as "Bên bán" | "Bên mua", reason: "Hai bên thỏa thuận", detail: "" });

  // Settlement
  const [settleOpen, setSettleOpen] = useState(false);
  const [settleForm, setSettleForm] = useState({ paymentStatus: "Đã thanh toán đủ", handoverStatus: "Đã bàn giao đủ", remaining: "Không", completed: false });

  const live = computeLifecycle(contract);
  const isImmutable = contract.signatures.length >= 2;

  const addAudit = (user: string, action: string, ip = "-", device = "-", note?: string) => {
    contract.audit.push({
      id: String(Date.now()),
      user, action, timestamp: new Date().toLocaleString("vi-VN"),
      ip, device, note,
    });
  };

  const finalizeContract = () => {
    contract.hash = generateHash();
    contract.timestamp = trustedTimestamp();
    contract.status = computeLifecycle({ ...contract, status: "Đang hiệu lực" });
    addAudit("system", `Sinh trusted timestamp + integrity hash ${contract.hash}`);
    toast.success("Hợp đồng đã được sàn gắn timestamp + integrity hash, có hiệu lực.");
  };

  const signBuyer = () => {
    setOtpDialog({
      open: true, party: "Bên mua", signer: contract.buyer.representative, contact: contract.buyer.phone,
      title: "Bên mua ký xác nhận hợp đồng",
      onConfirmed: (info) => {
        contract.signatures.push({ party: "Bên mua", signer: contract.buyer.representative, ...info });
        addAudit(contract.buyer.representative, "Bên mua ký OTP", info.ip, info.device, info.otpRef);
        contract.status = "Chờ bên bán ký";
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
        if (contract.signatures.length >= 2) finalizeContract();
        else contract.status = "Chờ bên mua ký";
        refresh();
      },
    });
  };

  const submitAmendment = () => {
    if (!amendForm.title.trim() || !amendForm.changes.trim()) {
      toast.error("Vui lòng nhập tiêu đề và nội dung thay đổi");
      return;
    }
    const id = `${amendForm.kind === "Phụ lục" ? "PL" : "ĐC"}-${String(contract.amendments.length + 1).padStart(3, "0")}`;
    const a: Amendment = {
      id, kind: amendForm.kind, title: amendForm.title, reason: amendForm.reason, changes: amendForm.changes,
      createdAt: new Date().toLocaleString("vi-VN"), createdBy: contract.seller.representative,
      status: "Chờ bên mua ký", signatures: [], attachments: amendFiles,
    };
    contract.amendments.push(a);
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
          addAudit("system", `Sinh hash + timestamp ${a.kind} ${a.id}`);
          toast.success(`${a.kind} đã có hiệu lực, khóa chỉnh sửa`);
        } else {
          a.status = party === "Bên mua" ? "Chờ bên bán ký" : "Chờ bên mua ký";
        }
        refresh();
      },
    });
  };

  const submitTermination = () => {
    if (!termForm.detail.trim()) {
      toast.error("Vui lòng nhập nội dung chi tiết");
      return;
    }
    contract.termination = {
      id: `TER-${Date.now().toString().slice(-4)}`,
      initiator: termForm.initiator, reason: termForm.reason, detail: termForm.detail,
      createdAt: new Date().toLocaleString("vi-VN"),
      status: "Chờ bên mua ký", signatures: [],
    };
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
          contract.status = "Đã chấm dứt";
          addAudit("system", `Sinh termination hash + timestamp ${t.hash}`);
          // Revoke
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

  const canSettle = (live === "Hết hiệu lực" || contract.status === "Đã chấm dứt") && !contract.settlement;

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
          contract.status = "Đã thanh lý";
          addAudit("system", `Sinh hash + timestamp biên bản thanh lý ${s.hash}`);
          toast.success("Đã hoàn tất thanh lý hợp đồng");
        } else {
          s.status = party === "Bên mua" ? "Chờ bên bán ký" : "Chờ bên mua ký";
        }
        refresh();
      },
    });
  };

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
              <Badge className={statusColor[live]}>{live}</Badge>
              {isImmutable && <Badge variant="outline" className="gap-1"><Lock className="w-3 h-3" /> Bất biến</Badge>}
            </div>
            <CardTitle className="text-xl">{contract.product.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Tạo: {contract.createdAt} · Hiệu lực: {contract.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${contract.effectiveFrom} → ${contract.effectiveTo}`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {contract.status === "Chờ bên mua ký" && contract.signatures.every(s => s.party !== "Bên mua") && (
              <Button onClick={signBuyer} className="gap-2"><KeyRound className="w-4 h-4" /> Bên mua ký OTP</Button>
            )}
            {contract.signatures.some(s => s.party === "Bên mua") && contract.signatures.every(s => s.party !== "Bên bán") && (
              <Button onClick={signSeller} className="gap-2"><KeyRound className="w-4 h-4" /> Bên bán ký OTP</Button>
            )}
            {isImmutable && (
              <Button variant="outline" className="gap-2" onClick={() => toast.success("Đang tải PDF hợp đồng đã ký...")}>
                <Download className="w-4 h-4" /> Tải PDF có dấu thời gian
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {(live === "Sắp hết hiệu lực") && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-3 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-warning" /> Hợp đồng sắp hết hiệu lực. Cân nhắc tạo phụ lục gia hạn hoặc chuẩn bị thanh lý.
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="content">
        <TabsList>
          <TabsTrigger value="content">Nội dung hợp đồng</TabsTrigger>
          <TabsTrigger value="signatures">Chữ ký ({contract.signatures.length}/2)</TabsTrigger>
          <TabsTrigger value="amendments">Điều chỉnh & Phụ lục ({contract.amendments.length})</TabsTrigger>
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
            <CardHeader className="pb-2"><CardTitle className="text-base">B. Sản phẩm dữ liệu</CardTitle></CardHeader>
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
              <Row label="Mục đích sử dụng" value="Phục vụ hoạt động nghiệp vụ nội bộ của bên mua" />
              <Row label="Chính sách AI" value={contract.legal.ai} />
              <Row label="Export policy" value="Cho phép xuất báo cáo nội bộ, không xuất bản công khai" />
              <Row label="Redistribution" value="Không được phân phối lại cho bên thứ ba" />
              <Row label="Thời hạn sử dụng" value={contract.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${contract.effectiveFrom} → ${contract.effectiveTo}`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">D. Nghĩa vụ các bên</CardTitle></CardHeader>
            <CardContent>
              <Row label="Bảo mật" value={contract.legal.confidentiality} />
              <Row label="Bảo vệ DLCN" value={contract.legal.personalData} />
              <Row label="Sử dụng đúng mục đích" value="Bên mua cam kết chỉ sử dụng dữ liệu cho mục đích đã thỏa thuận." />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">E. Giá trị hợp đồng</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              <Row label="Giá trị" value={formatVND(contract.pricing.value)} />
              <Row label="VAT" value={`${contract.pricing.vat}%`} />
              <Row label="Tổng thanh toán" value={<span className="text-info font-bold">{formatVND(contract.pricing.total)}</span>} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">F. Tranh chấp / Chấm dứt / Hiệu lực</CardTitle></CardHeader>
            <CardContent>
              <Row label="Tranh chấp" value={contract.legal.dispute} />
              <Row label="Chấm dứt" value="Hai bên có quyền đề nghị chấm dứt theo các trường hợp tại Điều 17." />
              <Row label="Loại hiệu lực" value={contract.effectiveType} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures" className="mt-4 space-y-3">
          {contract.signatures.length === 0 && (
            <p className="text-sm text-muted-foreground">Chưa có chữ ký. Bên mua ký OTP trước, sau đó bên bán ký OTP để hợp đồng có hiệu lực.</p>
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
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="amendments" className="mt-4 space-y-3">
          <div className="flex justify-end">
            <Button disabled={!isImmutable} onClick={() => setAmendOpen(true)} className="gap-2">
              <FilePlus2 className="w-4 h-4" /> Tạo điều chỉnh / phụ lục
            </Button>
          </div>
          {!isImmutable && <p className="text-sm text-muted-foreground">Chỉ có thể tạo điều chỉnh sau khi hợp đồng có hiệu lực.</p>}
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
                {a.hash && (
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-mono inline-flex items-center gap-1"><Hash className="w-3 h-3" /> {a.hash}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {a.timestamp}</span>
                  </div>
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
            {/* Termination */}
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <CardTitle className="text-base">Chấm dứt trước hạn</CardTitle>
                {!contract.termination && (
                  <Button size="sm" variant="outline" disabled={!isImmutable || contract.status === "Đã chấm dứt"} onClick={() => setTermOpen(true)} className="gap-2">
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
                    {contract.termination.hash && (
                      <div className="text-xs text-muted-foreground font-mono"><Hash className="w-3 h-3 inline mr-1" />{contract.termination.hash}</div>
                    )}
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

            {/* Settlement */}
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
                    <Row label="Bàn giao dữ liệu" value={contract.settlement.handoverStatus} />
                    <Row label="Nghĩa vụ còn lại" value={contract.settlement.remainingObligations} />
                    <Row label="Hoàn tất" value={contract.settlement.completed ? "Đã xác nhận hoàn tất" : "Chưa xác nhận"} />
                    <Row label="Trạng thái" value={<Badge>{contract.settlement.status}</Badge>} />
                    {contract.settlement.hash && (
                      <div className="text-xs text-muted-foreground font-mono"><Hash className="w-3 h-3 inline mr-1" />{contract.settlement.hash}</div>
                    )}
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

      {/* Amendment dialog */}
      <Dialog open={amendOpen} onOpenChange={setAmendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo điều chỉnh / phụ lục</DialogTitle>
            <DialogDescription>Hợp đồng gốc luôn bất biến. Mọi thay đổi sẽ tạo bản điều chỉnh riêng có version, hash và OTP riêng.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Loại</Label>
              <Select value={amendForm.kind} onValueChange={(v) => setAmendForm({ ...amendForm, kind: v as Amendment["kind"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hợp đồng điều chỉnh">Hợp đồng điều chỉnh</SelectItem>
                  <SelectItem value="Phụ lục">Phụ lục hợp đồng</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Tiêu đề *</Label>
              <Input value={amendForm.title} onChange={e => setAmendForm({ ...amendForm, title: e.target.value })} placeholder="VD: Gia hạn 6 tháng / Tăng quota / Thêm dataset..." />
            </div>
            <div>
              <Label className="text-xs">Lý do</Label>
              <Input value={amendForm.reason} onChange={e => setAmendForm({ ...amendForm, reason: e.target.value })} placeholder="VD: theo đề nghị bên mua, mở rộng phạm vi sử dụng..." />
            </div>
            <div>
              <Label className="text-xs">Nội dung thay đổi *</Label>
              <Textarea rows={4} value={amendForm.changes} onChange={e => setAmendForm({ ...amendForm, changes: e.target.value })}
                placeholder="Mô tả chi tiết: thay đổi điều khoản / thời hạn / giá / quyền khai thác / version policy / quota..." />
            </div>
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
          <DialogHeader>
            <DialogTitle>Đề nghị chấm dứt hợp đồng trước hạn</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Bên đề nghị</Label>
              <Select value={termForm.initiator} onValueChange={(v) => setTermForm({ ...termForm, initiator: v as any })}>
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
          <DialogHeader>
            <DialogTitle>Tạo biên bản thanh lý</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Trạng thái thanh toán</Label>
              <Input value={settleForm.paymentStatus} onChange={e => setSettleForm({ ...settleForm, paymentStatus: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">Trạng thái bàn giao dữ liệu</Label>
              <Input value={settleForm.handoverStatus} onChange={e => setSettleForm({ ...settleForm, handoverStatus: e.target.value })} />
            </div>
            <div>
              <Label className="text-xs">Nghĩa vụ còn lại</Label>
              <Textarea rows={2} value={settleForm.remaining} onChange={e => setSettleForm({ ...settleForm, remaining: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={settleForm.completed} onChange={e => setSettleForm({ ...settleForm, completed: e.target.checked })} />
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
