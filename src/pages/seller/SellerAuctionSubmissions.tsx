import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  ArrowLeft, Send, Plus, FileText, Eye, Search, Trash2, Package, Clock, CheckCircle, XCircle, AlertCircle, Edit,
  RotateCcw, Upload, ShieldCheck, UserCheck, UserX, Ban, Undo2, MapPin, Paperclip, User
} from "lucide-react";
import { toast } from "sonner";

const availableProducts = [
  { code: "SP-CK-2025-001", name: "Lịch sử giao dịch CK 2020-2025", records: "5.200.000", category: "Tài chính", price: "500.000.000 đ" },
  { code: "SP-TD-2026-005", name: "Báo cáo tín dụng SME Q1/2026", records: "1.850.000", category: "Tài chính", price: "300.000.000 đ" },
  { code: "SP-BDS-2025-003", name: "Giao dịch BĐS TP.HCM 2023-2025", records: "3.400.000", category: "Bất động sản", price: "400.000.000 đ" },
  { code: "SP-FMCG-2025-007", name: "Hành vi tiêu dùng FMCG 2025", records: "2.100.000", category: "Tiêu dùng", price: "250.000.000 đ" },
  { code: "SP-LOG-2026-002", name: "Logistics vận tải Bắc-Nam Q1/2026", records: "980.000", category: "Logistics", price: "180.000.000 đ" },
  { code: "SP-TT-2025-009", name: "Thời tiết & nông nghiệp ĐBSCL 2024-2025", records: "1.250.000", category: "Nông nghiệp", price: "120.000.000 đ" },
  { code: "SP-YT-2025-011", name: "Dữ liệu y tế cộng đồng 2024", records: "3.800.000", category: "Y tế", price: "350.000.000 đ" },
  { code: "SP-GD-2025-012", name: "Thống kê giáo dục phổ thông 2025", records: "2.500.000", category: "Giáo dục", price: "200.000.000 đ" },
];

type SubmissionStatus = "draft" | "pending" | "recalled" | "received" | "refused" | "approved" | "rejected" | "revision" | "returned" | "result_recalled";

interface SubmissionProduct {
  code: string;
  name: string;
  records: string;
  category: string;
  price: string;
  proposedStartPrice: string;
  note: string;
}

interface OwnerInfo {
  ownerName: string;
  ownerType: string;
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
  type: string;
}

interface Submission {
  id: string;
  title: string;
  description: string;
  products: SubmissionProduct[];
  status: SubmissionStatus;
  createdAt: string;
  submittedAt: string;
  reviewedAt: string;
  reviewNote: string;
  reviewer: string;
  ownerInfo: OwnerInfo;
  scopeInfo: ScopeInfo;
  attachments: Attachment[];
}

const emptyOwner: OwnerInfo = { ownerName: "", ownerType: "individual", idNumber: "", address: "", phone: "", email: "" };
const emptyScope: ScopeInfo = { geography: "", industry: "", dataTypes: "", period: "" };

