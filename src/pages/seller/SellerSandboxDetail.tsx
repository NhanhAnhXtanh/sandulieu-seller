import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Clock, Eye, BarChart3, Users, FileUp, File, Download,
  ClipboardList, CircleStop, FileText as FileTextIcon,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend,
} from "recharts";

type SandboxStatus = "Đang hoạt động" | "Sắp hết hạn" | "Chờ kiểm duyệt" | "Từ chối" | "Đã dừng";
type DataFormat = "API" | "File" | "DB";

const STATUS_PILL: Record<SandboxStatus, string> = {
  "Đang hoạt động": "bg-success/15 text-success border-success/30",
  "Sắp hết hạn": "bg-warning/15 text-warning border-warning/40",
  "Chờ kiểm duyệt": "bg-info/15 text-info border-info/30",
  "Từ chối": "bg-destructive/15 text-destructive border-destructive/30",
  "Đã dừng": "bg-muted text-muted-foreground border-border",
};

interface SandboxDetail {
  code: string;
  status: SandboxStatus;
  name: string;
  description: string;
  format: DataFormat;
  datasets: string[];
  startTime: string;
  activeTime: string;
  usedGB: number;
  totalGB: number;
  queries: number;
}

const sandboxData: Record<string, SandboxDetail> = {
  SBX00001: {
    code: "SBX00001", status: "Đang hoạt động", name: "Sandbox Dân cư",
    description: "Khai thác dữ liệu dân cư phục vụ phân tích nhân khẩu học",
    format: "API", datasets: ["DV-DN-042"],
    startTime: "15/05/2026 09:30", activeTime: "18 ngày 04h",
    usedGB: 22.5, totalGB: 50, queries: 4280,
  },
  SBX00002: {
    code: "SBX00002", status: "Sắp hết hạn", name: "Sandbox Doanh nghiệp",
    description: "Tải file dữ liệu doanh nghiệp toàn quốc",
    format: "File", datasets: ["DV-DN-042"],
    startTime: "10/05/2026 14:00", activeTime: "23 ngày 02h",
    usedGB: 85, totalGB: 100, queries: 1520,
  },
  SBX00003: {
    code: "SBX00003", status: "Chờ kiểm duyệt", name: "Sandbox Đất đai",
    description: "Tra cứu thông tin thửa đất theo toạ độ",
    format: "API", datasets: ["DV-TCKT-001"],
    startTime: "—", activeTime: "—",
    usedGB: 0, totalGB: 200, queries: 0,
  },
  SBX00004: {
    code: "SBX00004", status: "Từ chối", name: "Sandbox Bảo hiểm",
    description: "Bộ dữ liệu bảo hiểm xã hội theo địa phương",
    format: "File", datasets: ["DV-TCKT-001"],
    startTime: "—", activeTime: "—",
    usedGB: 0, totalGB: 80, queries: 0,
  },
  SBX00005: {
    code: "SBX00005", status: "Đã dừng", name: "Sandbox Giáo dục",
    description: "Khai thác dữ liệu giáo dục công lập",
    format: "API", datasets: ["DV-DN-042"],
    startTime: "18/04/2026 10:15", activeTime: "12 ngày 06h",
    usedGB: 3, totalGB: 30, queries: 860,
  },
};

const usageStatsByRange = {
  Giờ: [
    { name: "08h", queries: 24, units: 2 }, { name: "09h", queries: 38, units: 3 },
    { name: "10h", queries: 52, units: 4 }, { name: "11h", queries: 41, units: 3 },
    { name: "12h", queries: 18, units: 1 }, { name: "13h", queries: 45, units: 4 },
    { name: "14h", queries: 62, units: 5 }, { name: "15h", queries: 58, units: 4 },
  ],
  Ngày: [
    { name: "T2", queries: 120, units: 3 }, { name: "T3", queries: 185, units: 4 },
    { name: "T4", queries: 240, units: 5 }, { name: "T5", queries: 210, units: 5 },
    { name: "T6", queries: 320, units: 6 }, { name: "T7", queries: 280, units: 4 },
    { name: "CN", queries: 295, units: 5 },
  ],
  Tuần: [
    { name: "Tuần 1", queries: 120, units: 3 }, { name: "Tuần 2", queries: 245, units: 5 },
    { name: "Tuần 3", queries: 180, units: 4 }, { name: "Tuần 4", queries: 310, units: 6 },
  ],
  Tháng: [
    { name: "T1", queries: 1200, units: 8 }, { name: "T2", queries: 1450, units: 9 },
    { name: "T3", queries: 1820, units: 10 }, { name: "T4", queries: 2100, units: 12 },
    { name: "T5", queries: 2480, units: 14 }, { name: "T6", queries: 2210, units: 13 },
  ],
};

