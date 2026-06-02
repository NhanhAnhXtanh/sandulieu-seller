import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Eye, Check, X, Settings, ShieldCheck, Target, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { TablePagination, usePagination } from "@/components/TablePagination";

type RegStatus = "Chờ duyệt" | "Từ chối";
type OrgType = "Tổ chức" | "CQNN" | "Viện" | "Trường" | "Doanh nghiệp" | "Cá nhân";
type KycStatus = "verified" | "pending" | "none";

interface Registration {
  id: string;
  buyer: string;
  buyerType: OrgType;
  kyc: KycStatus;
  txCount: number;
  productName: string;
  productCode: string;
  colsSelected: number;
  colsTotal: number;
  days: number;
  datasets: string;
  purpose: string;
  status: RegStatus;
  requestedAgo: string;
  rejectedAgo?: string;
  rejectReason?: string;
}

const initialRegistrations: Registration[] = [
  {
    id: "REQ-SBX-001", buyer: "Ngân hàng TMCP Ngoại thương VN", buyerType: "Doanh nghiệp",
    kyc: "verified", txCount: 12,
    productName: "Báo cáo tín dụng DN toàn diện", productCode: "SP-TC-001",
    colsSelected: 18, colsTotal: 24, days: 7, datasets: "2 datasets",
    purpose: "Đánh giá mô hình chấm điểm tín dụng SME trước khi tích hợp chính thức",
    status: "Chờ duyệt", requestedAgo: "gửi 2 giờ trước",
  },
  {
    id: "REQ-SBX-002", buyer: "Công ty CP Chứng khoán SSI", buyerType: "Doanh nghiệp",
    kyc: "verified", txCount: 5,
    productName: "Chỉ số thị trường CK realtime", productCode: "SP-TC-002",
    colsSelected: 10, colsTotal: 10, days: 14, datasets: "1 dataset",
    purpose: "Load test API trước khi triển khai dashboard giao dịch nội bộ",
    status: "Chờ duyệt", requestedAgo: "gửi 5 giờ trước",
  },
  {
    id: "REQ-SBX-003", buyer: "Viện Nghiên cứu Kinh tế Trung ương", buyerType: "Viện",
    kyc: "pending", txCount: 0,
    productName: "Bộ DL lịch sử CK 2020-2025", productCode: "SP-TC-006",
    colsSelected: 8, colsTotal: 15, days: 30, datasets: "3 datasets",
    purpose: "Nghiên cứu chu kỳ kinh tế phục vụ báo cáo thường niên 2026",
    status: "Chờ duyệt", requestedAgo: "gửi 1 ngày trước",
  },
  {
    id: "REQ-SBX-004", buyer: "Công ty TNHH Manulife VN", buyerType: "Doanh nghiệp",
    kyc: "verified", txCount: 3,
    productName: "Dữ liệu tỷ giá 28 cặp", productCode: "SP-TC-003",
    colsSelected: 12, colsTotal: 28, days: 7, datasets: "1 dataset",
    purpose: "Test schema mới phục vụ định giá hợp đồng bảo hiểm liên kết",
    status: "Từ chối", rejectedAgo: "từ chối 3 ngày trước", requestedAgo: "gửi 4 ngày trước",
    rejectReason: "Sản phẩm yêu cầu chưa đủ điều kiện truy cập sandbox. Vui lòng liên hệ bộ phận hỗ trợ.",
  },
  {
    id: "REQ-SBX-005", buyer: "Sở Kế hoạch và Đầu tư Hà Nội", buyerType: "CQNN",
    kyc: "verified", txCount: 1,
    productName: "Báo cáo tín dụng DN toàn diện", productCode: "SP-TC-001",
    colsSelected: 24, colsTotal: 24, days: 14, datasets: "2 datasets",
    purpose: "Phân tích sức khỏe tài chính DN đăng ký mới trên địa bàn",
    status: "Từ chối", rejectedAgo: "từ chối 1 tuần trước", requestedAgo: "gửi 10 ngày trước",
    rejectReason: "Phạm vi truy cập quá rộng, cần thu hẹp danh sách cột yêu cầu.",
  },
];

const statusBadgeCls: Record<RegStatus, string> = {
  "Chờ duyệt": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Từ chối": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
};

const initials = (s: string) =>
  s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join("") || "?";

