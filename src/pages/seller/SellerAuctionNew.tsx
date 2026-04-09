import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  ArrowLeft, Save, Search, Package, Database
} from "lucide-react";

// Mock products list (status = "Đang bán")
const availableProducts = [
  { code: "SP-CK-2025-001", name: "Lịch sử giao dịch CK 2020-2025", records: "5.200.000", price: "500.000.000 đ" },
  { code: "SP-TD-2026-005", name: "Báo cáo tín dụng SME Q1/2026", records: "1.850.000", price: "300.000.000 đ" },
  { code: "SP-BDS-2025-003", name: "Giao dịch BĐS TP.HCM 2023-2025", records: "3.400.000", price: "400.000.000 đ" },
  { code: "SP-FMCG-2025-007", name: "Hành vi tiêu dùng FMCG 2025", records: "2.100.000", price: "250.000.000 đ" },
  { code: "SP-LOG-2026-002", name: "Logistics vận tải Bắc-Nam Q1/2026", records: "980.000", price: "180.000.000 đ" },
  { code: "SP-TT-2025-009", name: "Thời tiết & nông nghiệp ĐBSCL 2024-2025", records: "1.250.000", price: "120.000.000 đ" },
];

// Mock existing auction data for edit mode
const existingAuctions: Record<string, any> = {
  "AUC-2026-0420": {
    id: "AUC-2026-0420", name: "Dữ liệu hành vi người tiêu dùng FMCG 2025",
    startTime: "2026-04-12T08:00", endTime: "2026-04-19T16:00",
    depositType: "yes", depositAmount: "50.000.000",
    description: "Dataset hành vi tiêu dùng FMCG 2025 từ các kênh bán lẻ trên toàn quốc.",
    productCode: "SP-FMCG-2025-007", startPrice: "250.000.000", bidStep: "20.000.000", reservePrice: "400.000.000",
  },
  "AUC-2026-0422": {
    id: "AUC-2026-0422", name: "Dataset logistics vận tải Bắc-Nam Q1/2026",
    startTime: "2026-04-14T08:00", endTime: "2026-04-21T16:00",
    depositType: "no", depositAmount: "",
    description: "Dữ liệu logistics vận tải tuyến Bắc-Nam quý 1/2026.",
    productCode: "SP-LOG-2026-002", startPrice: "180.000.000", bidStep: "15.000.000", reservePrice: "300.000.000",
  },
  "AUC-2026-0425": {
    id: "AUC-2026-0425", name: "Dữ liệu thời tiết & nông nghiệp ĐBSCL 2024-2025",
    startTime: "2026-04-16T08:00", endTime: "2026-04-23T16:00",
    depositType: "no", depositAmount: "",
    description: "Dataset thời tiết và sản xuất nông nghiệp vùng ĐBSCL 2024-2025.",
    productCode: "SP-TT-2025-009", startPrice: "120.000.000", bidStep: "10.000.000", reservePrice: "200.000.000",
  },
};

const generateAuctionId = () => `AUC-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`;

