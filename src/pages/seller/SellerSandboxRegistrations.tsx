import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger
} from "@/components/ui/tooltip";
import { Eye, Check, X, Search, Calendar } from "lucide-react";
import { toast } from "sonner";

type RegStatus = "Chờ duyệt" | "Đã duyệt" | "Từ chối";

interface Registration {
  id: string;
  organization: string;
  sandboxName: string;
  sandboxCode: string;
  productName: string;
  productCode: string;
  fromDate: string;
  toDate: string;
  status: RegStatus;
  createdAt: string;
  createdBy: string;
  approvedAt?: string;
  rejectedAt?: string;
  rejectedBy?: string;
  rejectReason?: string;
}

const regStatusStyles: Record<RegStatus, string> = {
  "Chờ duyệt": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Đã duyệt": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Từ chối": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
};

const initialRegistrations: Registration[] = [
  {
    id: "REG-001", organization: "Ngân hàng TMCP Ngoại thương VN",
    sandboxName: "Phân tích rủi ro tín dụng SME", sandboxCode: "SBX-S-001",
    productName: "Báo cáo tín dụng DN toàn diện", productCode: "SP-TC-001",
    fromDate: "03/04/2026", toDate: "10/04/2026", status: "Chờ duyệt",
    createdAt: "02/04/2026 10:30", createdBy: "nguyenvana@vcb.com.vn",
  },
  {
    id: "REG-002", organization: "Công ty CP Chứng khoán SSI",
    sandboxName: "Load test API credit report", sandboxCode: "SBX-S-002",
    productName: "Chỉ số thị trường CK realtime", productCode: "SP-TC-002",
    fromDate: "01/04/2026", toDate: "15/04/2026", status: "Chờ duyệt",
    createdAt: "01/04/2026 09:15", createdBy: "tranthib@ssi.com.vn",
  },
  {
    id: "REG-003", organization: "Tập đoàn FPT",
    sandboxName: "Validate breaking changes v2.4", sandboxCode: "SBX-S-003",
    productName: "Bộ DL lịch sử CK 2020-2025", productCode: "SP-TC-006",
    fromDate: "28/03/2026", toDate: "05/04/2026", status: "Đã duyệt",
    createdAt: "27/03/2026 14:00", createdBy: "levanc@fpt.com.vn",
    approvedAt: "27/03/2026 16:30",
  },
  {
    id: "REG-004", organization: "Công ty TNHH Manulife VN",
    sandboxName: "Test schema mới SP-TC-007", sandboxCode: "SBX-S-004",
    productName: "Dữ liệu tỷ giá 28 cặp", productCode: "SP-TC-003",
    fromDate: "01/04/2026", toDate: "08/04/2026", status: "Từ chối",
    createdAt: "31/03/2026 11:00", createdBy: "phamthid@manulife.com.vn",
    rejectedAt: "31/03/2026 15:00", rejectedBy: "admin@company.vn",
    rejectReason: "Sản phẩm yêu cầu chưa đủ điều kiện truy cập sandbox. Vui lòng liên hệ bộ phận hỗ trợ.",
  },
  {
    id: "REG-005", organization: "Techcombank",
    sandboxName: "Phân tích rủi ro tín dụng SME", sandboxCode: "SBX-S-001",
    productName: "Báo cáo tín dụng DN toàn diện", productCode: "SP-TC-001",
    fromDate: "05/04/2026", toDate: "12/04/2026", status: "Đã duyệt",
    createdAt: "04/04/2026 08:45", createdBy: "hoangvane@techcombank.com.vn",
    approvedAt: "04/04/2026 10:00",
  },
];

