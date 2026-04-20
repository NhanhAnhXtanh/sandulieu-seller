import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus, Eye, Pencil, Trash2, Search, X, RotateCcw, Send, CheckCircle2,
  XCircle, ShieldCheck, Upload, FileText, AlertTriangle, Copy, Inbox, Ban, ThumbsUp,
  BarChart3, Brain, Database, Clock, FileOutput
} from "lucide-react";
import { toast } from "sonner";

type ApiStatus = "Nháp" | "Chờ duyệt" | "Đã tiếp nhận" | "Từ chối tiếp nhận" | "Đã duyệt" | "Từ chối duyệt" | "Thu hồi";

interface InputField {
  id: string;
  name: string;
  type: string;
  description: string;
  required: boolean;
}

interface OutputField {
  id: string;
  name: string;
  type: string;
  description: string;
}

interface SampleFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

interface DataAnalysisService {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  analysisType: string;
  methodology: string;
  algorithm: string;
  inputFormat: string;
  maxRecords: string;
  processingTime: string;
  outputFormat: string;
  outputDescription: string;
  status: ApiStatus;
  createdAt: string;
  inputFields: InputField[];
  outputFields: OutputField[];
  paymentMethod: string;
  bankName: string;
  bankAccount: string;
  accountHolder: string;
  priceType: string;
  price: number;
  trialPrice: number;
  trialDays: number;
  refundPolicy: string;
  refundDays: number;
  refundConditions: string;
  storageNeeded: boolean;
  storageType: string;
  storageCapacity: string;
  sampleFiles: SampleFile[];
}

const statusConfig: Record<ApiStatus, { bg: string; text: string }> = {
  "Nháp": { bg: "bg-muted", text: "text-muted-foreground" },
  "Chờ duyệt": { bg: "bg-[hsl(45,93%,90%)]", text: "text-[hsl(45,93%,30%)]" },
  "Đã tiếp nhận": { bg: "bg-[hsl(210,80%,92%)]", text: "text-[hsl(210,80%,35%)]" },
  "Từ chối tiếp nhận": { bg: "bg-[hsl(0,84%,93%)]", text: "text-[hsl(0,84%,40%)]" },
  "Đã duyệt": { bg: "bg-[hsl(152,60%,90%)]", text: "text-[hsl(152,60%,25%)]" },
  "Từ chối duyệt": { bg: "bg-[hsl(0,84%,93%)]", text: "text-[hsl(0,84%,40%)]" },
  "Thu hồi": { bg: "bg-[hsl(210,20%,92%)]", text: "text-[hsl(210,20%,35%)]" },
};

const formatCurrency = (n: number) => n.toLocaleString("vi-VN") + " ₫";

