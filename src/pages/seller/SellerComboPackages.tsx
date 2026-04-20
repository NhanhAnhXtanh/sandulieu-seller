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
  XCircle, ShieldCheck, Upload, FileText, AlertTriangle, Copy, Inbox, Ban, ThumbsUp
} from "lucide-react";
import { toast } from "sonner";

type PackageStatus = "Nháp" | "Chờ duyệt" | "Đã tiếp nhận" | "Từ chối tiếp nhận" | "Đã duyệt" | "Từ chối duyệt" | "Thu hồi";

interface DataField {
  id: string;
  name: string;
  type: string;
  description: string;
  required: boolean;
}

interface SampleFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

interface DataPackage {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  dataSource: string;
  updateFrequency: string;
  recordCount: string;
  status: PackageStatus;
  createdAt: string;
  // Data structure
  dataFields: DataField[];
  // Payment
  paymentMethod: string;
  bankName: string;
  bankAccount: string;
  accountHolder: string;
  // Pricing
  priceType: string;
  price: number;
  trialPrice: number;
  trialDays: number;
  // Refund policy
  refundPolicy: string;
  refundDays: number;
  refundConditions: string;
  // Storage
  storageNeeded: boolean;
  storageType: string;
  storageCapacity: string;
  // Sample data
  sampleFiles: SampleFile[];
}

const statusConfig: Record<PackageStatus, { bg: string; text: string }> = {
  "Nháp": { bg: "bg-muted", text: "text-muted-foreground" },
  "Chờ duyệt": { bg: "bg-[hsl(45,93%,90%)]", text: "text-[hsl(45,93%,30%)]" },
  "Đã tiếp nhận": { bg: "bg-[hsl(210,80%,92%)]", text: "text-[hsl(210,80%,35%)]" },
  "Từ chối tiếp nhận": { bg: "bg-[hsl(0,84%,93%)]", text: "text-[hsl(0,84%,40%)]" },
  "Đã duyệt": { bg: "bg-[hsl(152,60%,90%)]", text: "text-[hsl(152,60%,25%)]" },
  "Từ chối duyệt": { bg: "bg-[hsl(0,84%,93%)]", text: "text-[hsl(0,84%,40%)]" },
  "Thu hồi": { bg: "bg-[hsl(210,20%,92%)]", text: "text-[hsl(210,20%,35%)]" },
};

const formatCurrency = (n: number) => n.toLocaleString("vi-VN") + " ₫";