const SellerSandboxRegistrations = () => {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState<Registration[]>(initialRegistrations);
  const [tab, setTab] = useState<"all" | "pending" | "rejected">("all");

  const [detailDialog, setDetailDialog] = useState<{ open: boolean; reg: Registration | null }>({ open: false, reg: null });
  const [approveDialog, setApproveDialog] = useState<{ open: boolean; reg: Registration | null }>({ open: false, reg: null });
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; reg: Registration | null; reason: string }>({ open: false, reg: null, reason: "" });
  const [policyOpen, setPolicyOpen] = useState(false);

  const counts = useMemo(() => ({
    all: registrations.length,
    pending: registrations.filter(r => r.status === "Chờ duyệt").length,
    approvedWeek: 8,
    rejectedWeek: registrations.filter(r => r.status === "Từ chối").length + 1,
    approvalRate: 76,
    rejected: registrations.filter(r => r.status === "Từ chối").length,
  }), [registrations]);

  const filtered = useMemo(() => {
    if (tab === "pending") return registrations.filter(r => r.status === "Chờ duyệt");
    if (tab === "rejected") return registrations.filter(r => r.status === "Từ chối");
    return registrations;
  }, [registrations, tab]);
  const pg = usePagination(filtered);


  const handleApprove = () => {
    if (!approveDialog.reg) return;
    const reg = approveDialog.reg;
    const newSessionCode = `SBX-S-${String(100 + Math.floor(Math.random() * 900))}`;
    setRegistrations(prev => prev.filter(r => r.id !== reg.id));
    setApproveDialog({ open: false, reg: null });
    toast.success(`Đã duyệt yêu cầu ${reg.id} · phiên ${newSessionCode} đã được tạo`);
    setTimeout(() => navigate(`/seller/sandbox?highlight=${encodeURIComponent(newSessionCode)}`), 400);
  };

  const handleReject = () => {
    if (!rejectDialog.reg) return;
    if (!rejectDialog.reason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }
    const reg = rejectDialog.reg;
    setRegistrations(prev => prev.map(r =>
      r.id === reg.id
        ? { ...r, status: "Từ chối" as RegStatus, rejectedAgo: "vừa xong", rejectReason: rejectDialog.reason }
        : r
    ));
    setRejectDialog({ open: false, reg: null, reason: "" });
    toast.success(`Đã từ chối yêu cầu ${reg.id} · đã gửi thông báo cho Bên mua`);
  };

  const kycLine = (r: Registration) => {
    if (r.kyc === "verified") {
      return {
        color: "text-success",
        text: r.txCount > 0
          ? `KYC xác minh · đã giao dịch ${r.txCount} lần`
          : "KYC xác minh · lần đầu giao dịch",
      };
    }
    if (r.kyc === "pending") return { color: "text-warning", text: "KYC đang chờ xác minh" };
    return { color: "text-muted-foreground", text: "Chưa xác minh KYC" };
  };

  const tabBtn = (val: typeof tab, label: string, n: number) => (
    <button
      key={val}
      onClick={() => setTab(val)}
      className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
        tab === val
          ? "bg-primary text-primary-foreground"
          : "border border-border text-muted-foreground hover:bg-muted"
      }`}
    >
      {label} ({n})
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Yêu cầu đăng ký sử dụng Sandbox</h1>
          <p className="text-base text-muted-foreground mt-2">
            Bên mua xin dùng thử dữ liệu của bạn trước khi mua chính thức
          </p>
        </div>
        <Button variant="outline" onClick={() => setPolicyOpen(true)} className="gap-2">
          <Settings className="w-4 h-4" />
          Chính sách mặc định
        </Button>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Chờ duyệt", value: counts.pending, color: "text-warning" },
          { label: "Đã duyệt tuần này", value: counts.approvedWeek, color: "text-success" },
          { label: "Từ chối tuần này", value: counts.rejectedWeek, color: "text-destructive" },
          { label: "Tỉ lệ duyệt", value: `${counts.approvalRate}%`, color: "text-foreground" },
        ].map(k => (
          <div key={k.label} className="bg-secondary rounded-lg px-3 py-2.5">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className={`text-[22px] font-medium leading-tight mt-1 ${k.color}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        {tabBtn("all", "Tất cả", counts.all)}
        {tabBtn("pending", "Chờ duyệt", counts.pending)}
        {tabBtn("rejected", "Từ chối", counts.rejected)}
      </div>

      {/* Card list */}
      <div className="space-y-3">
        {pg.paged.map(r => {
          const kyc = kycLine(r);
          return (
            <div
              key={r.id}
              className="bg-card border border-border/50 rounded-lg px-4 py-3.5 space-y-3"
            >
              {/* Row 1 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{r.id}</span>
                  <Badge className={statusBadgeCls[r.status]}>{r.status}</Badge>
                </div>
                <span className="text-xs text-muted-foreground/70">
                  {r.status === "Từ chối" ? r.rejectedAgo : r.requestedAgo}
                </span>
              </div>

              {/* Row 2: buyer */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-info/15 text-info flex items-center justify-center text-xs font-semibold shrink-0">
                  {initials(r.buyer)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{r.buyer}</span>
                    <Badge variant="outline" className="text-[11px] font-normal py-0">{r.buyerType}</Badge>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className={`w-3.5 h-3.5 ${kyc.color}`} />
                    <span className="text-xs text-muted-foreground">{kyc.text}</span>
                  </div>
                </div>
              </div>

              {/* Row 3: request line */}
              <div className="text-[13px] text-muted-foreground">
                Xin dùng thử{" "}
                <span className="text-info font-medium">
                  {r.productName} ({r.productCode})
                </span>
                {" · "}
                <span>{r.days} ngày</span>

                {" · "}
                <span>{r.datasets}</span>
              </div>

              {/* Row 4 */}
              {r.status === "Từ chối" ? (
                <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-[13px]">
                  Lý do từ chối: {r.rejectReason}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                  <Target className="w-3.5 h-3.5" />
                  <span>{r.purpose}</span>
                </div>
              )}

              {/* Row 5: actions */}
              <div className="flex items-center gap-2 pt-1">
                {r.status === "Chờ duyệt" ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[13px] gap-1.5"
                      onClick={() => setDetailDialog({ open: true, reg: r })}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Xem hồ sơ
                      <ArrowUpRight className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[13px] gap-1.5 border-success/40 text-success hover:bg-success/10 hover:text-success"
                      onClick={() => setApproveDialog({ open: true, reg: r })}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Duyệt
                      <ArrowUpRight className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[13px] gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setRejectDialog({ open: true, reg: r, reason: "" })}
                    >
                      <X className="w-3.5 h-3.5" />
                      Từ chối
                      <ArrowUpRight className="w-3 h-3" />
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[13px] gap-1.5"
                    onClick={() => setDetailDialog({ open: true, reg: r })}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem chi tiết
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Không có yêu cầu nào
            </CardContent>
          </Card>
        )}
        {filtered.length > 0 && (
          <Card>
            <TablePagination page={pg.page} pageSize={pg.pageSize} total={pg.total} totalPages={pg.totalPages} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} className="border-t-0" />
          </Card>
        )}
      </div>


      {/* Detail Dialog */}
      <Dialog open={detailDialog.open} onOpenChange={(open) => setDetailDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Chi tiết yêu cầu {detailDialog.reg?.id}</DialogTitle>
          </DialogHeader>
          {detailDialog.reg && (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Bên mua</p>
                <p className="font-medium">{detailDialog.reg.buyer} ({detailDialog.reg.buyerType})</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Sản phẩm</p>
                <p className="font-medium">{detailDialog.reg.productName} ({detailDialog.reg.productCode})</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Cột</p>
                  <p>{detailDialog.reg.colsSelected}/{detailDialog.reg.colsTotal}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Thời hạn</p>
                  <p>{detailDialog.reg.days} ngày</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Datasets</p>
                  <p>{detailDialog.reg.datasets}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Mục đích</p>
                <p>{detailDialog.reg.purpose}</p>
              </div>
              {detailDialog.reg.rejectReason && (
                <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2">
                  Lý do từ chối: {detailDialog.reg.rejectReason}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialog({ open: false, reg: null })}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <AlertDialog open={approveDialog.open} onOpenChange={(open) => setApproveDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận duyệt</AlertDialogTitle>
            <AlertDialogDescription>
              Duyệt yêu cầu <b>{approveDialog.reg?.id}</b> từ "{approveDialog.reg?.buyer}" theo đúng phạm vi đã xin
              ({approveDialog.reg?.days} ngày)?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-success text-success-foreground hover:bg-success/90" onClick={handleApprove}>
              Duyệt
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(open) => setRejectDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Từ chối yêu cầu {rejectDialog.reg?.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="text-sm">Lý do từ chối</Label>
            <Textarea
              value={rejectDialog.reason}
              onChange={(e) => setRejectDialog(prev => ({ ...prev, reason: e.target.value }))}
              placeholder="Nhập lý do từ chối..."
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            <Button className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleReject}>
              Từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Policy stub */}
      <Dialog open={policyOpen} onOpenChange={setPolicyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chính sách mặc định</DialogTitle>
            <DialogDescription>
              Cấu hình quy tắc tự động duyệt/từ chối yêu cầu sandbox sẽ được bổ sung trong bản cập nhật tới.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPolicyOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerSandboxRegistrations;