const initialServices: DataAnalysisService[] = [
  {
    id: "1", code: "PTDL-001", name: "Phân tích dự đoán doanh thu",
    description: "Dịch vụ phân tích dự đoán doanh thu theo mô hình Machine Learning, dựa trên dữ liệu lịch sử và yếu tố thị trường.",
    category: "Tài chính", analysisType: "Phân tích dự đoán", methodology: "Machine Learning", algorithm: "ARIMA, LSTM",
    inputFormat: "CSV, Excel", maxRecords: "100,000 bản ghi", processingTime: "2-4 giờ", outputFormat: "Báo cáo PDF + Dataset",
    status: "Đã duyệt", createdAt: "12/02/2026",
    inputFields: [
      { id: "f1", name: "ngay_giao_dich", type: "DATE", description: "Ngày giao dịch", required: true },
      { id: "f2", name: "doanh_thu", type: "DECIMAL(18,2)", description: "Doanh thu", required: true },
      { id: "f3", name: "chi_phi", type: "DECIMAL(18,2)", description: "Chi phí", required: false },
    ],
    outputFields: [
      { id: "o1", name: "du_doan_doanh_thu", type: "DECIMAL(18,2)", description: "Doanh thu dự đoán" },
      { id: "o2", name: "do_chinh_xac", type: "DECIMAL(5,2)", description: "Độ chính xác (%)" },
    ],
    paymentMethod: "Chuyển khoản", bankName: "Vietcombank", bankAccount: "0123456789", accountHolder: "Công ty TNHH ABC",
    priceType: "Cố định", price: 15000000, trialPrice: 0, trialDays: 7,
    refundPolicy: "Hoàn tiền trong 30 ngày", refundDays: 30, refundConditions: "Kết quả phân tích không đạt yêu cầu đã thỏa thuận.",
    storageNeeded: true, storageType: "Cloud Storage", storageCapacity: "10 GB",
    sampleFiles: [{ id: "s1", name: "sample_sales_data.csv", size: "2.5 MB", uploadedAt: "12/02/2026" }],
    outputDescription: "Báo cáo phân tích chi tiết với biểu đồ và dự đoán",
  },
  {
    id: "2", code: "PTDL-002", name: "Phân tích phân khúc khách hàng",
    description: "Phân tích và phân loại khách hàng thành các nhóm theo hành vi mua sắm và giá trị.",
    category: "Marketing", analysisType: "Phân tích mô tả", methodology: "Clustering", algorithm: "K-means, DBSCAN",
    inputFormat: "CSV, JSON", maxRecords: "500,000 bản ghi", processingTime: "1-3 giờ", outputFormat: "Dashboard + Báo cáo",
    status: "Chờ duyệt", createdAt: "05/03/2026",
    inputFields: [
      { id: "f4", name: "khach_hang_id", type: "VARCHAR(50)", description: "Mã khách hàng", required: true },
      { id: "f5", name: "doanh_thu", type: "DECIMAL(18,2)", description: "Tổng chi tiêu", required: true },
      { id: "f6", name: "so_lan_mua", type: "INT", description: "Số lần mua", required: true },
    ],
    outputFields: [
      { id: "o3", name: "phan_khuc", type: "VARCHAR(50)", description: "Phân khúc khách hàng" },
      { id: "o4", name: "gia_tri_tbw", type: "DECIMAL(18,2)", description: "Giá trị trọn đời dự kiến" },
    ],
    paymentMethod: "Chuyển khoản", bankName: "Techcombank", bankAccount: "9876543210", accountHolder: "Công ty CP XYZ",
    priceType: "Cố định", price: 20000000, trialPrice: 3000000, trialDays: 14,
    refundPolicy: "Hoàn tiền trong 15 ngày", refundDays: 15, refundConditions: "",
    storageNeeded: true, storageType: "Cloud Storage", storageCapacity: "20 GB",
    sampleFiles: [],
    outputDescription: "Dashboard phân khúc khách hàng tương tác",
  },
  {
    id: "3", code: "PTDL-003", name: "Phân tích sentiment từ văn bản",
    description: "Phân tích cảm xúc và ý kiến từ dữ liệu văn bản (review, phản hồi khách hàng).",
    category: "AI/ML", analysisType: "Phân tích chẩn đoán", methodology: "NLP", algorithm: "BERT, Transformer",
    inputFormat: "TXT, CSV", maxRecords: "50,000 văn bản", processingTime: "30 phút - 1 giờ", outputFormat: "JSON + Báo cáo",
    status: "Nháp", createdAt: "10/03/2026",
    inputFields: [], outputFields: [], paymentMethod: "", bankName: "", bankAccount: "", accountHolder: "",
    priceType: "Theo lượt phân tích", price: 5000, trialPrice: 0, trialDays: 0,
    refundPolicy: "", refundDays: 0, refundConditions: "",
    storageNeeded: false, storageType: "", storageCapacity: "",
    sampleFiles: [],
    outputDescription: "",
  },
];

const emptyForm = (): Omit<DataAnalysisService, 'id' | 'status' | 'createdAt'> => ({
  code: "", name: "", description: "", category: "",
  analysisType: "", methodology: "", algorithm: "", inputFormat: "", maxRecords: "", processingTime: "", outputFormat: "", outputDescription: "",
  inputFields: [], outputFields: [], paymentMethod: "Chuyển khoản", bankName: "", bankAccount: "", accountHolder: "",
  priceType: "Cố định", price: 0, trialPrice: 0, trialDays: 0,
  refundPolicy: "", refundDays: 0, refundConditions: "",
  storageNeeded: false, storageType: "", storageCapacity: "",
  sampleFiles: [],
});