interface OrgQueryHistory {
  organization: string;
  queryCount: number;
  queryLimit: number;
  usedGB: number;
  totalGB: number;
  lastAccess: string;
  queries: { time: string; query: string; status: string }[];
}

const orgQueryData: OrgQueryHistory[] = [
  {
    organization: "Ngân hàng TMCP Ngoại thương VN",
    queryCount: 1820, queryLimit: 2000, usedGB: 8.4, totalGB: 10,
    lastAccess: "08/04/2026 14:32",
    queries: [
      { time: "14:32", query: "SELECT COUNT(*) FROM sme_credit WHERE score >= 700", status: "Thành công" },
      { time: "14:18", query: "SELECT AVG(score), industry FROM sme_credit GROUP BY industry", status: "Thành công" },
      { time: "13:45", query: "SELECT score_distribution FROM sme_credit WHERE region = 'HN'", status: "Thành công" },
      { time: "13:28", query: "SELECT * FROM sme_credit LIMIT 100", status: "Từ chối" },
    ],
  },
  {
    organization: "Techcombank",
    queryCount: 1240, queryLimit: 2000, usedGB: 5.2, totalGB: 10,
    lastAccess: "07/04/2026 16:20",
    queries: [
      { time: "16:20", query: "SELECT AVG(credit_score) FROM scores WHERE industry = 'CNTT'", status: "Thành công" },
      { time: "15:45", query: "SELECT COUNT(*) FROM companies GROUP BY revenue_tier", status: "Thành công" },
    ],
  },
  {
    organization: "Công ty CP Chứng khoán SSI",
    queryCount: 820, queryLimit: 1500, usedGB: 3.1, totalGB: 5,
    lastAccess: "06/04/2026 11:00",
    queries: [
      { time: "11:00", query: "SELECT industry_name, COUNT(*) FROM companies GROUP BY industry_name", status: "Thành công" },
    ],
  },
  {
    organization: "Tập đoàn FPT",
    queryCount: 420, queryLimit: 1500, usedGB: 1.8, totalGB: 5,
    lastAccess: "05/04/2026 09:30",
    queries: [
      { time: "09:30", query: "SELECT COUNT(*) FROM sme_credit", status: "Thành công" },
    ],
  },
];

// ---- Mock registration form for "Xem lại đơn đăng ký" ----
const buildRegistration = (s: SandboxDetail) => {
  const fmtLabel: Record<DataFormat, "File" | "Database" | "API"> = { File: "File", DB: "Database", API: "API" };
  const dataFormat = fmtLabel[s.format];
  const exploitMethod = dataFormat === "File" ? "Preview" : dataFormat === "Database" ? "Query" : "Call request";
  return {
    dataFormat, exploitMethod,
    datasetFileName: "dang-ky-nguon-dataset.pdf",
    licenseFileName: "giay-phep-dang-ky.pdf",
    version: "v1.0",
    fileAttachmentName: "du-lieu-dinh-kem.csv",
    apiBaseUrl: "https://api.sandulieu.vn/sandbox/v1",
    requestLimit: "10000",
    rateNumber: "100", rateUnit: "req/s",
    storageNumber: String(s.totalGB), storageUnit: "GB",
    concurrentSessions: "3", totalSessions: "50",
    trialDays: "30",
    expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
    termsOfUse: "Tuân thủ Luật An toàn thông tin và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.",
    dataSharingPolicy: "Dữ liệu chỉ phục vụ thử nghiệm nội bộ, không chia sẻ với bên thứ ba.",
    usagePurpose: s.description,
    exploitRestrictions: "Không sử dụng cho mục đích thương mại trong giai đoạn sandbox.",
    securityChecklist: [
      "Dữ liệu không rời nguồn", "Laplace noise auto-injected", "k-anonymity enforced (≥100)",
      "SELECT * bị chặn", "Chỉ ghép bảng trên các khoá đã che", "Mọi query ghi NDAChain",
      "Export kết quả cần approval",
    ],
  };
};

const SellerSandboxDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const originFrom = (location.state as { from?: string } | null)?.from;
  const handleBack = () => (originFrom ? navigate(originFrom) : navigate(-1));
  const sandbox = id ? sandboxData[id] : null;
  const [queryDetailDialog, setQueryDetailDialog] = useState<{ open: boolean; org: OrgQueryHistory | null }>({ open: false, org: null });
  const [regDialog, setRegDialog] = useState(false);
  const [endDialog, setEndDialog] = useState(false);
  const [stopConfirmText, setStopConfirmText] = useState("");
  const [statsRange, setStatsRange] = useState<"Giờ" | "Ngày" | "Tuần" | "Tháng">("Ngày");

  if (!sandbox) {
    return (
      <div className="space-y-8">
        <Button variant="ghost" className="gap-2" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <p className="text-center text-muted-foreground py-12">Không tìm thấy sandbox</p>
      </div>
    );
  }

  const usedPct = Math.round((sandbox.usedGB / sandbox.totalGB) * 100);
  const reg = buildRegistration(sandbox);
  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <tr className="border-b last:border-0">
      <td className="py-2 pr-4 pl-3 text-sm text-muted-foreground w-1/3 align-top">{k}</td>
      <td className="py-2 pr-3 text-sm text-foreground align-top">{v || <span className="text-muted-foreground italic">—</span>}</td>
    </tr>
  );
  const FileLink = ({ name }: { name: string }) => (
    <span className="inline-flex items-center gap-1 text-info">
      <FileTextIcon className="w-4 h-4" /> {name}
    </span>
  );

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <Card className="bg-gradient-to-r from-[hsl(220,40%,15%)] to-[hsl(220,30%,25%)] text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4 gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-white/60">{sandbox.code}</span>
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs ${STATUS_PILL[sandbox.status]}`}>
                {sandbox.status}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {(sandbox.status === "Đang hoạt động" || sandbox.status === "Sắp hết hạn") && (
                <Button className="bg-destructive hover:bg-destructive/90 gap-2" title="Kết thúc" onClick={() => setEndDialog(true)}>
                  <CircleStop className="w-4 h-4" /> Dừng hoạt động
                </Button>
              )}
              <Button variant="secondary" className="gap-2" onClick={() => setRegDialog(true)}>
                <ClipboardList className="w-4 h-4" /> Đơn đăng ký
              </Button>
            </div>
          </div>
          <h1 className="text-2xl font-bold">{sandbox.name}</h1>
          <p className="text-sm text-white/60 mt-1">
            Datasets: {sandbox.datasets.join(" + ")} · Hoạt động {sandbox.activeTime} · {sandbox.queries.toLocaleString()} queries đã chạy
          </p>
          <div className="mt-4 p-4 bg-white/10 rounded-lg">
            <p className="text-xs text-white/50 uppercase mb-1">Mô tả</p>
            <p className="text-sm text-white/90">{sandbox.description}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Usage Statistics */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Thống kê dữ liệu
                </CardTitle>
                <div className="flex rounded-md border bg-muted/40 p-0.5">
                  {(["Giờ", "Ngày", "Tuần", "Tháng"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setStatsRange(r)}
                      className={`px-3 py-1 text-xs rounded transition-colors ${
                        statsRange === r ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{orgQueryData.length}</p>
                  <p className="text-xs text-muted-foreground">Đơn vị sử dụng</p>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{orgQueryData.reduce((s, o) => s + o.queryCount, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Tổng queries</p>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{sandbox.activeTime}</p>
                  <p className="text-xs text-muted-foreground">Thời gian hoạt động</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <ComposedChart data={usageStatsByRange[statsRange]}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis yAxisId="left" fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" fontSize={12} />
                  <RechartsTooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar yAxisId="left" dataKey="queries" fill="hsl(var(--info))" name="Queries" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="units" stroke="hsl(var(--gold))" strokeWidth={2} dot={{ r: 3 }} name="Đơn vị" />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Query History by Organization */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-4 h-4" /> Lịch sử query theo đơn vị
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ĐƠN VỊ</TableHead>
                    <TableHead className="w-48 hidden md:table-cell">SỐ LƯỢNG QUERY</TableHead>
                    <TableHead className="w-40 hidden lg:table-cell">DUNG LƯỢNG</TableHead>
                    <TableHead>SỬ DỤNG GẦN NHẤT</TableHead>
                    <TableHead className="w-20">THAO TÁC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orgQueryData.map((org, i) => {
                    const qPct = Math.round((org.queryCount / org.queryLimit) * 100);
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{org.organization}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <Progress value={qPct} className="h-1.5 flex-1" />
                            <span className="text-xs tabular-nums w-20 text-right">{org.queryCount.toLocaleString()}/{org.queryLimit.toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{qPct}% đã sử dụng</p>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-sm tabular-nums">
                          {org.usedGB} GB / {org.totalGB} GB
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{org.lastAccess}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQueryDetailDialog({ open: true, org })}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4" /> Thông tin session
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ngày bắt đầu</span>
                <span className="font-medium">{sandbox.startTime}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Thời gian đã hoạt động</span>
                <span className="font-medium">{sandbox.activeTime}</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Dung lượng</span>
                  <span className="font-medium tabular-nums">{sandbox.usedGB} GB / {sandbox.totalGB} GB</span>
                </div>
                <Progress value={usedPct} className="h-1.5" />
                <p className="text-xs text-muted-foreground text-right">{usedPct}% đã sử dụng</p>
              </div>
            </CardContent>
          </Card>

          {/* Test data - no upload/download */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileUp className="w-4 h-4" /> Dữ liệu thử nghiệm
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-xs text-muted-foreground font-medium">Files trong sandbox:</p>
              {[
                { name: "test_data_sme.csv", size: "2.4 MB", date: "05/04" },
                { name: "config_params.json", size: "12 KB", date: "05/04" },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded border text-xs">
                  <File className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{f.name}</p>
                    <p className="text-muted-foreground">{f.size} · {f.date}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Query Detail Dialog */}
      <Dialog open={queryDetailDialog.open} onOpenChange={(open) => setQueryDetailDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết query - {queryDetailDialog.org?.organization}</DialogTitle>
          </DialogHeader>
          {queryDetailDialog.org && (
            <div className="space-y-3">
              <div className="flex gap-4 text-sm flex-wrap">
                <span className="text-muted-foreground">Tổng query: <strong className="text-foreground">{queryDetailDialog.org.queryCount.toLocaleString()}</strong></span>
                <span className="text-muted-foreground">Dung lượng: <strong className="text-foreground">{queryDetailDialog.org.usedGB} GB / {queryDetailDialog.org.totalGB} GB</strong></span>
                <span className="text-muted-foreground">Lần truy cập gần nhất: <strong className="text-foreground">{queryDetailDialog.org.lastAccess}</strong></span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">THỜI GIAN</TableHead>
                    <TableHead>QUERY</TableHead>
                    <TableHead className="w-24">TRẠNG THÁI</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {queryDetailDialog.org.queries.map((q, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-sm">{q.time}</TableCell>
                      <TableCell className="font-mono text-xs">{q.query}</TableCell>
                      <TableCell>
                        <Badge className={q.status === "Thành công" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}>
                          {q.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setQueryDetailDialog({ open: false, org: null })}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End sandbox dialog - same as list page (yêu cầu gõ YES) */}
      <AlertDialog open={endDialog} onOpenChange={(open) => { if (!open) setStopConfirmText(""); setEndDialog(open); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận dừng sandbox</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn dừng sandbox <span className="font-semibold text-foreground">{sandbox.name}</span>? Hành động này sẽ ngừng mọi tiến trình đang chạy và không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label className="text-sm">Để xác nhận, nhập <span className="font-semibold text-foreground">YES</span> vào ô bên dưới</Label>
            <Input value={stopConfirmText} onChange={(e) => setStopConfirmText(e.target.value)} placeholder="Gõ YES để xác nhận" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setStopConfirmText("")}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); setEndDialog(false); setStopConfirmText(""); }}
              disabled={stopConfirmText.trim().toUpperCase() !== "YES"}
              className="bg-warning text-warning-foreground hover:bg-warning/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              Dừng hoạt động
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      {/* Xem lại đơn đăng ký */}
      <Dialog open={regDialog} onOpenChange={setRegDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Đơn đăng ký sandbox {sandbox.code}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">Nội dung đơn đăng ký sandbox đã được duyệt — tổng hợp từ 4 bước nhập liệu.</p>
            <div>
              <h3 className="font-semibold mb-2 text-base">1. Thông tin chung</h3>
              <table className="w-full border rounded-lg overflow-hidden">
                <tbody>
                  <Row k="Mã sandbox" v={sandbox.code} />
                  <Row k="Tên sandbox" v={sandbox.name} />
                  <Row k="Mô tả" v={sandbox.description} />
                  <Row k="Đăng ký nguồn Dataset" v={<FileLink name={reg.datasetFileName} />} />
                  <Row k="Giấy phép đăng ký" v={<FileLink name={reg.licenseFileName} />} />
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-base">2. Thông tin khai thác</h3>
              <table className="w-full border rounded-lg overflow-hidden">
                <tbody>
                  <Row k="Định dạng dữ liệu" v={reg.dataFormat} />
                  <Row k="Hình thức khai thác" v={reg.exploitMethod} />
                  <Row k="Phiên bản" v={reg.version} />
                  {reg.dataFormat === "File" && <Row k="Dữ liệu đính kèm" v={<FileLink name={reg.fileAttachmentName} />} />}
                  {reg.dataFormat === "API" && <Row k="Base URL" v={reg.apiBaseUrl} />}
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-base">3. Chính sách khai thác</h3>
              <table className="w-full border rounded-lg overflow-hidden">
                <tbody>
                  {reg.dataFormat === "API" && (
                    <>
                      <Row k="Giới hạn số request" v={reg.requestLimit} />
                      <Row k="Giới hạn tốc độ" v={`${reg.rateNumber} ${reg.rateUnit}`} />
                    </>
                  )}
                  <Row k="Dung lượng" v={`${reg.storageNumber} ${reg.storageUnit}`} />
                  <Row k="Số phiên đồng thời" v={`${reg.concurrentSessions} phiên`} />
                  <Row k="Tổng số phiên" v={`${reg.totalSessions} phiên`} />
                  <Row k="Thời gian dùng thử" v={`${reg.trialDays} ngày`} />
                  <Row k="Chính sách hết hạn" v={reg.expiryPolicy} />
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-base">4. Điều khoản bảo mật</h3>
              <table className="w-full border rounded-lg overflow-hidden">
                <tbody>
                  <Row k="Điều khoản sử dụng" v={reg.termsOfUse} />
                  <Row k="Chính sách chia sẻ dữ liệu" v={reg.dataSharingPolicy} />
                  <Row k="Mục đích sử dụng" v={reg.usagePurpose} />
                  <Row k="Hạn chế khai thác" v={reg.exploitRestrictions} />
                  <Row k="Checklist bảo mật" v={
                    <ul className="list-disc pl-5 space-y-0.5">
                      {reg.securityChecklist.map((i) => <li key={i}>{i}</li>)}
                    </ul>
                  } />
                </tbody>
              </table>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRegDialog(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerSandboxDetail;
