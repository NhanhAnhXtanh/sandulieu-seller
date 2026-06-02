import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Search, Eye, Plus, ShieldCheck, Send, Clock, CheckCircle, XCircle,
  RotateCcw, Trash2, Edit, Upload, FileText, MoreHorizontal, ClipboardCheck,
  ThumbsUp, ThumbsDown, ArrowLeftRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { TablePagination, usePagination } from "@/components/TablePagination";

type VerificationStatus = "Nháp" | "Chờ duyệt" | "Đang xác thực" | "Đã xác thực" | "Từ chối" | "Đã thu hồi" | "Đã tiếp nhận" | "Từ chối tiếp nhận" | "Đã trả kết quả";

interface OwnerInfo {
  name: string;
  idNumber: string;
  address: string;
  phone: string;
  email: string;
}

interface ScopeInfo {
  regions: string;
  industries: string;
  dataTypes: string;
}

interface Attachment {
  id: string;
  name: string;
  size: string;
  uploadDate: string;
}

interface VerificationRequest {
  id: string;
  datasetName: string;
  datasetCode: string;
  source: string;
  method: string;
  status: VerificationStatus;
  submittedDate: string;
  resultDate?: string;
  notes?: string;
  owner?: OwnerInfo;
  scope?: ScopeInfo;
  attachments?: Attachment[];
  reviewResult?: string;
  reviewNotes?: string;
}

const statusConfig: Record<VerificationStatus, { color: string; icon: React.ElementType }> = {
  "Nháp": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Chờ duyệt": { color: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]", icon: Clock },
  "Đang xác thực": { color: "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]", icon: ShieldCheck },
  "Đã xác thực": { color: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]", icon: CheckCircle },
  "Từ chối": { color: "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]", icon: XCircle },
  "Đã thu hồi": { color: "bg-muted text-muted-foreground", icon: RotateCcw },
  "Đã tiếp nhận": { color: "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]", icon: ClipboardCheck },
  "Từ chối tiếp nhận": { color: "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]", icon: XCircle },
  "Đã trả kết quả": { color: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]", icon: FileText },
};

const initialRequests: VerificationRequest[] = [
  {
    id: "XTH-001", datasetName: "Báo cáo tín dụng DN toàn diện", datasetCode: "DV-TCKT-001",
    source: "Ngân hàng Nhà nước Việt Nam", method: "Xác minh trực tiếp qua API NHNN",
    status: "Đã xác thực", submittedDate: "01/03/2026", resultDate: "15/03/2026",
    notes: "Dữ liệu đạt chuẩn, nguồn gốc xác thực.",
    owner: { name: "Nguyễn Văn A", idNumber: "001099012345", address: "Hà Nội", phone: "0901234567", email: "nva@example.com" },
    scope: { regions: "Toàn quốc", industries: "Tài chính - Ngân hàng", dataTypes: "Dữ liệu tín dụng" },
    attachments: [{ id: "f1", name: "giay_phep_kinh_doanh.pdf", size: "2.4 MB", uploadDate: "01/03/2026" }],
  },
  {
    id: "XTH-002", datasetName: "Chỉ số thị trường CK realtime", datasetCode: "SP-TC-002",
    source: "Sở GDCK TP.HCM (HOSE)", method: "Đối chiếu nguồn cấp dữ liệu",
    status: "Đang xác thực", submittedDate: "20/03/2026",
    owner: { name: "Trần Thị B", idNumber: "079099054321", address: "TP.HCM", phone: "0912345678", email: "ttb@example.com" },
  },
  {
    id: "XTH-003", datasetName: "Dữ liệu doanh nghiệp toàn quốc", datasetCode: "DV-DN-042",
    source: "Cục Đăng ký Kinh doanh", method: "Cross-check với DMDC quốc gia",
    status: "Chờ duyệt", submittedDate: "05/04/2026",
  },
  {
    id: "XTH-004", datasetName: "Bộ DL lịch sử CK 2020-2025", datasetCode: "SP-TC-006",
    source: "Bloomberg / Reuters", method: "So sánh dữ liệu lịch sử",
    status: "Nháp", submittedDate: "08/04/2026",
  },
];

