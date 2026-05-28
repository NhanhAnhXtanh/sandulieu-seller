import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
  ArrowLeft, FileSignature, Download, Upload, Edit3, CheckCircle2, XCircle,
  FileText, Paperclip, Link2, ShieldCheck, AlertTriangle, History, Trash2, Building2
} from "lucide-react";
import { toast } from "sonner";
import {
  eContracts, computeLifecycle, formatVND, type ContractStatus
} from "@/data/eContracts";

const statusColor: Record<ContractStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Đang thương thảo": "bg-info text-info-foreground",
  "Chờ ký": "bg-info text-info-foreground",
  "Chờ thanh toán": "bg-warning text-warning-foreground",
  "Chờ bàn giao": "bg-warning text-warning-foreground",
  "Có hiệu lực": "bg-success text-success-foreground",
  "Hết hiệu lực": "bg-muted text-muted-foreground",
};

type ContractFile = { name: string; size: number; kind: "Hợp đồng đã ký" | "Phụ lục" | "Biên bản" | "Tài liệu khác"; uploadedAt: string; uploadedBy: string };

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-3 text-sm py-1.5">
    <span className="text-muted-foreground">{label}</span>
    <span className="col-span-2 font-medium text-foreground">{value}</span>
  </div>
);

const formatBytes = (n: number) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
};

const SellerEContractDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const contract = useMemo(() => eContracts.find(c => c.id === id) || eContracts[0], [id]);
  const [, force] = useState(0);
  const refresh = () => force(x => x + 1);

  // ===== State quản lý hồ sơ (lưu trên record, fallback defaults) =====
  type Meta = {
    externalNo: string;
    signedAt: string;
    signingMethod: "Ký cứng (bản giấy)" | "Ký số ngoài hệ thống" | "Ký hỗn hợp";
    signingPlace: string;
    note: string;
  };
  const c = contract as typeof contract & { meta?: Meta; files?: ContractFile[] };
  if (!c.meta) {
    c.meta = {
      externalNo: c.id.replace("HĐĐT-", "HĐ-"),
      signedAt: c.signatures[0]?.signedAt?.split(" ")[0] || c.createdAt.split(" ")[0],
      signingMethod: "Ký số ngoài hệ thống",
      signingPlace: "TP. Hồ Chí Minh",
      note: "",
    };
  }
  if (!c.files) {
    c.files = c.status === "Có hiệu lực" || c.status === "Chờ thanh toán" || c.status === "Chờ bàn giao" || c.status === "Hết hiệu lực"
      ? [{
          name: `${c.id}_ban-ky.pdf`,
          size: 1_840_000,
          kind: "Hợp đồng đã ký",
          uploadedAt: c.createdAt,
          uploadedBy: c.seller.representative,
        }]
      : [];
  }

  const live = computeLifecycle(contract);

  const addAudit = (user: string, action: string) => {
    contract.audit.push({
      id: String(Date.now() + Math.random()),
      user, action, timestamp: new Date().toLocaleString("vi-VN"),
      ip: "-", device: "-",
    });
  };

  // ===== Dialogs =====
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Meta>({ ...c.meta });

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadKind, setUploadKind] = useState<ContractFile["kind"]>("Hợp đồng đã ký");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const [effectiveOpen, setEffectiveOpen] = useState(false);
  const [effectiveForm, setEffectiveForm] = useState({
    effectiveFrom: contract.effectiveFrom,
    effectiveType: contract.effectiveType,
    effectiveTo: contract.effectiveTo || "",
  });

  const [terminateOpen, setTerminateOpen] = useState(false);
  const [terminateReason, setTerminateReason] = useState("");

  // ===== Actions =====
  const saveMeta = () => {
    c.meta = { ...editForm };
    addAudit(c.seller.representative, `Cập nhật thông tin hồ sơ hợp đồng (số HĐ: ${editForm.externalNo})`);
    setEditOpen(false);
    toast.success("Đã lưu thông tin hồ sơ hợp đồng");
    refresh();
  };

  const handleUpload = () => {
    if (pendingFiles.length === 0) {
      toast.error("Vui lòng chọn tệp để tải lên");
      return;
    }
    const newFiles: ContractFile[] = pendingFiles.map(f => ({
      name: f.name,
      size: f.size,
      kind: uploadKind,
      uploadedAt: new Date().toLocaleString("vi-VN"),
      uploadedBy: c.seller.representative,
    }));
    c.files = [...(c.files || []), ...newFiles];
    // Nếu là hợp đồng đã ký và đang Nháp → tự chuyển sang Chờ thanh toán
    if (uploadKind === "Hợp đồng đã ký" && contract.status === "Nháp") {
      contract.status = "Chờ thanh toán";
      addAudit("system", "Đã tải hồ sơ hợp đồng đã ký — chuyển sang Chờ thanh toán");
    }
    addAudit(c.seller.representative, `Tải lên ${newFiles.length} tệp (${uploadKind})`);
    setPendingFiles([]);
    setUploadOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.success(`Đã tải lên ${newFiles.length} tệp`);
    refresh();
  };

  const deleteFile = (idx: number) => {
    if (!c.files) return;
    const removed = c.files[idx];
    c.files.splice(idx, 1);
    addAudit(c.seller.representative, `Xóa tệp: ${removed.name}`);
    toast.success("Đã xóa tệp");
    refresh();
  };

  const markEffective = () => {
    contract.effectiveFrom = effectiveForm.effectiveFrom;
    contract.effectiveType = effectiveForm.effectiveType;
    contract.effectiveTo = effectiveForm.effectiveType === "Có thời hạn" ? effectiveForm.effectiveTo : undefined;
    contract.status = "Có hiệu lực";
    contract.subStatus = undefined;
    addAudit(c.seller.representative, `Đánh dấu hợp đồng có hiệu lực từ ${effectiveForm.effectiveFrom}${effectiveForm.effectiveType === "Có thời hạn" ? ` đến ${effectiveForm.effectiveTo}` : " (không thời hạn)"}`);
    setEffectiveOpen(false);
    toast.success("Hợp đồng đã được ghi nhận hiệu lực");
    refresh();
  };

  const markExpired = () => {
    contract.status = "Hết hiệu lực";
    contract.subStatus = undefined;
    addAudit(c.seller.representative, "Đánh dấu hợp đồng hết hiệu lực");
    toast.success("Đã đánh dấu hết hiệu lực");
    refresh();
  };

  const submitTermination = () => {
    if (!terminateReason.trim()) { toast.error("Vui lòng nhập lý do chấm dứt"); return; }
    contract.status = "Hết hiệu lực";
    contract.subStatus = "Đã chấm dứt";
    addAudit(c.seller.representative, `Chấm dứt hợp đồng — lý do: ${terminateReason}`);
    setTerminateOpen(false);
    setTerminateReason("");
    toast.success("Đã ghi nhận chấm dứt hợp đồng");
    refresh();
  };

  // Mock liên kết đơn hàng (1-1 với contract)
  const linkedOrderId = `ORD-${c.id.replace("HĐĐT-", "").replace("-", "")}`;
  const orderPaymentStatus = c.status === "Chờ thanh toán" ? "Chờ thanh toán" :
    c.status === "Chờ bàn giao" || c.status === "Có hiệu lực" || (c.status === "Hết hiệu lực" && c.subStatus !== "Đã chấm dứt") ? "Đã thanh toán" : "—";
  const orderDeliveryStatus = c.status === "Có hiệu lực" ? "Đã bàn giao" :
    c.status === "Chờ bàn giao" ? "Đang bàn giao" : "—";
  const revenue = c.status === "Có hiệu lực" || c.status === "Hết hiệu lực" ? c.pricing.total : 0;

  const hasSignedFile = (c.files || []).some(f => f.kind === "Hợp đồng đã ký");
  const isClosed = c.status === "Hết hiệu lực";

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/seller/e-contracts")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
      </button>

      {/* ===== Header ===== */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4 flex-wrap">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <FileSignature className="w-5 h-5 text-info" />
              <span className="font-mono font-semibold text-info text-lg">{c.id}</span>
              <Badge className={statusColor[live.status]}>{live.status}</Badge>
              {live.subStatus && <Badge variant="outline">{live.subStatus}</Badge>}
            </div>
            <div className="text-base font-medium">{c.product.name}</div>
            <div className="text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
              <Building2 className="w-4 h-4" /> {c.buyer.name}
              <span>·</span>
              <Link to={`/seller/orders/${linkedOrderId}`} className="text-info hover:underline inline-flex items-center gap-1">
                <Link2 className="w-3 h-3" /> Đơn hàng {linkedOrderId}
              </Link>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {!isClosed && (
              <Button variant="outline" onClick={() => { setEditForm({ ...c.meta! }); setEditOpen(true); }}>
                <Edit3 className="w-4 h-4 mr-2" /> Cập nhật thông tin
              </Button>
            )}
            {!isClosed && (
              <Button variant="outline" onClick={() => setUploadOpen(true)}>
                <Upload className="w-4 h-4 mr-2" /> Tải lên hồ sơ
              </Button>
            )}
            {hasSignedFile && (contract.status === "Nháp" || contract.status === "Chờ thanh toán" || contract.status === "Chờ bàn giao") && (
              <Button onClick={() => setEffectiveOpen(true)}>
                <CheckCircle2 className="w-4 h-4 mr-2" /> Ghi nhận có hiệu lực
              </Button>
            )}
            {contract.status === "Có hiệu lực" && (
              <>
                <Button variant="outline" onClick={markExpired}>
                  <XCircle className="w-4 h-4 mr-2" /> Đánh dấu hết hiệu lực
                </Button>
                <Button variant="destructive" onClick={() => setTerminateOpen(true)}>
                  Chấm dứt hợp đồng
                </Button>
              </>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* ===== Banner: ký ngoài hệ thống ===== */}
      <Card className="bg-info/5 border-info/30">
        <CardContent className="p-4 flex items-start gap-3 text-sm">
          <ShieldCheck className="w-5 h-5 text-info flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Hợp đồng ký ngoài hệ thống</p>
            <p className="text-muted-foreground mt-0.5">
              Việc lập, thương thảo và ký kết hợp đồng được hai bên thực hiện theo quy trình nội bộ
              (ký cứng hoặc ký số ngoài hệ thống). Sàn dữ liệu chỉ <strong>quản lý hồ sơ hợp đồng</strong>,
              liên kết với đơn hàng và theo dõi trạng thái phục vụ thanh toán, bàn giao và ghi nhận doanh thu.
            </p>
          </div>
        </CardContent>
      </Card>

      {!hasSignedFile && !isClosed && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-4 flex items-center gap-3 text-sm">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <p>
              Chưa có hồ sơ hợp đồng đã ký. Vui lòng <button onClick={() => setUploadOpen(true)} className="text-info hover:underline font-medium">tải lên bản hợp đồng đã ký</button> để kích hoạt các bước thanh toán và bàn giao.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ===== LEFT: Thông tin hồ sơ ===== */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-info" /> Thông tin hợp đồng
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Row label="Mã hồ sơ (sàn)" value={<span className="font-mono">{c.id}</span>} />
              <Row label="Số hợp đồng (hai bên)" value={<span className="font-mono">{c.meta!.externalNo}</span>} />
              <Row label="Ngày ký kết" value={c.meta!.signedAt} />
              <Row label="Hình thức ký" value={<Badge variant="outline">{c.meta!.signingMethod}</Badge>} />
              <Row label="Nơi ký" value={c.meta!.signingPlace || "—"} />
              <Separator className="my-2" />
              <Row label="Loại hiệu lực" value={c.effectiveType} />
              <Row label="Hiệu lực từ" value={c.effectiveFrom} />
              <Row label="Hiệu lực đến" value={c.effectiveType === "Không thời hạn" ? "Không thời hạn" : c.effectiveTo || "—"} />
              {c.meta!.note && (
                <>
                  <Separator className="my-2" />
                  <Row label="Ghi chú" value={<span className="whitespace-pre-wrap">{c.meta!.note}</span>} />
                </>
              )}
            </CardContent>
          </Card>

          {/* Bên mua / Bên bán */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Bên bán</CardTitle></CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">{c.seller.name}</p>
                <p className="text-muted-foreground">MST: {c.seller.taxCode}</p>
                <p className="text-muted-foreground">{c.seller.address}</p>
                <p className="text-muted-foreground">Đại diện: {c.seller.representative}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Bên mua</CardTitle></CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">{c.buyer.name}</p>
                <p className="text-muted-foreground">MST: {c.buyer.taxCode}</p>
                <p className="text-muted-foreground">{c.buyer.address}</p>
                <p className="text-muted-foreground">Đại diện: {c.buyer.representative}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sản phẩm + giá trị */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sản phẩm dữ liệu & giá trị hợp đồng</CardTitle>
            </CardHeader>
            <CardContent>
              <Row label="Sản phẩm" value={<>{c.product.name} <Badge variant="outline" className="ml-1">{c.product.format}</Badge></>} />
              <Row label="Phiên bản" value={c.product.version} />
              <Row label="Phương thức tính giá" value={c.pricing.type} />
              <Row label="Đơn giá" value={`${formatVND(c.pricing.value)} / ${c.pricing.unit}`} />
              <Row label="VAT" value={`${c.pricing.vat}%`} />
              <Row label="Tổng giá trị" value={<span className="text-lg font-bold text-primary">{formatVND(c.pricing.total)}</span>} />
            </CardContent>
          </Card>

          {/* Hồ sơ tài liệu */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-info" /> Hồ sơ tài liệu ({(c.files || []).length})
              </CardTitle>
              {!isClosed && (
                <Button size="sm" variant="outline" onClick={() => setUploadOpen(true)}>
                  <Upload className="w-4 h-4 mr-1" /> Thêm tệp
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {(c.files || []).length === 0 ? (
                <div className="p-10 text-center text-muted-foreground text-sm">
                  Chưa có tài liệu. Hãy tải lên bản hợp đồng đã ký, phụ lục hoặc biên bản liên quan.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên tệp</TableHead>
                      <TableHead>Loại</TableHead>
                      <TableHead>Kích thước</TableHead>
                      <TableHead>Ngày tải lên</TableHead>
                      <TableHead>Người tải</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(c.files || []).map((f, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" /> {f.name}
                        </TableCell>
                        <TableCell><Badge variant="outline">{f.kind}</Badge></TableCell>
                        <TableCell className="text-sm">{formatBytes(f.size)}</TableCell>
                        <TableCell className="text-sm">{f.uploadedAt}</TableCell>
                        <TableCell className="text-sm">{f.uploadedBy}</TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button size="icon" variant="ghost" onClick={() => toast.success(`Đang tải ${f.name}...`)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          {!isClosed && (
                            <Button size="icon" variant="ghost" onClick={() => deleteFile(i)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Audit log */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <History className="w-4 h-4 text-info" /> Nhật ký thao tác
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Người thực hiện</TableHead>
                    <TableHead>Hành động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...c.audit].reverse().map(a => (
                    <TableRow key={a.id}>
                      <TableCell className="text-sm whitespace-nowrap">{a.timestamp}</TableCell>
                      <TableCell className="text-sm">{a.user}</TableCell>
                      <TableCell className="text-sm">{a.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* ===== RIGHT: Liên kết đơn hàng + trạng thái ===== */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Link2 className="w-4 h-4 text-info" /> Đơn hàng liên kết
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Mã đơn hàng</p>
                <Link to={`/seller/orders/${linkedOrderId}`} className="font-mono font-semibold text-info hover:underline">
                  {linkedOrderId}
                </Link>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Trạng thái thanh toán</span>
                  <Badge variant={orderPaymentStatus === "Đã thanh toán" ? "default" : "outline"} className={orderPaymentStatus === "Đã thanh toán" ? "bg-success text-success-foreground" : ""}>
                    {orderPaymentStatus}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Trạng thái bàn giao</span>
                  <Badge variant={orderDeliveryStatus === "Đã bàn giao" ? "default" : "outline"} className={orderDeliveryStatus === "Đã bàn giao" ? "bg-success text-success-foreground" : ""}>
                    {orderDeliveryStatus}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Doanh thu ghi nhận</span>
                  <span className="font-semibold text-primary">{formatVND(revenue)}</span>
                </div>
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link to={`/seller/orders/${linkedOrderId}`}>Mở chi tiết đơn hàng</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tóm tắt trạng thái</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Trạng thái hợp đồng</span>
                <Badge className={statusColor[live.status]}>{live.status}</Badge>
              </div>
              {live.subStatus && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trạng thái phụ</span>
                  <Badge variant="outline">{live.subStatus}</Badge>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hồ sơ đã ký</span>
                <span className={hasSignedFile ? "text-success font-medium" : "text-warning font-medium"}>
                  {hasSignedFile ? "Có" : "Chưa có"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tổng số tệp</span>
                <span className="font-medium">{(c.files || []).length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ngày tạo hồ sơ</span>
                <span>{c.createdAt}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ===== Dialog: Cập nhật thông tin ===== */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Cập nhật thông tin hợp đồng</DialogTitle>
            <DialogDescription>
              Cập nhật số hợp đồng do hai bên thống nhất, ngày ký và hình thức ký thực tế.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Số hợp đồng (hai bên)</Label>
              <Input value={editForm.externalNo} onChange={e => setEditForm({ ...editForm, externalNo: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Ngày ký kết</Label>
                <Input placeholder="dd/MM/yyyy" value={editForm.signedAt} onChange={e => setEditForm({ ...editForm, signedAt: e.target.value })} />
              </div>
              <div>
                <Label>Hình thức ký</Label>
                <Select value={editForm.signingMethod} onValueChange={(v: Meta["signingMethod"]) => setEditForm({ ...editForm, signingMethod: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ký cứng (bản giấy)">Ký cứng (bản giấy)</SelectItem>
                    <SelectItem value="Ký số ngoài hệ thống">Ký số ngoài hệ thống</SelectItem>
                    <SelectItem value="Ký hỗn hợp">Ký hỗn hợp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Nơi ký</Label>
              <Input value={editForm.signingPlace} onChange={e => setEditForm({ ...editForm, signingPlace: e.target.value })} />
            </div>
            <div>
              <Label>Ghi chú</Label>
              <Textarea rows={3} value={editForm.note} onChange={e => setEditForm({ ...editForm, note: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Hủy</Button>
            <Button onClick={saveMeta}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Dialog: Tải hồ sơ ===== */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tải lên hồ sơ hợp đồng</DialogTitle>
            <DialogDescription>
              Tải lên bản hợp đồng đã ký (PDF), phụ lục, biên bản hoặc tài liệu liên quan.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Loại tài liệu</Label>
              <Select value={uploadKind} onValueChange={(v: ContractFile["kind"]) => setUploadKind(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hợp đồng đã ký">Hợp đồng đã ký</SelectItem>
                  <SelectItem value="Phụ lục">Phụ lục</SelectItem>
                  <SelectItem value="Biên bản">Biên bản</SelectItem>
                  <SelectItem value="Tài liệu khác">Tài liệu khác</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tệp tải lên</Label>
              <Input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={e => setPendingFiles(Array.from(e.target.files || []))}
              />
              {pendingFiles.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Đã chọn {pendingFiles.length} tệp ({formatBytes(pendingFiles.reduce((s, f) => s + f.size, 0))})
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setUploadOpen(false); setPendingFiles([]); }}>Hủy</Button>
            <Button onClick={handleUpload}><Upload className="w-4 h-4 mr-2" />Tải lên</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Dialog: Ghi nhận hiệu lực ===== */}
      <Dialog open={effectiveOpen} onOpenChange={setEffectiveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ghi nhận hợp đồng có hiệu lực</DialogTitle>
            <DialogDescription>
              Xác nhận thời điểm hợp đồng bắt đầu có hiệu lực để theo dõi thanh toán, bàn giao và doanh thu.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Loại hiệu lực</Label>
              <Select value={effectiveForm.effectiveType} onValueChange={(v: "Có thời hạn" | "Không thời hạn") => setEffectiveForm({ ...effectiveForm, effectiveType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Có thời hạn">Có thời hạn</SelectItem>
                  <SelectItem value="Không thời hạn">Không thời hạn</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Hiệu lực từ</Label>
                <Input placeholder="dd/MM/yyyy" value={effectiveForm.effectiveFrom} onChange={e => setEffectiveForm({ ...effectiveForm, effectiveFrom: e.target.value })} />
              </div>
              {effectiveForm.effectiveType === "Có thời hạn" && (
                <div>
                  <Label>Hiệu lực đến</Label>
                  <Input placeholder="dd/MM/yyyy" value={effectiveForm.effectiveTo} onChange={e => setEffectiveForm({ ...effectiveForm, effectiveTo: e.target.value })} />
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEffectiveOpen(false)}>Hủy</Button>
            <Button onClick={markEffective}><CheckCircle2 className="w-4 h-4 mr-2" />Xác nhận</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Dialog: Chấm dứt ===== */}
      <Dialog open={terminateOpen} onOpenChange={setTerminateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chấm dứt hợp đồng</DialogTitle>
            <DialogDescription>
              Ghi nhận chấm dứt hợp đồng trước thời hạn. Việc chấm dứt thực tế giữa hai bên thực hiện theo quy trình nội bộ.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label>Lý do chấm dứt</Label>
            <Textarea rows={4} value={terminateReason} onChange={e => setTerminateReason(e.target.value)} placeholder="Nhập lý do và căn cứ chấm dứt..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTerminateOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={submitTermination}>Xác nhận chấm dứt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerEContractDetail;