const initialPackages: DataPackage[] = [
  {
    id: "1", code: "GDL-001", name: "Gói dữ liệu tài chính doanh nghiệp", description: "Bao gồm báo cáo tài chính, chỉ số tài chính của các doanh nghiệp niêm yết.",
    category: "Tài chính", dataSource: "Sở GDCK TP.HCM", updateFrequency: "Hàng quý", recordCount: "15.000",
    status: "Đã duyệt", createdAt: "15/01/2026",
    dataFields: [
      { id: "f1", name: "ma_ck", type: "VARCHAR(10)", description: "Mã chứng khoán", required: true },
      { id: "f2", name: "doanh_thu", type: "DECIMAL(18,2)", description: "Doanh thu thuần", required: true },
      { id: "f3", name: "loi_nhuan", type: "DECIMAL(18,2)", description: "Lợi nhuận sau thuế", required: true },
    ],
    paymentMethod: "Chuyển khoản", bankName: "Vietcombank", bankAccount: "0123456789", accountHolder: "Công ty TNHH ABC",
    priceType: "Cố định", price: 48000000, trialPrice: 5000000, trialDays: 7,
    refundPolicy: "Hoàn tiền trong 30 ngày", refundDays: 30, refundConditions: "Dữ liệu không đúng mô tả, lỗi kỹ thuật không khắc phục được.",
    storageNeeded: true, storageType: "Cloud Storage", storageCapacity: "50 GB",
    sampleFiles: [{ id: "s1", name: "sample_taichinh_q1_2026.csv", size: "2.5 MB", uploadedAt: "15/01/2026" }],
  },
  {
    id: "2", code: "GDL-002", name: "Gói dữ liệu thị trường bất động sản", description: "Dữ liệu giá bất động sản, giao dịch tại các thành phố lớn.",
    category: "Bất động sản", dataSource: "Sở Xây dựng", updateFrequency: "Hàng tháng", recordCount: "50.000",
    status: "Chờ duyệt", createdAt: "20/02/2026",
    dataFields: [
      { id: "f4", name: "dia_chi", type: "TEXT", description: "Địa chỉ BĐS", required: true },
      { id: "f5", name: "gia_ban", type: "DECIMAL(18,2)", description: "Giá bán", required: true },
    ],
    paymentMethod: "Chuyển khoản", bankName: "Techcombank", bankAccount: "9876543210", accountHolder: "Công ty CP XYZ",
    priceType: "Theo lượt dùng", price: 25000000, trialPrice: 3000000, trialDays: 14,
    refundPolicy: "Không hoàn tiền", refundDays: 0, refundConditions: "",
    storageNeeded: false, storageType: "", storageCapacity: "",
    sampleFiles: [],
  },
  {
    id: "3", code: "GDL-003", name: "Gói dữ liệu nhân sự - lao động", description: "Thống kê lao động, mức lương theo ngành nghề và khu vực.",
    category: "Nhân sự", dataSource: "Bộ LĐ-TB&XH", updateFrequency: "Hàng năm", recordCount: "200.000",
    status: "Nháp", createdAt: "01/03/2026",
    dataFields: [], paymentMethod: "", bankName: "", bankAccount: "", accountHolder: "",
    priceType: "Cố định", price: 15000000, trialPrice: 0, trialDays: 0,
    refundPolicy: "", refundDays: 0, refundConditions: "",
    storageNeeded: false, storageType: "", storageCapacity: "",
    sampleFiles: [],
  },
  {
    id: "4", code: "GDL-004", name: "Gói dữ liệu y tế công cộng", description: "Thống kê dịch tễ, cơ sở y tế, nguồn lực y tế theo địa phương.",
    category: "Y tế", dataSource: "Bộ Y tế", updateFrequency: "Hàng quý", recordCount: "80.000",
    status: "Thu hồi", createdAt: "10/03/2026",
    dataFields: [
      { id: "f6", name: "tinh_thanh", type: "VARCHAR(50)", description: "Tỉnh/Thành phố", required: true },
    ],
    paymentMethod: "Chuyển khoản", bankName: "BIDV", bankAccount: "1122334455", accountHolder: "Viện NC Y tế",
    priceType: "Cố định", price: 35000000, trialPrice: 4000000, trialDays: 7,
    refundPolicy: "Hoàn tiền trong 15 ngày", refundDays: 15, refundConditions: "Lỗi dữ liệu nghiêm trọng.",
    storageNeeded: true, storageType: "On-premise", storageCapacity: "100 GB",
    sampleFiles: [{ id: "s2", name: "sample_yte_2026.xlsx", size: "5.1 MB", uploadedAt: "10/03/2026" }],
  },
];

const emptyForm = (): Omit<DataPackage, 'id' | 'status' | 'createdAt'> => ({
  code: "", name: "", description: "", category: "", dataSource: "", updateFrequency: "Hàng tháng", recordCount: "",
  dataFields: [], paymentMethod: "Chuyển khoản", bankName: "", bankAccount: "", accountHolder: "",
  priceType: "Cố định", price: 0, trialPrice: 0, trialDays: 0,
  refundPolicy: "", refundDays: 0, refundConditions: "",
  storageNeeded: false, storageType: "", storageCapacity: "",
  sampleFiles: [],
});