const initialSubmissions: Submission[] = [
  {
    id: "SUB-2026-001", title: "Đăng ký đấu giá sản phẩm tài chính Q2/2026",
    description: "Đăng ký danh sách sản phẩm dữ liệu tài chính để đưa vào đấu giá quý 2/2026.",
    products: [
      { code: "SP-CK-2025-001", name: "Lịch sử giao dịch CK 2020-2025", records: "5.200.000", category: "Tài chính", price: "500.000.000 đ", proposedStartPrice: "500.000.000", note: "Dữ liệu đã xác thực" },
      { code: "SP-TD-2026-005", name: "Báo cáo tín dụng SME Q1/2026", records: "1.850.000", category: "Tài chính", price: "300.000.000 đ", proposedStartPrice: "300.000.000", note: "" },
    ],
    status: "approved", createdAt: "01/03/2026", submittedAt: "02/03/2026", reviewedAt: "05/03/2026",
    reviewNote: "Đã duyệt. Các sản phẩm đủ điều kiện tham gia đấu giá.", reviewer: "Nguyễn Văn Hùng - CB SDL",
    ownerInfo: { ownerName: "Công ty CP Dữ liệu Tài chính Việt Nam", ownerType: "organization", idNumber: "0101234567", address: "Hà Nội", phone: "0901234567", email: "info@findata.vn" },
    scopeInfo: { geography: "Toàn quốc", industry: "Tài chính - Ngân hàng", dataTypes: "Giao dịch, Tín dụng", period: "2020-2025" },
    attachments: [{ id: "att-1", name: "giay_phep_kinh_doanh.pdf", size: "2.1 MB", uploadedAt: "01/03/2026", type: "PDF" }],
  },
  {
    id: "SUB-2026-002", title: "Đăng ký đấu giá dữ liệu BĐS và tiêu dùng",
    description: "Đăng ký sản phẩm BĐS và hành vi tiêu dùng để đấu giá.",
    products: [
      { code: "SP-BDS-2025-003", name: "Giao dịch BĐS TP.HCM 2023-2025", records: "3.400.000", category: "Bất động sản", price: "400.000.000 đ", proposedStartPrice: "400.000.000", note: "" },
      { code: "SP-FMCG-2025-007", name: "Hành vi tiêu dùng FMCG 2025", records: "2.100.000", category: "Tiêu dùng", price: "250.000.000 đ", proposedStartPrice: "250.000.000", note: "Dữ liệu cập nhật mới nhất" },
    ],
    status: "pending", createdAt: "05/04/2026", submittedAt: "06/04/2026", reviewedAt: "", reviewNote: "", reviewer: "",
    ownerInfo: { ownerName: "Nguyễn Văn A", ownerType: "individual", idNumber: "012345678901", address: "TP.HCM", phone: "0912345678", email: "a@example.com" },
    scopeInfo: { geography: "TP.HCM, Hà Nội", industry: "BĐS, Tiêu dùng", dataTypes: "Giao dịch", period: "2023-2025" },
    attachments: [],
  },
  {
    id: "SUB-2026-003", title: "Đăng ký đấu giá dữ liệu y tế 2024",
    description: "Đăng ký sản phẩm dữ liệu y tế cộng đồng năm 2024.",
    products: [
      { code: "SP-YT-2025-011", name: "Dữ liệu y tế cộng đồng 2024", records: "3.800.000", category: "Y tế", price: "350.000.000 đ", proposedStartPrice: "350.000.000", note: "" },
    ],
    status: "rejected", createdAt: "20/03/2026", submittedAt: "21/03/2026", reviewedAt: "25/03/2026",
    reviewNote: "Sản phẩm chưa hoàn thành xác thực nguồn gốc dữ liệu. Vui lòng bổ sung và gửi lại.", reviewer: "Trần Thị Mai - CB SDL",
    ownerInfo: { ...emptyOwner }, scopeInfo: { ...emptyScope }, attachments: [],
  },
  {
    id: "SUB-2026-004", title: "Đăng ký đấu giá logistics & nông nghiệp",
    description: "Danh sách sản phẩm logistics và nông nghiệp đăng ký đấu giá.",
    products: [
      { code: "SP-LOG-2026-002", name: "Logistics vận tải Bắc-Nam Q1/2026", records: "980.000", category: "Logistics", price: "180.000.000 đ", proposedStartPrice: "180.000.000", note: "" },
      { code: "SP-TT-2025-009", name: "Thời tiết & nông nghiệp ĐBSCL 2024-2025", records: "1.250.000", category: "Nông nghiệp", price: "120.000.000 đ", proposedStartPrice: "120.000.000", note: "" },
    ],
    status: "draft", createdAt: "08/04/2026", submittedAt: "", reviewedAt: "", reviewNote: "", reviewer: "",
    ownerInfo: { ...emptyOwner }, scopeInfo: { ...emptyScope }, attachments: [],
  },
];

