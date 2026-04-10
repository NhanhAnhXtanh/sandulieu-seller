import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import { ArrowLeft, Package, Calendar, DollarSign, Eye, ClipboardList, CheckCircle, XCircle, UserCheck, UserX } from "lucide-react";

// Mock data for upcoming/cancelled auctions
const auctionViewData: Record<string, any> = {
  "AUC-2026-0420": {
    id: "AUC-2026-0420", name: "Dữ liệu hành vi người tiêu dùng FMCG 2025", status: "upcoming",
    startTime: "08:00 - 12/04/2026", endTime: "16:00 - 19/04/2026",
    depositType: "yes", depositAmount: "50.000.000 đ",
    description: "Dataset hành vi tiêu dùng FMCG 2025 từ các kênh bán lẻ trên toàn quốc, bao gồm dữ liệu mua sắm online và offline.",
    productCode: "SP-FMCG-2025-007", productName: "Hành vi tiêu dùng FMCG 2025", records: "2.100.000",
    startPrice: "250.000.000 đ", bidStep: "20.000.000 đ", reservePrice: "400.000.000 đ",
  },
  "AUC-2026-0422": {
    id: "AUC-2026-0422", name: "Dataset logistics vận tải Bắc-Nam Q1/2026", status: "upcoming",
    startTime: "08:00 - 14/04/2026", endTime: "16:00 - 21/04/2026",
    depositType: "no", depositAmount: "",
    description: "Dữ liệu logistics vận tải tuyến Bắc-Nam quý 1/2026, bao gồm thống kê đường bộ, đường sắt, đường biển.",
    productCode: "SP-LOG-2026-002", productName: "Logistics vận tải Bắc-Nam Q1/2026", records: "980.000",
    startPrice: "180.000.000 đ", bidStep: "15.000.000 đ", reservePrice: "300.000.000 đ",
  },
  "AUC-2026-0425": {
    id: "AUC-2026-0425", name: "Dữ liệu thời tiết & nông nghiệp ĐBSCL 2024-2025", status: "upcoming",
    startTime: "08:00 - 16/04/2026", endTime: "16:00 - 23/04/2026",
    depositType: "no", depositAmount: "",
    description: "Dataset thời tiết và sản xuất nông nghiệp vùng ĐBSCL 2024-2025.",
    productCode: "SP-TT-2025-009", productName: "Thời tiết & nông nghiệp ĐBSCL 2024-2025", records: "1.250.000",
    startPrice: "120.000.000 đ", bidStep: "10.000.000 đ", reservePrice: "200.000.000 đ",
  },
  "AUC-2026-0380": {
    id: "AUC-2026-0380", name: "Dữ liệu khảo sát thị trường lao động 2025", status: "cancelled",
    startTime: "08:00 - 15/03/2026", endTime: "16:00 - 20/03/2026",
    depositType: "no", depositAmount: "",
    description: "Dữ liệu khảo sát thị trường lao động toàn quốc năm 2025. Phiên đã bị hủy.",
    productCode: "SP-LD-2025-010", productName: "Khảo sát thị trường lao động 2025", records: "750.000",
    startPrice: "150.000.000 đ", bidStep: "10.000.000 đ", reservePrice: "250.000.000 đ",
  },
};

