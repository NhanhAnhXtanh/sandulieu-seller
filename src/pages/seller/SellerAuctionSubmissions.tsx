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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  ArrowLeft, Send, Plus, FileText, Eye, Search, Trash2, Package, Clock, CheckCircle, XCircle, AlertCircle, Edit
} from "lucide-react";

// Mock products available for auction registration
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

type SubmissionStatus = "draft" | "pending" | "approved" | "rejected" | "revision";

interface SubmissionProduct {
  code: string;
  name: string;
  records: string;
  category: string;
  price: string;
  proposedStartPrice: string;
  note: string;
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
}

const initialSubmissions: Submission[] = [
  {
    id: "SUB-2026-001",
    title: "Đăng ký đấu giá sản phẩm tài chính Q2/2026",
    description: "Đăng ký danh sách sản phẩm dữ liệu tài chính để đưa vào đấu giá quý 2/2026.",
    products: [
      { code: "SP-CK-2025-001", name: "Lịch sử giao dịch CK 2020-2025", records: "5.200.000", category: "Tài chính", price: "500.000.000 đ", proposedStartPrice: "500.000.000", note: "Dữ liệu đã xác thực" },
      { code: "SP-TD-2026-005", name: "Báo cáo tín dụng SME Q1/2026", records: "1.850.000", category: "Tài chính", price: "300.000.000 đ", proposedStartPrice: "300.000.000", note: "" },
    ],
    status: "approved",
    createdAt: "01/03/2026",
    submittedAt: "02/03/2026",
    reviewedAt: "05/03/2026",
    reviewNote: "Đã duyệt. Các sản phẩm đủ điều kiện tham gia đấu giá.",
    reviewer: "Nguyễn Văn Hùng - CB SDL",
  },
  {
    id: "SUB-2026-002",
    title: "Đăng ký đấu giá dữ liệu BĐS và tiêu dùng",
    description: "Đăng ký sản phẩm BĐS và hành vi tiêu dùng để đấu giá.",
    products: [
      { code: "SP-BDS-2025-003", name: "Giao dịch BĐS TP.HCM 2023-2025", records: "3.400.000", category: "Bất động sản", price: "400.000.000 đ", proposedStartPrice: "400.000.000", note: "" },
      { code: "SP-FMCG-2025-007", name: "Hành vi tiêu dùng FMCG 2025", records: "2.100.000", category: "Tiêu dùng", price: "250.000.000 đ", proposedStartPrice: "250.000.000", note: "Dữ liệu cập nhật mới nhất" },
    ],
    status: "pending",
    createdAt: "05/04/2026",
    submittedAt: "06/04/2026",
    reviewedAt: "",
    reviewNote: "",
    reviewer: "",
  },
  {
    id: "SUB-2026-003",
    title: "Đăng ký đấu giá dữ liệu y tế 2024",
    description: "Đăng ký sản phẩm dữ liệu y tế cộng đồng năm 2024.",
    products: [
      { code: "SP-YT-2025-011", name: "Dữ liệu y tế cộng đồng 2024", records: "3.800.000", category: "Y tế", price: "350.000.000 đ", proposedStartPrice: "350.000.000", note: "" },
    ],
    status: "rejected",
    createdAt: "20/03/2026",
    submittedAt: "21/03/2026",
    reviewedAt: "25/03/2026",
    reviewNote: "Sản phẩm chưa hoàn thành xác thực nguồn gốc dữ liệu. Vui lòng bổ sung và gửi lại.",
    reviewer: "Trần Thị Mai - CB SDL",
  },
  {
    id: "SUB-2026-004",
    title: "Đăng ký đấu giá logistics & nông nghiệp",
    description: "Danh sách sản phẩm logistics và nông nghiệp đăng ký đấu giá.",
    products: [
      { code: "SP-LOG-2026-002", name: "Logistics vận tải Bắc-Nam Q1/2026", records: "980.000", category: "Logistics", price: "180.000.000 đ", proposedStartPrice: "180.000.000", note: "" },
      { code: "SP-TT-2025-009", name: "Thời tiết & nông nghiệp ĐBSCL 2024-2025", records: "1.250.000", category: "Nông nghiệp", price: "120.000.000 đ", proposedStartPrice: "120.000.000", note: "" },
    ],
    status: "draft",
    createdAt: "08/04/2026",
    submittedAt: "",
    reviewedAt: "",
    reviewNote: "",
    reviewer: "",
  },
];