const SellerDataVerification = () => {
  const [requests, setRequests] = useState<VerificationRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editRequest, setEditRequest] = useState<VerificationRequest | null>(null);
  const [activeTab, setActiveTab] = useState("general");

  // Form states
  const [formData, setFormData] = useState({
    datasetName: "", datasetCode: "", source: "", method: "",
    ownerName: "", ownerIdNumber: "", ownerAddress: "", ownerPhone: "", ownerEmail: "",
    scopeRegions: "", scopeIndustries: "", scopeDataTypes: "",
  });
  const [formAttachments, setFormAttachments] = useState<Attachment[]>([]);

  // Review dialog
  const [showReview, setShowReview] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "reject" | "accept" | "reject_accept" | "return_result" | "recall_result">("approve");
  const [reviewTarget, setReviewTarget] = useState<VerificationRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewResult, setReviewResult] = useState("");

  // Check conditions dialog
  const [showCheckConditions, setShowCheckConditions] = useState(false);
  const [checkTarget, setCheckTarget] = useState<VerificationRequest | null>(null);

  const filtered = requests.filter(r => {
    const matchSearch = !searchQuery || r.datasetName.toLowerCase().includes(searchQuery.toLowerCase()) || r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const pg = usePagination(filtered);


  const canRecall = (s: VerificationStatus) => s === "Chờ duyệt";
  const canDelete = (s: VerificationStatus) => s === "Nháp" || s === "Đã thu hồi";
  const canEdit = (s: VerificationStatus) => s === "Nháp" || s === "Đã thu hồi";
  const canSubmit = (s: VerificationStatus) => s === "Nháp" || s === "Đã thu hồi";
  const canAcceptReject = (s: VerificationStatus) => s === "Chờ duyệt";
  const canApproveReject = (s: VerificationStatus) => s === "Đã tiếp nhận" || s === "Đang xác thực";
  const canReturnResult = (s: VerificationStatus) => s === "Đã xác thực";
  const canRecallResult = (s: VerificationStatus) => s === "Đã trả kết quả";

  const resetForm = () => {
    setFormData({ datasetName: "", datasetCode: "", source: "", method: "", ownerName: "", ownerIdNumber: "", ownerAddress: "", ownerPhone: "", ownerEmail: "", scopeRegions: "", scopeIndustries: "", scopeDataTypes: "" });
    setFormAttachments([]);
    setActiveTab("general");
  };

  const openCreate = () => { resetForm(); setEditRequest(null); setShowCreate(true); };

  const openEdit = (r: VerificationRequest) => {
    setFormData({
      datasetName: r.datasetName, datasetCode: r.datasetCode, source: r.source, method: r.method,
      ownerName: r.owner?.name || "", ownerIdNumber: r.owner?.idNumber || "", ownerAddress: r.owner?.address || "",
      ownerPhone: r.owner?.phone || "", ownerEmail: r.owner?.email || "",
      scopeRegions: r.scope?.regions || "", scopeIndustries: r.scope?.industries || "", scopeDataTypes: r.scope?.dataTypes || "",
    });
    setFormAttachments(r.attachments || []);
    setEditRequest(r);
    setActiveTab("general");
    setShowCreate(true);
  };

  const buildRequest = (status: VerificationStatus): VerificationRequest => ({
    id: editRequest?.id || `XTH-${String(requests.length + 1).padStart(3, "0")}`,
    datasetName: formData.datasetName, datasetCode: formData.datasetCode,
    source: formData.source, method: formData.method, status,
    submittedDate: editRequest?.submittedDate || new Date().toLocaleDateString("vi-VN"),
    owner: formData.ownerName ? { name: formData.ownerName, idNumber: formData.ownerIdNumber, address: formData.ownerAddress, phone: formData.ownerPhone, email: formData.ownerEmail } : undefined,
    scope: formData.scopeRegions ? { regions: formData.scopeRegions, industries: formData.scopeIndustries, dataTypes: formData.scopeDataTypes } : undefined,
    attachments: formAttachments.length > 0 ? formAttachments : undefined,
  });

  const handleSave = (status: VerificationStatus) => {
    const req = buildRequest(status);
    if (editRequest) {
      setRequests(prev => prev.map(r => r.id === editRequest.id ? req : r));
      toast.success(status === "Nháp" ? "Đã cập nhật nháp" : "Đã gửi duyệt");
    } else {
      setRequests(prev => [...prev, req]);
      toast.success(status === "Nháp" ? "Đã lưu nháp" : "Đã gửi yêu cầu xác thực");
    }
    setShowCreate(false);
    resetForm();
  };

  const handleRecall = (r: VerificationRequest) => {
    setRequests(prev => prev.map(x => x.id === r.id ? { ...x, status: "Đã thu hồi" as VerificationStatus } : x));
    toast.success("Đã thu hồi yêu cầu xác thực");
  };

  const handleDelete = (r: VerificationRequest) => {
    setRequests(prev => prev.filter(x => x.id !== r.id));
    toast.success("Đã xóa yêu cầu xác thực");
  };

  const handleSubmit = (r: VerificationRequest) => {
    setRequests(prev => prev.map(x => x.id === r.id ? { ...x, status: "Chờ duyệt" as VerificationStatus } : x));
    toast.success("Đã gửi duyệt");
  };

  const handleAddAttachment = () => {
    const newAtt: Attachment = {
      id: `f${Date.now()}`, name: `tai_lieu_${formAttachments.length + 1}.pdf`,
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`, uploadDate: new Date().toLocaleDateString("vi-VN"),
    };
    setFormAttachments(prev => [...prev, newAtt]);
    toast.success("Đã tải lên file đính kèm");
  };

  const handleRemoveAttachment = (id: string) => {
    setFormAttachments(prev => prev.filter(a => a.id !== id));
    toast.success("Đã xóa file đính kèm");
  };

  const openReviewDialog = (r: VerificationRequest, action: typeof reviewAction) => {
    setReviewTarget(r);
    setReviewAction(action);
    setReviewNotes("");
    setReviewResult("");
    setShowReview(true);
  };

  const handleReviewSubmit = () => {
    if (!reviewTarget) return;
    let newStatus: VerificationStatus = reviewTarget.status;
    let msg = "";
    switch (reviewAction) {
      case "accept": newStatus = "Đã tiếp nhận"; msg = "Đã tiếp nhận yêu cầu"; break;
      case "reject_accept": newStatus = "Từ chối tiếp nhận"; msg = "Đã từ chối tiếp nhận"; break;
      case "approve": newStatus = "Đã xác thực"; msg = "Đã duyệt xác thực"; break;
      case "reject": newStatus = "Từ chối"; msg = "Đã từ chối duyệt"; break;
      case "return_result": newStatus = "Đã trả kết quả"; msg = "Đã trả kết quả xác thực"; break;
      case "recall_result": newStatus = "Đã xác thực"; msg = "Đã thu hồi kết quả"; break;
    }
    setRequests(prev => prev.map(x => x.id === reviewTarget.id ? {
      ...x, status: newStatus, reviewNotes: reviewNotes || x.reviewNotes,
      reviewResult: reviewResult || x.reviewResult,
      resultDate: (reviewAction === "approve" || reviewAction === "return_result") ? new Date().toLocaleDateString("vi-VN") : x.resultDate,
    } : x));
    toast.success(msg);
    setShowReview(false);
  };

  const openCheckConditions = (r: VerificationRequest) => {
    setCheckTarget(r);
    setShowCheckConditions(true);
  };

  const reviewActionLabels: Record<typeof reviewAction, string> = {
    accept: "Tiếp nhận yêu cầu", reject_accept: "Từ chối tiếp nhận",
    approve: "Duyệt xác thực", reject: "Từ chối duyệt",
    return_result: "Trả kết quả xác thực", recall_result: "Thu hồi kết quả",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="w-8 h-8" /> Xác thực nguồn gốc dữ liệu
          </h1>
          <p className="text-base text-muted-foreground mt-2">Tra cứu, đăng ký và theo dõi quy trình xác thực nguồn gốc dữ liệu</p>
        </div>
        <Button className="gap-2" onClick={openCreate}><Plus className="w-4 h-4" /> Tạo yêu cầu xác thực</Button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng yêu cầu</p><p className="text-2xl font-bold text-foreground mt-1">{requests.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã xác thực</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{requests.filter(r => r.status === "Đã xác thực" || r.status === "Đã trả kết quả").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang xử lý</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{requests.filter(r => ["Đang xác thực", "Chờ duyệt", "Đã tiếp nhận"].includes(r.status)).length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Từ chối</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{requests.filter(r => r.status === "Từ chối" || r.status === "Từ chối tiếp nhận").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã thu hồi</p><p className="text-2xl font-bold text-muted-foreground mt-1">{requests.filter(r => r.status === "Đã thu hồi").length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm yêu cầu xác thực..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            {Object.keys(statusConfig).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã</TableHead>
                <TableHead>Dataset</TableHead>
                <TableHead>Nguồn gốc</TableHead>
                <TableHead>Phương pháp</TableHead>
                <TableHead>Ngày gửi</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pg.paged.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-sm">{r.id}</TableCell>
                  <TableCell><div><p className="font-medium text-foreground text-sm">{r.datasetName}</p><p className="text-xs text-muted-foreground">{r.datasetCode}</p></div></TableCell>
                  <TableCell className="text-sm">{r.source}</TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{r.method}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.submittedDate}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[r.status].color)}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedRequest(r)} title="Xem chi tiết"><Eye className="w-4 h-4" /></Button>
                      {canEdit(r.status) && <Button variant="ghost" size="sm" onClick={() => openEdit(r)} title="Chỉnh sửa"><Edit className="w-4 h-4" /></Button>}
                      {canSubmit(r.status) && <Button variant="ghost" size="sm" onClick={() => handleSubmit(r)} title="Gửi duyệt"><Send className="w-4 h-4" /></Button>}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openCheckConditions(r)}><ClipboardCheck className="w-4 h-4 mr-2" /> Kiểm tra điều kiện</DropdownMenuItem>
                          {canRecall(r.status) && <DropdownMenuItem onClick={() => handleRecall(r)}><RotateCcw className="w-4 h-4 mr-2" /> Thu hồi gửi duyệt</DropdownMenuItem>}
                          {canAcceptReject(r.status) && <>
                            <DropdownMenuItem onClick={() => openReviewDialog(r, "accept")}><ThumbsUp className="w-4 h-4 mr-2" /> Tiếp nhận</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openReviewDialog(r, "reject_accept")}><ThumbsDown className="w-4 h-4 mr-2" /> Từ chối tiếp nhận</DropdownMenuItem>
                          </>}
                          {canApproveReject(r.status) && <>
                            <DropdownMenuItem onClick={() => openReviewDialog(r, "approve")}><CheckCircle className="w-4 h-4 mr-2" /> Duyệt xác thực</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openReviewDialog(r, "reject")}><XCircle className="w-4 h-4 mr-2" /> Từ chối duyệt</DropdownMenuItem>
                          </>}
                          {canReturnResult(r.status) && <DropdownMenuItem onClick={() => openReviewDialog(r, "return_result")}><ArrowLeftRight className="w-4 h-4 mr-2" /> Trả kết quả</DropdownMenuItem>}
                          {canRecallResult(r.status) && <DropdownMenuItem onClick={() => openReviewDialog(r, "recall_result")}><RotateCcw className="w-4 h-4 mr-2" /> Thu hồi kết quả</DropdownMenuItem>}
                          {canDelete(r.status) && <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(r)}><Trash2 className="w-4 h-4 mr-2" /> Xóa</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={pg.page} pageSize={pg.pageSize} total={pg.total} totalPages={pg.totalPages} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
        </CardContent>
      </Card>


      {/* Detail Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={open => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedRequest && (
            <>
              <DialogHeader><DialogTitle>Chi tiết xác thực {selectedRequest.id}</DialogTitle></DialogHeader>
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="general" className="flex-1">Thông tin chung</TabsTrigger>
                  <TabsTrigger value="owner" className="flex-1">Chủ sở hữu</TabsTrigger>
                  <TabsTrigger value="scope" className="flex-1">Phạm vi</TabsTrigger>
                  <TabsTrigger value="attachments" className="flex-1">Đính kèm</TabsTrigger>
                </TabsList>
                <TabsContent value="general" className="space-y-3 text-sm mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-muted-foreground">Dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetName}</p></div>
                    <div><p className="text-muted-foreground">Mã dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetCode}</p></div>
                    <div><p className="text-muted-foreground">Nguồn gốc</p><p className="font-medium text-foreground">{selectedRequest.source}</p></div>
                    <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedRequest.status].color)}>{selectedRequest.status}</Badge></div>
                  </div>
                  <div><p className="text-muted-foreground">Phương pháp xác thực</p><p className="text-foreground">{selectedRequest.method}</p></div>
                  {selectedRequest.resultDate && <div><p className="text-muted-foreground">Ngày trả kết quả</p><p className="font-medium text-foreground">{selectedRequest.resultDate}</p></div>}
                  {selectedRequest.notes && <div><p className="text-muted-foreground">Kết quả</p><p className="text-foreground">{selectedRequest.notes}</p></div>}
                  {selectedRequest.reviewResult && <div><p className="text-muted-foreground">Kết quả xác thực</p><p className="text-foreground">{selectedRequest.reviewResult}</p></div>}
                  {selectedRequest.reviewNotes && <div><p className="text-muted-foreground">Ghi chú duyệt</p><p className="text-foreground">{selectedRequest.reviewNotes}</p></div>}
                </TabsContent>
                <TabsContent value="owner" className="space-y-3 text-sm mt-4">
                  {selectedRequest.owner ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div><p className="text-muted-foreground">Họ tên</p><p className="font-medium text-foreground">{selectedRequest.owner.name}</p></div>
                      <div><p className="text-muted-foreground">Số CMND/CCCD</p><p className="font-medium text-foreground">{selectedRequest.owner.idNumber}</p></div>
                      <div><p className="text-muted-foreground">Địa chỉ</p><p className="font-medium text-foreground">{selectedRequest.owner.address}</p></div>
                      <div><p className="text-muted-foreground">Điện thoại</p><p className="font-medium text-foreground">{selectedRequest.owner.phone}</p></div>
                      <div className="col-span-2"><p className="text-muted-foreground">Email</p><p className="font-medium text-foreground">{selectedRequest.owner.email}</p></div>
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có thông tin chủ sở hữu</p>}
                </TabsContent>
                <TabsContent value="scope" className="space-y-3 text-sm mt-4">
                  {selectedRequest.scope ? (
                    <div className="space-y-3">
                      <div><p className="text-muted-foreground">Phạm vi địa lý</p><p className="font-medium text-foreground">{selectedRequest.scope.regions}</p></div>
                      <div><p className="text-muted-foreground">Lĩnh vực ngành</p><p className="font-medium text-foreground">{selectedRequest.scope.industries}</p></div>
                      <div><p className="text-muted-foreground">Loại dữ liệu</p><p className="font-medium text-foreground">{selectedRequest.scope.dataTypes}</p></div>
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có thông tin phạm vi</p>}
                </TabsContent>
                <TabsContent value="attachments" className="space-y-3 text-sm mt-4">
                  {selectedRequest.attachments && selectedRequest.attachments.length > 0 ? (
                    <div className="space-y-2">
                      {selectedRequest.attachments.map(a => (
                        <div key={a.id} className="flex items-center justify-between p-2 border rounded-md">
                          <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-muted-foreground" /><span>{a.name}</span></div>
                          <span className="text-muted-foreground text-xs">{a.size} • {a.uploadDate}</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có file đính kèm</p>}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={showCreate} onOpenChange={open => { if (!open) { setShowCreate(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editRequest ? `Chỉnh sửa ${editRequest.id}` : "Tạo yêu cầu xác thực nguồn gốc"}</DialogTitle></DialogHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="general" className="flex-1">Thông tin chung</TabsTrigger>
              <TabsTrigger value="owner" className="flex-1">Chủ sở hữu</TabsTrigger>
              <TabsTrigger value="scope" className="flex-1">Phạm vi</TabsTrigger>
              <TabsTrigger value="attachments" className="flex-1">Đính kèm</TabsTrigger>
            </TabsList>
            <TabsContent value="general" className="space-y-4 mt-4">
              <div><Label>Dataset *</Label><Input className="mt-1" placeholder="Tên dataset cần xác thực" value={formData.datasetName} onChange={e => setFormData(p => ({ ...p, datasetName: e.target.value }))} /></div>
              <div><Label>Mã dataset</Label><Input className="mt-1" placeholder="VD: DV-TCKT-001" value={formData.datasetCode} onChange={e => setFormData(p => ({ ...p, datasetCode: e.target.value }))} /></div>
              <div><Label>Nguồn gốc dữ liệu *</Label><Input className="mt-1" placeholder="VD: Ngân hàng Nhà nước Việt Nam" value={formData.source} onChange={e => setFormData(p => ({ ...p, source: e.target.value }))} /></div>
              <div><Label>Phương pháp xác thực</Label><Textarea className="mt-1" placeholder="Mô tả phương pháp xác thực nguồn gốc..." rows={3} value={formData.method} onChange={e => setFormData(p => ({ ...p, method: e.target.value }))} /></div>
            </TabsContent>
            <TabsContent value="owner" className="space-y-4 mt-4">
              <div><Label>Họ tên chủ sở hữu *</Label><Input className="mt-1" placeholder="Nguyễn Văn A" value={formData.ownerName} onChange={e => setFormData(p => ({ ...p, ownerName: e.target.value }))} /></div>
              <div><Label>Số CMND/CCCD</Label><Input className="mt-1" placeholder="001099012345" value={formData.ownerIdNumber} onChange={e => setFormData(p => ({ ...p, ownerIdNumber: e.target.value }))} /></div>
              <div><Label>Địa chỉ</Label><Input className="mt-1" placeholder="Hà Nội" value={formData.ownerAddress} onChange={e => setFormData(p => ({ ...p, ownerAddress: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Điện thoại</Label><Input className="mt-1" placeholder="0901234567" value={formData.ownerPhone} onChange={e => setFormData(p => ({ ...p, ownerPhone: e.target.value }))} /></div>
                <div><Label>Email</Label><Input className="mt-1" placeholder="email@example.com" value={formData.ownerEmail} onChange={e => setFormData(p => ({ ...p, ownerEmail: e.target.value }))} /></div>
              </div>
            </TabsContent>
            <TabsContent value="scope" className="space-y-4 mt-4">
              <div><Label>Phạm vi địa lý</Label><Input className="mt-1" placeholder="VD: Toàn quốc, Miền Bắc, TP.HCM..." value={formData.scopeRegions} onChange={e => setFormData(p => ({ ...p, scopeRegions: e.target.value }))} /></div>
              <div><Label>Lĩnh vực ngành</Label><Input className="mt-1" placeholder="VD: Tài chính - Ngân hàng, Bất động sản..." value={formData.scopeIndustries} onChange={e => setFormData(p => ({ ...p, scopeIndustries: e.target.value }))} /></div>
              <div><Label>Loại dữ liệu</Label><Textarea className="mt-1" placeholder="Mô tả loại dữ liệu thuộc phạm vi xác thực..." rows={3} value={formData.scopeDataTypes} onChange={e => setFormData(p => ({ ...p, scopeDataTypes: e.target.value }))} /></div>
            </TabsContent>
            <TabsContent value="attachments" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Danh sách file đính kèm</p>
                <Button variant="outline" size="sm" onClick={handleAddAttachment} className="gap-2"><Upload className="w-4 h-4" /> Tải lên file</Button>
              </div>
              {formAttachments.length > 0 ? (
                <div className="space-y-2">
                  {formAttachments.map(a => (
                    <div key={a.id} className="flex items-center justify-between p-2 border rounded-md">
                      <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-muted-foreground" /><span className="text-sm">{a.name}</span></div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-xs">{a.size}</span>
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveAttachment(a.id)}><Trash2 className="w-3 h-3 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground text-center py-8">Chưa có file đính kèm</p>}
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); resetForm(); }}>Hủy</Button>
            <Button variant="secondary" onClick={() => handleSave("Nháp")}>Lưu nháp</Button>
            <Button onClick={() => handleSave("Chờ duyệt")}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review/Action Dialog */}
      <Dialog open={showReview} onOpenChange={open => !open && setShowReview(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{reviewActionLabels[reviewAction]}</DialogTitle></DialogHeader>
          {reviewTarget && (
            <div className="space-y-4">
              <div className="text-sm"><p className="text-muted-foreground">Yêu cầu</p><p className="font-medium text-foreground">{reviewTarget.id} - {reviewTarget.datasetName}</p></div>
              {(reviewAction === "return_result" || reviewAction === "approve") && (
                <div><Label>Kết quả xác thực</Label><Textarea className="mt-1" placeholder="Nhập kết quả xác thực..." rows={3} value={reviewResult} onChange={e => setReviewResult(e.target.value)} /></div>
              )}
              <div><Label>Ghi chú</Label><Textarea className="mt-1" placeholder="Nhập ghi chú..." rows={3} value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} /></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReview(false)}>Hủy</Button>
            <Button onClick={handleReviewSubmit}>{reviewActionLabels[reviewAction]}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Check Conditions Dialog */}
      <Dialog open={showCheckConditions} onOpenChange={open => !open && setShowCheckConditions(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Kiểm tra điều kiện xác thực</DialogTitle></DialogHeader>
          {checkTarget && (
            <div className="space-y-3 text-sm">
              <p className="font-medium text-foreground">{checkTarget.id} - {checkTarget.datasetName}</p>
              <div className="space-y-2">
                {[
                  { label: "Thông tin chung", ok: !!checkTarget.datasetName && !!checkTarget.source },
                  { label: "Thông tin chủ sở hữu", ok: !!checkTarget.owner?.name },
                  { label: "Phạm vi hoạt động", ok: !!checkTarget.scope?.regions },
                  { label: "File đính kèm", ok: (checkTarget.attachments?.length || 0) > 0 },
                  { label: "Phương pháp xác thực", ok: !!checkTarget.method },
                ].map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-2 border rounded-md">
                    <span>{c.label}</span>
                    {c.ok ? <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] text-xs">Đạt</Badge> : <Badge className="bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))] text-xs">Chưa đạt</Badge>}
                  </div>
                ))}
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setShowCheckConditions(false)}>Đóng</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerDataVerification;