const statusConfig: Record<SubmissionStatus, { text: string; className: string; icon: typeof CheckCircle }> = {
  draft: { text: "Bản nháp", className: "bg-muted text-muted-foreground", icon: Edit },
  pending: { text: "Chờ duyệt", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Clock },
  recalled: { text: "Đã thu hồi", className: "bg-muted text-muted-foreground", icon: RotateCcw },
  received: { text: "Đã tiếp nhận", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]", icon: UserCheck },
  refused: { text: "Từ chối tiếp nhận", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: UserX },
  approved: { text: "Đã duyệt", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  rejected: { text: "Từ chối duyệt", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: XCircle },
  revision: { text: "Yêu cầu bổ sung", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]", icon: AlertCircle },
  returned: { text: "Đã trả kết quả", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: ShieldCheck },
  result_recalled: { text: "Thu hồi kết quả", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Undo2 },
};

const nowStr = () => {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
};

const SellerAuctionSubmissions = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Create/Edit dialog with tabs
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formProducts, setFormProducts] = useState<SubmissionProduct[]>([]);
  const [formOwner, setFormOwner] = useState<OwnerInfo>({ ...emptyOwner });
  const [formScope, setFormScope] = useState<ScopeInfo>({ ...emptyScope });
  const [formAttachments, setFormAttachments] = useState<Attachment[]>([]);
  const [formTab, setFormTab] = useState("general");

  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductCodes, setSelectedProductCodes] = useState<string[]>([]);

  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [submitTarget, setSubmitTarget] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Review dialog (accept/reject/approve/etc)
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<string>("");
  const [reviewTargetId, setReviewTargetId] = useState<string>("");
  const [reviewNote, setReviewNote] = useState("");

  // Check conditions dialog
  const [conditionsOpen, setConditionsOpen] = useState(false);
  const [conditionsTarget, setConditionsTarget] = useState<Submission | null>(null);

  const filterTabs = [
    { key: "all", label: "Tất cả" },
    { key: "draft", label: "Bản nháp" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "received", label: "Đã tiếp nhận" },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Từ chối" },
    { key: "recalled", label: "Thu hồi" },
  ];

  const counts: Record<string, number> = {
    all: submissions.length,
    draft: submissions.filter(s => s.status === "draft").length,
    pending: submissions.filter(s => s.status === "pending").length,
    received: submissions.filter(s => s.status === "received").length,
    approved: submissions.filter(s => s.status === "approved").length,
    rejected: submissions.filter(s => s.status === "rejected").length,
    recalled: submissions.filter(s => s.status === "recalled" || s.status === "result_recalled").length,
  };

  let filtered = filter === "all" ? submissions :
    filter === "recalled" ? submissions.filter(s => s.status === "recalled" || s.status === "result_recalled") :
    submissions.filter(s => s.status === filter);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(s => s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
  }

  const openCreate = () => {
    setEditingId(null);
    setFormTitle(""); setFormDescription(""); setFormProducts([]);
    setFormOwner({ ...emptyOwner }); setFormScope({ ...emptyScope }); setFormAttachments([]);
    setFormTab("general"); setFormOpen(true);
  };

  const openEdit = (sub: Submission) => {
    setEditingId(sub.id);
    setFormTitle(sub.title); setFormDescription(sub.description); setFormProducts([...sub.products]);
    setFormOwner({ ...sub.ownerInfo }); setFormScope({ ...sub.scopeInfo }); setFormAttachments([...sub.attachments]);
    setFormTab("general"); setFormOpen(true);
  };

  const handleSaveForm = () => {
    if (editingId) {
      setSubmissions(prev => prev.map(s => s.id === editingId ? {
        ...s, title: formTitle, description: formDescription, products: formProducts,
        ownerInfo: formOwner, scopeInfo: formScope, attachments: formAttachments,
      } : s));
      toast.success("Đã cập nhật đăng ký thành công");
    } else {
      const newId = `SUB-2026-${String(submissions.length + 1).padStart(3, "0")}`;
      setSubmissions(prev => [...prev, {
        id: newId, title: formTitle, description: formDescription, products: formProducts,
        status: "draft", createdAt: nowStr(), submittedAt: "", reviewedAt: "", reviewNote: "", reviewer: "",
        ownerInfo: formOwner, scopeInfo: formScope, attachments: formAttachments,
      }]);
      toast.success("Đã tạo đăng ký mới");
    }
    setFormOpen(false);
  };

  const openProductPicker = () => {
    setSelectedProductCodes(formProducts.map(p => p.code));
    setProductSearch(""); setProductPickerOpen(true);
  };

  const handleConfirmProducts = () => {
    const existing = formProducts.reduce<Record<string, SubmissionProduct>>((acc, p) => { acc[p.code] = p; return acc; }, {});
    const newProducts = selectedProductCodes.map(code => {
      if (existing[code]) return existing[code];
      const prod = availableProducts.find(p => p.code === code)!;
      return { code: prod.code, name: prod.name, records: prod.records, category: prod.category, price: prod.price, proposedStartPrice: "", note: "" };
    });
    setFormProducts(newProducts);
    setProductPickerOpen(false);
  };

  const removeProduct = (code: string) => setFormProducts(prev => prev.filter(p => p.code !== code));

  const updateProductField = (code: string, field: "proposedStartPrice" | "note", value: string) => {
    setFormProducts(prev => prev.map(p => p.code === code ? { ...p, [field]: value } : p));
  };

  // Submit for approval
  const handleSubmitToSDL = () => {
    if (submitTarget) {
      setSubmissions(prev => prev.map(s => s.id === submitTarget ? { ...s, status: "pending" as const, submittedAt: nowStr() } : s));
      toast.success("Đã gửi duyệt thành công");
    }
    setSubmitConfirmOpen(false); setSubmitTarget(null);
  };

  // Recall pending submission
  const handleRecall = (id: string) => {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: "recalled" as const } : s));
    toast.success("Đã thu hồi đăng ký");
  };

  // Delete (only draft/recalled/refused)
  const canDelete = (s: Submission) => ["draft", "recalled", "refused", "rejected"].includes(s.status);
  const handleDelete = () => {
    if (deleteTarget) setSubmissions(prev => prev.filter(s => s.id !== deleteTarget));
    setDeleteOpen(false); setDeleteTarget(null);
    toast.success("Đã xóa đăng ký");
  };

  const handleResubmit = (sub: Submission) => {
    setSubmissions(prev => prev.map(s => s.id === sub.id ? { ...s, status: "draft" as const, reviewNote: "", reviewer: "", reviewedAt: "" } : s));
    toast.info("Đã chuyển về bản nháp để chỉnh sửa");
  };

  // Review actions
  const openReview = (action: string, id: string) => {
    setReviewAction(action); setReviewTargetId(id); setReviewNote(""); setReviewOpen(true);
  };

  const handleReviewSubmit = () => {
    const statusMap: Record<string, SubmissionStatus> = {
      receive: "received", refuse: "refused", approve: "approved", reject: "rejected",
      return_result: "returned", recall_result: "result_recalled",
    };
    const newStatus = statusMap[reviewAction];
    if (newStatus) {
      setSubmissions(prev => prev.map(s => s.id === reviewTargetId ? {
        ...s, status: newStatus, reviewNote: reviewNote || s.reviewNote,
        reviewer: "Nguyễn Văn Hùng - CB SDL", reviewedAt: nowStr(),
      } : s));
      const labels: Record<string, string> = {
        receive: "Đã tiếp nhận", refuse: "Đã từ chối tiếp nhận", approve: "Đã duyệt",
        reject: "Đã từ chối duyệt", return_result: "Đã trả kết quả", recall_result: "Đã thu hồi kết quả",
      };
      toast.success(labels[reviewAction] || "Thành công");
    }
    setReviewOpen(false);
  };

  // Check conditions
  const openCheckConditions = (sub: Submission) => {
    setConditionsTarget(sub); setConditionsOpen(true);
  };

  const handleAddAttachment = () => {
    const newAtt: Attachment = {
      id: `att-${Date.now()}`, name: `tai_lieu_${formAttachments.length + 1}.pdf`,
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`, uploadedAt: nowStr(), type: "PDF",
    };
    setFormAttachments(prev => [...prev, newAtt]);
    toast.success("Đã tải lên file đính kèm");
  };

  const removeAttachment = (id: string) => setFormAttachments(prev => prev.filter(a => a.id !== id));

  const filteredPickerProducts = availableProducts.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.code.toLowerCase().includes(productSearch.toLowerCase())
  );

  const canEdit = (s: Submission) => ["draft", "recalled", "revision", "refused", "rejected"].includes(s.status);
  const canSubmit = (s: Submission) => ["draft", "recalled", "revision"].includes(s.status);
  const canRecall = (s: Submission) => s.status === "pending";

  const reviewActionLabels: Record<string, { title: string; desc: string; btnText: string; btnClass: string }> = {
    receive: { title: "Tiếp nhận đăng ký", desc: "Xác nhận tiếp nhận đăng ký sản phẩm đấu giá này.", btnText: "Tiếp nhận", btnClass: "bg-[hsl(var(--info))]" },
    refuse: { title: "Từ chối tiếp nhận", desc: "Từ chối tiếp nhận đăng ký. Vui lòng nêu lý do.", btnText: "Từ chối", btnClass: "bg-[hsl(var(--destructive))]" },
    approve: { title: "Duyệt đăng ký", desc: "Xác nhận duyệt đăng ký sản phẩm đấu giá.", btnText: "Duyệt", btnClass: "bg-[hsl(var(--success))]" },
    reject: { title: "Từ chối duyệt", desc: "Từ chối duyệt đăng ký. Vui lòng nêu lý do.", btnText: "Từ chối duyệt", btnClass: "bg-[hsl(var(--destructive))]" },
    return_result: { title: "Trả kết quả", desc: "Trả kết quả đăng ký sản phẩm đấu giá.", btnText: "Trả kết quả", btnClass: "bg-[hsl(var(--success))]" },
    recall_result: { title: "Thu hồi kết quả", desc: "Thu hồi kết quả đã trả trước đó.", btnText: "Thu hồi kết quả", btnClass: "bg-[hsl(var(--warning))]" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/seller/auctions")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Quay lại Đấu giá
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đăng ký sản phẩm đấu giá</h1>
          <p className="text-base text-muted-foreground mt-1">Quản lý & gửi danh sách sản phẩm tới CB SDL duyệt</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Tạo đăng ký mới</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng đăng ký", value: submissions.length, icon: FileText, color: "text-[hsl(var(--primary))]" },
          { label: "Chờ duyệt", value: counts.pending, icon: Clock, color: "text-[hsl(var(--warning))]" },
          { label: "Đã duyệt", value: counts.approved, icon: CheckCircle, color: "text-[hsl(var(--success))]" },
          { label: "Từ chối", value: counts.rejected, icon: XCircle, color: "text-[hsl(var(--destructive))]" },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm theo tiêu đề hoặc mã..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-10" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filterTabs.map(f => (
            <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="default" onClick={() => setFilter(f.key)}>
              {f.label}
              <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0 min-w-[20px]">{counts[f.key] ?? 0}</Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Submissions list */}
      <div className="space-y-4">
        {filtered.map(sub => {
          const sc = statusConfig[sub.status];
          const StatusIcon = sc.icon;
          return (
            <Card key={sub.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-muted-foreground">{sub.id}</span>
                      <Badge className={sc.className}><StatusIcon className="w-3 h-3 mr-1" />{sc.text}</Badge>
                    </div>
                    <h3 className="text-lg font-bold text-foreground">{sub.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{sub.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" />{sub.products.length} sản phẩm</span>
                      <span>Ngày tạo: {sub.createdAt}</span>
                      {sub.submittedAt && <span>Ngày gửi: {sub.submittedAt}</span>}
                      {sub.reviewedAt && <span>Ngày duyệt: {sub.reviewedAt}</span>}
                    </div>
                    {(sub.status === "rejected" || sub.status === "refused") && sub.reviewNote && (
                      <div className="mt-3 p-3 rounded-lg bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/20">
                        <p className="text-sm text-[hsl(var(--destructive))] font-medium">Lý do từ chối:</p>
                        <p className="text-sm text-foreground mt-1">{sub.reviewNote}</p>
                        {sub.reviewer && <p className="text-xs text-muted-foreground mt-1">— {sub.reviewer}</p>}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4 flex-wrap justify-end">
                    <Button variant="outline" size="sm" onClick={() => { setSelectedSubmission(sub); setDetailOpen(true); }}>
                      <Eye className="w-4 h-4 mr-1" />Xem
                    </Button>
                    {canEdit(sub) && (
                      <Button variant="outline" size="sm" onClick={() => openEdit(sub)}>
                        <Edit className="w-4 h-4 mr-1" />Sửa
                      </Button>
                    )}
                    {canSubmit(sub) && (
                      <Button size="sm" className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]" onClick={() => { setSubmitTarget(sub.id); setSubmitConfirmOpen(true); }}>
                        <Send className="w-4 h-4 mr-1" />Gửi duyệt
                      </Button>
                    )}
                    {canRecall(sub) && (
                      <Button variant="outline" size="sm" onClick={() => handleRecall(sub.id)}>
                        <RotateCcw className="w-4 h-4 mr-1" />Thu hồi
                      </Button>
                    )}
                    {canDelete(sub) && (
                      <Button variant="outline" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => { setDeleteTarget(sub.id); setDeleteOpen(true); }}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                    {sub.status === "rejected" && (
                      <Button variant="outline" size="sm" onClick={() => handleResubmit(sub)}>
                        <Edit className="w-4 h-4 mr-1" />Gửi lại
                      </Button>
                    )}
                    {/* Review actions */}
                    {sub.status === "pending" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => openCheckConditions(sub)}>
                          <ShieldCheck className="w-4 h-4 mr-1" />Kiểm tra
                        </Button>
                        <Button size="sm" variant="outline" className="text-[hsl(var(--info))]" onClick={() => openReview("receive", sub.id)}>
                          <UserCheck className="w-4 h-4 mr-1" />Tiếp nhận
                        </Button>
                        <Button size="sm" variant="outline" className="text-[hsl(var(--destructive))]" onClick={() => openReview("refuse", sub.id)}>
                          <UserX className="w-4 h-4 mr-1" />Từ chối TN
                        </Button>
                      </>
                    )}
                    {sub.status === "received" && (
                      <>
                        <Button size="sm" variant="outline" className="text-[hsl(var(--success))]" onClick={() => openReview("approve", sub.id)}>
                          <CheckCircle className="w-4 h-4 mr-1" />Duyệt
                        </Button>
                        <Button size="sm" variant="outline" className="text-[hsl(var(--destructive))]" onClick={() => openReview("reject", sub.id)}>
                          <XCircle className="w-4 h-4 mr-1" />Từ chối
                        </Button>
                      </>
                    )}
                    {sub.status === "approved" && (
                      <Button size="sm" variant="outline" onClick={() => openReview("return_result", sub.id)}>
                        <ShieldCheck className="w-4 h-4 mr-1" />Trả KQ
                      </Button>
                    )}
                    {sub.status === "returned" && (
                      <Button size="sm" variant="outline" onClick={() => openReview("recall_result", sub.id)}>
                        <Undo2 className="w-4 h-4 mr-1" />Thu hồi KQ
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">Không có đăng ký nào</div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[hsl(var(--primary))]" />Chi tiết — {selectedSubmission?.id}
            </DialogTitle>
            <DialogDescription>{selectedSubmission?.title}</DialogDescription>
          </DialogHeader>
          {selectedSubmission && (
            <Tabs defaultValue="info" className="space-y-4">
              <TabsList>
                <TabsTrigger value="info">Thông tin chung</TabsTrigger>
                <TabsTrigger value="owner">Chủ sở hữu</TabsTrigger>
                <TabsTrigger value="scope">Phạm vi</TabsTrigger>
                <TabsTrigger value="attachments">Đính kèm ({selectedSubmission.attachments.length})</TabsTrigger>
                <TabsTrigger value="products">Sản phẩm ({selectedSubmission.products.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="info" className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className={statusConfig[selectedSubmission.status].className}>{statusConfig[selectedSubmission.status].text}</Badge>
                  <span className="text-sm text-muted-foreground">Ngày tạo: {selectedSubmission.createdAt}</span>
                  {selectedSubmission.submittedAt && <span className="text-sm text-muted-foreground">Ngày gửi: {selectedSubmission.submittedAt}</span>}
                </div>
                <p className="text-sm text-foreground">{selectedSubmission.description}</p>
                {selectedSubmission.reviewNote && (
                  <div className={`p-3 rounded-lg border ${["approved", "returned"].includes(selectedSubmission.status) ? "bg-[hsl(var(--success))]/10 border-[hsl(var(--success))]/20" : "bg-[hsl(var(--destructive))]/10 border-[hsl(var(--destructive))]/20"}`}>
                    <p className="text-sm font-medium">{["approved", "returned"].includes(selectedSubmission.status) ? "Ghi chú:" : "Lý do:"}</p>
                    <p className="text-sm text-foreground mt-1">{selectedSubmission.reviewNote}</p>
                    {selectedSubmission.reviewer && <p className="text-xs text-muted-foreground mt-1">— {selectedSubmission.reviewer} • {selectedSubmission.reviewedAt}</p>}
                  </div>
                )}
              </TabsContent>
              <TabsContent value="owner" className="space-y-3">
                {selectedSubmission.ownerInfo.ownerName ? (
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { l: "Tên chủ sở hữu", v: selectedSubmission.ownerInfo.ownerName },
                      { l: "Loại", v: selectedSubmission.ownerInfo.ownerType === "organization" ? "Tổ chức" : "Cá nhân" },
                      { l: "Số CMND/ĐKKD", v: selectedSubmission.ownerInfo.idNumber },
                      { l: "Địa chỉ", v: selectedSubmission.ownerInfo.address },
                      { l: "Điện thoại", v: selectedSubmission.ownerInfo.phone },
                      { l: "Email", v: selectedSubmission.ownerInfo.email },
                    ].map(item => (
                      <div key={item.l}><p className="text-xs text-muted-foreground">{item.l}</p><p className="text-sm font-medium text-foreground">{item.v || "—"}</p></div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground py-4 text-center">Chưa có thông tin chủ sở hữu</p>}
              </TabsContent>
              <TabsContent value="scope" className="space-y-3">
                {selectedSubmission.scopeInfo.geography ? (
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { l: "Phạm vi địa lý", v: selectedSubmission.scopeInfo.geography },
                      { l: "Ngành/lĩnh vực", v: selectedSubmission.scopeInfo.industry },
                      { l: "Loại dữ liệu", v: selectedSubmission.scopeInfo.dataTypes },
                      { l: "Thời kỳ", v: selectedSubmission.scopeInfo.period },
                    ].map(item => (
                      <div key={item.l}><p className="text-xs text-muted-foreground">{item.l}</p><p className="text-sm font-medium text-foreground">{item.v || "—"}</p></div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground py-4 text-center">Chưa có thông tin phạm vi</p>}
              </TabsContent>
              <TabsContent value="attachments">
                {selectedSubmission.attachments.length > 0 ? (
                  <div className="space-y-2">
                    {selectedSubmission.attachments.map(a => (
                      <div key={a.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2"><Paperclip className="w-4 h-4 text-muted-foreground" /><span className="text-sm font-medium">{a.name}</span><span className="text-xs text-muted-foreground">{a.size}</span></div>
                        <span className="text-xs text-muted-foreground">{a.uploadedAt}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground py-4 text-center">Chưa có file đính kèm</p>}
              </TabsContent>
              <TabsContent value="products">
                <ScrollArea className="max-h-[300px]">
                  <Table>
                    <TableHeader><TableRow><TableHead>Mã SP</TableHead><TableHead>Tên</TableHead><TableHead>Danh mục</TableHead><TableHead>Bản ghi</TableHead><TableHead>Giá khởi điểm</TableHead><TableHead>Ghi chú</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {selectedSubmission.products.map(p => (
                        <TableRow key={p.code}>
                          <TableCell className="font-mono text-sm">{p.code}</TableCell>
                          <TableCell className="font-medium">{p.name}</TableCell>
                          <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                          <TableCell>{p.records}</TableCell>
                          <TableCell>{p.proposedStartPrice ? `${p.proposedStartPrice} đ` : "—"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{p.note || "—"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit dialog with tabs */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Chỉnh sửa đăng ký" : "Tạo đăng ký sản phẩm đấu giá"}</DialogTitle>
            <DialogDescription>Điền đầy đủ thông tin trước khi gửi duyệt.</DialogDescription>
          </DialogHeader>
          <Tabs value={formTab} onValueChange={setFormTab} className="space-y-4">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="general"><FileText className="w-3.5 h-3.5 mr-1" />Thông tin chung</TabsTrigger>
              <TabsTrigger value="owner"><User className="w-3.5 h-3.5 mr-1" />Chủ sở hữu</TabsTrigger>
              <TabsTrigger value="scope"><MapPin className="w-3.5 h-3.5 mr-1" />Phạm vi</TabsTrigger>
              <TabsTrigger value="attachments"><Paperclip className="w-3.5 h-3.5 mr-1" />Đính kèm ({formAttachments.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4">
              <div>
                <Label>Tiêu đề <span className="text-[hsl(var(--destructive))]">*</span></Label>
                <Input value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="VD: Đăng ký đấu giá dữ liệu tài chính Q2/2026" className="mt-1" />
              </div>
              <div>
                <Label>Mô tả</Label>
                <Textarea value={formDescription} onChange={e => setFormDescription(e.target.value)} placeholder="Mô tả ngắn..." className="mt-1" rows={2} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Danh sách sản phẩm ({formProducts.length})</Label>
                <Button variant="outline" size="sm" onClick={openProductPicker}><Plus className="w-4 h-4 mr-1" />Thêm sản phẩm</Button>
              </div>
              {formProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>Chưa có sản phẩm. Nhấn "Thêm sản phẩm" để chọn.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {formProducts.map(p => (
                    <Card key={p.code}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-medium text-foreground">{p.name}</p>
                            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                              <span className="font-mono">{p.code}</span>
                              <Badge variant="outline" className="text-xs">{p.category}</Badge>
                              <span>{p.records} bản ghi</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => removeProduct(p.code)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div><Label className="text-xs">Giá đề xuất khởi điểm (đ)</Label><Input value={p.proposedStartPrice} onChange={e => updateProductField(p.code, "proposedStartPrice", e.target.value)} placeholder="VD: 500.000.000" className="mt-1 h-8 text-sm" /></div>
                          <div><Label className="text-xs">Ghi chú</Label><Input value={p.note} onChange={e => updateProductField(p.code, "note", e.target.value)} placeholder="Ghi chú..." className="mt-1 h-8 text-sm" /></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="owner" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Tên chủ sở hữu</Label><Input value={formOwner.ownerName} onChange={e => setFormOwner(p => ({ ...p, ownerName: e.target.value }))} className="mt-1" /></div>
                <div>
                  <Label>Loại chủ sở hữu</Label>
                  <Select value={formOwner.ownerType} onValueChange={v => setFormOwner(p => ({ ...p, ownerType: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="individual">Cá nhân</SelectItem><SelectItem value="organization">Tổ chức</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Số CMND/CCCD/ĐKKD</Label><Input value={formOwner.idNumber} onChange={e => setFormOwner(p => ({ ...p, idNumber: e.target.value }))} className="mt-1" /></div>
                <div><Label>Địa chỉ</Label><Input value={formOwner.address} onChange={e => setFormOwner(p => ({ ...p, address: e.target.value }))} className="mt-1" /></div>
                <div><Label>Số điện thoại</Label><Input value={formOwner.phone} onChange={e => setFormOwner(p => ({ ...p, phone: e.target.value }))} className="mt-1" /></div>
                <div><Label>Email</Label><Input value={formOwner.email} onChange={e => setFormOwner(p => ({ ...p, email: e.target.value }))} className="mt-1" /></div>
              </div>
            </TabsContent>

            <TabsContent value="scope" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Phạm vi địa lý</Label><Input value={formScope.geography} onChange={e => setFormScope(p => ({ ...p, geography: e.target.value }))} placeholder="VD: Toàn quốc, TP.HCM..." className="mt-1" /></div>
                <div><Label>Ngành/lĩnh vực</Label><Input value={formScope.industry} onChange={e => setFormScope(p => ({ ...p, industry: e.target.value }))} placeholder="VD: Tài chính, BĐS..." className="mt-1" /></div>
                <div><Label>Loại dữ liệu</Label><Input value={formScope.dataTypes} onChange={e => setFormScope(p => ({ ...p, dataTypes: e.target.value }))} placeholder="VD: Giao dịch, Thống kê..." className="mt-1" /></div>
                <div><Label>Thời kỳ dữ liệu</Label><Input value={formScope.period} onChange={e => setFormScope(p => ({ ...p, period: e.target.value }))} placeholder="VD: 2020-2025" className="mt-1" /></div>
              </div>
            </TabsContent>

            <TabsContent value="attachments" className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">File đính kèm</Label>
                <Button variant="outline" size="sm" onClick={handleAddAttachment}><Upload className="w-4 h-4 mr-1" />Tải lên file</Button>
              </div>
              {formAttachments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                  <Paperclip className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>Chưa có file đính kèm</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {formAttachments.map(a => (
                    <div key={a.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2"><Paperclip className="w-4 h-4 text-muted-foreground" /><span className="text-sm font-medium">{a.name}</span><Badge variant="outline" className="text-xs">{a.type}</Badge><span className="text-xs text-muted-foreground">{a.size}</span></div>
                      <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => removeAttachment(a.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Hủy</Button>
            <Button onClick={handleSaveForm} disabled={!formTitle.trim() || formProducts.length === 0}>
              {editingId ? "Lưu thay đổi" : "Lưu bản nháp"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product picker */}
      <Dialog open={productPickerOpen} onOpenChange={setProductPickerOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Chọn sản phẩm đăng ký đấu giá</DialogTitle>
            <DialogDescription>Chọn một hoặc nhiều sản phẩm.</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Tìm theo tên hoặc mã..." className="pl-9" />
          </div>
          <ScrollArea className="max-h-[350px]">
            <div className="space-y-2">
              {filteredPickerProducts.map(p => {
                const checked = selectedProductCodes.includes(p.code);
                return (
                  <label key={p.code} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${checked ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5" : "border-border hover:bg-muted"}`}>
                    <Checkbox checked={checked} onCheckedChange={() => setSelectedProductCodes(prev => checked ? prev.filter(c => c !== p.code) : [...prev, p.code])} />
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5"><span className="font-mono text-xs text-muted-foreground">{p.code}</span><Badge variant="outline" className="text-xs">{p.category}</Badge></div>
                    </div>
                    <Badge variant="secondary" className="text-xs">{p.records} bản ghi</Badge>
                  </label>
                );
              })}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProductPickerOpen(false)}>Hủy</Button>
            <Button onClick={handleConfirmProducts} disabled={selectedProductCodes.length === 0}>Xác nhận ({selectedProductCodes.length})</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit confirmation */}
      <Dialog open={submitConfirmOpen} onOpenChange={setSubmitConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Send className="w-5 h-5 text-[hsl(var(--primary))]" />Gửi đăng ký tới CB SDL</DialogTitle>
            <DialogDescription>Sau khi gửi, bạn sẽ không thể chỉnh sửa cho đến khi có kết quả.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitConfirmOpen(false)}>Hủy</Button>
            <Button onClick={handleSubmitToSDL}><Send className="w-4 h-4 mr-2" />Xác nhận gửi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa đăng ký</DialogTitle>
            <DialogDescription>Bạn có chắc chắn muốn xóa <strong>{deleteTarget}</strong>? Không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete}>Xác nhận xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{reviewActionLabels[reviewAction]?.title}</DialogTitle>
            <DialogDescription>{reviewActionLabels[reviewAction]?.desc}</DialogDescription>
          </DialogHeader>
          <div>
            <Label>Ghi chú</Label>
            <Textarea value={reviewNote} onChange={e => setReviewNote(e.target.value)} placeholder="Nhập ghi chú..." className="mt-1" rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>Hủy</Button>
            <Button className={reviewActionLabels[reviewAction]?.btnClass} onClick={handleReviewSubmit}>
              {reviewActionLabels[reviewAction]?.btnText}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Check conditions dialog */}
      <Dialog open={conditionsOpen} onOpenChange={setConditionsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-[hsl(var(--primary))]" />Kiểm tra điều kiện</DialogTitle>
            <DialogDescription>Kiểm tra các điều kiện cần thiết của đăng ký {conditionsTarget?.id}</DialogDescription>
          </DialogHeader>
          {conditionsTarget && (
            <div className="space-y-3">
              {[
                { label: "Sản phẩm đăng ký", ok: conditionsTarget.products.length > 0, detail: `${conditionsTarget.products.length} sản phẩm` },
                { label: "Giá khởi điểm", ok: conditionsTarget.products.every(p => !!p.proposedStartPrice), detail: conditionsTarget.products.every(p => !!p.proposedStartPrice) ? "Đã thiết lập" : "Thiếu giá" },
                { label: "Thông tin chủ sở hữu", ok: !!conditionsTarget.ownerInfo.ownerName, detail: conditionsTarget.ownerInfo.ownerName || "Chưa có" },
                { label: "Phạm vi hoạt động", ok: !!conditionsTarget.scopeInfo.geography, detail: conditionsTarget.scopeInfo.geography || "Chưa có" },
                { label: "File đính kèm", ok: conditionsTarget.attachments.length > 0, detail: `${conditionsTarget.attachments.length} file` },
              ].map(c => (
                <div key={c.label} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    {c.ok ? <CheckCircle className="w-4 h-4 text-[hsl(var(--success))]" /> : <XCircle className="w-4 h-4 text-[hsl(var(--destructive))]" />}
                    <span className="text-sm font-medium">{c.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{c.detail}</span>
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConditionsOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionSubmissions;