const statusConfig: Record<SubmissionStatus, { text: string; className: string; icon: typeof CheckCircle }> = {
  draft: { text: "Bản nháp", className: "bg-muted text-muted-foreground", icon: Edit },
  pending: { text: "Chờ duyệt", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Clock },
  approved: { text: "Đã duyệt", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  rejected: { text: "Từ chối", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: XCircle },
  revision: { text: "Yêu cầu bổ sung", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]", icon: AlertCircle },
};

const SellerAuctionSubmissions = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Detail view
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Create/Edit dialog
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formProducts, setFormProducts] = useState<SubmissionProduct[]>([]);

  // Product picker
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductCodes, setSelectedProductCodes] = useState<string[]>([]);

  // Submit confirmation
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [submitTarget, setSubmitTarget] = useState<string | null>(null);

  // Delete confirmation
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const filterTabs = [
    { key: "all", label: "Tất cả" },
    { key: "draft", label: "Bản nháp" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Từ chối" },
  ];

  const counts: Record<string, number> = {
    all: submissions.length,
    draft: submissions.filter(s => s.status === "draft").length,
    pending: submissions.filter(s => s.status === "pending").length,
    approved: submissions.filter(s => s.status === "approved").length,
    rejected: submissions.filter(s => s.status === "rejected").length,
  };

  let filtered = filter === "all" ? submissions : submissions.filter(s => s.status === filter);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(s => s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
  }

  const openCreate = () => {
    setEditingId(null);
    setFormTitle("");
    setFormDescription("");
    setFormProducts([]);
    setFormOpen(true);
  };

  const openEdit = (sub: Submission) => {
    setEditingId(sub.id);
    setFormTitle(sub.title);
    setFormDescription(sub.description);
    setFormProducts([...sub.products]);
    setFormOpen(true);
  };

  const handleSaveForm = () => {
    if (editingId) {
      setSubmissions(prev => prev.map(s => s.id === editingId ? { ...s, title: formTitle, description: formDescription, products: formProducts } : s));
    } else {
      const newId = `SUB-2026-${String(submissions.length + 1).padStart(3, "0")}`;
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
      setSubmissions(prev => [...prev, {
        id: newId, title: formTitle, description: formDescription, products: formProducts,
        status: "draft", createdAt: dateStr, submittedAt: "", reviewedAt: "", reviewNote: "", reviewer: "",
      }]);
    }
    setFormOpen(false);
  };

  const openProductPicker = () => {
    setSelectedProductCodes(formProducts.map(p => p.code));
    setProductSearch("");
    setProductPickerOpen(true);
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

  const removeProduct = (code: string) => {
    setFormProducts(prev => prev.filter(p => p.code !== code));
  };

  const updateProductField = (code: string, field: "proposedStartPrice" | "note", value: string) => {
    setFormProducts(prev => prev.map(p => p.code === code ? { ...p, [field]: value } : p));
  };

  const handleSubmitToSDL = () => {
    if (submitTarget) {
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
      setSubmissions(prev => prev.map(s => s.id === submitTarget ? { ...s, status: "pending" as const, submittedAt: dateStr } : s));
    }
    setSubmitConfirmOpen(false);
    setSubmitTarget(null);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      setSubmissions(prev => prev.filter(s => s.id !== deleteTarget));
    }
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  const handleResubmit = (sub: Submission) => {
    setSubmissions(prev => prev.map(s => s.id === sub.id ? { ...s, status: "draft" as const, reviewNote: "", reviewer: "", reviewedAt: "" } : s));
  };

  const filteredPickerProducts = availableProducts.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.code.toLowerCase().includes(productSearch.toLowerCase())
  );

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
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />Tạo đăng ký mới
        </Button>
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
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm theo tiêu đề hoặc mã..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-10" />
        </div>
        <div className="flex gap-2">
          {filterTabs.map(f => (
            <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="default" onClick={() => setFilter(f.key)}>
              {f.label}
              <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0 min-w-[20px]">{counts[f.key]}</Badge>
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
                      <Badge className={sc.className}>
                        <StatusIcon className="w-3 h-3 mr-1" />{sc.text}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold text-foreground">{sub.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{sub.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" />{sub.products.length} sản phẩm</span>
                      <span>Ngày tạo: {sub.createdAt}</span>
                      {sub.submittedAt && <span>Ngày gửi: {sub.submittedAt}</span>}
                      {sub.reviewedAt && <span>Ngày duyệt: {sub.reviewedAt}</span>}
                    </div>
                    {sub.status === "rejected" && sub.reviewNote && (
                      <div className="mt-3 p-3 rounded-lg bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/20">
                        <p className="text-sm text-[hsl(var(--destructive))] font-medium">Lý do từ chối:</p>
                        <p className="text-sm text-foreground mt-1">{sub.reviewNote}</p>
                        {sub.reviewer && <p className="text-xs text-muted-foreground mt-1">— {sub.reviewer}</p>}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" onClick={() => { setSelectedSubmission(sub); setDetailOpen(true); }}>
                      <Eye className="w-4 h-4 mr-1" />Xem
                    </Button>
                    {sub.status === "draft" && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => openEdit(sub)}>
                          <Edit className="w-4 h-4 mr-1" />Sửa
                        </Button>
                        <Button size="sm" className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]" onClick={() => { setSubmitTarget(sub.id); setSubmitConfirmOpen(true); }}>
                          <Send className="w-4 h-4 mr-1" />Gửi duyệt
                        </Button>
                        <Button variant="outline" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => { setDeleteTarget(sub.id); setDeleteOpen(true); }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {sub.status === "rejected" && (
                      <Button variant="outline" size="sm" onClick={() => handleResubmit(sub)}>
                        <Edit className="w-4 h-4 mr-1" />Chỉnh sửa & gửi lại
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
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[hsl(var(--primary))]" />
              Chi tiết đăng ký — {selectedSubmission?.id}
            </DialogTitle>
            <DialogDescription>{selectedSubmission?.title}</DialogDescription>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge className={statusConfig[selectedSubmission.status].className}>
                  {statusConfig[selectedSubmission.status].text}
                </Badge>
                <span className="text-sm text-muted-foreground">Ngày tạo: {selectedSubmission.createdAt}</span>
                {selectedSubmission.submittedAt && <span className="text-sm text-muted-foreground">Ngày gửi: {selectedSubmission.submittedAt}</span>}
              </div>
              <p className="text-sm text-foreground">{selectedSubmission.description}</p>

              {selectedSubmission.reviewNote && (
                <div className={`p-3 rounded-lg border ${selectedSubmission.status === "approved" ? "bg-[hsl(var(--success))]/10 border-[hsl(var(--success))]/20" : "bg-[hsl(var(--destructive))]/10 border-[hsl(var(--destructive))]/20"}`}>
                  <p className="text-sm font-medium">{selectedSubmission.status === "approved" ? "Ghi chú duyệt:" : "Lý do từ chối:"}</p>
                  <p className="text-sm text-foreground mt-1">{selectedSubmission.reviewNote}</p>
                  {selectedSubmission.reviewer && <p className="text-xs text-muted-foreground mt-1">— {selectedSubmission.reviewer} • {selectedSubmission.reviewedAt}</p>}
                </div>
              )}

              <Separator />
              <p className="text-sm font-semibold text-foreground">Danh sách sản phẩm ({selectedSubmission.products.length})</p>
              <ScrollArea className="max-h-[300px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mã SP</TableHead>
                      <TableHead>Tên sản phẩm</TableHead>
                      <TableHead>Danh mục</TableHead>
                      <TableHead>Bản ghi</TableHead>
                      <TableHead>Giá đề xuất khởi điểm</TableHead>
                      <TableHead>Ghi chú</TableHead>
                    </TableRow>
                  </TableHeader>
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
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Chỉnh sửa đăng ký" : "Tạo đăng ký sản phẩm đấu giá"}</DialogTitle>
            <DialogDescription>Chọn các sản phẩm và thiết lập thông tin trước khi gửi tới CB SDL duyệt.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tiêu đề <span className="text-[hsl(var(--destructive))]">*</span></Label>
              <Input value={formTitle} onChange={e => setFormTitle(e.target.value)} placeholder="VD: Đăng ký đấu giá dữ liệu tài chính Q2/2026" className="mt-1" />
            </div>
            <div>
              <Label>Mô tả</Label>
              <Textarea value={formDescription} onChange={e => setFormDescription(e.target.value)} placeholder="Mô tả ngắn về đăng ký này..." className="mt-1" rows={2} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Danh sách sản phẩm ({formProducts.length})</Label>
              <Button variant="outline" size="sm" onClick={openProductPicker}>
                <Plus className="w-4 h-4 mr-1" />Thêm sản phẩm
              </Button>
            </div>
            {formProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Chưa có sản phẩm nào. Nhấn "Thêm sản phẩm" để chọn.</p>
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
                        <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => removeProduct(p.code)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">Giá đề xuất khởi điểm (đ)</Label>
                          <Input value={p.proposedStartPrice} onChange={e => updateProductField(p.code, "proposedStartPrice", e.target.value)} placeholder="VD: 500.000.000" className="mt-1 h-8 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Ghi chú</Label>
                          <Input value={p.note} onChange={e => updateProductField(p.code, "note", e.target.value)} placeholder="Ghi chú thêm..." className="mt-1 h-8 text-sm" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Hủy</Button>
            <Button onClick={handleSaveForm} disabled={!formTitle.trim() || formProducts.length === 0}>
              {editingId ? "Lưu thay đổi" : "Lưu bản nháp"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product picker dialog */}
      <Dialog open={productPickerOpen} onOpenChange={setProductPickerOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Chọn sản phẩm đăng ký đấu giá</DialogTitle>
            <DialogDescription>Chọn một hoặc nhiều sản phẩm từ danh sách sản phẩm đang bán.</DialogDescription>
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
                    <Checkbox checked={checked} onCheckedChange={() => {
                      setSelectedProductCodes(prev => checked ? prev.filter(c => c !== p.code) : [...prev, p.code]);
                    }} />
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-xs text-muted-foreground">{p.code}</span>
                        <Badge variant="outline" className="text-xs">{p.category}</Badge>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">{p.records} bản ghi</Badge>
                  </label>
                );
              })}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProductPickerOpen(false)}>Hủy</Button>
            <Button onClick={handleConfirmProducts} disabled={selectedProductCodes.length === 0}>
              Xác nhận ({selectedProductCodes.length} sản phẩm)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit confirmation */}
      <Dialog open={submitConfirmOpen} onOpenChange={setSubmitConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-[hsl(var(--primary))]" />
              Gửi đăng ký tới CB SDL
            </DialogTitle>
            <DialogDescription>
              Sau khi gửi, danh sách sản phẩm sẽ được chuyển đến Cán bộ Sàn Dữ Liệu (CB SDL) để xem xét và duyệt. Bạn sẽ không thể chỉnh sửa cho đến khi có kết quả duyệt.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitConfirmOpen(false)}>Hủy</Button>
            <Button onClick={handleSubmitToSDL}>
              <Send className="w-4 h-4 mr-2" />Xác nhận gửi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa đăng ký</DialogTitle>
            <DialogDescription>Bạn có chắc chắn muốn xóa đăng ký <strong>{deleteTarget}</strong>? Hành động này không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete}>Xác nhận xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionSubmissions;