const SellerComboPackages = () => {
  const [packages, setPackages] = useState<DataPackage[]>(initialPackages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Form dialog
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formTab, setFormTab] = useState("general");
  const [formData, setFormData] = useState(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);

  // Detail dialog
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState("general");
  const [detailPkg, setDetailPkg] = useState<DataPackage | null>(null);

  // Delete dialog
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string; name: string }>({ open: false, id: "", name: "" });

  // Review dialog
  const [reviewDialog, setReviewDialog] = useState<{ open: boolean; id: string; action: string; reason: string }>({ open: false, id: "", action: "", reason: "" });

  // Check conditions dialog
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkPkg, setCheckPkg] = useState<DataPackage | null>(null);

  // Duplicate check dialog
  const [dupCheckOpen, setDupCheckOpen] = useState(false);
  const [dupResult, setDupResult] = useState<{ found: boolean; matches: DataPackage[] }>({ found: false, matches: [] });

  // New data field form
  const [fieldForm, setFieldForm] = useState({ name: "", type: "VARCHAR(255)", description: "", required: false });

  const filteredPackages = useMemo(() => {
    let result = packages;
    if (statusFilter !== "all") result = result.filter(p => p.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [packages, search, statusFilter]);

  const openCreate = () => {
    setFormData(emptyForm());
    setEditingId(null);
    setFormMode("create");
    setFormTab("general");
    setFormOpen(true);
  };

  const openEdit = (pkg: DataPackage) => {
    setFormData({
      code: pkg.code, name: pkg.name, description: pkg.description, category: pkg.category,
      dataSource: pkg.dataSource, updateFrequency: pkg.updateFrequency, recordCount: pkg.recordCount,
      dataFields: [...pkg.dataFields], paymentMethod: pkg.paymentMethod, bankName: pkg.bankName,
      bankAccount: pkg.bankAccount, accountHolder: pkg.accountHolder,
      priceType: pkg.priceType, price: pkg.price, trialPrice: pkg.trialPrice, trialDays: pkg.trialDays,
      refundPolicy: pkg.refundPolicy, refundDays: pkg.refundDays, refundConditions: pkg.refundConditions,
      storageNeeded: pkg.storageNeeded, storageType: pkg.storageType, storageCapacity: pkg.storageCapacity,
      sampleFiles: [...pkg.sampleFiles],
    });
    setEditingId(pkg.id);
    setFormMode("edit");
    setFormTab("general");
    setFormOpen(true);
  };

  const openDetail = (pkg: DataPackage) => {
    setDetailPkg(pkg);
    setDetailTab("general");
    setDetailOpen(true);
  };

  const handleSave = (asDraft: boolean) => {
    if (!formData.code.trim() || !formData.name.trim()) {
      toast.error("Vui lòng nhập mã gói và tên gói dữ liệu");
      return;
    }
    const codeExists = packages.some(p => p.code === formData.code && p.id !== editingId);
    if (codeExists) { toast.error("Mã gói đã tồn tại"); return; }

    if (formMode === "create") {
      const newPkg: DataPackage = {
        ...formData, id: Date.now().toString(),
        status: asDraft ? "Nháp" : "Chờ duyệt",
        createdAt: new Date().toLocaleDateString("vi-VN"),
      };
      setPackages(prev => [...prev, newPkg]);
      toast.success(asDraft ? "Đã lưu nháp gói dữ liệu" : "Đã gửi đăng ký gói dữ liệu");
    } else {
      setPackages(prev => prev.map(p => {
        if (p.id !== editingId) return p;
        return { ...p, ...formData, status: asDraft ? "Nháp" : "Chờ duyệt" };
      }));
      toast.success(asDraft ? "Đã cập nhật và lưu nháp" : "Đã cập nhật và gửi duyệt");
    }
    setFormOpen(false);
  };

  const handleRecall = (id: string) => {
    setPackages(prev => prev.map(p => p.id === id ? { ...p, status: "Thu hồi" as PackageStatus } : p));
    toast.success("Đã thu hồi đăng ký gói dữ liệu");
  };

  const handleDelete = () => {
    setPackages(prev => prev.filter(p => p.id !== deleteDialog.id));
    setDeleteDialog({ open: false, id: "", name: "" });
    toast.success("Đã xóa đăng ký gói dữ liệu");
  };

  const handleSubmit = (id: string) => {
    setPackages(prev => prev.map(p => p.id === id ? { ...p, status: "Chờ duyệt" as PackageStatus } : p));
    toast.success("Đã gửi duyệt đăng ký gói dữ liệu");
  };

  const handleRecallSubmit = (id: string) => {
    setPackages(prev => prev.map(p => p.id === id ? { ...p, status: "Nháp" as PackageStatus } : p));
    toast.success("Đã thu hồi gửi duyệt");
  };

  const handleReviewAction = () => {
    const { id, action } = reviewDialog;
    const statusMap: Record<string, PackageStatus> = {
      "receive": "Đã tiếp nhận",
      "refuse": "Từ chối tiếp nhận",
      "approve": "Đã duyệt",
      "reject": "Từ chối duyệt",
    };
    setPackages(prev => prev.map(p => p.id === id ? { ...p, status: statusMap[action] } : p));
    toast.success(`Đã ${action === "receive" ? "tiếp nhận" : action === "refuse" ? "từ chối tiếp nhận" : action === "approve" ? "duyệt" : "từ chối duyệt"} đăng ký`);
    setReviewDialog({ open: false, id: "", action: "", reason: "" });
  };

  const openCheckConditions = (pkg: DataPackage) => {
    setCheckPkg(pkg);
    setCheckOpen(true);
  };

  const handleDuplicateCheck = () => {
    const matches = packages.filter(p =>
      p.id !== editingId && p.code !== formData.code &&
      (p.name.toLowerCase() === formData.name.toLowerCase() || p.category === formData.category && p.dataSource === formData.dataSource)
    );
    setDupResult({ found: matches.length > 0, matches });
    setDupCheckOpen(true);
  };

  const addDataField = () => {
    if (!fieldForm.name.trim()) { toast.error("Nhập tên trường"); return; }
    const newField: DataField = { id: Date.now().toString(), ...fieldForm };
    setFormData(prev => ({ ...prev, dataFields: [...prev.dataFields, newField] }));
    setFieldForm({ name: "", type: "VARCHAR(255)", description: "", required: false });
    toast.success("Đã thêm trường dữ liệu");
  };

  const removeDataField = (fid: string) => {
    setFormData(prev => ({ ...prev, dataFields: prev.dataFields.filter(f => f.id !== fid) }));
  };

  const addSampleFile = () => {
    const newFile: SampleFile = {
      id: Date.now().toString(),
      name: `sample_data_${Date.now()}.csv`,
      size: `${(Math.random() * 10 + 1).toFixed(1)} MB`,
      uploadedAt: new Date().toLocaleDateString("vi-VN"),
    };
    setFormData(prev => ({ ...prev, sampleFiles: [...prev.sampleFiles, newFile] }));
    toast.success("Đã tải lên dữ liệu mẫu");
  };

  const removeSampleFile = (fid: string) => {
    setFormData(prev => ({ ...prev, sampleFiles: prev.sampleFiles.filter(f => f.id !== fid) }));
    toast.success("Đã xóa dữ liệu mẫu");
  };

  const canEdit = (s: PackageStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";
  const canDelete = (s: PackageStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";
  const canRecall = (s: PackageStatus) => s === "Chờ duyệt";
  const canRecallApproved = (s: PackageStatus) => s === "Đã duyệt";
  const canSubmit = (s: PackageStatus) => s === "Nháp" || s === "Thu hồi" || s === "Từ chối duyệt" || s === "Từ chối tiếp nhận";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Đăng ký dữ liệu bán - Gói dữ liệu</h2>
          <p className="text-sm text-muted-foreground">Quản lý đăng ký dữ liệu bán dưới hình thức gói dữ liệu</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> Đăng ký mới
        </Button>
      </div>

      {/* Search + Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm theo tên gói, mã gói, danh mục..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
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
      {filteredPackages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Không tìm thấy đăng ký gói dữ liệu nào
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredPackages.map((pkg) => {
            const cfg = statusConfig[pkg.status];
            return (
              <Card key={pkg.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-muted-foreground">{pkg.code}</span>
                          <Badge className="bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0 text-[12px]">
                            {pkg.category}
                          </Badge>
                          <Badge className={`${cfg.bg} ${cfg.text} border-0 text-[12px]`}>{pkg.status}</Badge>
                        </div>
                        <p className="text-base font-semibold text-foreground mt-1">{pkg.name}</p>
                        {pkg.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{pkg.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Giá bán</p>
                        <p className="text-base font-bold text-success">{formatCurrency(pkg.price)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Bản ghi</p>
                        <p className="text-base font-bold">{pkg.recordCount || "—"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Ngày tạo</p>
                        <p className="text-base font-bold">{pkg.createdAt}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1 border-t bg-muted/30 px-3 py-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(pkg)} title="Xem chi tiết">
                      <Eye className="w-4 h-4" />
                    </Button>
                    {canEdit(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(pkg)} title="Chỉnh sửa">
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    {canSubmit(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSubmit(pkg.id)} title="Gửi duyệt">
                        <Send className="w-4 h-4" />
                      </Button>
                    )}
                    {canRecall(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecallSubmit(pkg.id)} title="Thu hồi gửi duyệt">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    )}
                    {pkg.status === "Chờ duyệt" && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(210,80%,40%)]" onClick={() => setReviewDialog({ open: true, id: pkg.id, action: "receive", reason: "" })} title="Tiếp nhận">
                          <Inbox className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(0,84%,45%)]" onClick={() => setReviewDialog({ open: true, id: pkg.id, action: "refuse", reason: "" })} title="Từ chối tiếp nhận">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {pkg.status === "Đã tiếp nhận" && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openCheckConditions(pkg)} title="Kiểm tra điều kiện">
                          <ShieldCheck className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(152,60%,35%)]" onClick={() => setReviewDialog({ open: true, id: pkg.id, action: "approve", reason: "" })} title="Duyệt">
                          <ThumbsUp className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-[hsl(0,84%,45%)]" onClick={() => setReviewDialog({ open: true, id: pkg.id, action: "reject", reason: "" })} title="Từ chối duyệt">
                          <Ban className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {canRecallApproved(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecall(pkg.id)} title="Thu hồi đăng ký">
                        <RotateCcw className="w-4 h-4 text-[hsl(45,93%,40%)]" />
                      </Button>
                    )}
                    {canEdit(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRecall(pkg.id)} title="Thu hồi">
                        <RotateCcw className="w-4 h-4 text-[hsl(45,93%,40%)]" />
                      </Button>
                    )}
                    {canDelete(pkg.status) && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteDialog({ open: true, id: pkg.id, name: pkg.name })} title="Xóa">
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
            <DialogTitle>{formMode === "create" ? "Đăng ký gói dữ liệu mới" : "Cập nhật đăng ký gói dữ liệu"}</DialogTitle>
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

            {/* Tab 1: General */}
            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Mã gói <span className="text-destructive">*</span></Label>
                  <Input value={formData.code} onChange={e => setFormData(p => ({ ...p, code: e.target.value }))} placeholder="VD: GDL-005" disabled={formMode === "edit"} />
                </div>
                <div>
                  <Label className="text-sm">Danh mục</Label>
                  <Select value={formData.category} onValueChange={v => setFormData(p => ({ ...p, category: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
                    <SelectContent>
                      {["Tài chính", "Bất động sản", "Nhân sự", "Y tế", "Giáo dục", "Nông nghiệp", "Công nghệ"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-sm">Tên gói dữ liệu <span className="text-destructive">*</span></Label>
                <Input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="Nhập tên gói dữ liệu" />
              </div>
              <div>
                <Label className="text-sm">Mô tả</Label>
                <Textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} placeholder="Mô tả chi tiết về gói dữ liệu" rows={3} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm">Nguồn dữ liệu</Label>
                  <Input value={formData.dataSource} onChange={e => setFormData(p => ({ ...p, dataSource: e.target.value }))} placeholder="VD: Sở GDCK" />
                </div>
                <div>
                  <Label className="text-sm">Tần suất cập nhật</Label>
                  <Select value={formData.updateFrequency} onValueChange={v => setFormData(p => ({ ...p, updateFrequency: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Realtime", "Hàng ngày", "Hàng tuần", "Hàng tháng", "Hàng quý", "Hàng năm"].map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Số bản ghi</Label>
                  <Input value={formData.recordCount} onChange={e => setFormData(p => ({ ...p, recordCount: e.target.value }))} placeholder="VD: 50.000" />
                </div>
              </div>
              {/* Sample data upload */}
              <div>
                <Label className="text-sm mb-2 block">Dữ liệu mẫu</Label>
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
              {/* Duplicate check */}
              <Button variant="outline" size="sm" onClick={handleDuplicateCheck} className="gap-1">
                <Copy className="w-3.5 h-3.5" /> Kiểm tra trùng đăng ký
              </Button>
            </TabsContent>

            {/* Tab 2: Data Structure */}
            <TabsContent value="structure" className="space-y-4 mt-4">
              <div className="border rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-sm">Thêm trường dữ liệu</h4>
                <div className="grid grid-cols-4 gap-2">
                  <Input placeholder="Tên trường" value={fieldForm.name} onChange={e => setFieldForm(p => ({ ...p, name: e.target.value }))} />
                  <Select value={fieldForm.type} onValueChange={v => setFieldForm(p => ({ ...p, type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["VARCHAR(255)", "VARCHAR(50)", "VARCHAR(10)", "TEXT", "INT", "BIGINT", "DECIMAL(18,2)", "DATE", "DATETIME", "BOOLEAN"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input placeholder="Mô tả" value={fieldForm.description} onChange={e => setFieldForm(p => ({ ...p, description: e.target.value }))} />
                  <div className="flex items-center gap-2">
                    <Checkbox checked={fieldForm.required} onCheckedChange={c => setFieldForm(p => ({ ...p, required: !!c }))} />
                    <span className="text-xs">Bắt buộc</span>
                    <Button size="sm" onClick={addDataField} className="ml-auto"><Plus className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </div>
              {formData.dataFields.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên trường</TableHead>
                      <TableHead>Kiểu dữ liệu</TableHead>
                      <TableHead>Mô tả</TableHead>
                      <TableHead>Bắt buộc</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.dataFields.map(f => (
                      <TableRow key={f.id}>
                        <TableCell className="font-mono text-sm">{f.name}</TableCell>
                        <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                        <TableCell className="text-sm">{f.description}</TableCell>
                        <TableCell>{f.required ? <Badge className="bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0">Có</Badge> : "Không"}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeDataField(f.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {formData.dataFields.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">Chưa có trường dữ liệu nào</p>}
            </TabsContent>

            {/* Tab 3: Payment */}
            <TabsContent value="payment" className="space-y-4 mt-4">
              <div>
                <Label className="text-sm">Phương thức thanh toán</Label>
                <Select value={formData.paymentMethod} onValueChange={v => setFormData(p => ({ ...p, paymentMethod: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Chuyển khoản", "Ví điện tử", "Thẻ tín dụng", "COD"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Ngân hàng</Label>
                  <Input value={formData.bankName} onChange={e => setFormData(p => ({ ...p, bankName: e.target.value }))} placeholder="VD: Vietcombank" />
                </div>
                <div>
                  <Label className="text-sm">Số tài khoản</Label>
                  <Input value={formData.bankAccount} onChange={e => setFormData(p => ({ ...p, bankAccount: e.target.value }))} placeholder="Nhập số tài khoản" />
                </div>
              </div>
              <div>
                <Label className="text-sm">Chủ tài khoản</Label>
                <Input value={formData.accountHolder} onChange={e => setFormData(p => ({ ...p, accountHolder: e.target.value }))} placeholder="Nhập tên chủ tài khoản" />
              </div>
            </TabsContent>

            {/* Tab 4: Pricing */}
            <TabsContent value="pricing" className="space-y-4 mt-4">
              <div>
                <Label className="text-sm">Loại giá</Label>
                <Select value={formData.priceType} onValueChange={v => setFormData(p => ({ ...p, priceType: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Cố định", "Theo lượt dùng", "Theo thời gian", "Thỏa thuận"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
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

            {/* Tab 5: Refund Policy */}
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
                <Textarea value={formData.refundConditions} onChange={e => setFormData(p => ({ ...p, refundConditions: e.target.value }))} placeholder="Mô tả các điều kiện được hoàn tiền" rows={4} />
              </div>
            </TabsContent>

            {/* Tab 6: Storage */}
            <TabsContent value="storage" className="space-y-4 mt-4">
              <div className="flex items-center gap-3">
                <Checkbox checked={formData.storageNeeded} onCheckedChange={c => setFormData(p => ({ ...p, storageNeeded: !!c }))} />
                <Label className="text-sm">Cần đăng ký kho lưu trữ</Label>
              </div>
              {formData.storageNeeded && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Loại kho</Label>
                    <Select value={formData.storageType} onValueChange={v => setFormData(p => ({ ...p, storageType: v }))}>
                      <SelectTrigger><SelectValue placeholder="Chọn loại kho" /></SelectTrigger>
                      <SelectContent>
                        {["Cloud Storage", "On-premise", "Hybrid"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
            <DialogTitle>Chi tiết đăng ký gói dữ liệu</DialogTitle>
          </DialogHeader>
          {detailPkg && (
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
                    ["Mã gói", detailPkg.code], ["Tên gói", detailPkg.name], ["Danh mục", detailPkg.category],
                    ["Nguồn dữ liệu", detailPkg.dataSource], ["Tần suất cập nhật", detailPkg.updateFrequency],
                    ["Số bản ghi", detailPkg.recordCount], ["Ngày tạo", detailPkg.createdAt],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium">{val || "—"}</p>
                    </div>
                  ))}
                  <div>
                    <p className="text-xs text-muted-foreground">Trạng thái</p>
                    <Badge className={`${statusConfig[detailPkg.status].bg} ${statusConfig[detailPkg.status].text} border-0`}>{detailPkg.status}</Badge>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Mô tả</p>
                  <p className="text-sm">{detailPkg.description || "—"}</p>
                </div>
                {detailPkg.sampleFiles.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Dữ liệu mẫu</p>
                    {detailPkg.sampleFiles.map(f => (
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
                {detailPkg.dataFields.length > 0 ? (
                  <Table>
                    <TableHeader><TableRow><TableHead>Tên trường</TableHead><TableHead>Kiểu</TableHead><TableHead>Mô tả</TableHead><TableHead>Bắt buộc</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {detailPkg.dataFields.map(f => (
                        <TableRow key={f.id}>
                          <TableCell className="font-mono text-sm">{f.name}</TableCell>
                          <TableCell><Badge variant="outline">{f.type}</Badge></TableCell>
                          <TableCell className="text-sm">{f.description}</TableCell>
                          <TableCell>{f.required ? "Có" : "Không"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : <p className="text-sm text-muted-foreground text-center py-6">Chưa đăng ký cấu trúc dữ liệu</p>}
              </TabsContent>
              <TabsContent value="payment" className="mt-4 space-y-2">
                {[
                  ["Phương thức", detailPkg.paymentMethod], ["Ngân hàng", detailPkg.bankName],
                  ["Số tài khoản", detailPkg.bankAccount], ["Chủ tài khoản", detailPkg.accountHolder],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm font-medium">{v || "—"}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="pricing" className="mt-4 space-y-2">
                {[
                  ["Loại giá", detailPkg.priceType], ["Giá bán", formatCurrency(detailPkg.price)],
                  ["Giá dùng thử", detailPkg.trialPrice ? formatCurrency(detailPkg.trialPrice) : "—"],
                  ["Số ngày dùng thử", detailPkg.trialDays ? `${detailPkg.trialDays} ngày` : "—"],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm font-medium">{v}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="refund" className="mt-4 space-y-2">
                {[
                  ["Chính sách", detailPkg.refundPolicy || "—"], ["Số ngày hoàn tiền", detailPkg.refundDays ? `${detailPkg.refundDays} ngày` : "—"],
                  ["Điều kiện", detailPkg.refundConditions || "—"],
                ].map(([l, v]) => (
                  <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm">{v}</p></div>
                ))}
              </TabsContent>
              <TabsContent value="storage" className="mt-4 space-y-2">
                <div><p className="text-xs text-muted-foreground">Cần kho lưu trữ</p><p className="text-sm font-medium">{detailPkg.storageNeeded ? "Có" : "Không"}</p></div>
                {detailPkg.storageNeeded && (
                  <>
                    <div><p className="text-xs text-muted-foreground">Loại kho</p><p className="text-sm font-medium">{detailPkg.storageType || "—"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Dung lượng</p><p className="text-sm font-medium">{detailPkg.storageCapacity || "—"}</p></div>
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

      {/* Delete Confirmation */}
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

      {/* Review Dialog */}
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

      {/* Check Conditions Dialog */}
      <Dialog open={checkOpen} onOpenChange={setCheckOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Kiểm tra điều kiện đăng ký</DialogTitle></DialogHeader>
          {checkPkg && (
            <div className="space-y-3">
              {[
                { label: "Thông tin chung", ok: !!(checkPkg.name && checkPkg.code && checkPkg.category) },
                { label: "Cấu trúc dữ liệu", ok: checkPkg.dataFields.length > 0 },
                { label: "Thông tin thanh toán", ok: !!(checkPkg.paymentMethod && checkPkg.bankAccount) },
                { label: "Giá bán", ok: checkPkg.price > 0 },
                { label: "Chính sách hoàn tiền", ok: !!checkPkg.refundPolicy },
                { label: "Dữ liệu mẫu", ok: checkPkg.sampleFiles.length > 0 },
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

      {/* Duplicate Check Dialog */}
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

export default SellerComboPackages;