const SellerAuctionNew = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const existing = isEdit ? existingAuctions[id] : null;

  const [auctionId] = useState(existing?.id || generateAuctionId());
  const [name, setName] = useState(existing?.name || "");
  const [startTime, setStartTime] = useState(existing?.startTime || "");
  const [endTime, setEndTime] = useState(existing?.endTime || "");
  const [depositType, setDepositType] = useState(existing?.depositType || "no");
  const [depositAmount, setDepositAmount] = useState(existing?.depositAmount || "");
  const [description, setDescription] = useState(existing?.description || "");
  const [selectedProduct, setSelectedProduct] = useState(existing?.productCode || "");
  const [startPrice, setStartPrice] = useState(existing?.startPrice || "");
  const [bidStep, setBidStep] = useState(existing?.bidStep || "");
  const [reservePrice, setReservePrice] = useState(existing?.reservePrice || "");
  const [productSearch, setProductSearch] = useState("");
  const [productDialogOpen, setProductDialogOpen] = useState(false);

  const selectedProductData = availableProducts.find(p => p.code === selectedProduct);
  const filteredProducts = availableProducts.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.code.toLowerCase().includes(productSearch.toLowerCase())
  );

  const handleSave = () => {
    navigate("/seller/auctions");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/seller/auctions")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Quay lại
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEdit ? "Chỉnh sửa phiên đấu giá" : "Tạo phiên đấu giá mới"}
          </h1>
          <p className="text-base text-muted-foreground mt-2">
            {isEdit ? `Chỉnh sửa thông tin phiên ${auctionId}` : "Thiết lập thông tin phiên đấu giá"}
          </p>
        </div>
        <Button onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />{isEdit ? "Lưu thay đổi" : "Tạo phiên đấu giá"}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Main form */}
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Mã phiên</Label>
                <Input value={auctionId} disabled className="mt-1 font-mono bg-muted" />
              </div>
              <div>
                <Label>Tên phiên <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Nhập tên phiên đấu giá" className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Thời gian bắt đầu <span className="text-[hsl(var(--destructive))]">*</span></Label>
                  <Input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Thời gian kết thúc <span className="text-[hsl(var(--destructive))]">*</span></Label>
                  <Input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Đặt cọc <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Select value={depositType} onValueChange={setDepositType}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no">Không đặt cọc</SelectItem>
                    <SelectItem value="yes">Có đặt cọc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {depositType === "yes" && (
                <div>
                  <Label>Số tiền đặt cọc (đ) <span className="text-[hsl(var(--destructive))]">*</span></Label>
                  <Input value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder="Nhập số tiền đặt cọc" className="mt-1" />
                </div>
              )}
              <div>
                <Label>Mô tả</Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Mô tả phiên đấu giá..." className="mt-1 min-h-[100px]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-4 h-4" />Sản phẩm đấu giá
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Chọn sản phẩm <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Button variant="outline" className="w-full mt-1 justify-between" onClick={() => setProductDialogOpen(true)}>
                  {selectedProductData ? (
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">{selectedProductData.code}</span>
                      <span>{selectedProductData.name}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Chọn sản phẩm từ danh sách...</span>
                  )}
                  <Search className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
              {selectedProductData && (
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{selectedProductData.name}</span>
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>Mã: <span className="font-mono">{selectedProductData.code}</span></span>
                    <span>Số bản ghi: <span className="font-semibold text-foreground">{selectedProductData.records}</span></span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Pricing */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cấu hình giá</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Giá khởi điểm (đ) <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Input value={startPrice} onChange={e => setStartPrice(e.target.value)} placeholder="VD: 500.000.000" className="mt-1" />
              </div>
              <Separator />
              <div>
                <Label>Bước giá (đ) <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Input value={bidStep} onChange={e => setBidStep(e.target.value)} placeholder="VD: 50.000.000" className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">Mỗi lần đặt giá phải tăng tối thiểu 1 bước giá</p>
              </div>
              <Separator />
              <div>
                <Label>Giá bán tối thiểu (đ) <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Input value={reservePrice} onChange={e => setReservePrice(e.target.value)} placeholder="VD: 800.000.000" className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">Giá thấp nhất chấp nhận bán. Nếu giá đặt cao nhất không đạt giá này, phiên sẽ không thành công.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tóm tắt</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mã phiên</span>
                <span className="font-mono font-medium text-foreground">{auctionId}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sản phẩm</span>
                <span className="font-medium text-foreground">{selectedProductData?.code || "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Giá khởi điểm</span>
                <span className="font-medium text-foreground">{startPrice ? `${startPrice} đ` : "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bước giá</span>
                <span className="font-medium text-foreground">{bidStep ? `${bidStep} đ` : "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Giá tối thiểu</span>
                <span className="font-medium text-foreground">{reservePrice ? `${reservePrice} đ` : "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Đặt cọc</span>
                <span className="font-medium text-foreground">{depositType === "yes" ? `${depositAmount} đ` : "Không"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Product selection dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Chọn sản phẩm đấu giá</DialogTitle>
            <DialogDescription>Chỉ hiển thị sản phẩm có trạng thái "Đang bán"</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={productSearch}
              onChange={e => setProductSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc mã sản phẩm..."
              className="pl-9"
            />
          </div>
          <div className="max-h-[300px] overflow-y-auto space-y-2">
            {filteredProducts.map(p => (
              <button
                key={p.code}
                onClick={() => { setSelectedProduct(p.code); setProductDialogOpen(false); setProductSearch(""); }}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${selectedProduct === p.code ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "border-border hover:bg-muted"}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground text-base">{p.name}</p>
                    <p className="text-sm text-muted-foreground font-mono">{p.code}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="text-xs">{p.records} bản ghi</Badge>
                  </div>
                </div>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <p className="text-center text-muted-foreground py-4">Không tìm thấy sản phẩm</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionNew;
