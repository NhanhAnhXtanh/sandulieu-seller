import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Zap,
  Code,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Square,
  Search,
  Shield,
  CheckCircle,
  Send,
  HelpCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type SandboxStatus = "Nháp" | "Chờ kiểm duyệt" | "Đang hoạt động" | "Từ chối" | "Đã kết thúc";

interface SandboxSession {
  code: string;
  status: SandboxStatus;
  name: string;
  description: string;
  datasets: string[];
  budget: string;
  queries: number;
  created: string;
  securityChecklist: string[];
  rejectReason?: string;
}

const sandboxStatusStyles: Record<SandboxStatus, string> = {
  Nháp: "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)]",
  "Chờ kiểm duyệt": "bg-warning text-warning-foreground",
  "Đang hoạt động": "bg-success text-success-foreground",
  "Từ chối": "bg-destructive text-destructive-foreground",
  "Đã kết thúc": "bg-muted text-muted-foreground",
};

const STATUS_TABS: Array<"Tất cả" | SandboxStatus> = [
  "Tất cả",
  "Nháp",
  "Chờ kiểm duyệt",
  "Đang hoạt động",
  "Từ chối",
  "Đã kết thúc",
];

const stats = [
  { title: "Phiên đang hoạt động", value: 2, icon: Zap, color: "bg-gold" },
  { title: "Queries test hôm nay", value: "2.656", icon: Code, color: "bg-info" },
];

const availableDatasets = [
  { code: "DV-TCKT-001", name: "Báo cáo tín dụng DN toàn diện" },
  { code: "DV-DN-042", name: "Dữ liệu doanh nghiệp toàn quốc" },
  { code: "SP-TC-002", name: "Chỉ số thị trường CK realtime" },
  { code: "SP-TC-003", name: "Dữ liệu tỷ giá 28 cặp" },
  { code: "SP-TC-006", name: "Bộ DL lịch sử CK 2020-2025" },
];

const securityChecklistItems = [
  "Dữ liệu không rời nguồn",
  "Laplace noise auto-injected",
  "k-anonymity enforced (≥100)",
  "SELECT * bị chặn",
  "Chỉ ghép bảng trên các khoá đã che",
  "Mọi query ghi NDAChain",
  "Export kết quả cần approval",
];

const initialSessions: SandboxSession[] = [
  {
    code: "SBX-S-001",
    status: "Đang hoạt động",
    name: "Phân tích rủi ro tín dụng SME",
    description: "Phân tích phân bố điểm tín dụng SME theo ngành nghề",
    datasets: ["DV-TCKT-001", "DV-DN-042"],
    budget: "68%",
    queries: 42,
    created: "03/04/2026",
    securityChecklist: securityChecklistItems,
  },
  {
    code: "SBX-S-002",
    status: "Đang hoạt động",
    name: "Load test API credit report",
    description: "Test hiệu năng API với 10K concurrent users",
    datasets: ["DV-TCKT-001"],
    budget: "45%",
    queries: 2480,
    created: "02/04/2026",
    securityChecklist: securityChecklistItems,
  },
  {
    code: "SBX-S-003",
    status: "Đã kết thúc",
    name: "Validate schema v2.4",
    description: "So sánh schema v2.3 và v2.4",
    datasets: ["SP-TC-006"],
    budget: "100%",
    queries: 128,
    created: "01/04/2026",
    securityChecklist: securityChecklistItems,
  },
  {
    code: "SBX-S-004",
    status: "Nháp",
    name: "Test schema mới SP-TC-007",
    description: "Kiểm tra schema sản phẩm mới trước khi publish",
    datasets: ["SP-TC-002"],
    budget: "0%",
    queries: 0,
    created: "04/04/2026",
    securityChecklist: securityChecklistItems.slice(0, 4),
  },
  {
    code: "SBX-S-005",
    status: "Chờ kiểm duyệt",
    name: "Phân tích tỷ giá theo phiên",
    description: "Thử nghiệm phân tích biến động tỷ giá 28 cặp",
    datasets: ["SP-TC-003"],
    budget: "0%",
    queries: 0,
    created: "05/04/2026",
    securityChecklist: securityChecklistItems,
  },
  {
    code: "SBX-S-006",
    status: "Từ chối",
    name: "Thử nghiệm join dữ liệu tín dụng",
    description: "Ghép dữ liệu tín dụng và danh sách DN",
    datasets: ["DV-TCKT-001", "DV-DN-042"],
    budget: "0%",
    queries: 0,
    created: "05/04/2026",
    securityChecklist: securityChecklistItems.slice(0, 5),
    rejectReason: "Checklist bảo mật chưa đầy đủ: thiếu chặn SELECT * và ghi NDAChain.",
  },
];

const SellerSandboxList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SandboxSession[]>(initialSessions);
  const [statusFilter, setStatusFilter] = useState<"Tất cả" | SandboxStatus>("Tất cả");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; code: string; name: string }>({
    open: false,
    code: "",
    name: "",
  });
  const [stopDialog, setStopDialog] = useState<{ open: boolean; code: string; name: string }>({
    open: false,
    code: "",
    name: "",
  });

  type SandboxType = "API" | "Dữ liệu" | "Phân tích dữ liệu";
  type DataFormat = "File" | "DB" | "API";

  interface FormState {
    open: boolean;
    mode: "create" | "edit";
    step: 1 | 2 | 3 | 4;
    code: string;
    name: string;
    description: string;
    sandboxType: SandboxType;
    dataFormat: DataFormat;
    exploitMethod: string;
    version: string;
    datasets: string[];
    requestLimit: string;
    rateLimit: string;
    storageLimit: string;
    concurrentSessions: string;
    userLimit: string;
    trialDuration: string;
    autoRenew: boolean;
    expiryPolicy: string;
    termsOfUse: string;
    dataSharingPolicy: string;
    usagePurpose: string;
    exploitRestrictions: string;
    securityChecklist: string[];
    editingCode: string | null;
  }

  const generateNextCode = () => {
    const nums = sessions.map((s) => parseInt(s.code.replace(/\D/g, ""), 10)).filter((n) => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `SBX-S-${String(next).padStart(3, "0")}`;
  };

  const emptyForm = (): Omit<FormState, "open" | "mode" | "editingCode" | "code"> => ({
    step: 1,
    name: "",
    description: "",
    sandboxType: "Dữ liệu",
    dataFormat: "API",
    exploitMethod: "API Call",
    version: "v1.0",
    datasets: [],
    requestLimit: "10000",
    rateLimit: "100 req/s",
    storageLimit: "5 GB",
    concurrentSessions: "3",
    userLimit: "5",
    trialDuration: "30 ngày",
    autoRenew: false,
    expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
    termsOfUse: "",
    dataSharingPolicy: "",
    usagePurpose: "",
    exploitRestrictions: "",
    securityChecklist: [...securityChecklistItems],
  });

  const [formDialog, setFormDialog] = useState<FormState>({
    open: false,
    mode: "create",
    code: "",
    editingCode: null,
    ...emptyForm(),
  });

  const [datasetSearch, setDatasetSearch] = useState("");

  const filteredDatasets = availableDatasets.filter((d) => {
    if (!datasetSearch.trim()) return true;
    const q = datasetSearch.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
  });

  const exploitOptionsFor = (fmt: DataFormat): string[] => {
    if (fmt === "File") return ["Tải về", "Phân tích dữ liệu"];
    if (fmt === "DB") return ["Query", "Phân tích dữ liệu"];
    return ["API Call", "Phân tích dữ liệu"];
  };

  const openCreateDialog = () => {
    setFormDialog({
      open: true,
      mode: "create",
      code: generateNextCode(),
      editingCode: null,
      ...emptyForm(),
    });
    setDatasetSearch("");
  };

  const openEditDialog = (s: SandboxSession) => {
    setFormDialog({
      open: true,
      mode: "edit",
      code: s.code,
      editingCode: s.code,
      ...emptyForm(),
      name: s.name,
      description: s.description,
      datasets: s.datasets,
      securityChecklist: s.securityChecklist,
    });
    setDatasetSearch("");
  };

  const goStep = (delta: number) => {
    setFormDialog((prev) => {
      const next = Math.min(4, Math.max(1, prev.step + delta)) as 1 | 2 | 3 | 4;
      return { ...prev, step: next };
    });
  };

  const handleSave = (asDraft: boolean) => {
    if (!formDialog.name.trim()) {
      toast.error("Vui lòng nhập tên phiên sandbox");
      setFormDialog((prev) => ({ ...prev, step: 1 }));
      return;
    }
    if (formDialog.datasets.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 dataset");
      setFormDialog((prev) => ({ ...prev, step: 2 }));
      return;
    }

    if (formDialog.mode === "create") {
      const newSession: SandboxSession = {
        code: formDialog.code,
        status: asDraft ? "Nháp" : "Chờ kiểm duyệt",
        name: formDialog.name,
        description: formDialog.description,
        datasets: formDialog.datasets,
        budget: "0%",
        queries: 0,
        created: new Date().toLocaleDateString("vi-VN"),
        securityChecklist: formDialog.securityChecklist,
      };
      setSessions((prev) => [...prev, newSession]);
      toast.success(asDraft ? "Đã lưu nháp phiên sandbox" : "Đã gửi phiên sandbox để kiểm duyệt");
    } else {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.code !== formDialog.editingCode) return s;
          const shouldResubmit = !asDraft && (s.status === "Nháp" || s.status === "Từ chối");
          return {
            ...s,
            name: formDialog.name,
            description: formDialog.description,
            datasets: formDialog.datasets,
            securityChecklist: formDialog.securityChecklist,
            status: shouldResubmit ? ("Chờ kiểm duyệt" as SandboxStatus) : s.status,
            rejectReason: shouldResubmit ? undefined : s.rejectReason,
          };
        }),
      );
      const edited = sessions.find((s) => s.code === formDialog.editingCode);
      const willResubmit = !asDraft && edited && (edited.status === "Nháp" || edited.status === "Từ chối");
      toast.success(willResubmit ? "Đã gửi lại phiên sandbox để kiểm duyệt" : "Đã cập nhật phiên sandbox");
    }
    setFormDialog((prev) => ({ ...prev, open: false }));
  };

  const handleSubmitForReview = (code: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.code === code ? { ...s, status: "Chờ kiểm duyệt" as SandboxStatus, rejectReason: undefined } : s,
      ),
    );
    toast.success("Đã gửi phiên sandbox để kiểm duyệt");
  };

  const handleStop = () => {
    setSessions((prev) =>
      prev.map((s) => (s.code === stopDialog.code ? { ...s, status: "Đã kết thúc" as SandboxStatus } : s)),
    );
    setStopDialog({ open: false, code: "", name: "" });
    toast.success("Đã kết thúc phiên sandbox");
  };

  const handleDelete = () => {
    setSessions((prev) => prev.filter((s) => s.code !== deleteDialog.code));
    setDeleteDialog({ open: false, code: "", name: "" });
    toast.success("Đã xóa phiên sandbox");
  };

  const toggleDataset = (code: string) => {
    setFormDialog((prev) => ({
      ...prev,
      datasets: prev.datasets.includes(code) ? prev.datasets.filter((c) => c !== code) : [...prev.datasets, code],
    }));
  };

  const toggleSecurityItem = (item: string) => {
    setFormDialog((prev) => ({
      ...prev,
      securityChecklist: prev.securityChecklist.includes(item)
        ? prev.securityChecklist.filter((i) => i !== item)
        : [...prev.securityChecklist, item],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Danh sách Sandbox</h1>
          <p className="text-base text-muted-foreground mt-2">
            Môi trường isolated để test API, schema, rate limit trước khi publish sản phẩm tới production
          </p>
        </div>
        <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={openCreateDialog}>
          <Plus className="w-4 h-4" /> Tạo phiên sandbox
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === "Tất cả" ? sessions.length : sessions.filter((s) => s.status === tab).length;
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-border hover:bg-muted"
              }`}
            >
              {tab} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Sessions */}
      <div className="space-y-3">
        {sessions
          .filter((s) => statusFilter === "Tất cả" || s.status === statusFilter)
          .map((session) => {
            const canDelete =
              session.status === "Đã kết thúc" || session.status === "Nháp" || session.status === "Từ chối";
            const canStop = session.status === "Đang hoạt động";
            const canEdit =
              session.status === "Nháp" || session.status === "Từ chối" || session.status === "Đang hoạt động";
            const canSubmit = session.status === "Nháp" || session.status === "Từ chối";
            return (
              <Card key={session.code}>
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm text-muted-foreground">{session.code}</span>
                      <Badge className={sandboxStatusStyles[session.status]}>{session.status}</Badge>
                    </div>
                    <p className="font-semibold text-foreground">{session.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Datasets: {session.datasets.join(", ")} · {session.queries} queries · Tạo {session.created}
                    </p>
                    {session.status === "Từ chối" && session.rejectReason && (
                      <p className="text-sm text-destructive mt-1">Lý do từ chối: {session.rejectReason}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => navigate(`/seller/sandbox/${session.code}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Xem chi tiết</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    {canEdit && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditDialog(session)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Chỉnh sửa</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {canSubmit && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-info"
                              onClick={() => handleSubmitForReview(session.code)}
                            >
                              <Send className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            {session.status === "Từ chối" ? "Gửi kiểm duyệt lại" : "Gửi kiểm duyệt"}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {canStop && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-warning"
                              onClick={() => setStopDialog({ open: true, code: session.code, name: session.name })}
                            >
                              <Square className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Kết thúc phiên</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {canDelete && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => setDeleteDialog({ open: true, code: session.code, name: session.name })}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Xóa</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Create/Edit Dialog - 4 step wizard */}
      <Dialog open={formDialog.open} onOpenChange={(open) => setFormDialog((prev) => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formDialog.mode === "create" ? "Tạo phiên sandbox" : "Chỉnh sửa phiên sandbox"}</DialogTitle>
          </DialogHeader>

          {/* Stepper */}
          <div className="flex items-center justify-between gap-2 py-2">
            {[
              { n: 1, label: "Thông tin chung" },
              { n: 2, label: "Thông tin khai thác" },
              { n: 3, label: "Chính sách khai thác" },
              { n: 4, label: "Điều kiện & Bảo mật" },
            ].map((s, idx) => (
              <div key={s.n} className="flex items-center gap-2 flex-1">
                <button
                  type="button"
                  onClick={() => setFormDialog((prev) => ({ ...prev, step: s.n as 1 | 2 | 3 | 4 }))}
                  className={`w-8 h-8 rounded-full text-sm font-semibold flex items-center justify-center shrink-0 ${
                    formDialog.step === s.n
                      ? "bg-primary text-primary-foreground"
                      : formDialog.step > s.n
                        ? "bg-success text-success-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.n}
                </button>
                <span
                  className={`text-xs hidden md:block ${formDialog.step === s.n ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                >
                  {s.label}
                </span>
                {idx < 3 && <div className="flex-1 h-px bg-border" />}
              </div>
            ))}
          </div>

          {/* Step 1: Thông tin chung */}
          {formDialog.step === 1 && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm">Mã phiên</Label>
                <Input value={formDialog.code} disabled />
                <p className="text-xs text-muted-foreground mt-1">Mã phiên do hệ thống tự sinh.</p>
              </div>
              <div>
                <Label className="text-sm">Tên phiên sandbox *</Label>
                <Input
                  value={formDialog.name}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="VD: Phân tích rủi ro tín dụng SME"
                />
              </div>
              <div>
                <Label className="text-sm">Mô tả</Label>
                <Textarea
                  value={formDialog.description}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Mô tả mục đích phiên sandbox"
                  rows={3}
                />
              </div>
              <div>
                <Label className="text-sm">Loại sandbox *</Label>
                <RadioGroup
                  value={formDialog.sandboxType}
                  onValueChange={(v) => setFormDialog((prev) => ({ ...prev, sandboxType: v as SandboxType }))}
                  className="flex flex-wrap gap-6 pt-2"
                >
                  {(["API", "Dữ liệu", "Phân tích dữ liệu"] as SandboxType[]).map((t) => (
                    <label key={t} className="flex items-center gap-2 cursor-pointer">
                      <RadioGroupItem value={t} /> <span className="text-sm">{t}</span>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          {/* Step 2: Thông tin khai thác */}
          {formDialog.step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Định dạng dữ liệu *</Label>
                  <RadioGroup
                    value={formDialog.dataFormat}
                    onValueChange={(v) => {
                      const fmt = v as DataFormat;
                      setFormDialog((prev) => ({
                        ...prev,
                        dataFormat: fmt,
                        exploitMethod: exploitOptionsFor(fmt)[0],
                      }));
                    }}
                    className="flex flex-wrap gap-6 pt-2"
                  >
                    {(["File", "DB", "API"] as DataFormat[]).map((f) => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value={f} /> <span className="text-sm">{f}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
                <div>
                  <Label className="text-sm">Hình thức khai thác *</Label>
                  <RadioGroup
                    value={formDialog.exploitMethod}
                    onValueChange={(v) => setFormDialog((prev) => ({ ...prev, exploitMethod: v }))}
                    className="flex flex-wrap gap-6 pt-2"
                  >
                    {exploitOptionsFor(formDialog.dataFormat).map((opt) => (
                      <label key={opt} className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value={opt} /> <span className="text-sm">{opt}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
              </div>
              <div>
                <Label className="text-sm">Phiên bản</Label>
                <Input
                  value={formDialog.version}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, version: e.target.value }))}
                  placeholder="VD: v1.0"
                />
              </div>
              <div className="space-y-2">
                {" "}
                {/* Thẻ bọc ngoài cùng giúp quản lý khoảng cách */}
                {/* Hàng ngang chứa chữ nhãn và nút dấu hỏi chấm */}
                <div className="flex items-center gap-1">
                  <Label className="text-sm">Phiên bản</Label>

                  <TooltipProvider>
                    <Tooltip delayDuration={100}>
                      {" "}
                      {/* Đợi 1 giây khi hover mới hiện */}
                      <TooltipTrigger asChild>
                        {/* Nút bấm chứa icon dấu hỏi nhỏ */}
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground focus:outline-none"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                      </TooltipTrigger>
                      {/* Nội dung hiển thị của ô Hint */}
                      <TooltipContent
                        side="top"
                        align="start"
                        sideOffset={8}
                        className="bg-popover text-popover-foreground p-2 rounded shadow-md text-xs"
                      >
                        <p>Phiên bản của sandbox mà bạn khởi tạo</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {/* Ô nhập liệu Input nằm hoàn toàn độc lập ở hàng bên dưới */}
                <Input
                  value={formDialog.version}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, version: e.target.value }))}
                  placeholder="VD: v1.0"
                />
              </div>

              <div>
                <Label className="text-sm mb-2 block">Datasets *</Label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm kiếm theo tên, mã dataset..."
                    className="pl-9"
                    value={datasetSearch}
                    onChange={(e) => setDatasetSearch(e.target.value)}
                  />
                </div>
                <div className="border rounded-lg p-3 space-y-1 max-h-48 overflow-y-auto">
                  {filteredDatasets.map((d) => (
                    <label
                      key={d.code}
                      className="flex items-center gap-3 cursor-pointer py-1.5 px-1 rounded hover:bg-muted"
                    >
                      <Checkbox
                        checked={formDialog.datasets.includes(d.code)}
                        onCheckedChange={() => toggleDataset(d.code)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.name}</p>
                        <p className="text-xs text-muted-foreground">{d.code}</p>
                      </div>
                    </label>
                  ))}
                  {filteredDatasets.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-3">Không tìm thấy dataset</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Chính sách khai thác */}
          {formDialog.step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Giới hạn request</Label>
                  <Input
                    value={formDialog.requestLimit}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, requestLimit: e.target.value }))}
                    placeholder="VD: 10000 request/ngày"
                  />
                </div>
                <div>
                  <Label className="text-sm">Giới hạn tốc độ</Label>
                  <Input
                    value={formDialog.rateLimit}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, rateLimit: e.target.value }))}
                    placeholder="VD: 100 req/s"
                  />
                </div>
                <div>
                  <Label className="text-sm">Dung lượng</Label>
                  <Input
                    value={formDialog.storageLimit}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, storageLimit: e.target.value }))}
                    placeholder="VD: 5 GB"
                  />
                </div>
                <div>
                  <Label className="text-sm">Số phiên đồng thời</Label>
                  <Input
                    value={formDialog.concurrentSessions}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, concurrentSessions: e.target.value }))}
                    placeholder="VD: 3"
                  />
                </div>
                <div>
                  <Label className="text-sm">Giới hạn người dùng</Label>
                  <Input
                    value={formDialog.userLimit}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, userLimit: e.target.value }))}
                    placeholder="VD: 5 người"
                  />
                </div>
                <div>
                  <Label className="text-sm">Thời hạn dùng thử</Label>
                  <Input
                    value={formDialog.trialDuration}
                    onChange={(e) => setFormDialog((prev) => ({ ...prev, trialDuration: e.target.value }))}
                    placeholder="VD: 30 ngày"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label className="text-sm">Tự động gia hạn</Label>
                  <p className="text-xs text-muted-foreground">Gia hạn phiên khi gần hết thời hạn dùng thử</p>
                </div>
                <Switch
                  checked={formDialog.autoRenew}
                  onCheckedChange={(c) => setFormDialog((prev) => ({ ...prev, autoRenew: c }))}
                />
              </div>
              <div>
                <Label className="text-sm">Chính sách hết hạn</Label>
                <Select
                  value={formDialog.expiryPolicy}
                  onValueChange={(v) => setFormDialog((prev) => ({ ...prev, expiryPolicy: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn chính sách" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Khóa truy cập & lưu trữ kết quả 7 ngày">
                      Khóa truy cập & lưu trữ kết quả 7 ngày
                    </SelectItem>
                    <SelectItem value="Khóa truy cập & xóa toàn bộ dữ liệu">
                      Khóa truy cập & xóa toàn bộ dữ liệu
                    </SelectItem>
                    <SelectItem value="Chuyển sang chế độ chỉ đọc">Chuyển sang chế độ chỉ đọc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 4: Điều kiện sử dụng & Bảo mật */}
          {formDialog.step === 4 && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm">Điều khoản sử dụng</Label>
                <Textarea
                  value={formDialog.termsOfUse}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, termsOfUse: e.target.value }))}
                  rows={2}
                  placeholder="Điều khoản người dùng phải tuân thủ khi sử dụng phiên sandbox"
                />
              </div>
              <div>
                <Label className="text-sm">Chính sách chia sẻ dữ liệu</Label>
                <Textarea
                  value={formDialog.dataSharingPolicy}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, dataSharingPolicy: e.target.value }))}
                  rows={2}
                  placeholder="Quy định về việc chia sẻ kết quả ra ngoài phiên sandbox"
                />
              </div>
              <div>
                <Label className="text-sm">Mục đích sử dụng</Label>
                <Textarea
                  value={formDialog.usagePurpose}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, usagePurpose: e.target.value }))}
                  rows={2}
                  placeholder="Mục đích khai thác dữ liệu trong phiên này"
                />
              </div>
              <div>
                <Label className="text-sm">Hạn chế khai thác</Label>
                <Textarea
                  value={formDialog.exploitRestrictions}
                  onChange={(e) => setFormDialog((prev) => ({ ...prev, exploitRestrictions: e.target.value }))}
                  rows={2}
                  placeholder="Các hành vi/đối tượng dữ liệu bị hạn chế"
                />
              </div>
              <div>
                <Label className="text-sm mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Checklist bảo mật
                </Label>
                <div className="border rounded-lg p-3 space-y-2">
                  {securityChecklistItems.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-3 cursor-pointer py-1 px-1 rounded hover:bg-muted"
                    >
                      <Checkbox
                        checked={formDialog.securityChecklist.includes(item)}
                        onCheckedChange={() => toggleSecurityItem(item)}
                      />
                      <div className="flex items-center gap-2">
                        <CheckCircle
                          className={`w-3.5 h-3.5 shrink-0 ${formDialog.securityChecklist.includes(item) ? "text-success" : "text-muted-foreground"}`}
                        />
                        <span className="text-sm">{item}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setFormDialog((prev) => ({ ...prev, open: false }))}>
              Hủy
            </Button>
            {formDialog.step > 1 && (
              <Button variant="outline" onClick={() => goStep(-1)}>
                Quay lại
              </Button>
            )}
            {formDialog.step < 4 ? (
              <Button onClick={() => goStep(1)}>Tiếp theo</Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => handleSave(true)}>
                  Lưu nháp
                </Button>
                <Button onClick={() => handleSave(false)}>
                  {formDialog.mode === "create"
                    ? "Gửi kiểm duyệt"
                    : formDialog.editingCode &&
                        sessions.find((s) => s.code === formDialog.editingCode)?.status === "Từ chối"
                      ? "Gửi kiểm duyệt lại"
                      : "Lưu & Gửi kiểm duyệt"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stop Confirmation Dialog */}
      <AlertDialog open={stopDialog.open} onOpenChange={(open) => setStopDialog((prev) => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận kết thúc phiên</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn kết thúc phiên "{stopDialog.name}"? Sau khi kết thúc, phiên sandbox sẽ không thể
              tiếp tục sử dụng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-warning text-warning-foreground hover:bg-warning/90" onClick={handleStop}>
              Kết thúc phiên
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa phiên sandbox</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa phiên "{deleteDialog.name}"? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerSandboxList;