const statusLabel = (status: string) => {
  switch (status) {
    case "upcoming": return { text: "Sắp diễn ra", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" };
    case "cancelled": return { text: "Đã hủy", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]" };
    default: return { text: "", className: "" };
  }
};

const viewRegistrations: Array<{ id: string; bidder: string; email: string; org: string; depositPaid: boolean; registeredAt: string; status: "approved" | "pending" | "rejected" }> = [
  { id: "REG-V01", bidder: "CTCP Phân tích Dữ liệu Việt", email: "contact@phanviet.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "05/04/2026 09:15", status: "approved" },
  { id: "REG-V02", bidder: "MoMo Data Lab", email: "lab@momo.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "05/04/2026 14:30", status: "approved" },
  { id: "REG-V03", bidder: "Ngân hàng BIDV", email: "data@bidv.com.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "06/04/2026 08:20", status: "pending" },
  { id: "REG-V04", bidder: "FPT Data Services", email: "ds@fpt.com.vn", org: "Doanh nghiệp", depositPaid: false, registeredAt: "06/04/2026 10:45", status: "pending" },
  { id: "REG-V05", bidder: "Trần Minh Tuấn", email: "tuan.tran@gmail.com", org: "Cá nhân", depositPaid: false, registeredAt: "07/04/2026 11:00", status: "pending" },
];

const SellerAuctionView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auction = auctionViewData[id || ""];

  const [registrations, setRegistrations] = useState(viewRegistrations);
  const [regFilter, setRegFilter] = useState("all");
  const [rejectReasonOpen, setRejectReasonOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleApproveReg = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, status: "approved" as const } : r));
  };
  const handleRejectReg = () => {
    if (rejectTarget) {
      setRegistrations(prev => prev.map(r => r.id === rejectTarget ? { ...r, status: "rejected" as const } : r));
    }
    setRejectReasonOpen(false);
    setRejectTarget(null);
    setRejectReason("");
  };
  const filteredRegs = regFilter === "all" ? registrations : registrations.filter(r => r.status === regFilter);
  const regCounts = {
    all: registrations.length,
    pending: registrations.filter(r => r.status === "pending").length,
    approved: registrations.filter(r => r.status === "approved").length,
    rejected: registrations.filter(r => r.status === "rejected").length,
  };

  if (!auction) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/seller/auctions")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Quay lại
        </Button>
        <p className="text-center text-muted-foreground py-12">Không tìm thấy phiên đấu giá</p>
      </div>
    );
  }

  const sl = statusLabel(auction.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/seller/auctions")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Quay lại
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className={sl.className}>{sl.text}</Badge>
            <span className="font-mono text-xs text-muted-foreground">{auction.id}</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">{auction.name}</h1>
        </div>
        {auction.status === "upcoming" && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/seller/auctions/${auction.id}/edit`)}>
              Chỉnh sửa
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Mô tả */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Mô tả phiên đấu giá</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base text-foreground leading-relaxed">{auction.description}</p>
            </CardContent>
          </Card>

          {/* Cấu hình giá */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-4 h-4" />Cấu hình giá
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-muted text-center">
                  <p className="text-sm text-muted-foreground">Giá khởi điểm</p>
                  <p className="text-xl font-bold text-foreground mt-1">{auction.startPrice}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted text-center">
                  <p className="text-sm text-muted-foreground">Bước giá</p>
                  <p className="text-xl font-bold text-foreground mt-1">{auction.bidStep}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted text-center">
                  <p className="text-sm text-muted-foreground">Giá bán tối thiểu</p>
                  <p className="text-xl font-bold text-foreground mt-1">{auction.reservePrice}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sản phẩm đấu giá */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="w-4 h-4" />Sản phẩm đấu giá
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Mã sản phẩm</span>
                <span className="font-mono font-medium text-foreground">{auction.productCode}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Tên sản phẩm</span>
                <span className="font-medium text-foreground">{auction.productName}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Số bản ghi</span>
                <span className="font-medium text-foreground">{auction.records}</span>
              </div>
              <Separator />
              <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => navigate(`/seller/products/${auction.productCode}`)}>
                <Eye className="w-4 h-4 mr-2" />Xem chi tiết sản phẩm
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-4 h-4" />Thông tin phiên
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Mã phiên</span>
                <span className="font-mono font-medium text-foreground">{auction.id}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Trạng thái</span>
                <Badge className={sl.className}>{sl.text}</Badge>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Bắt đầu</span>
                <span className="font-medium text-foreground">{auction.startTime}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Kết thúc</span>
                <span className="font-medium text-foreground">{auction.endTime}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Đặt cọc</span>
                <span className="font-medium text-foreground">{auction.depositType === "yes" ? auction.depositAmount : "Không"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Registration management for upcoming auctions */}
      {auction.status === "upcoming" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[hsl(var(--primary))]" />
              Danh sách đăng ký tham gia
              <Badge variant="secondary" className="ml-auto">{regCounts.pending} chờ duyệt</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              {[
                { key: "all", label: "Tất cả" },
                { key: "pending", label: "Chờ duyệt" },
                { key: "approved", label: "Đã duyệt" },
                { key: "rejected", label: "Từ chối" },
              ].map(f => (
                <Button key={f.key} variant={regFilter === f.key ? "default" : "outline"} size="sm" onClick={() => setRegFilter(f.key)}>
                  {f.label}
                  <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">{regCounts[f.key as keyof typeof regCounts]}</Badge>
                </Button>
              ))}
            </div>
            <ScrollArea className="max-h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Người đăng ký</TableHead>
                    <TableHead>Loại hình</TableHead>
                    <TableHead>Đặt cọc</TableHead>
                    <TableHead>Ngày đăng ký</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegs.map(reg => (
                    <TableRow key={reg.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{reg.bidder}</p>
                          <p className="text-xs text-muted-foreground">{reg.email}</p>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{reg.org}</Badge></TableCell>
                      <TableCell>
                        {reg.depositPaid ? (
                          <span className="flex items-center gap-1 text-[hsl(var(--success))] text-sm"><CheckCircle className="w-3.5 h-3.5" />Đã nộp</span>
                        ) : (
                          <span className="flex items-center gap-1 text-[hsl(var(--destructive))] text-sm"><XCircle className="w-3.5 h-3.5" />Chưa nộp</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{reg.registeredAt}</TableCell>
                      <TableCell>
                        {reg.status === "approved" && <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]">Đã duyệt</Badge>}
                        {reg.status === "pending" && <Badge className="bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]">Chờ duyệt</Badge>}
                        {reg.status === "rejected" && <Badge className="bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]">Từ chối</Badge>}
                      </TableCell>
                      <TableCell className="text-right">
                        {reg.status === "pending" && (
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="outline" className="text-[hsl(var(--success))] border-[hsl(var(--success))]/30 hover:bg-[hsl(var(--success))]/10" onClick={() => handleApproveReg(reg.id)}>
                              <UserCheck className="w-3.5 h-3.5 mr-1" />Duyệt
                            </Button>
                            <Button size="sm" variant="outline" className="text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/30 hover:bg-[hsl(var(--destructive))]/10" onClick={() => { setRejectTarget(reg.id); setRejectReason(""); setRejectReasonOpen(true); }}>
                              <UserX className="w-3.5 h-3.5 mr-1" />Từ chối
                            </Button>
                          </div>
                        )}
                        {reg.status !== "pending" && <span className="text-xs text-muted-foreground">—</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredRegs.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Không có đăng ký nào</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Reject registration dialog */}
      <Dialog open={rejectReasonOpen} onOpenChange={setRejectReasonOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserX className="w-5 h-5 text-[hsl(var(--destructive))]" />
              Từ chối đăng ký tham gia
            </DialogTitle>
            <DialogDescription>
              Vui lòng nhập lý do từ chối. Thông tin này sẽ được gửi đến người đăng ký.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Lý do từ chối</Label>
            <Textarea placeholder="Nhập lý do từ chối..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectReasonOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleRejectReg} disabled={!rejectReason.trim()}>Xác nhận từ chối</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionView;