const SellerSandboxRegistrations = () => {
  const [registrations, setRegistrations] = useState<Registration[]>(initialRegistrations);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [detailDialog, setDetailDialog] = useState<{ open: boolean; reg: Registration | null }>({ open: false, reg: null });
  const [approveDialog, setApproveDialog] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; id: string; name: string; reason: string }>({ open: false, id: "", name: "", reason: "" });

  const counts = useMemo(() => ({
    all: registrations.length,
    pending: registrations.filter(r => r.status === "Chờ duyệt").length,
    approved: registrations.filter(r => r.status === "Đã duyệt").length,
    rejected: registrations.filter(r => r.status === "Từ chối").length,
  }), [registrations]);

  const filtered = useMemo(() => {
    let result = registrations;
    if (tab === "pending") result = result.filter(r => r.status === "Chờ duyệt");
    else if (tab === "approved") result = result.filter(r => r.status === "Đã duyệt");
    else if (tab === "rejected") result = result.filter(r => r.status === "Từ chối");

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.organization.toLowerCase().includes(q) ||
        r.sandboxName.toLowerCase().includes(q) ||
        r.sandboxCode.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q) ||
        r.productCode.toLowerCase().includes(q)
      );
    }
    return result;
  }, [registrations, tab, search]);

  const handleApprove = () => {
    setRegistrations(prev => prev.map(r =>
      r.id === approveDialog.id
        ? { ...r, status: "Đã duyệt" as RegStatus, approvedAt: new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) }
        : r
    ));
    setApproveDialog({ open: false, id: "", name: "" });
    toast.success("Đã duyệt đăng ký sử dụng sandbox");
  };

  const handleReject = () => {
    if (!rejectDialog.reason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }
    setRegistrations(prev => prev.map(r =>
      r.id === rejectDialog.id
        ? {
            ...r, status: "Từ chối" as RegStatus,
            rejectedAt: new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
            rejectedBy: "admin@company.vn",
            rejectReason: rejectDialog.reason,
          }
        : r
    ));
    setRejectDialog({ open: false, id: "", name: "", reason: "" });
    toast.success("Đã từ chối đăng ký sử dụng sandbox");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Đăng ký sử dụng Sandbox</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý các yêu cầu đăng ký sử dụng sandbox từ các đơn vị</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">Tất cả ({counts.all})</TabsTrigger>
          <TabsTrigger value="pending">Chờ duyệt ({counts.pending})</TabsTrigger>
          <TabsTrigger value="approved">Đã duyệt ({counts.approved})</TabsTrigger>
          <TabsTrigger value="rejected">Từ chối ({counts.rejected})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo đơn vị, tên/mã sandbox, tên/mã sản phẩm..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Input type="date" className="w-40" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              <span className="text-sm text-muted-foreground">đến</span>
              <Input type="date" className="w-40" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ĐƠN VỊ ĐĂNG KÝ</TableHead>
                <TableHead>SANDBOX</TableHead>
                <TableHead>THỜI GIAN SỬ DỤNG</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-32">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(reg => (
                <TableRow key={reg.id}>
                  <TableCell>
                    <p className="font-medium">{reg.organization}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{reg.sandboxName}</p>
                    <p className="text-xs text-muted-foreground">{reg.sandboxCode}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{reg.fromDate} - {reg.toDate}</p>
                  </TableCell>
                  <TableCell>
                    <Badge className={regStatusStyles[reg.status]}>{reg.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetailDialog({ open: true, reg })}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Xem chi tiết</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      {reg.status === "Chờ duyệt" && (
                        <>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-success" onClick={() => setApproveDialog({ open: true, id: reg.id, name: reg.organization })}>
                                  <Check className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Duyệt</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setRejectDialog({ open: true, id: reg.id, name: reg.organization, reason: "" })}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Từ chối</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    Không tìm thấy đăng ký nào
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailDialog.open} onOpenChange={(open) => setDetailDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Chi tiết đăng ký sử dụng sandbox</DialogTitle>
          </DialogHeader>
          {detailDialog.reg && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Đơn vị đăng ký</p>
                  <p className="text-sm font-medium">{detailDialog.reg.organization}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Trạng thái</p>
                  <Badge className={regStatusStyles[detailDialog.reg.status]}>{detailDialog.reg.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sandbox</p>
                  <p className="text-sm font-medium">{detailDialog.reg.sandboxName}</p>
                  <p className="text-xs text-muted-foreground">{detailDialog.reg.sandboxCode}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sản phẩm</p>
                  <p className="text-sm font-medium">{detailDialog.reg.productName}</p>
                  <p className="text-xs text-muted-foreground">{detailDialog.reg.productCode}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Thời gian sử dụng</p>
                  <p className="text-sm">{detailDialog.reg.fromDate} - {detailDialog.reg.toDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ngày tạo đơn</p>
                  <p className="text-sm">{detailDialog.reg.createdAt}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground">Tài khoản tạo đơn</p>
                  <p className="text-sm font-medium">{detailDialog.reg.createdBy}</p>
                </div>
              </div>
              {detailDialog.reg.approvedAt && (
                <div className="p-3 bg-[hsl(152,60%,95%)] rounded-lg">
                  <p className="text-xs text-muted-foreground">Thời gian duyệt</p>
                  <p className="text-sm font-medium text-[hsl(152,60%,25%)]">{detailDialog.reg.approvedAt}</p>
                </div>
              )}
              {detailDialog.reg.rejectedAt && (
                <div className="p-3 bg-[hsl(0,84%,96%)] rounded-lg space-y-1">
                  <div>
                    <p className="text-xs text-muted-foreground">Thời gian từ chối</p>
                    <p className="text-sm font-medium text-[hsl(0,84%,40%)]">{detailDialog.reg.rejectedAt}</p>
                  </div>
                  {detailDialog.reg.rejectedBy && (
                    <div>
                      <p className="text-xs text-muted-foreground">Tài khoản từ chối</p>
                      <p className="text-sm font-medium">{detailDialog.reg.rejectedBy}</p>
                    </div>
                  )}
                  {detailDialog.reg.rejectReason && (
                    <div>
                      <p className="text-xs text-muted-foreground">Lý do từ chối</p>
                      <p className="text-sm">{detailDialog.reg.rejectReason}</p>
                    </div>
                  )}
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
              Bạn có chắc chắn muốn duyệt đăng ký từ "{approveDialog.name}"?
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
            <DialogTitle>Từ chối đăng ký</DialogTitle>
          </DialogHeader>
          <div>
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
    </div>
  );
};

export default SellerSandboxRegistrations;
