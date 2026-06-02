import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Search, Eye, Plus, DollarSign, Send, RotateCcw, Trash2, Upload, X, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ValuationStatus = "Nháp" | "Chờ duyệt" | "Đang thẩm định" | "Hoàn thành" | "Từ chối" | "Đã thu hồi";

interface OwnerInfo {
  name: string;
  type: string;
  idNumber: string;
  address: string;
  phone: string;
  email: string;
}

interface ScopeInfo {
  geography: string;
  industry: string;
  dataTypes: string;
  period: string;
}

interface Attachment {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

interface ValuationRequest {
  id: string;
  datasetName: string;
  datasetCode: string;
  type: "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu";
  status: ValuationStatus;
  proposedPrice: string;
  valuatedPrice?: string;
  submittedDate: string;
  resultDate?: string;
  assessor?: string;
  notes?: string;
  description?: string;
  dataSource?: string;
  recordCount?: string;
  updateFrequency?: string;
  ownerInfo?: OwnerInfo;
  scopeInfo?: ScopeInfo;
  attachments?: Attachment[];
}

const statusConfig: Record<ValuationStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Chờ duyệt": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Đang thẩm định": "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]",
  "Hoàn thành": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]",
  "Từ chối": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
  "Đã thu hồi": "bg-muted text-muted-foreground",
};

const initialRequests: ValuationRequest[] = [
  {
    id: "TĐ-001", datasetName: "Báo cáo tín dụng DN toàn diện", datasetCode: "DV-TCKT-001", type: "Gói dữ liệu",
    status: "Hoàn thành", proposedPrice: "50.000.000 ₫/năm", valuatedPrice: "45.000.000 ₫/năm",
    submittedDate: "15/01/2026", resultDate: "28/01/2026", assessor: "Hội đồng thẩm định SDL",
    notes: "Giá phù hợp với thị trường, giảm 10% so với đề xuất do có sản phẩm tương tự.",
    description: "Báo cáo tín dụng toàn diện cho doanh nghiệp", dataSource: "Ngân hàng Nhà nước", recordCount: "500.000", updateFrequency: "Hàng tháng",
    ownerInfo: { name: "Công ty TNHH Dữ liệu Việt", type: "Tổ chức", idNumber: "0123456789", address: "123 Nguyễn Huệ, Q1, TP.HCM", phone: "028-1234-5678", email: "info@dulieuviet.vn" },
    scopeInfo: { geography: "Toàn quốc", industry: "Tài chính - Ngân hàng", dataTypes: "Dữ liệu tín dụng, Báo cáo tài chính", period: "2020-2025" },
    attachments: [{ id: "1", name: "Giay_phep_kinh_doanh.pdf", size: "2.3 MB", uploadedAt: "14/01/2026" }]
  },
  {
    id: "TĐ-002", datasetName: "API Chỉ số CK Realtime", datasetCode: "SP-TC-002", type: "Khai thác API",
    status: "Đang thẩm định", proposedPrice: "120.000.000 ₫/năm", submittedDate: "01/04/2026", assessor: "Hội đồng thẩm định SDL",
    description: "API cung cấp chỉ số chứng khoán realtime", dataSource: "Sàn HOSE, HNX", recordCount: "N/A", updateFrequency: "Realtime",
  },
  {
    id: "TĐ-003", datasetName: "Gói phân tích BĐS TP.HCM", datasetCode: "SP-BDS-001", type: "Phân tích dữ liệu",
    status: "Chờ duyệt", proposedPrice: "80.000.000 ₫/năm", submittedDate: "05/04/2026",
    description: "Phân tích xu hướng bất động sản TP.HCM", dataSource: "Sở Xây dựng TP.HCM", recordCount: "120.000", updateFrequency: "Hàng quý",
  },
  {
    id: "TĐ-004", datasetName: "Dữ liệu IoT Nông nghiệp", datasetCode: "SP-IOT-001", type: "Gói dữ liệu",
    status: "Nháp", proposedPrice: "35.000.000 ₫/năm", submittedDate: "08/04/2026",
    description: "Dữ liệu cảm biến IoT nông nghiệp", dataSource: "Hệ thống IoT tự triển khai", recordCount: "2.000.000", updateFrequency: "Hàng ngày",
  },
];

