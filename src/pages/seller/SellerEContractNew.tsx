import { useMemo, useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { FileSignature, ArrowLeft, Building2, ShoppingCart, User, Info, Paperclip, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  approvedOrders,
  createContractForOrder,
  getContractIdForOrder,
  getOrdersWithoutContract,
  type EligibleOrder,
} from "@/data/contractDrafts";
import { findOrderById } from "@/data/orderStore";
import { formatVND } from "@/data/eContracts";

// Khi đơn hàng không có sẵn trong danh sách approvedOrders (mock), dựng EligibleOrder
// từ orderStore để form vẫn hiển thị đủ thông tin.
const buildEligibleFromStore = (orderId: string): EligibleOrder | undefined => {
  const o = findOrderById(orderId);
  if (!o) return undefined;
  return {
    id: o.id,
    buyer: o.buyer,
    product: o.product,
    productCode: o.productCode,
    value: o.amountNum,
    approvedAt: o.date,
    registrationCode: o.registrationCode || "—",
    buyerDetail: {
      type: "Tổ chức",
      taxCode: "—",
      address: "—",
      representative: "—",
      email: "—",
      phone: "—",
    },
  };
};

// Bên bán cố định (chủ tài khoản đang đăng nhập)
const SELLER_INFO = {
  name: "CTCP Dữ liệu Sàn Dữ Liệu Việt Nam",
  taxCode: "0312345678",
  address: "Tầng 12, Toà nhà Innovation, 123 Lê Lợi, Q.1, TP.HCM",
  representative: "Nguyễn Văn A — Giám đốc",
  email: "contracts@sandulieu.vn",
  phone: "028 7300 1234",
};

type ContractTerm = "fixed" | "perpetual";

const SellerEContractNew = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderIdParam = params.get("orderId") ?? "";

  const eligibleOrders = useMemo(() => {
    const list = getOrdersWithoutContract();
    // Nếu vào từ chi tiết đơn hàng, đảm bảo đơn đó luôn có trong danh sách (kể cả khi đã có HĐ → sẽ redirect).
    if (orderIdParam && !list.some(o => o.id === orderIdParam)) {
      const found =
        approvedOrders.find(o => o.id === orderIdParam) ||
        buildEligibleFromStore(orderIdParam);
      if (found) return [found, ...list];
    }
    return list;
  }, [orderIdParam]);

  const [orderId, setOrderId] = useState<string>(orderIdParam || "");
  const [termType, setTermType] = useState<ContractTerm>("fixed");
  const [effectiveFrom, setEffectiveFrom] = useState<string>("");
  const [effectiveTo, setEffectiveTo] = useState<string>("");
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    e.target.value = "";
  };
  const removeFile = (idx: number) => setAttachments(prev => prev.filter((_, i) => i !== idx));

  // Nếu đơn vào từ URL đã có hợp đồng → chuyển hướng sang HĐ đó.
  useEffect(() => {
    if (!orderIdParam) return;
    const existing = getContractIdForOrder(orderIdParam);
    if (existing) {
      toast({
        title: "Đơn hàng đã có hợp đồng",
        description: `Mỗi đơn hàng chỉ có tối đa 1 hợp đồng gốc. Mở hợp đồng ${existing}.`,
      });
      navigate(`/seller/e-contracts/${existing}`, { replace: true, state: { from: `/seller/orders/${orderIdParam}` } });
    }
  }, [orderIdParam, navigate]);

  const selectedOrder: EligibleOrder | undefined = useMemo(
    () =>
      approvedOrders.find(o => o.id === orderId) ||
      (orderId ? buildEligibleFromStore(orderId) : undefined),
    [orderId]
  );

  const lockedOrder = Boolean(orderIdParam);
  const fromOrderDetail = lockedOrder;

  const canSubmit = Boolean(
    selectedOrder &&
    (termType === "perpetual" || (effectiveFrom && effectiveTo && effectiveFrom <= effectiveTo))
  );

  const handleSubmit = () => {
    if (!selectedOrder) {
      toast({ title: "Vui lòng chọn đơn hàng", variant: "destructive" });
      return;
    }
    if (termType === "fixed") {
      if (!effectiveFrom || !effectiveTo) {
        toast({ title: "Vui lòng nhập hiệu lực từ — đến", variant: "destructive" });
        return;
      }
      if (effectiveFrom > effectiveTo) {
        toast({ title: "Hiệu lực từ không được sau hiệu lực đến", variant: "destructive" });
        return;
      }
    }

    const existing = getContractIdForOrder(selectedOrder.id);
    if (existing) {
      toast({
        title: "Đơn hàng đã có hợp đồng",
        description: `Mở hợp đồng ${existing}.`,
      });
      navigate(`/seller/e-contracts/${existing}`);
      return;
    }

    const contractId = createContractForOrder(selectedOrder.id, {
      termType,
      effectiveFrom: termType === "fixed" ? effectiveFrom : undefined,
      effectiveTo: termType === "fixed" ? effectiveTo : undefined,
      attachments: attachments.map(f => ({ name: f.name, size: f.size, type: f.type })),
    });
    toast({
      title: "Đã lập hợp đồng (Có hiệu lực)",
      description: `Hợp đồng ${contractId} (${termType === "fixed" ? "Có thời hạn" : "Không thời hạn"}) đã được tạo từ đơn ${selectedOrder.id}.`,
    });
    navigate(
      `/seller/e-contracts/${contractId}?from=order&orderId=${selectedOrder.id}`,
      { replace: true, state: { from: `/seller/orders/${selectedOrder.id}` } }
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileSignature className="w-7 h-7 text-primary" /> Lập hợp đồng điện tử
          </h1>
          <p className="text-base text-muted-foreground mt-1">
            {fromOrderDetail
              ? "Thông tin bên bán, bên mua và sản phẩm được lấy theo đơn hàng đã chọn."
              : "Chọn một đơn hàng đã duyệt chưa có hợp đồng để khởi tạo hồ sơ hợp đồng."}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to={fromOrderDetail ? `/seller/orders/${orderIdParam}` : "/seller/e-contracts"}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại
          </Link>
        </Button>
      </div>

      {/* B1. Chọn đơn hàng */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-primary" /> Đơn hàng nguồn
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-sm">Đơn hàng <span className="text-destructive">*</span></Label>
            <Select
              value={orderId}
              onValueChange={setOrderId}
              disabled={lockedOrder}
            >
              <SelectTrigger>
                <SelectValue placeholder="-- Chọn đơn hàng đã duyệt chưa có hợp đồng --" />
              </SelectTrigger>
              <SelectContent>
                {eligibleOrders.length === 0 && (
                  <div className="px-3 py-4 text-sm text-muted-foreground">
                    Không có đơn hàng nào đủ điều kiện lập hợp đồng.
                  </div>
                )}
                {eligibleOrders.map(o => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.id} — {o.buyer} — {o.product}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {lockedOrder && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Info className="w-3 h-3" /> Đơn hàng được chọn từ chi tiết đơn nên không thể thay đổi.
              </p>
            )}
          </div>

          {selectedOrder && (
            <div className="rounded-md border p-3 bg-muted/30 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Mã đơn</div>
                <div className="font-mono font-semibold text-info">{selectedOrder.id}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Mã yêu cầu KT</div>
                <div className="font-mono">{selectedOrder.registrationCode}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Ngày duyệt</div>
                <div>{selectedOrder.approvedAt}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Giá trị</div>
                <div className="font-semibold">{formatVND(selectedOrder.value)}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* B2. Bên bán / Bên mua / Sản phẩm */}
      {selectedOrder && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" /> Bên bán (Bên A)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Tên đơn vị" value={SELLER_INFO.name} />
              <Row label="Mã số thuế" value={SELLER_INFO.taxCode} />
              <Row label="Địa chỉ" value={SELLER_INFO.address} />
              <Row label="Người đại diện" value={SELLER_INFO.representative} />
              <Row label="Email" value={SELLER_INFO.email} />
              <Row label="Điện thoại" value={SELLER_INFO.phone} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-primary" /> Bên mua (Bên B)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Tên đơn vị" value={selectedOrder.buyer} />
              <Row label="Mã số thuế" value={selectedOrder.buyerDetail.taxCode} />
              <Row label="Địa chỉ" value={selectedOrder.buyerDetail.address} />
              <Row label="Người đại diện" value={selectedOrder.buyerDetail.representative} />
              <Row label="Email" value={selectedOrder.buyerDetail.email} />
              <Row label="Điện thoại" value={selectedOrder.buyerDetail.phone} />
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-primary" /> Sản phẩm / Dịch vụ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium">{selectedOrder.product}</span>
                <Badge variant="outline">{selectedOrder.productCode}</Badge>
              </div>
              <Row label="Giá trị hợp đồng" value={formatVND(selectedOrder.value)} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* B3. Loại hợp đồng & hiệu lực */}
      {selectedOrder && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Loại hợp đồng & hiệu lực</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm">Loại hợp đồng <span className="text-destructive">*</span></Label>
              <RadioGroup
                value={termType}
                onValueChange={(v) => setTermType(v as ContractTerm)}
                className="flex flex-col gap-2 md:flex-row md:gap-6 mt-2"
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value="fixed" id="term-fixed" />
                  <span>Theo thời hạn</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value="perpetual" id="term-perpetual" />
                  <span>Vô thời hạn</span>
                </label>
              </RadioGroup>
            </div>

            {termType === "fixed" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Hiệu lực từ <span className="text-destructive">*</span></Label>
                  <Input
                    type="date"
                    value={effectiveFrom}
                    onChange={e => setEffectiveFrom(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-sm">Hiệu lực đến <span className="text-destructive">*</span></Label>
                  <Input
                    type="date"
                    value={effectiveTo}
                    onChange={e => setEffectiveTo(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div>
              <Label className="text-sm flex items-center gap-1">
                <Paperclip className="w-3.5 h-3.5" /> File đính kèm
              </Label>
              <Input
                type="file"
                multiple
                onChange={handleFiles}
                className="mt-1 cursor-pointer"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Đính kèm các file liên quan tới hợp đồng (PDF, DOCX, hình ảnh…). Có thể chọn nhiều file.
              </p>
              {attachments.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {attachments.map((f, i) => (
                    <li key={i} className="flex items-center justify-between text-sm rounded border px-2 py-1 bg-muted/30">
                      <span className="truncate flex items-center gap-2">
                        <Paperclip className="w-3.5 h-3.5 text-muted-foreground" />
                        {f.name}
                        <span className="text-xs text-muted-foreground">({Math.round(f.size / 1024)} KB)</span>
                      </span>
                      <button type="button" onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <Link to={fromOrderDetail ? `/seller/orders/${orderIdParam}` : "/seller/e-contracts"}>
            Hủy
          </Link>
        </Button>
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          <FileSignature className="w-4 h-4 mr-2" /> Lập hợp đồng
        </Button>
      </div>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-3 border-b border-dashed last:border-0 py-1.5">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium text-right">{value}</span>
  </div>
);

export default SellerEContractNew;