const SellerApiServices = () => {
  const [apis, setApis] = useState<DataAnalysisService[]>(initialServices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formTab, setFormTab] = useState("general");
  const [formData, setFormData] = useState(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState("general");
  const [detailApi, setDetailApi] = useState<DataAnalysisService | null>(null);

  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });
  const [reviewDialog, setReviewDialog] = useState<{ open: boolean; id: string; action: string; reason: string }>({ open: false, id: "", action: "", reason: "" });
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkApi, setCheckApi] = useState<DataAnalysisService | null>(null);
  const [dupCheckOpen, setDupCheckOpen] = useState(false);
  const [dupResult, setDupResult] = useState<{ found: boolean; matches: DataAnalysisService[] }>({ found: false, matches: [] });

  const [fieldForm, setFieldForm] = useState({ name: "", type: "VARCHAR(255)", description: "", required: false });
  const [outputFieldForm, setOutputFieldForm] = useState({ name: "", type: "VARCHAR(255)", description: "" });

  const filteredApis = useMemo(() => {
    let result = apis;
    if (statusFilter !== "all") result = result.filter(p => p.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [apis, search, statusFilter]);

  const openCreate = () => {
    setFormData(emptyForm()); setEditingId(null);
    setFormMode("create"); setFormTab("general"); setFormOpen(true);
  };

const openEdit = (api: DataAnalysisService) => {
    setFormData({
      code: api.code, name: api.name, description: api.description, category: api.category,
      analysisType: api.analysisType, methodology: api.methodology, algorithm: api.algorithm,
      inputFormat: api.inputFormat, maxRecords: api.maxRecords, processingTime: api.processingTime,
      outputFormat: api.outputFormat, outputDescription: api.outputDescription,
      inputFields: [...api.inputFields], outputFields: [...api.outputFields],
      paymentMethod: api.paymentMethod, bankName: api.bankName,
      bankAccount: api.bankAccount, accountHolder: api.accountHolder,
      priceType: api.priceType, price: api.price, trialPrice: api.trialPrice, trialDays: api.trialDays,
      refundPolicy: api.refundPolicy, refundDays: api.refundDays, refundConditions: api.refundConditions,
      storageNeeded: api.storageNeeded, storageType: api.storageType, storageCapacity: api.storageCapacity,
      sampleFiles: [...api.sampleFiles],
    });
    setEditingId(api.id); setFormMode("edit"); setFormTab("general"); setFormOpen(true);
  };

  const openDetail = (api: DataAnalysisService) => {
    setDetailApi(api); setDetailTab("general"); setDetailOpen(true);
  };

  const handleSave = (asDraft: boolean) => {
    if (!formData.code.trim() || !formData.name.trim()) {
      toast.error("Vui lòng nhập mã và tên dịch vụ"); return;
    }
    const codeExists = apis.some(p => p.code === formData.code && p.id !== editingId);
    if (codeExists) { toast.error("Mã dịch vụ đã tồn tại"); return; }

    if (formMode === "create") {
      const newApi: DataAnalysisService = {
        ...formData, id: Date.now().toString(),
        status: asDraft ? "Nháp" : "Chờ duyệt",
        createdAt: new Date().toLocaleDateString("vi-VN"),
      };
      setApis(prev => [...prev, newApi]);
      toast.success(asDraft ? "Đã lưu nháp đăng ký dịch vụ phân tích dữ liệu" : "Đã gửi đăng ký dịch vụ phân tích dữ liệu");
    } else {
      setApis(prev => prev.map(p => p.id !== editingId ? p : { ...p, ...formData, status: asDraft ? "Nháp" : "Chờ duyệt" }));
      toast.success(asDraft ? "Đã cập nhật và lưu nháp" : "Đã cập nhật và gửi duyệt");
    }
    setFormOpen(false);
  };

  const handleRecall = (id: string) => {
    setApis(prev => prev.map(p => p.id === id ? { ...p, status: "Thu hồi" as ApiStatus } : p));
    toast.success("Đã thu hồi đăng ký dịch vụ phân tích dữ liệu");
  };

  const handleDelete = () => {
    setApis(prev => prev.filter(p => p.id !== deleteDialog.id));
    setDeleteDialog({ open: false, id: "", name: "" });
    toast.success("Đã xóa đăng ký dịch vụ phân tích dữ liệu");
  };

  const handleSubmit = (id: string) => {
    setApis(prev => prev.map(p => p.id === id ? { ...p, status: "Chờ duyệt" as ApiStatus } : p));
    toast.success("Đã gửi duyệt đăng ký dịch vụ phân tích dữ liệu");
  };

  const handleRecallSubmit = (id: string) => {
    setApis(prev => prev.map(p => p.id === id ? { ...p, status: "Nháp" as ApiStatus } : p));
    toast.success("Đã thu hồi gửi duyệt");
  };

  const handleReviewAction = () => {
    const { id, action } = reviewDialog;
    const statusMap: Record<string, ApiStatus> = {
      "receive": "Đã tiếp nhận", "refuse": "Từ chối tiếp nhận",
      "approve": "Đã duyệt", "reject": "Từ chối duyệt",
    };
    setApis(prev => prev.map(p => p.id === id ? { ...p, status: statusMap[action] } : p));
    toast.success(`Đã ${action === "receive" ? "tiếp nhận" : action === "refuse" ? "từ chối tiếp nhận" : action === "approve" ? "duyệt" : "từ chối duyệt"} đăng ký. Hệ thống đã phản hồi kết quả.`);
    setReviewDialog({ open: false, id: "", action: "", reason: "" });
  };

  const openCheckConditions = (api: DataAnalysisService) => { setCheckApi(api); setCheckOpen(true); };

const handleDuplicateCheck = () => {
    const matches = apis.filter(p =>
      p.id !== editingId && p.code !== formData.code &&
      (p.name.toLowerCase() === formData.name.toLowerCase() || (p.inputFormat && p.inputFormat === formData.inputFormat))
    );
    setDupResult({ found: matches.length > 0, matches });
    setDupCheckOpen(true);
  };

const addInputField = () => {
    if (!fieldForm.name.trim()) { toast.error("Nhập tên trường"); return; }
    const newField: InputField = { id: Date.now().toString(), ...fieldForm };
    setFormData(prev => ({ ...prev, inputFields: [...prev.inputFields, newField] }));
    setFieldForm({ name: "", type: "VARCHAR(255)", description: "", required: false });
    toast.success("Đã thêm trường đầu vào");
  };

  const removeInputField = (fid: string) =>
    setFormData(prev => ({ ...prev, inputFields: prev.inputFields.filter(f => f.id !== fid) }));

  const addOutputField = () => {
    if (!outputFieldForm.name.trim()) { toast.error("Nhập tên trường đầu ra"); return; }
    const newField: OutputField = { id: Date.now().toString(), ...outputFieldForm };
    setFormData(prev => ({ ...prev, outputFields: [...prev.outputFields, newField] }));
    setOutputFieldForm({ name: "", type: "VARCHAR(255)", description: "" });
    toast.success("Đã thêm trường đầu ra");
  };

  const removeOutputField = (fid: string) =>
    setFormData(prev => ({ ...prev, outputFields: prev.outputFields.filter(f => f.id !== fid) }));

  const addSampleFile = () => {
    const newFile: SampleFile = {
      id: Date.now().toString(),
      name: `api_sample_${Date.now()}.json`,
      size: `${(Math.random() * 500 + 50).toFixed(0)} KB`,
      uploadedAt: new Date().toLocaleDateString("vi-VN"),
    };
    setFormData(prev => ({ ...prev, sampleFiles: [...prev.sampleFiles, newFile] }));
    toast.success("Đã tải lên dữ liệu mẫu");
  };

  const removeSampleFile = (fid: string) => {
    setFormData(prev => ({ ...prev, sampleFiles: prev.sampleFiles.filter(f => f.id !== fid) }));
    toast.success("Đã xóa dữ liệu mẫu");
  };

  const canEdit = (s: ApiStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";
  const canDelete = (s: ApiStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";
  const canRecall = (s: ApiStatus) => s === "Chờ duyệt";
  const canRecallApproved = (s: ApiStatus) => s === "Đã duyệt";
  const canSubmit = (s: ApiStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Đăng ký dữ liệu bán - Dịch vụ phân tích dữ liệu</h2>
          <p className="text-sm text-muted-foreground">Quản lý đăng ký dữ liệu bán dưới hình thức dịch vụ phân tích dữ liệu</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> Đăng ký mới
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm theo tên dịch vụ, mã dịch vụ, danh mục..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                {Object.keys(statusConfig).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Card Grid */}
      {filteredApis.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Không tìm thấy đăng ký dịch vụ phân tích dữ liệu nào
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredApis.map((api) => {
            const cfg = statusConfig[api.status];
            return (
              <Card key={api.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-muted-foreground">{api.code}</span>
                          <Badge className="bg-[hsl(270,60%,92%)] text-[hsl(270,60%,35%)] border-0 text-[12px]">
                            {api.category}
                          </Badge>
                          <Badge className={`${cfg.bg} ${cfg.text} border-0 text-[12px]`}>{api.status}</Badge>
                        </div>
                        <p className="text-base font-semibold text-foreground mt-1">{api.name}</p>
                        {api.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{api.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Giá</p>
                        <p className="text-base font-bold text-success">{formatCurrency(api.price)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Loại phân tích</p>
                        <p className="text-base font-bold">{api.analysisType || "—"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Thời gian XL</p>
                        <p className="text-base font-bold">{api.processingTime || "—"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Ngày tạo</p>
                        <p className="text-base font-bold">{api.createdAt}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1 border-t bg-muted/30 px-3 py-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(api)} title="Xem chi tiết">
                      <Eye className="w-4 h-4" />
                    </Button>
                    {canEdit(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(api)} title="Chỉnh sửa">
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    {canSubmit(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSubmit(api.id)} title="Gửi duyệt">
                        <Send className="w-4 h-4" />
                      </Button>
                    )}
                    {canRecall(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecallSubmit(api.id)} title="Thu hồi gửi duyệt">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    )}
                    {api.status === "Chờ duyệt" && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(210,80%,40%)]" onClick={() => setReviewDialog({ open: true, id: api.id, action: "receive", reason: "" })} title="Tiếp nhận">
                          <Inbox className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(0,84%,45%)]" onClick={() => setReviewDialog({ open: true, id: api.id, action: "refuse", reason: "" })} title="Từ chối tiếp nhận">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {api.status === "Đã tiếp nhận" && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openCheckConditions(api)} title="Kiểm tra điều kiện">
                          <ShieldCheck className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(152,60%,35%)]" onClick={() => setReviewDialog({ open: true, id: api.id, action: "approve", reason: "" })} title="Duyệt">
                          <ThumbsUp className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(0,84%,45%)]" onClick={() => setReviewDialog({ open: true, id: api.id, action: "reject", reason: "" })} title="Từ chối duyệt">
                          <Ban className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {canRecallApproved(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecall(api.id)} title="Thu hồi đăng ký">
                        <RotateCcw className="w-4 h-4 text-[hsl(45,93%,40%)]" />
                      </Button>
                    )}
                    {canEdit(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecall(api.id)} title="Thu hồi">
                        <RotateCcw className="w-4 h-4 text-[hsl(45,93%,40%)]" />
                      </Button>
                    )}
                    {canDelete(api.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteDialog({ open: true, id: api.id, name: api.name })} title="Xóa">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog - 6 Tabs */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formMode === "create" ? "Đăng ký dịch vụ phân tích dữ liệu mới" : "Cập nhật đăng ký dịch vụ phân tích dữ liệu"}</DialogTitle>
          </DialogHeader>
          <Tabs value={formTab} onValueChange={setFormTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="general" className="text-xs">Thông tin chung</TabsTrigger>
              <TabsTrigger value="structure" className="text-xs">Cấu trúc DL</TabsTrigger>
              <TabsTrigger value="payment" className="text-xs">Thanh toán</TabsTrigger>
              <TabsTrigger value="pricing" className="text-xs">Giá bán</TabsTrigger>
              <TabsTrigger value="refund" className="text-xs">Hoàn tiền</TabsTrigger>
              <TabsTrigger value="storage" className="text-xs">Kho lưu trữ</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Mã dịch vụ <span className="text-destructive">*</span></Label>
                  <Input value={formData.code} onChange={e => setFormData(p => ({ ...p, code: e.target.value }))} placeholder="VD: API-005" disabled={formMode === "edit"} />
                </div>
                <div>
                  <Label className="text-sm">Danh mục</Label>
                  <Select value={formData.category} onValueChange={v => setFormData(p => ({ ...p, category: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
                    <SelectContent>
                      {["Tài chính", "Doanh nghiệp", "Bất động sản", "Y tế", "Giáo dục", "AI/ML", "Công nghệ"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-sm">Tên dịch vụ <span className="text-destructive">*</span></Label>
                <Input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="Nhập tên dịch vụ phân tích dữ liệu" />
              </div>
              <div>
                <Label className="text-sm">Mô tả</Label>
                <Textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} placeholder="Mô tả chi tiết về dịch vụ phân tích dữ liệu" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Loại phân tích <span className="text-destructive">*</span></Label>
                  <Select value={formData.analysisType} onValueChange={v => setFormData(p => ({ ...p, analysisType: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn loại phân tích" /></SelectTrigger>
                    <SelectContent>
                      {["Phân tích dự đoán", "Phân tích mô tả", "Phân tích chẩn đoán", "Phân tích quy chuẩn", "Phân tích định lượng"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Phương pháp</Label>
                  <Select value={formData.methodology} onValueChange={v => setFormData(p => ({ ...p, methodology: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn phương pháp" /></SelectTrigger>
                    <SelectContent>
                      {["Machine Learning", "Statistical", "Deep Learning", "NLP", "Time Series", "Clustering"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm">Thuật toán</Label>
                  <Input value={formData.algorithm} onChange={e => setFormData(p => ({ ...p, algorithm: e.target.value }))} placeholder="VD: ARIMA, LSTM, K-means" />
                </div>
                <div>
                  <Label className="text-sm">Định dạng đầu vào</Label>
                  <Select value={formData.inputFormat} onValueChange={v => setFormData(p => ({ ...p, inputFormat: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                    <SelectContent>
                      {["CSV", "Excel", "JSON", "TXT", "XML", "Parquet"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Số lượng tối đa</Label>
                  <Input value={formData.maxRecords} onChange={e => setFormData(p => ({ ...p, maxRecords: e.target.value }))} placeholder="VD: 100,000 bản ghi" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Thời gian xử lý (ước tính)</Label>
                  <Input value={formData.processingTime} onChange={e => setFormData(p => ({ ...p, processingTime: e.target.value }))} placeholder="VD: 2-4 giờ" />
                </div>
                <div>
                  <Label className="text-sm">Định dạng đầu ra</Label>
                  <Select value={formData.outputFormat} onValueChange={v => setFormData(p => ({ ...p, outputFormat: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                    <SelectContent>
                      {["Báo cáo PDF", "Dashboard", "Dataset", "JSON", "Excel", "API Response"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-sm">Mô tả đầu ra</Label>
                <Textarea value={formData.outputDescription} onChange={e => setFormData(p => ({ ...p, outputDescription: e.target.value }))} placeholder="Mô tả chi tiết về kết quả đầu ra của phân tích" rows={2} />
              </div>
              <div>
                <Label className="text-sm mb-2 block">Dữ liệu mẫu (response)</Label>
                <div className="border rounded-lg p-3 space-y-2">
                  {formData.sampleFiles.map(f => (
                    <div key={f.id} className="flex items-center justify-between py-1.5 px-2 bg-muted rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{f.name}</span>
                        <span className="text-xs text-muted-foreground">({f.size})</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeSampleFile(f.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addSampleFile} className="gap-1">
                    <Upload className="w-3.5 h-3.5" /> Tải lên dữ liệu mẫu
                  </Button>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleDuplicateCheck} className="gap-1">
                <Copy className="w-3.5 h-3.5" /> Kiểm tra trùng đăng ký
              </Button>
            </TabsContent>

            <TabsContent value="structure" className="space-y-4 mt-4">
              <Tabs defaultValue="input" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="input">Trường đầu vào</TabsTrigger>
                  <TabsTrigger value="output">Trường đầu ra</TabsTrigger>
                </TabsList>
                <TabsContent value="input" className="space-y-3 mt-3">
                  <div className="border rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-sm">Thêm trường dữ liệu đầu vào</h4>
                    <div className="grid grid-cols-4 gap-2">
                      <Input placeholder="Tên trường" value={fieldForm.name} onChange={e => setFieldForm(p => ({ ...p, name: e.target.value }))} />
                      <Select value={fieldForm.type} onValueChange={v => setFieldForm(p => ({ ...p, type: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["VARCHAR(255)", "VARCHAR(50)", "VARCHAR(10)", "TEXT", "INT", "BIGINT", "DECIMAL(18,2)", "DATE", "DATETIME", "BOOLEAN", "JSON"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input placeholder="Mô tả" value={fieldForm.description} onChange={e => setFieldForm(p => ({ ...p, description: e.target.value }))} />
                      <div className="flex items-center gap-2">
                        <Checkbox checked={fieldForm.required} onCheckedChange={c => setFieldForm(p => ({ ...p, required: !!c }))} />
                        <span className="text-xs">Bắt buộc</span>
                        <Button size="sm" onClick={addInputField} className="ml-auto"><Plus className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  </div>
                  {formData.inputFields.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tên trường</TableHead><TableHead>Kiểu</TableHead>
                          <TableHead>Mô tả</TableHead><TableHead>Bắt buộc</TableHead><TableHead className="w-12"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {formData.inputFields.map(f => (
                          <TableRow key={f.id}>
                            <TableCell className="font-mono text-sm">{f.name}</TableCell>
                            <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                            <TableCell className="text-sm">{f.description}</TableCell>
                            <TableCell>{f.required ? <Badge className="bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0">Có</Badge> : "Không"}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeInputField(f.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : <p className="text-sm text-muted-foreground text-center py-6">Chưa có trường đầu vào nào</p>}
                </TabsContent>
                <TabsContent value="output" className="space-y-3 mt-3">
                  <div className="border rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-sm">Thêm trường dữ liệu đầu ra</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <Input placeholder="Tên trường" value={outputFieldForm.name} onChange={e => setOutputFieldForm(p => ({ ...p, name: e.target.value }))} />
                      <Select value={outputFieldForm.type} onValueChange={v => setOutputFieldForm(p => ({ ...p, type: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["VARCHAR(255)", "VARCHAR(50)", "VARCHAR(10)", "TEXT", "INT", "BIGINT", "DECIMAL(18,2)", "DATE", "DATETIME", "BOOLEAN", "JSON"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <div className="flex items-center gap-2">
                        <Input placeholder="Mô tả" value={outputFieldForm.description} onChange={e => setOutputFieldForm(p => ({ ...p, description: e.target.value }))} />
                        <Button size="sm" onClick={addOutputField} className="ml-auto"><Plus className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                  </div>
                  {formData.outputFields.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tên trường</TableHead><TableHead>Kiểu</TableHead><TableHead>Mô tả</TableHead><TableHead className="w-12"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {formData.outputFields.map(f => (
                          <TableRow key={f.id}>
                            <TableCell className="font-mono text-sm">{f.name}</TableCell>
                            <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                            <TableCell className="text-sm">{f.description}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeOutputField(f.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : <p className="text-sm text-muted-foreground text-center py-6">Chưa có trường đầu ra nào</p>}
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="payment" className="space-y-4 mt-4">
              <div>
                <Label className="text-sm">Phương thức thanh toán</Label>
                <Select value={formData.paymentMethod} onValueChange={v => setFormData(p => ({ ...p, paymentMethod: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Chuyển khoản", "Ví điện tử", "Thẻ tín dụng", "Trả trước"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Ngân hàng</Label>
                  <Input value={formData.bankName} onChange={e => setFormData(p => ({ ...p, bankName: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-sm">Số tài khoản</Label>
                  <Input value={formData.bankAccount} onChange={e => setFormData(p => ({ ...p, bankAccount: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label className="text-sm">Chủ tài khoản</Label>
                <Input value={formData.accountHolder} onChange={e => setFormData(p => ({ ...p, accountHolder: e.target.value }))} />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4 mt-4">
              <div>
                <Label className="text-sm">Loại giá</Label>
                <Select value={formData.priceType} onValueChange={v => setFormData(p => ({ ...p, priceType: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Cố định", "Theo lượt gọi", "Theo gói (subscription)", "Thỏa thuận"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm">Giá bán (₫)</Label>
                  <Input type="number" value={formData.price || ""} onChange={e => setFormData(p => ({ ...p, price: Number(e.target.value) }))} placeholder="0" />
                </div>
                <div>
                  <Label className="text-sm">Giá dùng thử (₫)</Label>
                  <Input type="number" value={formData.trialPrice || ""} onChange={e => setFormData(p => ({ ...p, trialPrice: Number(e.target.value) }))} placeholder="0" />
                </div>
                <div>
                  <Label className="text-sm">Số ngày dùng thử</Label>
                  <Input type="number" value={formData.trialDays || ""} onChange={e => setFormData(p => ({ ...p, trialDays: Number(e.target.value) }))} placeholder="0" />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="refund" className="space-y-4 mt-4">
              <div>
                <Label className="text-sm">Chính sách hoàn tiền</Label>
                <Select value={formData.refundPolicy} onValueChange={v => setFormData(p => ({ ...p, refundPolicy: v }))}>
                  <SelectTrigger><SelectValue placeholder="Chọn chính sách" /></SelectTrigger>
                  <SelectContent>
                    {["Hoàn tiền trong 7 ngày", "Hoàn tiền trong 15 ngày", "Hoàn tiền trong 30 ngày", "Không hoàn tiền"].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm">Số ngày hoàn tiền</Label>
                <Input type="number" value={formData.refundDays || ""} onChange={e => setFormData(p => ({ ...p, refundDays: Number(e.target.value) }))} placeholder="0" />
              </div>
              <div>
                <Label className="text-sm">Điều kiện hoàn tiền</Label>
                <Textarea value={formData.refundConditions} onChange={e => setFormData(p => ({ ...p, refundConditions: e.target.value }))} rows={4} />
              </div>
            </TabsContent>

            <TabsContent value="storage" className="space-y-4 mt-4">
              <div className="flex items-center gap-3">
                <Checkbox checked={formData.storageNeeded} onCheckedChange={c => setFormData(p => ({ ...p, storageNeeded: !!c }))} />
                <Label className="text-sm">Cần đăng ký kho lưu trữ (cache/log)</Label>
              </div>
              {formData.storageNeeded && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Loại kho</Label>
                    <Select value={formData.storageType} onValueChange={v => setFormData(p => ({ ...p, storageType: v }))}>
                      <SelectTrigger><SelectValue placeholder="Chọn loại kho" /></SelectTrigger>
                      <SelectContent>
                        {["Cloud Storage", "On-premise", "Hybrid", "Cache (Redis)"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Dung lượng</Label>
                    <Input value={formData.storageCapacity} onChange={e => setFormData(p => ({ ...p, storageCapacity: e.target.value }))} placeholder="VD: 50 GB" />
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>Hủy</Button>
            <Button variant="secondary" onClick={() => handleSave(true)}>Lưu nháp</Button>
            <Button onClick={() => handleSave(false)}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết đăng ký dịch vụ phân tích dữ liệu</DialogTitle>
          </DialogHeader>
          {detailApi && (
            <Tabs value={detailTab} onValueChange={setDetailTab}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="general" className="text-xs">Thông tin chung</TabsTrigger>
                <TabsTrigger value="structure" className="text-xs">Cấu trúc DL</TabsTrigger>
                <TabsTrigger value="payment" className="text-xs">Thanh toán</TabsTrigger>
                <TabsTrigger value="pricing" className="text-xs">Giá bán</TabsTrigger>
                <TabsTrigger value="refund" className="text-xs">Hoàn tiền</TabsTrigger>
                <TabsTrigger value="storage" className="text-xs">Kho lưu trữ</TabsTrigger>
              </TabsList>
              <TabsContent value="general" className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Mã dịch vụ", detailApi.code], ["Tên dịch vụ", detailApi.name], ["Danh mục", detailApi.category],
                    ["Loại phân tích", detailApi.analysisType], ["Phương pháp", detailApi.methodology],
                    ["Thuật toán", detailApi.algorithm], ["Định dạng đầu vào", detailApi.inputFormat],
                    ["Số lượng tối đa", detailApi.maxRecords], ["Thời gian xử lý", detailApi.processingTime],
                    ["Định dạng đầu ra", detailApi.outputFormat], ["Ngày tạo", detailApi.createdAt],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium break-all">{val || "—"}</p>
                    </div>
                  ))}
                  <div>
                    <p className="text-xs text-muted-foreground">Trạng thái</p>
                    <Badge className={`${statusConfig[detailApi.status].bg} ${statusConfig[detailApi.status].text} border-0`}>{detailApi.status}</Badge>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Mô tả</p>
                  <p className="text-sm">{detailApi.description || "—"}</p>
                </div>
                {detailApi.sampleFiles.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Dữ liệu mẫu</p>
                    {detailApi.sampleFiles.map(f => (
                      <div key={f.id} className="flex items-center gap-2 py-1">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{f.name}</span>
                        <span className="text-xs text-muted-foreground">({f.size}) - {f.uploadedAt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
              <TabsContent value="structure" className="mt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Trường đầu vào</h4>
                    {detailApi.inputFields.length > 0 ? (
                      <Table>
                        <TableHeader><TableRow><TableHead>Tên trường</TableHead><TableHead>Kiểu</TableHead><TableHead>Mô tả</TableHead><TableHead>Bắt buộc</TableHead></TableRow></TableHeader>
                        <TableBody>
                          {detailApi.inputFields.map(f => (
                            <TableRow key={f.id}>
                              <TableCell className="font-mono text-sm">{f.name}</TableCell>
                              <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                              <TableCell className="text-sm">{f.description}</TableCell>
                              <TableCell>{f.required ? "Có" : "Không"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : <p className="text-sm text-muted-foreground text-center py-4">Chưa đăng ký trường đầu vào</p>}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Trường đầu ra</h4>
                    {detailApi.outputFields.length > 0 ? (
                      <Table>
                        <TableHeader><TableRow><TableHead>Tên trường</TableHead><TableHead>Kiểu</TableHead><TableHead>Mô tả</TableHead></TableRow></TableHeader>
                        <TableBody>
                          {detailApi.outputFields.map(f => (
                            <TableRow key={f.id}>
                              <TableCell className="font-mono text-sm">{f.name}</TableCell>
                              <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                              <TableCell className="text-sm">{f.description}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : <p className="text-sm text-muted-foreground text-center py-4">Chưa đăng ký trường đầu ra</p>}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="payment" className="mt-4 space-y-2">
                {[
                  ["Phương thức", detailApi.paymentMethod], ["Ngân hàng", detailApi.bankName],
                  ["Số tài khoản", detailApi.bankAccount], ["Chủ tài khoản", detailApi.accountHolder],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm font-medium">{v || "—"}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="pricing" className="mt-4 space-y-2">
                {[
                  ["Loại giá", detailApi.priceType], ["Giá bán", formatCurrency(detailApi.price)],
                  ["Giá dùng thử", detailApi.trialPrice ? formatCurrency(detailApi.trialPrice) : "—"],
                  ["Số ngày dùng thử", detailApi.trialDays ? `${detailApi.trialDays} ngày` : "—"],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm font-medium">{v}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="refund" className="mt-4 space-y-2">
                {[
                  ["Chính sách", detailApi.refundPolicy || "—"], ["Số ngày hoàn tiền", detailApi.refundDays ? `${detailApi.refundDays} ngày` : "—"],
                  ["Điều kiện", detailApi.refundConditions || "—"],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm">{v}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="storage" className="mt-4 space-y-2">
                <div><p className="text-xs text-muted-foreground">Cần kho lưu trữ</p><p className="text-sm font-medium">{detailApi.storageNeeded ? "Có" : "Không"}</p></div>
                {detailApi.storageNeeded && (
                  <>
                    <div><p className="text-xs text-muted-foreground">Loại kho</p><p className="text-sm font-medium">{detailApi.storageType || "—"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Dung lượng</p><p className="text-sm font-medium">{detailApi.storageCapacity || "—"}</p></div>
                  </>
                )}
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialog.open} onOpenChange={o => setDeleteDialog(p => ({ ...p, open: o }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa đăng ký</AlertDialogTitle>
            <AlertDialogDescription>Bạn có chắc chắn muốn xóa đăng ký "{deleteDialog.name}"? Hành động này không thể hoàn tác.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Xóa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={reviewDialog.open} onOpenChange={o => setReviewDialog(p => ({ ...p, open: o }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {reviewDialog.action === "receive" && "Tiếp nhận đăng ký"}
              {reviewDialog.action === "refuse" && "Từ chối tiếp nhận"}
              {reviewDialog.action === "approve" && "Duyệt đăng ký"}
              {reviewDialog.action === "reject" && "Từ chối duyệt"}
            </DialogTitle>
          </DialogHeader>
          {(reviewDialog.action === "refuse" || reviewDialog.action === "reject") && (
            <div>
              <Label className="text-sm">Lý do</Label>
              <Textarea value={reviewDialog.reason} onChange={e => setReviewDialog(p => ({ ...p, reason: e.target.value }))} placeholder="Nhập lý do..." rows={3} />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(p => ({ ...p, open: false }))}>Hủy</Button>
            <Button onClick={handleReviewAction} className={reviewDialog.action === "refuse" || reviewDialog.action === "reject" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}>
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={checkOpen} onOpenChange={setCheckOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Kiểm tra điều kiện đăng ký</DialogTitle></DialogHeader>
          {checkApi && (
            <div className="space-y-3">
              {[
                { label: "Thông tin chung", ok: !!(checkApi.name && checkApi.code && checkApi.category && checkApi.analysisType) },
                { label: "Cấu trúc đầu vào", ok: checkApi.inputFields.length > 0 },
                { label: "Cấu trúc đầu ra", ok: checkApi.outputFields.length > 0 },
                { label: "Thông tin thanh toán", ok: !!(checkApi.paymentMethod && checkApi.bankAccount) },
                { label: "Giá bán", ok: checkApi.price > 0 },
                { label: "Chính sách hoàn tiền", ok: !!checkApi.refundPolicy },
                { label: "Dữ liệu mẫu", ok: checkApi.sampleFiles.length > 0 },
              ].map(c => (
                <div key={c.label} className="flex items-center gap-3 py-1.5">
                  {c.ok ? <CheckCircle2 className="w-5 h-5 text-[hsl(152,60%,35%)]" /> : <AlertTriangle className="w-5 h-5 text-[hsl(45,93%,40%)]" />}
                  <span className="text-sm">{c.label}</span>
                  <Badge className={`ml-auto border-0 ${c.ok ? "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)]" : "bg-[hsl(45,93%,90%)] text-[hsl(45,93%,30%)]"}`}>
                    {c.ok ? "Đạt" : "Chưa đạt"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setCheckOpen(false)}>Đóng</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dupCheckOpen} onOpenChange={setDupCheckOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Kết quả kiểm tra trùng</DialogTitle></DialogHeader>
          {dupResult.found ? (
            <div className="space-y-2">
              <p className="text-sm text-destructive flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Phát hiện đăng ký tương tự:</p>
              {dupResult.matches.map(m => (
                <div key={m.id} className="p-2 border rounded text-sm">
                  <p className="font-medium">{m.code} - {m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.category} • {m.status}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[hsl(152,60%,35%)] flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Không phát hiện đăng ký trùng lặp</p>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDupCheckOpen(false)}>Đóng</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerApiServices;