const emptyOwner: OwnerInfo = { name: "", type: "Tổ chức", idNumber: "", address: "", phone: "", email: "" };
const emptyScope: ScopeInfo = { geography: "", industry: "", dataTypes: "", period: "" };

const SellerValuation = () => {
  const [requests, setRequests] = useState<ValuationRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<ValuationRequest | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState<ValuationRequest | null>(null);
  const [formTab, setFormTab] = useState("general");

  // Form state
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formType, setFormType] = useState<string>("");
  const [formPrice, setFormPrice] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDataSource, setFormDataSource] = useState("");
  const [formRecordCount, setFormRecordCount] = useState("");
  const [formUpdateFrequency, setFormUpdateFrequency] = useState("");
  const [formOwner, setFormOwner] = useState<OwnerInfo>(emptyOwner);
  const [formScope, setFormScope] = useState<ScopeInfo>(emptyScope);
  const [formAttachments, setFormAttachments] = useState<Attachment[]>([]);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const canRecall = (r: ValuationRequest) => ["Chờ duyệt"].includes(r.status);
  const canDelete = (r: ValuationRequest) => ["Nháp", "Đã thu hồi"].includes(r.status);
  const canEdit = (r: ValuationRequest) => ["Nháp", "Đã thu hồi"].includes(r.status);
  const canSubmit = (r: ValuationRequest) => ["Nháp", "Đã thu hồi"].includes(r.status);

  const resetForm = () => {
    setFormName(""); setFormCode(""); setFormType(""); setFormPrice(""); setFormNotes("");
    setFormDescription(""); setFormDataSource(""); setFormRecordCount(""); setFormUpdateFrequency("");
    setFormOwner(emptyOwner); setFormScope(emptyScope); setFormAttachments([]);
    setFormTab("general"); setEditingRequest(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (r: ValuationRequest) => {
    setEditingRequest(r);
    setFormName(r.datasetName); setFormCode(r.datasetCode);
    setFormType(r.type === "Gói dữ liệu" ? "goi" : r.type === "Khai thác API" ? "api" : "phantich");
    setFormPrice(r.proposedPrice); setFormNotes(r.notes || "");
    setFormDescription(r.description || ""); setFormDataSource(r.dataSource || "");
    setFormRecordCount(r.recordCount || ""); setFormUpdateFrequency(r.updateFrequency || "");
    setFormOwner(r.ownerInfo || emptyOwner);
    setFormScope(r.scopeInfo || emptyScope);
    setFormAttachments(r.attachments || []);
    setFormTab("general");
    setShowForm(true);
  };

  const getTypeLabel = (val: string): "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu" => {
    if (val === "api") return "Khai thác API";
    if (val === "phantich") return "Phân tích dữ liệu";
    return "Gói dữ liệu";
  };

  const handleSave = (submit: boolean) => {
    if (!formName.trim() || !formPrice.trim()) {
      toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }
    const data: Partial<ValuationRequest> = {
      datasetName: formName, datasetCode: formCode, type: getTypeLabel(formType),
      proposedPrice: formPrice, notes: formNotes, description: formDescription,
      dataSource: formDataSource, recordCount: formRecordCount, updateFrequency: formUpdateFrequency,
      ownerInfo: formOwner, scopeInfo: formScope, attachments: formAttachments,
      status: submit ? "Chờ duyệt" : "Nháp",
      submittedDate: new Date().toLocaleDateString("vi-VN"),
    };
    if (editingRequest) {
      setRequests(prev => prev.map(r => r.id === editingRequest.id ? { ...r, ...data } as ValuationRequest : r));
      toast.success(submit ? "Đã cập nhật và gửi duyệt" : "Đã cập nhật thành công");
    } else {
      const newReq: ValuationRequest = {
        id: `TĐ-${String(requests.length + 1).padStart(3, "0")}`,
        ...data,
      } as ValuationRequest;
      setRequests(prev => [...prev, newReq]);
      toast.success(submit ? "Đã tạo và gửi duyệt" : "Đã lưu nháp");
    }
    setShowForm(false);
    resetForm();
  };

  const handleRecall = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "Đã thu hồi" as ValuationStatus } : r));
    toast.success("Đã thu hồi yêu cầu thẩm định");
    setSelectedRequest(null);
  };

  const handleDelete = (id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    toast.success("Đã xóa yêu cầu thẩm định");
    setDeleteTarget(null);
    setSelectedRequest(null);
  };

  const handleSubmit = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "Chờ duyệt" as ValuationStatus } : r));
    toast.success("Đã gửi duyệt");
    setSelectedRequest(null);
  };

  const handleAddAttachment = () => {
    const newAtt: Attachment = {
      id: Date.now().toString(),
      name: `Tai_lieu_${formAttachments.length + 1}.pdf`,
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`,
      uploadedAt: new Date().toLocaleDateString("vi-VN"),
    };
    setFormAttachments(prev => [...prev, newAtt]);
    toast.success("Đã tải lên file đính kèm");
  };

  const handleRemoveAttachment = (attId: string) => {
    setFormAttachments(prev => prev.filter(a => a.id !== attId));
  };

  const filtered = requests.filter(r => {
    const matchSearch = !searchQuery || r.datasetName.toLowerCase().includes(searchQuery.toLowerCase()) || r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <DollarSign className="w-8 h-8" /> Thẩm định giá dữ liệu
          </h1>
          <p className="text-base text-muted-foreground mt-2">Đăng ký thẩm định giá cho sản phẩm dữ liệu theo các hình thức bán</p>
        </div>
        <Button className="gap-2" onClick={openCreateForm}><Plus className="w-4 h-4" /> Tạo yêu cầu thẩm định</Button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng yêu cầu</p><p className="text-2xl font-bold text-foreground mt-1">{requests.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Hoàn thành</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{requests.filter(r => r.status === "Hoàn thành").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang xử lý</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{requests.filter(r => ["Đang thẩm định", "Chờ duyệt"].includes(r.status)).length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Từ chối</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{requests.filter(r => r.status === "Từ chối").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã thu hồi</p><p className="text-2xl font-bold text-muted-foreground mt-1">{requests.filter(r => r.status === "Đã thu hồi").length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm yêu cầu thẩm định..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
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
                <TableHead>Hình thức</TableHead>
                <TableHead>Giá đề xuất</TableHead>
                <TableHead>Giá thẩm định</TableHead>
                <TableHead>Ngày gửi</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-sm">{r.id}</TableCell>
                  <TableCell><div><p className="font-medium text-foreground text-sm">{r.datasetName}</p><p className="text-xs text-muted-foreground">{r.datasetCode}</p></div></TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                  <TableCell className="text-sm font-medium">{r.proposedPrice}</TableCell>
                  <TableCell className="text-sm font-medium text-[hsl(var(--success))]">{r.valuatedPrice || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.submittedDate}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[r.status])}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedRequest(r)}><Eye className="w-4 h-4" /></Button>
                    {canEdit(r) && <Button variant="ghost" size="sm" onClick={() => openEditForm(r)} title="Chỉnh sửa"><FileText className="w-4 h-4" /></Button>}
                    {canSubmit(r) && <Button variant="ghost" size="sm" onClick={() => handleSubmit(r.id)} title="Gửi duyệt"><Send className="w-4 h-4" /></Button>}
                    {canRecall(r) && <Button variant="ghost" size="sm" onClick={() => handleRecall(r.id)} title="Thu hồi"><RotateCcw className="w-4 h-4" /></Button>}
                    {canDelete(r) && <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(r.id)} title="Xóa"><Trash2 className="w-4 h-4 text-[hsl(var(--destructive))]" /></Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>

      {/* Detail dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={open => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-2xl">
          {selectedRequest && (
            <>
              <DialogHeader><DialogTitle>Chi tiết thẩm định {selectedRequest.id}</DialogTitle></DialogHeader>
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="general">Thông tin chung</TabsTrigger>
                  <TabsTrigger value="owner">Chủ sở hữu</TabsTrigger>
                  <TabsTrigger value="scope">Phạm vi</TabsTrigger>
                  <TabsTrigger value="attachments">Đính kèm</TabsTrigger>
                </TabsList>
                <TabsContent value="general" className="space-y-3 text-sm mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-muted-foreground">Dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetName}</p></div>
                    <div><p className="text-muted-foreground">Mã dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetCode}</p></div>
                    <div><p className="text-muted-foreground">Hình thức</p><p className="font-medium text-foreground">{selectedRequest.type}</p></div>
                    <div><p className="text-muted-foreground">Giá đề xuất</p><p className="font-medium text-foreground">{selectedRequest.proposedPrice}</p></div>
                    <div><p className="text-muted-foreground">Giá thẩm định</p><p className="font-medium text-[hsl(var(--success))]">{selectedRequest.valuatedPrice || "Chưa có"}</p></div>
                    <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedRequest.status])}>{selectedRequest.status}</Badge></div>
                    {selectedRequest.description && <div className="col-span-2"><p className="text-muted-foreground">Mô tả</p><p className="text-foreground">{selectedRequest.description}</p></div>}
                    {selectedRequest.dataSource && <div><p className="text-muted-foreground">Nguồn dữ liệu</p><p className="text-foreground">{selectedRequest.dataSource}</p></div>}
                    {selectedRequest.recordCount && <div><p className="text-muted-foreground">Số bản ghi</p><p className="text-foreground">{selectedRequest.recordCount}</p></div>}
                    {selectedRequest.updateFrequency && <div><p className="text-muted-foreground">Tần suất cập nhật</p><p className="text-foreground">{selectedRequest.updateFrequency}</p></div>}
                    {selectedRequest.assessor && <div><p className="text-muted-foreground">Đơn vị thẩm định</p><p className="font-medium text-foreground">{selectedRequest.assessor}</p></div>}
                  </div>
                  {selectedRequest.notes && <div><p className="text-muted-foreground">Nhận xét</p><p className="text-foreground">{selectedRequest.notes}</p></div>}
                </TabsContent>
                <TabsContent value="owner" className="space-y-3 text-sm mt-4">
                  {selectedRequest.ownerInfo ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div><p className="text-muted-foreground">Tên chủ sở hữu</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.name}</p></div>
                      <div><p className="text-muted-foreground">Loại</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.type}</p></div>
                      <div><p className="text-muted-foreground">Mã số/CMND</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.idNumber}</p></div>
                      <div><p className="text-muted-foreground">Địa chỉ</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.address}</p></div>
                      <div><p className="text-muted-foreground">Điện thoại</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.phone}</p></div>
                      <div><p className="text-muted-foreground">Email</p><p className="font-medium text-foreground">{selectedRequest.ownerInfo.email}</p></div>
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có thông tin chủ sở hữu</p>}
                </TabsContent>
                <TabsContent value="scope" className="space-y-3 text-sm mt-4">
                  {selectedRequest.scopeInfo ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div><p className="text-muted-foreground">Phạm vi địa lý</p><p className="font-medium text-foreground">{selectedRequest.scopeInfo.geography}</p></div>
                      <div><p className="text-muted-foreground">Lĩnh vực</p><p className="font-medium text-foreground">{selectedRequest.scopeInfo.industry}</p></div>
                      <div><p className="text-muted-foreground">Loại dữ liệu</p><p className="font-medium text-foreground">{selectedRequest.scopeInfo.dataTypes}</p></div>
                      <div><p className="text-muted-foreground">Giai đoạn</p><p className="font-medium text-foreground">{selectedRequest.scopeInfo.period}</p></div>
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có thông tin phạm vi</p>}
                </TabsContent>
                <TabsContent value="attachments" className="space-y-3 text-sm mt-4">
                  {selectedRequest.attachments && selectedRequest.attachments.length > 0 ? (
                    <div className="space-y-2">
                      {selectedRequest.attachments.map(att => (
                        <div key={att.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <div><p className="text-sm font-medium text-foreground">{att.name}</p><p className="text-xs text-muted-foreground">{att.size} · {att.uploadedAt}</p></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-muted-foreground">Chưa có file đính kèm</p>}
                </TabsContent>
              </Tabs>
              <DialogFooter className="gap-2">
                {canRecall(selectedRequest) && <Button variant="outline" onClick={() => handleRecall(selectedRequest.id)}><RotateCcw className="w-4 h-4 mr-2" />Thu hồi</Button>}
                {canEdit(selectedRequest) && <Button variant="outline" onClick={() => { setSelectedRequest(null); openEditForm(selectedRequest); }}><FileText className="w-4 h-4 mr-2" />Chỉnh sửa</Button>}
                {canSubmit(selectedRequest) && <Button onClick={() => handleSubmit(selectedRequest.id)}><Send className="w-4 h-4 mr-2" />Gửi duyệt</Button>}
                {canDelete(selectedRequest) && <Button variant="destructive" onClick={() => setDeleteTarget(selectedRequest.id)}><Trash2 className="w-4 h-4 mr-2" />Xóa</Button>}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit form dialog with 4 tabs */}
      <Dialog open={showForm} onOpenChange={open => { if (!open) { setShowForm(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRequest ? `Chỉnh sửa thẩm định ${editingRequest.id}` : "Tạo yêu cầu thẩm định giá"}</DialogTitle>
            <DialogDescription>Điền thông tin theo từng tab để đăng ký thẩm định giá dữ liệu</DialogDescription>
          </DialogHeader>
          <Tabs value={formTab} onValueChange={setFormTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">Thông tin chung</TabsTrigger>
              <TabsTrigger value="owner">Chủ sở hữu</TabsTrigger>
              <TabsTrigger value="scope">Phạm vi</TabsTrigger>
              <TabsTrigger value="attachments">Đính kèm</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div><Label>Tên dataset *</Label><Input className="mt-1" placeholder="Tên dataset" value={formName} onChange={e => setFormName(e.target.value)} /></div>
              <div><Label>Mã dataset</Label><Input className="mt-1" placeholder="VD: DV-TCKT-001" value={formCode} onChange={e => setFormCode(e.target.value)} /></div>
              <div>
                <Label>Hình thức bán *</Label>
                <Select value={formType} onValueChange={setFormType}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn hình thức" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="goi">Gói dữ liệu</SelectItem>
                    <SelectItem value="api">Khai thác API</SelectItem>
                    <SelectItem value="phantich">Phân tích dữ liệu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Giá đề xuất *</Label><Input className="mt-1" placeholder="VD: 50.000.000 ₫/năm" value={formPrice} onChange={e => setFormPrice(e.target.value)} /></div>
              <div><Label>Mô tả dataset</Label><Textarea className="mt-1" placeholder="Mô tả chi tiết về dataset..." value={formDescription} onChange={e => setFormDescription(e.target.value)} rows={3} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Nguồn dữ liệu</Label><Input className="mt-1" placeholder="VD: Ngân hàng Nhà nước" value={formDataSource} onChange={e => setFormDataSource(e.target.value)} /></div>
                <div><Label>Số bản ghi</Label><Input className="mt-1" placeholder="VD: 500.000" value={formRecordCount} onChange={e => setFormRecordCount(e.target.value)} /></div>
                <div><Label>Tần suất cập nhật</Label><Input className="mt-1" placeholder="VD: Hàng tháng" value={formUpdateFrequency} onChange={e => setFormUpdateFrequency(e.target.value)} /></div>
              </div>
              <div><Label>Ghi chú / Căn cứ định giá</Label><Textarea className="mt-1" placeholder="Căn cứ định giá, so sánh thị trường..." value={formNotes} onChange={e => setFormNotes(e.target.value)} rows={3} /></div>
            </TabsContent>

            <TabsContent value="owner" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Tên chủ sở hữu *</Label><Input className="mt-1" placeholder="Tên cá nhân/tổ chức" value={formOwner.name} onChange={e => setFormOwner(p => ({ ...p, name: e.target.value }))} /></div>
                <div>
                  <Label>Loại chủ sở hữu</Label>
                  <Select value={formOwner.type} onValueChange={v => setFormOwner(p => ({ ...p, type: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cá nhân">Cá nhân</SelectItem>
                      <SelectItem value="Tổ chức">Tổ chức</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Mã số thuế/CMND *</Label><Input className="mt-1" placeholder="Mã số thuế hoặc CMND/CCCD" value={formOwner.idNumber} onChange={e => setFormOwner(p => ({ ...p, idNumber: e.target.value }))} /></div>
                <div><Label>Địa chỉ</Label><Input className="mt-1" placeholder="Địa chỉ liên hệ" value={formOwner.address} onChange={e => setFormOwner(p => ({ ...p, address: e.target.value }))} /></div>
                <div><Label>Số điện thoại</Label><Input className="mt-1" placeholder="Số điện thoại" value={formOwner.phone} onChange={e => setFormOwner(p => ({ ...p, phone: e.target.value }))} /></div>
                <div><Label>Email</Label><Input className="mt-1" placeholder="Email liên hệ" value={formOwner.email} onChange={e => setFormOwner(p => ({ ...p, email: e.target.value }))} /></div>
              </div>
            </TabsContent>

            <TabsContent value="scope" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Phạm vi địa lý</Label><Input className="mt-1" placeholder="VD: Toàn quốc, TP.HCM..." value={formScope.geography} onChange={e => setFormScope(p => ({ ...p, geography: e.target.value }))} /></div>
                <div><Label>Lĩnh vực/Ngành</Label><Input className="mt-1" placeholder="VD: Tài chính - Ngân hàng" value={formScope.industry} onChange={e => setFormScope(p => ({ ...p, industry: e.target.value }))} /></div>
                <div><Label>Loại dữ liệu</Label><Input className="mt-1" placeholder="VD: Dữ liệu tín dụng, Báo cáo tài chính" value={formScope.dataTypes} onChange={e => setFormScope(p => ({ ...p, dataTypes: e.target.value }))} /></div>
                <div><Label>Giai đoạn dữ liệu</Label><Input className="mt-1" placeholder="VD: 2020-2025" value={formScope.period} onChange={e => setFormScope(p => ({ ...p, period: e.target.value }))} /></div>
              </div>
            </TabsContent>

            <TabsContent value="attachments" className="space-y-4 mt-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Tải lên các tài liệu liên quan (giấy phép, chứng nhận, báo cáo...)</p>
                <Button variant="outline" size="sm" onClick={handleAddAttachment}><Upload className="w-4 h-4 mr-2" />Tải lên file</Button>
              </div>
              {formAttachments.length > 0 ? (
                <div className="space-y-2">
                  {formAttachments.map(att => (
                    <div key={att.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <div><p className="text-sm font-medium text-foreground">{att.name}</p><p className="text-xs text-muted-foreground">{att.size} · {att.uploadedAt}</p></div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveAttachment(att.id)}><X className="w-4 h-4 text-[hsl(var(--destructive))]" /></Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Chưa có file đính kèm. Click "Tải lên file" để thêm.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowForm(false); resetForm(); }}>Hủy</Button>
            <Button variant="secondary" onClick={() => handleSave(false)}>Lưu nháp</Button>
            <Button onClick={() => handleSave(true)}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>Bạn có chắc chắn muốn xóa yêu cầu thẩm định này? Hành động này không thể hoàn tác.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTarget && handleDelete(deleteTarget)} className="bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))] hover:bg-[hsl(var(--destructive))]/90">Xóa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerValuation;