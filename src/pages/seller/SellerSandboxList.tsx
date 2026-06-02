import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
import {
  Layers,
  Play,
  AlertTriangle,
  StopCircle,
  Database,
  PieChart as PieChartIcon,
  Activity,
  Search,
  Eye,
  ClipboardList,
  FileText as FileTextIcon,
  Pencil,
  Plus,
  Info,
  Shield,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { TablePagination, usePagination } from "@/components/TablePagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SandboxStatus = "Đang hoạt động" | "Sắp hết hạn" | "Chờ kiểm duyệt" | "Từ chối" | "Đã dừng";
type DataFormat = "API" | "File" | "DB";
type KpiKey = "total" | "active" | "expiring" | "stopped";

interface SandboxSession {
  code: string;
  name: string;
  status: SandboxStatus;
  format: DataFormat;
  capacityGB: number;
  usedPercent: number | null;
  created: string; // dd/mm/yyyy
  description: string;
  datasets: string[];
  securityChecklist: string[];
  rejectReason?: string;
}

const securityChecklistItems = [
  "Dữ liệu không rời nguồn",
  "Laplace noise auto-injected",
  "k-anonymity enforced (≥100)",
  "SELECT * bị chặn",
  "Chỉ ghép bảng trên các khoá đã che",
  "Mọi query ghi NDAChain",
  "Export kết quả cần approval",
];

const availableDatasets = [
  { code: "DV-TCKT-001", name: "Báo cáo tín dụng DN toàn diện" },
  { code: "DV-DN-042", name: "Dữ liệu doanh nghiệp toàn quốc" },
  { code: "SP-TC-002", name: "Chỉ số thị trường CK realtime" },
  { code: "SP-TC-003", name: "Dữ liệu tỷ giá 28 cặp" },
  { code: "SP-TC-006", name: "Bộ DL lịch sử CK 2020-2025" },
];

const initialSessions: SandboxSession[] = [
  { code: "SBX00012", name: "Sandbox Dân cư", status: "Đang hoạt động", format: "API", capacityGB: 50, usedPercent: 45, created: "15/05/2026", description: "Khai thác dữ liệu dân cư phục vụ phân tích nhân khẩu học", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00011", name: "Sandbox Doanh nghiệp", status: "Đang hoạt động", format: "File", capacityGB: 100, usedPercent: 60, created: "10/05/2026", description: "Tải file dữ liệu doanh nghiệp toàn quốc", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00010", name: "Sandbox Đất đai", status: "Sắp hết hạn", format: "API", capacityGB: 200, usedPercent: 85, created: "05/05/2026", description: "Tra cứu thông tin thửa đất theo toạ độ", datasets: ["DV-TCKT-001"], securityChecklist: securityChecklistItems },
  { code: "SBX00009", name: "Sandbox Hộ tịch", status: "Chờ kiểm duyệt", format: "DB", capacityGB: 20, usedPercent: null, created: "02/05/2026", description: "Truy vấn dữ liệu hộ tịch cho nghiệp vụ định danh", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00008", name: "Sandbox Bảo hiểm", status: "Từ chối", format: "File", capacityGB: 80, usedPercent: null, created: "28/04/2026", description: "Bộ dữ liệu bảo hiểm xã hội theo địa phương", datasets: ["DV-TCKT-001"], securityChecklist: securityChecklistItems.slice(0, 5), rejectReason: "Checklist bảo mật chưa đầy đủ" },
  { code: "SBX00007", name: "Sandbox Giáo dục", status: "Đã dừng", format: "API", capacityGB: 30, usedPercent: 10, created: "18/04/2026", description: "Khai thác dữ liệu giáo dục công lập", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00006", name: "Sandbox Y tế", status: "Đang hoạt động", format: "API", capacityGB: 40, usedPercent: 50, created: "15/04/2026", description: "Phân tích chỉ số y tế cộng đồng", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00005", name: "Sandbox Giao thông", status: "Đang hoạt động", format: "File", capacityGB: 35, usedPercent: 30, created: "10/04/2026", description: "Tải file dữ liệu lưu lượng giao thông", datasets: ["SP-TC-006"], securityChecklist: securityChecklistItems },
  { code: "SBX00004", name: "Sandbox Thuế", status: "Đang hoạt động", format: "API", capacityGB: 25, usedPercent: 35, created: "05/04/2026", description: "Tra cứu nghĩa vụ thuế doanh nghiệp", datasets: ["DV-TCKT-001"], securityChecklist: securityChecklistItems },
  { code: "SBX00003", name: "Sandbox Hải quan", status: "Đang hoạt động", format: "File", capacityGB: 30, usedPercent: 42, created: "01/04/2026", description: "Bộ dữ liệu kim ngạch XNK theo tháng", datasets: ["SP-TC-006"], securityChecklist: securityChecklistItems },
  { code: "SBX00002", name: "Sandbox Lao động", status: "Đang hoạt động", format: "API", capacityGB: 40, usedPercent: 58, created: "25/03/2026", description: "Khai thác dữ liệu thị trường lao động", datasets: ["DV-DN-042"], securityChecklist: securityChecklistItems },
  { code: "SBX00001", name: "Sandbox Tư pháp", status: "Đang hoạt động", format: "DB", capacityGB: 30, usedPercent: 25, created: "20/03/2026", description: "Truy vấn dữ liệu lý lịch tư pháp", datasets: ["DV-TCKT-001"], securityChecklist: securityChecklistItems },
];

const STATUS_DOT: Record<SandboxStatus, string> = {
  "Đang hoạt động": "bg-success",
  "Sắp hết hạn": "bg-warning",
  "Chờ kiểm duyệt": "bg-info",
  "Từ chối": "bg-destructive",
  "Đã dừng": "bg-muted-foreground",
};

const STATUS_PILL: Record<SandboxStatus, string> = {
  "Đang hoạt động": "bg-success/15 text-success border-success/30",
  "Sắp hết hạn": "bg-warning/15 text-warning border-warning/40",
  "Chờ kiểm duyệt": "bg-info/15 text-info border-info/30",
  "Từ chối": "bg-destructive/15 text-destructive border-destructive/30",
  "Đã dừng": "bg-muted text-muted-foreground border-border",
};

const FORMAT_PILL: Record<DataFormat, string> = {
  API: "bg-info/15 text-info border-info/30",
  File: "bg-gold/15 text-gold border-gold/40",
  DB: "bg-primary/10 text-primary border-primary/30",
};

const PIE_COLORS = ["hsl(var(--info))", "hsl(var(--gold))", "hsl(var(--primary))"];

const lineData = {
  Tuần: [
    { label: "T2", value: 120 }, { label: "T3", value: 185 }, { label: "T4", value: 240 },
    { label: "T5", value: 210 }, { label: "T6", value: 320 }, { label: "T7", value: 280 }, { label: "CN", value: 295 },
  ],
  Tháng: [
    { label: "Ngày 1", value: 280 }, { label: "Ngày 5", value: 340 },
    { label: "Ngày 10", value: 420 }, { label: "Ngày 15", value: 460 },
    { label: "Ngày 20", value: 540 }, { label: "Ngày 25", value: 620 },
    { label: "Ngày 30", value: 720 },
  ],
  Năm: [
    { label: "T1", value: 1200 }, { label: "T2", value: 1400 }, { label: "T3", value: 1800 },
    { label: "T4", value: 2100 }, { label: "T5", value: 2400 }, { label: "T6", value: 2200 },
    { label: "T7", value: 2800 }, { label: "T8", value: 3100 }, { label: "T9", value: 3400 },
    { label: "T10", value: 3650 }, { label: "T11", value: 3900 }, { label: "T12", value: 4200 },
  ],
};

const SellerSandboxList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SandboxSession[]>(initialSessions);
  const [activeKpi, setActiveKpi] = useState<KpiKey>("total");
  const [search, setSearch] = useState("");
  const [statusDropdown, setStatusDropdown] = useState<string>("Tất cả");
  const [formatDropdown, setFormatDropdown] = useState<string>("Tất cả");
  const [chartRange, setChartRange] = useState<"Tuần" | "Tháng" | "Năm">("Tháng");
  const [stopDialog, setStopDialog] = useState<{ open: boolean; code: string; name: string }>({ open: false, code: "", name: "" });
  const [stopConfirmText, setStopConfirmText] = useState("");
  const [regDialog, setRegDialog] = useState<{ open: boolean; session: SandboxSession | null }>({ open: false, session: null });


  // ----- Edit & resubmit wizard state (chỉ cho "Từ chối") -----
  type SandboxType = "API" | "Dữ liệu" | "Phân tích dữ liệu";
  interface FormState {
    open: boolean;
    step: 1 | 2 | 3 | 4;
    code: string;
    editingCode: string | null;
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
  }
  const emptyForm = (): Omit<FormState, "open" | "editingCode" | "code"> => ({
    step: 1, name: "", description: "", sandboxType: "Dữ liệu", dataFormat: "API",
    exploitMethod: "API Call", version: "v1.0", datasets: [], requestLimit: "10000",
    rateLimit: "100 req/s", storageLimit: "5 GB", concurrentSessions: "3", userLimit: "5",
    trialDuration: "30 ngày", autoRenew: false, expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
    termsOfUse: "", dataSharingPolicy: "", usagePurpose: "", exploitRestrictions: "",
    securityChecklist: [...securityChecklistItems],
  });
  const [formDialog, setFormDialog] = useState<FormState>({ open: false, code: "", editingCode: null, ...emptyForm() });
  const [datasetSearch, setDatasetSearch] = useState("");
  const filteredDatasets = availableDatasets.filter((d) => {
    if (!datasetSearch.trim()) return true;
    const q = datasetSearch.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
  });
  const exploitOptionsFor = (fmt: DataFormat) =>
    fmt === "File" ? ["Tải về", "Phân tích dữ liệu"] : fmt === "DB" ? ["Query", "Phân tích dữ liệu"] : ["API Call", "Phân tích dữ liệu"];

  const openEditDialog = (s: SandboxSession) => {
    setFormDialog({
      open: true, code: s.code, editingCode: s.code, ...emptyForm(),
      name: s.name, description: s.description, datasets: s.datasets, securityChecklist: s.securityChecklist,
      dataFormat: s.format, exploitMethod: exploitOptionsFor(s.format)[0],
    });
    setDatasetSearch("");
  };
  const toggleDataset = (code: string) =>
    setFormDialog((p) => ({ ...p, datasets: p.datasets.includes(code) ? p.datasets.filter((c) => c !== code) : [...p.datasets, code] }));
  const toggleSecurityItem = (item: string) =>
    setFormDialog((p) => ({ ...p, securityChecklist: p.securityChecklist.includes(item) ? p.securityChecklist.filter((i) => i !== item) : [...p.securityChecklist, item] }));
  const goStep = (delta: number) =>
    setFormDialog((p) => ({ ...p, step: Math.min(4, Math.max(1, p.step + delta)) as 1 | 2 | 3 | 4 }));
  const handleResubmit = () => {
    if (!formDialog.name.trim()) { toast.error("Vui lòng nhập tên sandbox"); setFormDialog((p) => ({ ...p, step: 1 })); return; }
    if (formDialog.datasets.length === 0) { toast.error("Vui lòng chọn ít nhất 1 dataset"); setFormDialog((p) => ({ ...p, step: 2 })); return; }
    setSessions((prev) => prev.map((s) => s.code !== formDialog.editingCode ? s : {
      ...s, name: formDialog.name, description: formDialog.description, datasets: formDialog.datasets,
      securityChecklist: formDialog.securityChecklist, format: formDialog.dataFormat,
      status: "Chờ kiểm duyệt" as SandboxStatus, rejectReason: undefined,
    }));
    toast.success("Đã gửi lại yêu cầu kiểm duyệt");
    setFormDialog((p) => ({ ...p, open: false }));
  };

  const handleStop = () => {
    if (stopConfirmText.trim().toUpperCase() !== "YES") {
      toast.error("Vui lòng nhập đúng 'YES' để xác nhận dừng sandbox");
      return;
    }
    setSessions((prev) => prev.map((s) => s.code === stopDialog.code ? { ...s, status: "Đã dừng" as SandboxStatus } : s));
    setStopDialog({ open: false, code: "", name: "" });
    setStopConfirmText("");
    toast.success("Đã dừng sandbox");
  };


  // ---- KPI counts ----
  const counts = useMemo(() => ({
    total: sessions.length,
    active: sessions.filter((s) => s.status === "Đang hoạt động").length,
    expiring: sessions.filter((s) => s.status === "Sắp hết hạn").length,
    stopped: sessions.filter((s) => s.status === "Đã dừng").length,
  }), [sessions]);

  // KPI hiển thị theo spec mockup (12/08/02/02). Bộ lọc bảng vẫn dùng counts thật.
  const kpiCards: { key: KpiKey; label: string; icon: typeof Layers; value: number; sub: string }[] = [
    { key: "total", label: "Tổng sandbox", icon: Layers, value: 12, sub: "Bạn đã tạo" },
    { key: "active", label: "Đang hoạt động", icon: Play, value: 8, sub: "Đang chạy" },
    { key: "expiring", label: "Sắp hết hạn", icon: AlertTriangle, value: 2, sub: "Trong 7 ngày" },
    { key: "stopped", label: "Đã dừng", icon: StopCircle, value: 2, sub: "Ngừng hoạt động" },
  ];

  // ---- Capacity banner ----
  const usedGB = 680;
  const totalGB = 1024;
  const usedPct = Math.round((usedGB / totalGB) * 100);

  // ---- Pie data ----
  const formatCounts = useMemo(() => {
    const c = { API: 0, File: 0, DB: 0 } as Record<DataFormat, number>;
    sessions.forEach((s) => { c[s.format] += 1; });
    return c;
  }, [sessions]);
  const pieData = [
    { name: "API", value: formatCounts.API },
    { name: "File", value: formatCounts.File },
    { name: "Database", value: formatCounts.DB },
  ];

  // ---- Filtered table ----
  const filteredSessions = useMemo(() => {
    let list = sessions;
    if (activeKpi === "active") list = list.filter((s) => s.status === "Đang hoạt động");
    else if (activeKpi === "expiring") list = list.filter((s) => s.status === "Sắp hết hạn");
    else if (activeKpi === "stopped") list = list.filter((s) => s.status === "Đã dừng");
    if (statusDropdown !== "Tất cả") list = list.filter((s) => s.status === statusDropdown);
    if (formatDropdown !== "Tất cả") list = list.filter((s) => s.format === formatDropdown);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q));
    }
    return list;
  }, [sessions, activeKpi, statusDropdown, formatDropdown, search]);

  const pg = usePagination(filteredSessions);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Danh sách Sandbox</h1>
          <p className="text-base text-muted-foreground mt-2">
            Môi trường isolated để test API, schema, rate limit trước khi publish sản phẩm tới production
          </p>
        </div>
        <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={() => navigate("/seller/sandbox/new")}>
          <Plus className="w-4 h-4" /> Tạo sandbox
        </Button>
      </div>

      {/* Dashboard – Lớp 1: KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => {
          const active = activeKpi === k.key;
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => setActiveKpi(k.key)}
              className={`relative text-left rounded-lg border bg-card p-5 transition-all hover:shadow-md ${
                active ? "border-primary ring-1 ring-primary/30" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{k.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{String(k.value).padStart(2, "0")}</p>
                  <p className="text-sm text-muted-foreground mt-1">{k.sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              {active && <div className="absolute left-3 right-3 bottom-0 h-1 rounded-t bg-primary" />}
            </button>
          );
        })}
      </div>

      {/* Dashboard – Lớp 2: Capacity banner */}
      <Card>
        <CardContent className="p-5 flex items-center gap-5">
          <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-base font-semibold text-foreground">Tổng dung lượng đang sử dụng</p>
              <p className="text-sm text-muted-foreground">{usedGB} GB / 1 TB · {usedPct}%</p>
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <p className="text-3xl font-bold text-foreground">{usedGB} GB</p>
              <p className="text-sm text-muted-foreground">{counts.total} sandbox</p>
            </div>
            <Progress value={usedPct} className="mt-3 h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Dashboard – Lớp 3: 2 charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <PieChartIcon className="w-4 h-4 text-primary" />
              <p className="text-base font-semibold text-foreground">Phân bố khai thác</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-44 h-44 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" innerRadius={50} outerRadius={75} paddingAngle={2}>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} />
                      ))}
                    </Pie>
                    <RTooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-2xl font-bold text-foreground">{counts.total}</p>
                  <p className="text-xs text-muted-foreground">sandbox</p>
                </div>
              </div>
              <ul className="flex-1 space-y-2">
                {pieData.map((d, i) => (
                  <li key={d.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                      {d.name}
                    </span>
                    <span className="font-semibold text-foreground">{d.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Line */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <p className="text-base font-semibold text-foreground">Lượt tương tác sandbox</p>
              </div>
              <div className="flex rounded-md border bg-muted/40 p-0.5">
                {(["Tuần", "Tháng", "Năm"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setChartRange(r)}
                    className={`px-3 py-1 text-xs rounded transition-colors ${
                      chartRange === r ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData[chartRange]} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <RTooltip />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter bar */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên sandbox…" className="pl-9" />
          </div>
          <Select value={statusDropdown} onValueChange={setStatusDropdown}>
            <SelectTrigger className="w-full md:w-56"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Tất cả">Trạng thái: Tất cả</SelectItem>
              {(["Đang hoạt động", "Sắp hết hạn", "Chờ kiểm duyệt", "Từ chối", "Đã dừng"] as SandboxStatus[]).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={formatDropdown} onValueChange={setFormatDropdown}>
            <SelectTrigger className="w-full md:w-56"><SelectValue placeholder="Loại khai thác" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Tất cả">Loại khai thác: Tất cả</SelectItem>
              <SelectItem value="API">API</SelectItem>
              <SelectItem value="File">File</SelectItem>
              <SelectItem value="DB">DB</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">STT</TableHead>
                <TableHead>Mã sandbox</TableHead>
                <TableHead>Tên sandbox</TableHead>
                <TableHead>Hình thức</TableHead>
                <TableHead>Dung lượng</TableHead>
                <TableHead className="w-44">% đã dùng</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pg.paged.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground py-8">Không có sandbox phù hợp</TableCell>
                </TableRow>
              )}
              {pg.paged.map((s, idx) => (
                <TableRow key={s.code}>
                  <TableCell>{(pg.page - 1) * pg.pageSize + idx + 1}</TableCell>
                  <TableCell className="font-medium">{s.code}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={FORMAT_PILL[s.format]}>{s.format}</Badge>
                  </TableCell>
                  <TableCell>{s.capacityGB} GB</TableCell>
                  <TableCell>
                    {s.usedPercent === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Progress value={s.usedPercent} className="h-1.5 flex-1" />
                        <span className="text-sm tabular-nums w-10 text-right">{s.usedPercent}%</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{s.created}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs ${STATUS_PILL[s.status]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[s.status]}`} />
                      {s.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <TooltipProvider>
                        {(s.status === "Chờ kiểm duyệt" || s.status === "Từ chối") && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setRegDialog({ open: true, session: s })}>
                                <ClipboardList className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Xem đơn đăng ký</TooltipContent>
                          </Tooltip>
                        )}
                        {(s.status === "Đang hoạt động" || s.status === "Sắp hết hạn" || s.status === "Đã dừng") && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/seller/sandbox/${s.code}`)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{s.status === "Đã dừng" ? "Xem lại" : "Xem chi tiết"}</TooltipContent>
                          </Tooltip>
                        )}
                        {(s.status === "Đang hoạt động" || s.status === "Sắp hết hạn") && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-warning" onClick={() => { setStopConfirmText(""); setStopDialog({ open: true, code: s.code, name: s.name }); }}>
                                <StopCircle className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Dừng hoạt động</TooltipContent>
                          </Tooltip>
                        )}
                      </TooltipProvider>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={pg.page} pageSize={pg.pageSize} total={pg.total} totalPages={pg.totalPages} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
        </CardContent>
      </Card>


      {/* Quy ước thao tác */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-info" />
            <p className="text-base font-semibold text-foreground">Quy ước thao tác</p>
          </div>
          <p className="text-sm text-muted-foreground mb-3">Bảng tham chiếu các nút thao tác hiển thị theo từng trạng thái của sandbox.</p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Thao tác khả dụng</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { status: "Đang hoạt động" as SandboxStatus, actions: [{ icon: Eye, label: "Xem chi tiết" }, { icon: StopCircle, label: "Dừng hoạt động" }] },
                { status: "Sắp hết hạn" as SandboxStatus, actions: [{ icon: Eye, label: "Xem chi tiết" }, { icon: StopCircle, label: "Dừng hoạt động" }] },
                { status: "Chờ kiểm duyệt" as SandboxStatus, actions: [{ icon: ClipboardList, label: "Xem đơn đăng ký" }] },
                { status: "Từ chối" as SandboxStatus, actions: [{ icon: ClipboardList, label: "Xem đơn đăng ký (kèm Chỉnh sửa)" }] },
                { status: "Đã dừng" as SandboxStatus, actions: [{ icon: Eye, label: "Xem lại" }] },
              ].map((row) => (
                <TableRow key={row.status}>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs ${STATUS_PILL[row.status]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[row.status]}`} />
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-3">
                      {row.actions.map(({ icon: Icon, label }) => (
                        <span key={label} className="inline-flex items-center gap-1.5 text-sm">
                          <span className="w-7 h-7 rounded border bg-muted/40 flex items-center justify-center">
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          {label}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Stop dialog - yêu cầu gõ YES */}
      <AlertDialog open={stopDialog.open} onOpenChange={(open) => { if (!open) setStopConfirmText(""); setStopDialog((p) => ({ ...p, open })); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận dừng sandbox</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn dừng sandbox <span className="font-semibold text-foreground">{stopDialog.name}</span>? Hành động này sẽ ngừng mọi tiến trình đang chạy và không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label className="text-sm">Để xác nhận, nhập <span className="font-semibold text-foreground">YES</span> vào ô bên dưới</Label>
            <Input value={stopConfirmText} onChange={(e) => setStopConfirmText(e.target.value)} placeholder="Gõ YES để xác nhận" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setStopConfirmText("")}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleStop(); }}
              disabled={stopConfirmText.trim().toUpperCase() !== "YES"}
              className="bg-warning text-warning-foreground hover:bg-warning/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              Dừng hoạt động
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Xem đơn đăng ký - giống Bước 5 "Kiểm tra kết quả" của trang Tạo sandbox (5 bước) */}
      <Dialog open={regDialog.open} onOpenChange={(open) => setRegDialog((p) => ({ ...p, open }))}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Đơn đăng ký sandbox {regDialog.session?.code}</DialogTitle>
          </DialogHeader>
          {regDialog.session && (() => {
            const s = regDialog.session;
            const fmtLabel: Record<DataFormat, "File" | "Database" | "API"> = { File: "File", DB: "Database", API: "API" };
            const dataFormat = fmtLabel[s.format];
            const exploitMethod = dataFormat === "File" ? "Preview" : dataFormat === "Database" ? "Query" : "Call request";
            const review = {
              datasetFileName: "dang-ky-nguon-dataset.pdf",
              licenseFileName: "giay-phep-dang-ky.pdf",
              version: "v1.0",
              fileAttachmentName: "du-lieu-dinh-kem.csv",
              dbDemoLink: "postgres://demo.sandulieu.vn:5432/sandbox_demo",
              apiType: "REST",
              apiBaseUrl: "https://api.sandulieu.vn/sandbox/v1",
              queryLimit: "1000",
              dbConstraints: "Bắt buộc LIMIT ≤ 10000, chặn DROP/DELETE",
              requestLimit: "10000",
              rateNumber: "100",
              rateUnit: "req/s",
              storageNumber: String(s.capacityGB),
              storageUnit: "GB",
              concurrentSessions: "3",
              totalSessions: "50",
              trialDays: "30",
              expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
              termsOfUse: "Tuân thủ Luật An toàn thông tin và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.",
              dataSharingPolicy: "Dữ liệu chỉ phục vụ thử nghiệm nội bộ, không chia sẻ với bên thứ ba.",
              usagePurpose: s.description,
              exploitRestrictions: "Không sử dụng cho mục đích thương mại trong giai đoạn sandbox.",
            };
            const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
              <tr className="border-b last:border-0">
                <td className="py-2 pr-4 pl-3 text-sm text-muted-foreground w-1/3 align-top">{k}</td>
                <td className="py-2 pr-3 text-sm text-foreground align-top">{v || <span className="text-muted-foreground italic">—</span>}</td>
              </tr>
            );
            const FileLink = ({ name }: { name: string }) => (
              <a href="#" className="inline-flex items-center gap-1 text-info hover:underline" onClick={(e) => { e.preventDefault(); toast.info(`Xem tệp: ${name}`); }}>
                <FileTextIcon className="w-4 h-4" /> {name}
              </a>
            );
            return (
              <div className="space-y-6">
                {s.status === "Từ chối" && s.rejectReason && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 flex items-start gap-2">
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    <div className="text-sm">
                      <p className="font-semibold text-destructive">Lý do từ chối</p>
                      <p className="text-foreground mt-0.5">{s.rejectReason}</p>
                    </div>
                  </div>
                )}
                <p className="text-sm text-muted-foreground">Nội dung đơn đăng ký sandbox đã gửi kiểm duyệt — tổng hợp từ 4 bước nhập liệu.</p>
                <div>
                  <h3 className="font-semibold mb-2 text-base">1. Thông tin chung</h3>
                  <table className="w-full border rounded-lg overflow-hidden">
                    <tbody>
                      <Row k="Mã sandbox" v={s.code} />
                      <Row k="Tên sandbox" v={s.name} />
                      <Row k="Mô tả" v={s.description} />
                      <Row k="Đăng ký nguồn Dataset" v={<FileLink name={review.datasetFileName} />} />
                      <Row k="Giấy phép đăng ký" v={<FileLink name={review.licenseFileName} />} />
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-base">2. Thông tin khai thác</h3>
                  <table className="w-full border rounded-lg overflow-hidden">
                    <tbody>
                      <Row k="Định dạng dữ liệu" v={dataFormat} />
                      <Row k="Hình thức khai thác" v={exploitMethod} />
                      <Row k="Phiên bản" v={review.version} />
                      {dataFormat === "File" && <Row k="Dữ liệu đính kèm" v={<FileLink name={review.fileAttachmentName} />} />}
                      {dataFormat === "Database" && <Row k="Database demo" v={<span className="break-all">{review.dbDemoLink}</span>} />}
                      {dataFormat === "API" && (
                        <>
                          <Row k="Kiểu API" v={review.apiType} />
                          <Row k="Base URL" v={review.apiBaseUrl} />
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-base">3. Chính sách khai thác</h3>
                  <table className="w-full border rounded-lg overflow-hidden">
                    <tbody>
                      {dataFormat === "Database" && (
                        <>
                          <Row k="Giới hạn số lượng query" v={review.queryLimit} />
                          <Row k="Ràng buộc an toàn" v={review.dbConstraints} />
                        </>
                      )}
                      {dataFormat === "API" && (
                        <>
                          <Row k="Giới hạn số request" v={review.requestLimit} />
                          <Row k="Giới hạn tốc độ" v={`${review.rateNumber} ${review.rateUnit}`} />
                        </>
                      )}
                      <Row k="Dung lượng" v={`${review.storageNumber} ${review.storageUnit}`} />
                      <Row k="Số phiên đồng thời" v={`${review.concurrentSessions} phiên`} />
                      <Row k="Tổng số phiên" v={`${review.totalSessions} phiên`} />
                      <Row k="Thời gian dùng thử" v={`${review.trialDays} ngày`} />
                      <Row k="Chính sách hết hạn" v={review.expiryPolicy} />
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-base">4. Điều khoản bảo mật</h3>
                  <table className="w-full border rounded-lg overflow-hidden">
                    <tbody>
                      <Row k="Điều khoản sử dụng" v={review.termsOfUse} />
                      <Row k="Chính sách chia sẻ dữ liệu" v={review.dataSharingPolicy} />
                      <Row k="Mục đích sử dụng" v={review.usagePurpose} />
                      <Row k="Hạn chế khai thác" v={review.exploitRestrictions} />
                      <Row
                        k="Checklist bảo mật"
                        v={s.securityChecklist.length ? (
                          <ul className="list-disc pl-5 space-y-0.5">
                            {securityChecklistItems.filter((i) => s.securityChecklist.includes(i)).map((i) => (
                              <li key={i}>{i}</li>
                            ))}
                          </ul>
                        ) : ""}
                      />
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setRegDialog({ open: false, session: null })}>Đóng</Button>
            {regDialog.session?.status === "Từ chối" && (
              <Button
                className="gap-2"
                onClick={() => {
                  const code = regDialog.session!.code;
                  setRegDialog({ open: false, session: null });
                  navigate(`/seller/sandbox/new?edit=${code}`);
                }}
              >
                <Pencil className="w-4 h-4" /> Chỉnh sửa
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>



      {/* Edit & Resubmit wizard (chỉ áp dụng cho sandbox "Từ chối") */}
      <Dialog open={formDialog.open} onOpenChange={(open) => setFormDialog((p) => ({ ...p, open }))}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sửa đơn đăng ký sandbox</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-between gap-2 py-2">
            {[{ n: 1, label: "Thông tin chung" }, { n: 2, label: "Thông tin khai thác" }, { n: 3, label: "Chính sách khai thác" }, { n: 4, label: "Điều kiện & Bảo mật" }].map((s, idx) => (
              <div key={s.n} className="flex items-center gap-2 flex-1">
                <button
                  type="button"
                  onClick={() => setFormDialog((p) => ({ ...p, step: s.n as 1 | 2 | 3 | 4 }))}
                  className={`w-8 h-8 rounded-full text-sm font-semibold flex items-center justify-center shrink-0 ${
                    formDialog.step === s.n ? "bg-primary text-primary-foreground"
                      : formDialog.step > s.n ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >{s.n}</button>
                <span className={`text-xs hidden md:block ${formDialog.step === s.n ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
                {idx < 3 && <div className="flex-1 h-px bg-border" />}
              </div>
            ))}
          </div>

          {formDialog.step === 1 && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm">Mã sandbox</Label>
                <Input value={formDialog.code} disabled />
              </div>
              <div>
                <Label className="text-sm">Tên sandbox *</Label>
                <Input value={formDialog.name} onChange={(e) => setFormDialog((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <Label className="text-sm">Mô tả</Label>
                <Textarea value={formDialog.description} onChange={(e) => setFormDialog((p) => ({ ...p, description: e.target.value }))} rows={3} />
              </div>
            </div>
          )}

          {formDialog.step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Định dạng dữ liệu *</Label>
                  <RadioGroup value={formDialog.dataFormat} onValueChange={(v) => {
                    const fmt = v as DataFormat;
                    setFormDialog((p) => ({ ...p, dataFormat: fmt, exploitMethod: exploitOptionsFor(fmt)[0] }));
                  }} className="flex flex-wrap gap-6 pt-2">
                    {(["File", "DB", "API"] as DataFormat[]).map((f) => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value={f} /> <span className="text-sm">{f}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
                <div>
                  <Label className="text-sm">Hình thức khai thác *</Label>
                  <RadioGroup value={formDialog.exploitMethod} onValueChange={(v) => setFormDialog((p) => ({ ...p, exploitMethod: v }))} className="flex flex-wrap gap-6 pt-2">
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
                <Input value={formDialog.version} onChange={(e) => setFormDialog((p) => ({ ...p, version: e.target.value }))} />
              </div>
              <div>
                <Label className="text-sm mb-2 block">Datasets *</Label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm kiếm dataset..." className="pl-9" value={datasetSearch} onChange={(e) => setDatasetSearch(e.target.value)} />
                </div>
                <div className="border rounded-lg p-3 space-y-1 max-h-48 overflow-y-auto">
                  {filteredDatasets.map((d) => (
                    <label key={d.code} className="flex items-center gap-3 cursor-pointer py-1.5 px-1 rounded hover:bg-muted">
                      <Checkbox checked={formDialog.datasets.includes(d.code)} onCheckedChange={() => toggleDataset(d.code)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{d.name}</p>
                        <p className="text-xs text-muted-foreground">{d.code}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {formDialog.step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label className="text-sm">Giới hạn request</Label><Input value={formDialog.requestLimit} onChange={(e) => setFormDialog((p) => ({ ...p, requestLimit: e.target.value }))} /></div>
                <div><Label className="text-sm">Giới hạn tốc độ</Label><Input value={formDialog.rateLimit} onChange={(e) => setFormDialog((p) => ({ ...p, rateLimit: e.target.value }))} /></div>
                <div><Label className="text-sm">Dung lượng</Label><Input value={formDialog.storageLimit} onChange={(e) => setFormDialog((p) => ({ ...p, storageLimit: e.target.value }))} /></div>
                <div><Label className="text-sm">Số phiên đồng thời</Label><Input value={formDialog.concurrentSessions} onChange={(e) => setFormDialog((p) => ({ ...p, concurrentSessions: e.target.value }))} /></div>
                <div><Label className="text-sm">Giới hạn người dùng</Label><Input value={formDialog.userLimit} onChange={(e) => setFormDialog((p) => ({ ...p, userLimit: e.target.value }))} /></div>
                <div><Label className="text-sm">Thời hạn dùng thử</Label><Input value={formDialog.trialDuration} onChange={(e) => setFormDialog((p) => ({ ...p, trialDuration: e.target.value }))} /></div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div><Label className="text-sm">Tự động gia hạn</Label></div>
                <Switch checked={formDialog.autoRenew} onCheckedChange={(c) => setFormDialog((p) => ({ ...p, autoRenew: c }))} />
              </div>
              <div>
                <Label className="text-sm">Chính sách hết hạn</Label>
                <Select value={formDialog.expiryPolicy} onValueChange={(v) => setFormDialog((p) => ({ ...p, expiryPolicy: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Khóa truy cập & lưu trữ kết quả 7 ngày">Khóa truy cập & lưu trữ kết quả 7 ngày</SelectItem>
                    <SelectItem value="Khóa truy cập & xóa toàn bộ dữ liệu">Khóa truy cập & xóa toàn bộ dữ liệu</SelectItem>
                    <SelectItem value="Chuyển sang chế độ chỉ đọc">Chuyển sang chế độ chỉ đọc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {formDialog.step === 4 && (
            <div className="space-y-4">
              <div><Label className="text-sm">Điều khoản sử dụng</Label><Textarea value={formDialog.termsOfUse} onChange={(e) => setFormDialog((p) => ({ ...p, termsOfUse: e.target.value }))} rows={2} /></div>
              <div><Label className="text-sm">Chính sách chia sẻ dữ liệu</Label><Textarea value={formDialog.dataSharingPolicy} onChange={(e) => setFormDialog((p) => ({ ...p, dataSharingPolicy: e.target.value }))} rows={2} /></div>
              <div><Label className="text-sm">Mục đích sử dụng</Label><Textarea value={formDialog.usagePurpose} onChange={(e) => setFormDialog((p) => ({ ...p, usagePurpose: e.target.value }))} rows={2} /></div>
              <div><Label className="text-sm">Hạn chế khai thác</Label><Textarea value={formDialog.exploitRestrictions} onChange={(e) => setFormDialog((p) => ({ ...p, exploitRestrictions: e.target.value }))} rows={2} /></div>
              <div>
                <Label className="text-sm mb-2 flex items-center gap-2"><Shield className="w-4 h-4" /> Checklist bảo mật</Label>
                <div className="border rounded-lg p-3 space-y-2">
                  {securityChecklistItems.map((item) => (
                    <label key={item} className="flex items-center gap-3 cursor-pointer py-1 px-1 rounded hover:bg-muted">
                      <Checkbox checked={formDialog.securityChecklist.includes(item)} onCheckedChange={() => toggleSecurityItem(item)} />
                      <div className="flex items-center gap-2">
                        <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${formDialog.securityChecklist.includes(item) ? "text-success" : "text-muted-foreground"}`} />
                        <span className="text-sm">{item}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setFormDialog((p) => ({ ...p, open: false }))}>Hủy</Button>
            {formDialog.step > 1 && <Button variant="outline" onClick={() => goStep(-1)}>Quay lại</Button>}
            {formDialog.step < 4 ? (
              <Button onClick={() => goStep(1)}>Tiếp theo</Button>
            ) : (
              <Button onClick={handleResubmit}>Gửi kiểm duyệt lại</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerSandboxList;
