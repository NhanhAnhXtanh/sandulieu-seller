import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft, FileCheck2, FileX2, Edit3, Eye, ShieldCheck, Snowflake, Building2, User2, Database,
  Banknote, Scale
} from "lucide-react";
import { toast } from "sonner";
import { transactions, eContracts, formatVND, type EContract } from "@/data/eContracts";

const Section = ({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) => (
  <Card>
    <CardHeader className="pb-3">
      <CardTitle className="text-base flex items-center gap-2"><Icon className="w-4 h-4 text-info" /> {title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-2">{children}</CardContent>
  </Card>
);

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-3 text-sm py-1">
    <span className="text-muted-foreground">{label}</span>
    <span className="col-span-2 font-medium text-foreground">{value}</span>
  </div>
);

const TransactionConfirm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const txn = useMemo(() => transactions.find(t => t.id === id) || transactions[0], [id]);
  const [agreed, setAgreed] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editRequest, setEditRequest] = useState({ open: false, content: "" });
  const [rejectReason, setRejectReason] = useState("");

  const handleAccept = () => {
    if (!agreed) {
      toast.error("Bạn cần xác nhận đã đọc và đồng ý điều khoản.");
      return;
    }
    // Freeze snapshot
    txn.status = "Bên mua đã xác nhận";
    txn.frozenAt = new Date().toLocaleString("vi-VN");

    // Tạo nháp hợp đồng điện tử
    const contractId = `HĐĐT-2026-${String(eContracts.length + 1).padStart(4, "0")}`;
    const newContract: EContract = {
      id: contractId,
      txnId: txn.id,
      createdAt: new Date().toLocaleString("vi-VN"),
      status: "Có hiệu lực",

      effectiveType: "Có thời hạn",
      effectiveFrom: new Date().toLocaleDateString("vi-VN"),
      effectiveTo: new Date(Date.now() + 365 * 86_400_000).toLocaleDateString("vi-VN"),
      seller: txn.seller,
      buyer: txn.buyer,
      product: txn.product,
      pricing: txn.pricing,
      legal: txn.legal,
      signatures: [],
      negotiation: [],
      amendments: [],
      audit: [
        { id: "a1", user: txn.buyer.representative, action: "Bên mua xác nhận giao dịch", timestamp: txn.frozenAt!, ip: "203.113.152.10", device: "Chrome / Windows" },
        { id: "a2", user: "system", action: "Freeze snapshot giao dịch", timestamp: txn.frozenAt!, ip: "-", device: "-" },
        { id: "a3", user: "system", action: "Tạo nháp hợp đồng điện tử", timestamp: txn.frozenAt!, ip: "-", device: "-" },
      ],
    };
    eContracts.push(newContract);
    txn.contractId = contractId;
    txn.status = "Đã sinh hợp đồng";

    toast.success("Đã xác nhận giao dịch và khởi tạo hợp đồng điện tử");
    navigate(`/seller/e-contracts/${contractId}`);
  };

  const handleReject = () => {
    txn.status = "Bị từ chối";
    toast.success("Đã từ chối giao dịch");
    navigate("/seller/tickets");
  };

  const sendEditRequest = () => {
    if (!editRequest.content.trim()) {
      toast.error("Vui lòng nhập nội dung yêu cầu chỉnh sửa");
      return;
    }
    txn.status = "Yêu cầu chỉnh sửa";
    setEditRequest({ open: false, content: "" });
    toast.success("Đã gửi yêu cầu chỉnh sửa cho bên bán");
    navigate("/seller/tickets");
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Quay lại
      </button>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileCheck2 className="w-7 h-7 text-info" /> Xác nhận giao dịch
          </h1>
          <p className="text-base text-muted-foreground mt-1">
            Bên mua xem & xác nhận giao dịch trước khi sàn khởi tạo hợp đồng điện tử.
          </p>
        </div>
        <Badge className="bg-info text-info-foreground text-sm px-3 py-1">{txn.status}</Badge>
      </div>

      {/* Thông tin giao dịch */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Thông tin giao dịch</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <Row label="Mã giao dịch" value={<span className="font-mono">{txn.id}</span>} />
          <Row label="Trạng thái" value={<Badge>{txn.status}</Badge>} />
          <Row label="Ngày tạo" value={txn.createdAt} />
          <Row label="Ticket nguồn" value={<span className="font-mono text-info">{txn.ticketId}</span>} />
          <Row label="Người tạo giao dịch" value={txn.createdBy} />
          {txn.frozenAt && <Row label="Freeze lúc" value={<><Snowflake className="inline w-3 h-3 mr-1" />{txn.frozenAt}</>} />}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Section icon={Building2} title="Bên bán">
          <Row label="Loại" value={txn.seller.type} />
          <Row label="Tên" value={txn.seller.name} />
          <Row label="MST" value={txn.seller.taxCode} />
          <Row label="Địa chỉ" value={txn.seller.address} />
          <Row label="Email" value={txn.seller.email} />
          <Row label="SĐT" value={txn.seller.phone} />
          <Row label="Đại diện pháp luật" value={txn.seller.representative} />
        </Section>
        <Section icon={User2} title="Bên mua">
          <Row label="Loại" value={txn.buyer.type} />
          <Row label="Tên" value={txn.buyer.name} />
          <Row label="MST" value={txn.buyer.taxCode} />
          <Row label="Địa chỉ" value={txn.buyer.address} />
          <Row label="Email" value={txn.buyer.email} />
          <Row label="SĐT" value={txn.buyer.phone} />
          <Row label="Đại diện pháp luật" value={txn.buyer.representative} />
        </Section>
      </div>

      <Section icon={Database} title="Sản phẩm dữ liệu">
        <div className="grid grid-cols-2 gap-3">
          <Row label="Tên sản phẩm" value={txn.product.name} />
          <Row label="Mã sản phẩm" value={txn.product.productId} />
          <Row label="Định dạng" value={txn.product.format} />
          <Row label="Phiên bản" value={txn.product.version} />
          <Row label="Tần suất cập nhật" value={txn.product.updateFrequency} />
          <Row label="Chất lượng dữ liệu" value={txn.product.quality} />
          <Row label="Chính sách khai thác" value={txn.product.exploitPolicy} />
          <Row label="Chính sách phiên bản" value={txn.product.versionPolicy} />
          <Row label="Quyền sử dụng" value={txn.product.usageRights} />
          {txn.product.openApi && <Row label="OpenAPI/Swagger" value={<a className="text-info hover:underline" href={txn.product.openApi} target="_blank" rel="noreferrer">{txn.product.openApi}</a>} />}
          {txn.product.dataDictionary && <Row label="Data Dictionary" value={txn.product.dataDictionary} />}
          <div className="col-span-2"><Row label="Mô tả" value={txn.product.description} /></div>
        </div>
      </Section>

      <Section icon={Banknote} title="Giá & Thanh toán">
        <div className="grid grid-cols-2 gap-3">
          <Row label="Loại giá" value={txn.pricing.type} />
          <Row label="Đơn vị" value={txn.pricing.unit} />
          <Row label="Đơn giá" value={formatVND(txn.pricing.value)} />
          <Row label="VAT" value={`${txn.pricing.vat}%`} />
          <Row label="Tổng tiền" value={<span className="text-info font-bold">{formatVND(txn.pricing.total)}</span>} />
        </div>
      </Section>

      <Section icon={Scale} title="Điều khoản pháp lý">
        <Row label="Bảo mật" value={txn.legal.confidentiality} />
        <Row label="AI" value={txn.legal.ai} />
        <Row label="Dữ liệu cá nhân" value={txn.legal.personalData} />
        <Row label="Tranh chấp" value={txn.legal.dispute} />
      </Section>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-start gap-3">
            <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-1" />
            <Label htmlFor="agree" className="text-sm leading-relaxed">
              Tôi xác nhận đã đọc và đồng ý các điều khoản giao dịch dữ liệu, tuân thủ Luật Giao dịch điện tử,
              Luật Dữ liệu, Luật Bảo vệ dữ liệu cá nhân và Dự thảo Nghị định hoạt động sàn dữ liệu.
            </Label>
          </div>
          <Separator />
          <div className="flex flex-wrap items-center gap-2 justify-end">
            <Button variant="outline" className="gap-2" onClick={() => setShowPreview(true)}>
              <Eye className="w-4 h-4" /> Xem trước hợp đồng
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => setEditRequest({ open: true, content: "" })}>
              <Edit3 className="w-4 h-4" /> Yêu cầu chỉnh sửa
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="gap-2 text-destructive hover:text-destructive">
                  <FileX2 className="w-4 h-4" /> Từ chối
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Từ chối giao dịch?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Vui lòng nhập lý do từ chối để gửi cho bên bán.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Lý do từ chối..." />
                <AlertDialogFooter>
                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReject}>Xác nhận từ chối</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button className="gap-2" onClick={handleAccept}>
              <ShieldCheck className="w-4 h-4" /> Đồng ý giao dịch
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Xem trước nội dung hợp đồng</DialogTitle>
            <DialogDescription>Nội dung dưới đây sẽ được gắn vào hợp đồng điện tử và bất biến sau khi cả hai bên ký OTP.</DialogDescription>
          </DialogHeader>
          <div className="prose prose-sm max-w-none text-sm space-y-2">
            <h3>HỢP ĐỒNG CUNG CẤP DỮ LIỆU SỐ</h3>
            <p>Căn cứ Luật Giao dịch điện tử 2023, Luật Dữ liệu, Luật Bảo vệ dữ liệu cá nhân và các văn bản pháp luật liên quan;</p>
            <p>Hôm nay, hai bên gồm:</p>
            <p><strong>BÊN BÁN:</strong> {txn.seller.name} – MST {txn.seller.taxCode} – đại diện: {txn.seller.representative}.</p>
            <p><strong>BÊN MUA:</strong> {txn.buyer.name} – MST {txn.buyer.taxCode} – đại diện: {txn.buyer.representative}.</p>
            <p>Thống nhất ký kết hợp đồng cung cấp sản phẩm dữ liệu <strong>{txn.product.name}</strong> ({txn.product.format}, {txn.product.version}) với tổng giá trị <strong>{formatVND(txn.pricing.total)}</strong> (đã bao gồm VAT {txn.pricing.vat}%).</p>
            <p><strong>Điều 1. Đối tượng:</strong> {txn.product.description}</p>
            <p><strong>Điều 2. Bảo mật:</strong> {txn.legal.confidentiality}</p>
            <p><strong>Điều 3. AI & Sử dụng lại:</strong> {txn.legal.ai}</p>
            <p><strong>Điều 4. Bảo vệ DLCN:</strong> {txn.legal.personalData}</p>
            <p><strong>Điều 5. Tranh chấp:</strong> {txn.legal.dispute}</p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editRequest.open} onOpenChange={(v) => setEditRequest({ ...editRequest, open: v })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yêu cầu chỉnh sửa giao dịch</DialogTitle>
            <DialogDescription>Mô tả nội dung bạn muốn bên bán điều chỉnh trước khi ký kết.</DialogDescription>
          </DialogHeader>
          <Textarea rows={4} value={editRequest.content} onChange={e => setEditRequest({ ...editRequest, content: e.target.value })} placeholder="VD: đề nghị giảm 5% VAT, gia hạn thanh toán 30 ngày..." />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRequest({ open: false, content: "" })}>Hủy</Button>
            <Button onClick={sendEditRequest}>Gửi yêu cầu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransactionConfirm;
