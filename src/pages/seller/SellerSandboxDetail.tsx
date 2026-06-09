import { useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft, Clock, Eye, BarChart3, Users, ClipboardList, CircleStop,
  FileText as FileTextIcon, Star, MessageSquare, Send, Pencil, CalendarDays, Database, Activity,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  BarChart, Bar, ComposedChart, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend,
} from "recharts";
import { toast } from "sonner";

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
  regDate: string;     // ngày đăng ký
  startTime: string;
  activeTime: string;
  usedGB: number;
  totalGB: number;
  queries: number;
}

const sandboxData: Record<string, SandboxDetail> = {
  SBX00001: { code: "SBX00001", status: "Đang hoạt động", name: "Sandbox Dân cư", description: "Khai thác dữ liệu dân cư phục vụ phân tích nhân khẩu học", format: "API", datasets: ["DV-DN-042"], regDate: "12/05/2026 10:00", startTime: "15/05/2026 09:30", activeTime: "18 ngày 04h", usedGB: 22.5, totalGB: 50, queries: 4280 },
  SBX00002: { code: "SBX00002", status: "Sắp hết hạn", name: "Sandbox Doanh nghiệp", description: "Tải file dữ liệu doanh nghiệp toàn quốc", format: "File", datasets: ["DV-DN-042"], regDate: "08/05/2026 09:15", startTime: "10/05/2026 14:00", activeTime: "23 ngày 02h", usedGB: 85, totalGB: 100, queries: 1520 },
  SBX00003: { code: "SBX00003", status: "Chờ kiểm duyệt", name: "Sandbox Đất đai", description: "Tra cứu thông tin thửa đất theo toạ độ", format: "API", datasets: ["DV-TCKT-001"], regDate: "03/05/2026 16:40", startTime: "—", activeTime: "—", usedGB: 0, totalGB: 200, queries: 0 },
  SBX00004: { code: "SBX00004", status: "Từ chối", name: "Sandbox Bảo hiểm", description: "Bộ dữ liệu bảo hiểm xã hội theo địa phương", format: "File", datasets: ["DV-TCKT-001"], regDate: "26/04/2026 14:20", startTime: "—", activeTime: "—", usedGB: 0, totalGB: 80, queries: 0 },
  SBX00005: { code: "SBX00005", status: "Đã dừng", name: "Sandbox Giáo dục", description: "Khai thác dữ liệu giáo dục công lập", format: "DB", datasets: ["DV-DN-042"], regDate: "15/04/2026 11:00", startTime: "18/04/2026 10:15", activeTime: "12 ngày 06h", usedGB: 3, totalGB: 30, queries: 860 },
};

// Các trường bị thiếu/không hợp lệ cho sandbox bị từ chối
const invalidFieldsByCode: Record<string, Set<string>> = {
  SBX00004: new Set(["fileDictionary", "exploitRestrictions", "securityChecklist"]),
};


const HOURLY_VIEWS = [3, 2, 1, 1, 2, 4, 8, 14, 22, 30, 28, 25, 22, 27, 33, 35, 32, 28, 26, 24, 20, 16, 12, 7];
const HOURLY_STATUS = [
  { s2xx: 6, s4xx: 1, s5xx: 0 }, { s2xx: 4, s4xx: 1, s5xx: 0 }, { s2xx: 3, s4xx: 1, s5xx: 0 },
  { s2xx: 3, s4xx: 0, s5xx: 0 }, { s2xx: 5, s4xx: 1, s5xx: 0 }, { s2xx: 10, s4xx: 2, s5xx: 1 },
  { s2xx: 18, s4xx: 3, s5xx: 1 }, { s2xx: 28, s4xx: 5, s5xx: 1 }, { s2xx: 38, s4xx: 7, s5xx: 2 },
  { s2xx: 45, s4xx: 8, s5xx: 2 }, { s2xx: 42, s4xx: 7, s5xx: 2 }, { s2xx: 36, s4xx: 6, s5xx: 2 },
  { s2xx: 30, s4xx: 6, s5xx: 2 }, { s2xx: 38, s4xx: 7, s5xx: 2 }, { s2xx: 46, s4xx: 8, s5xx: 3 },
  { s2xx: 50, s4xx: 9, s5xx: 3 }, { s2xx: 44, s4xx: 8, s5xx: 2 }, { s2xx: 38, s4xx: 7, s5xx: 2 },
  { s2xx: 34, s4xx: 6, s5xx: 2 }, { s2xx: 30, s4xx: 6, s5xx: 2 }, { s2xx: 26, s4xx: 5, s5xx: 2 },
  { s2xx: 20, s4xx: 4, s5xx: 1 }, { s2xx: 15, s4xx: 3, s5xx: 1 }, { s2xx: 10, s4xx: 2, s5xx: 1 },
];

// ----- File chart data: số lần xem -----
const fileStatsByRange = {
  Ngày: HOURLY_VIEWS.map((v, i) => ({ name: `${String(i).padStart(2, "0")}h`, views: v })),
  Tuần: [
    { name: "T2", views: 60 }, { name: "T3", views: 92 }, { name: "T4", views: 120 },
    { name: "T5", views: 105 }, { name: "T6", views: 160 }, { name: "T7", views: 140 },
    { name: "CN", views: 148 },
  ],
  Tháng: [
    { name: "Tuần 1", views: 320 }, { name: "Tuần 2", views: 410 },
    { name: "Tuần 3", views: 460 }, { name: "Tuần 4", views: 540 },
  ],
  Năm: [
    { name: "T1", views: 1200 }, { name: "T2", views: 1450 }, { name: "T3", views: 1820 },
    { name: "T4", views: 2100 }, { name: "T5", views: 2480 }, { name: "T6", views: 2210 },
    { name: "T7", views: 2340 }, { name: "T8", views: 2120 }, { name: "T9", views: 1980 },
    { name: "T10", views: 2260 }, { name: "T11", views: 2410 }, { name: "T12", views: 2550 },
  ],
};

// ----- Stacked column data cho DB / API: theo mã trạng thái trả về -----
const stackedStatsByRange = {
  Ngày: HOURLY_STATUS.map((d, i) => ({ name: `${String(i).padStart(2, "0")}h`, ...d })),
  Tuần: [
    { name: "T2", s2xx: 90, s4xx: 22, s5xx: 8 }, { name: "T3", s2xx: 150, s4xx: 25, s5xx: 10 },
    { name: "T4", s2xx: 200, s4xx: 30, s5xx: 10 }, { name: "T5", s2xx: 175, s4xx: 25, s5xx: 10 },
    { name: "T6", s2xx: 265, s4xx: 40, s5xx: 15 }, { name: "T7", s2xx: 230, s4xx: 35, s5xx: 15 },
    { name: "CN", s2xx: 240, s4xx: 40, s5xx: 15 },
  ],
  Tháng: [
    { name: "Tuần 1", s2xx: 1100, s4xx: 180, s5xx: 50 }, { name: "Tuần 2", s2xx: 1380, s4xx: 220, s5xx: 60 },
    { name: "Tuần 3", s2xx: 1560, s4xx: 240, s5xx: 65 }, { name: "Tuần 4", s2xx: 1820, s4xx: 270, s5xx: 70 },
  ],
  Năm: [
    { name: "T1", s2xx: 1000, s4xx: 150, s5xx: 50 }, { name: "T2", s2xx: 1200, s4xx: 180, s5xx: 70 },
    { name: "T3", s2xx: 1500, s4xx: 250, s5xx: 70 }, { name: "T4", s2xx: 1700, s4xx: 300, s5xx: 100 },
    { name: "T5", s2xx: 2050, s4xx: 350, s5xx: 80 }, { name: "T6", s2xx: 1850, s4xx: 290, s5xx: 70 },
    { name: "T7", s2xx: 1980, s4xx: 310, s5xx: 75 }, { name: "T8", s2xx: 1880, s4xx: 295, s5xx: 70 },
    { name: "T9", s2xx: 1760, s4xx: 270, s5xx: 65 }, { name: "T10", s2xx: 2050, s4xx: 330, s5xx: 80 },
    { name: "T11", s2xx: 2180, s4xx: 350, s5xx: 85 }, { name: "T12", s2xx: 2350, s4xx: 380, s5xx: 90 },
  ],
};

// ----- Bảng lịch sử tương tác (LSTT) mock - common across formats -----
interface CustomerInteraction {
  customer: string;
  accessDate: string;     // ngày cấp phép truy cập
  expiryDate: string;     // ngày hết hạn (File)
  // File
  fileViews?: number;
  totalViewSeconds?: number;
  viewLog?: { time: string; durationSec: number }[];
  // DB
  dbQueries?: number;
  dbQueryLimit?: number;
  dbLog?: { time: string; query: string; result: string; code: string }[];
  // API
  apiRequests?: number;
  apiRequestLimit?: number;
  apiLog?: { time: string; request: string; result: string; code: string }[];
  lastTime: string;
}

const makeViewLog = (base: string, count = 10) =>
  Array.from({ length: count }, (_, i) => ({
    time: `${String(((i * 3) % 28) + 1).padStart(2, "0")}/04/2026 ${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`,
    durationSec: 120 + ((i * 53) % 600),
  }));

const sampleQueries = [
  "SELECT COUNT(*) FROM sme_credit WHERE score >= 700",
  "SELECT AVG(score), industry FROM sme_credit GROUP BY industry",
  "SELECT * FROM sme_credit LIMIT 100",
  "SELECT industry_name, COUNT(*) FROM companies GROUP BY industry_name",
  "SELECT AVG(credit_score) FROM scores WHERE industry='CNTT'",
  "SELECT COUNT(*) FROM companies GROUP BY revenue_tier",
  "SELECT MAX(score) FROM sme_credit WHERE region='HN'",
  "SELECT * FROM scores WHERE updated_at > '2026-01-01' LIMIT 50",
  "SELECT industry, AVG(revenue) FROM companies GROUP BY industry",
  "SELECT COUNT(DISTINCT customer_id) FROM transactions",
];

const sampleApis = [
  "GET /v1/credit?score=700",
  "GET /v1/credit/avg?industry=all",
  "GET /v1/credit/raw?limit=100",
  "GET /v1/industries",
  "GET /v1/score/avg?industry=CNTT",
  "GET /v1/companies?tier=premium",
  "GET /v1/score/max?region=HN",
  "GET /v1/scores?updated_after=2026-01-01",
  "GET /v1/companies/revenue-avg",
  "GET /v1/transactions/distinct",
];

const makeDbLog = (count = 10) =>
  Array.from({ length: count }, (_, i) => ({
    time: `${String(((i * 3) % 28) + 1).padStart(2, "0")}/04/2026 ${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 11) % 60).padStart(2, "0")}`,
    query: sampleQueries[i % sampleQueries.length],
    result: i % 5 === 4 ? "Bị từ chối" : `${((i * 7) % 30) + 1} dòng`,
    code: i % 5 === 4 ? "403" : "200",
  }));

const makeApiLog = (count = 10) =>
  Array.from({ length: count }, (_, i) => ({
    time: `${String(((i * 3) % 28) + 1).padStart(2, "0")}/04/2026 ${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}`,
    request: sampleApis[i % sampleApis.length],
    result: i % 6 === 5 ? "Forbidden" : `{ rows: ${((i * 11) % 50) + 1} }`,
    code: i % 6 === 5 ? "403" : "200",
  }));

const customerNames = [
  { name: "Ngân hàng TMCP Ngoại thương VN", access: "01/04/2026", expiry: "30/04/2026", last: "28/04/2026 14:32" },
  { name: "Techcombank", access: "28/03/2026", expiry: "27/04/2026", last: "27/04/2026 16:20" },
  { name: "Công ty CP Chứng khoán SSI", access: "25/03/2026", expiry: "24/04/2026", last: "24/04/2026 11:00" },
  { name: "Ngân hàng TMCP Á Châu (ACB)", access: "22/03/2026", expiry: "21/04/2026", last: "21/04/2026 10:15" },
  { name: "Công ty CP Chứng khoán VNDIRECT", access: "20/03/2026", expiry: "19/04/2026", last: "19/04/2026 09:42" },
  { name: "Ngân hàng TMCP Quân đội (MB)", access: "18/03/2026", expiry: "17/04/2026", last: "17/04/2026 15:28" },
  { name: "Công ty CP FPT", access: "15/03/2026", expiry: "14/04/2026", last: "14/04/2026 13:05" },
  { name: "Tập đoàn Vingroup", access: "12/03/2026", expiry: "11/04/2026", last: "11/04/2026 17:50" },
];

const customers: CustomerInteraction[] = customerNames.map((c) => ({
  customer: c.name,
  accessDate: c.access,
  expiryDate: c.expiry,
  lastTime: c.last,
  fileViews: 10,
  totalViewSeconds: 3600,
  viewLog: makeViewLog(c.access, 10),
  dbQueries: 1200 + Math.floor(Math.random() * 800),
  dbQueryLimit: 2000,
  dbLog: makeDbLog(10),
  apiRequests: 1200 + Math.floor(Math.random() * 800),
  apiRequestLimit: 2000,
  apiLog: makeApiLog(10),
}));

const formatDuration = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

const UsageGauge = ({ used, limit }: { used: number; limit: number }) => {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const color = pct >= 90 ? "bg-destructive" : pct >= 70 ? "bg-warning" : "bg-success";
  return (
    <div className="min-w-[140px] space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="tabular-nums text-muted-foreground">{used.toLocaleString()}/{limit.toLocaleString()}</span>
        <span className="font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

// ---- Mock registration form for "Thông tin hoạt động" ----
const buildRegistration = (s: SandboxDetail) => {
  const fmtLabel: Record<DataFormat, "File" | "Database" | "API"> = { File: "File", DB: "Database", API: "API" };
  const dataFormat = fmtLabel[s.format];
  const exploitMethod = dataFormat === "File" ? "Preview" : dataFormat === "Database" ? "Query" : "Call request";
  return {
    // step 1
    code: s.code,
    name: s.name,
    nameEn: s.name + " (EN)",
    version: "v1.0",
    mainField: "Tài chính - Ngân hàng",
    subCategory: "Tín dụng SME",
    description: s.description,
    summary: "Sandbox phục vụ thử nghiệm khai thác dữ liệu cho khách hàng tiềm năng.",
    servingContent: "Cung cấp tập dữ liệu giả lập an toàn để khách thử nghiệm trước khi mua chính thức.",
    tags: ["dữ liệu", "thử nghiệm", dataFormat.toLowerCase()],
    images: [{ name: "minh-hoa-1.png" }, { name: "minh-hoa-2.png" }] as { name: string }[],
    datasetFileName: "dang-ky-nguon-dataset.pdf",
    licenseFileName: "giay-phep-dang-ky.pdf",
    // step 2
    dataFormat, exploitMethod,
    fileAttachmentName: "du-lieu-dinh-kem.csv",
    fileDictionaryName: "data-dictionary.xlsx",
    dbDemoLink: "postgres://demo.sandulieu.vn:5432/demo_db",
    dbDictionaryName: "db-dictionary.xlsx",
    apiType: "REST",
    apiBaseUrl: "https://api.sandulieu.vn/sandbox/v1",
    apiAuth: "API keys",
    apiResponseFormat: "JSON",
    apiResponseSchema: `{\n  "code": 200,\n  "data": [ ... ]\n}`,
    apiDocName: "api-doc-sandbox.pdf",
    // step 3
    totalSessions: "50",
    concurrentSessions: "3",
    trialDays: "30",
    queryLimit: "1000",
    queryRateNumber: "10", queryRateUnit: "query/s",
    dbConstraints: "Chặn SELECT *, ép LIMIT 1000, không cho DDL/DML phá huỷ.",
    requestLimit: "10000",
    rateNumber: "100", rateUnit: "req/s",
    apiConstraints: "Bắt buộc TLS, throttle theo API key.",
    expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
    storageNumber: String(s.totalGB), storageUnit: "GB",
    // step 4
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

  type StatsMode = "day" | "week" | "month" | "year" | "custom";
  const [statsMode, setStatsMode] = useState<StatsMode>("day");
  const now = new Date();
  const [statsDate, setStatsDate] = useState<string>(now.toISOString().slice(0, 10));
  const [statsWeek, setStatsWeek] = useState<string>("1");
  const [statsMonth, setStatsMonth] = useState<number>(now.getMonth() + 1);
  const [statsYear, setStatsYear] = useState<number>(now.getFullYear());
  const [statsFrom, setStatsFrom] = useState<string>("");
  const [statsTo, setStatsTo] = useState<string>("");
  const statsRange: "Ngày" | "Tuần" | "Tháng" | "Năm" =
    statsMode === "week" ? "Tuần"
    : statsMode === "month" ? "Tháng"
    : statsMode === "year" ? "Năm"
    : "Ngày";
  const [customerDialog, setCustomerDialog] = useState<{ open: boolean; c: CustomerInteraction | null }>({ open: false, c: null });
  const [endDialog, setEndDialog] = useState(false);
  const [stopConfirmText, setStopConfirmText] = useState("");

  // Reviews / comments
  type Reply = { id: number; author: string; date: string; content: string };
  type Review = { id: number; author: string; org: string; date: string; stars: number; content: string; replies: Reply[] };
  const [reviews, setReviews] = useState<Review[]>([
    { id: 1, author: "Nguyễn Văn Hùng", org: "VietinBank", date: "05/04/2026", stars: 5, content: "Sandbox ổn định, schema rõ ràng, rất phù hợp cho POC.", replies: [{ id: 1, author: "Bên bán", date: "06/04/2026", content: "Cảm ơn anh đã trải nghiệm sản phẩm." }] },
    { id: 2, author: "Trần Thị Lan", org: "SSI", date: "01/04/2026", stars: 4, content: "Tốc độ phản hồi nhanh, mong có thêm dataset mẫu phong phú hơn.", replies: [] },
    { id: 3, author: "Lê Minh Đức", org: "Techcombank", date: "28/03/2026", stars: 5, content: "Tài liệu hướng dẫn rõ ràng, dễ tích hợp.", replies: [] },
  ]);
  const [replyDraft, setReplyDraft] = useState<Record<number, string>>({});
  const [editingReply, setEditingReply] = useState<{ reviewId: number; replyId: number } | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const avgStars = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;
  const handleSubmitReply = (reviewId: number) => {
    const content = (replyDraft[reviewId] || "").trim();
    if (!content) return;
    setReviews((prev) => prev.map((r) => r.id === reviewId ? { ...r, replies: [...r.replies, { id: Date.now(), author: "Bên bán", date: new Date().toLocaleDateString("vi-VN"), content }] } : r));
    setReplyDraft((p) => ({ ...p, [reviewId]: "" }));
  };
  const handleSaveEditReply = () => {
    if (!editingReply) return;
    setReviews((prev) => prev.map((r) => r.id === editingReply.reviewId ? { ...r, replies: r.replies.map((rep) => rep.id === editingReply.replyId ? { ...rep, content: editDraft } : rep) } : r));
    setEditingReply(null); setEditDraft("");
  };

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

  const reg = buildRegistration(sandbox);

  // ----- Chart data per format -----
  const fileData = fileStatsByRange[statsRange];
  const stackedData = stackedStatsByRange[statsRange];
  const stackedTotal = useMemo(
    () => stackedData.reduce((sum, d) => sum + d.s2xx + d.s4xx + d.s5xx, 0),
    [stackedData]
  );

  const invalidSet = invalidFieldsByCode[sandbox.code] ?? new Set<string>();
  const isRejected = sandbox.status === "Từ chối";
  const showActivity = !(sandbox.status === "Chờ kiểm duyệt" || sandbox.status === "Từ chối");

  const Row = ({ k, v, fk }: { k: string; v: React.ReactNode; fk?: string }) => {
    const invalid = !!fk && isRejected && invalidSet.has(fk);
    return (
      <tr className={`border-b last:border-0 ${invalid ? "bg-destructive/5" : ""}`}>
        <td className={`py-2 pr-4 pl-3 text-sm w-1/3 align-top ${invalid ? "text-destructive font-medium" : "text-muted-foreground"}`}>
          {k}{invalid && " *"}
        </td>
        <td className={`py-2 pr-3 text-sm align-top ${invalid ? "text-destructive" : "text-foreground"}`}>
          {invalid ? (v || <span className="italic">Thiếu / không hợp lệ</span>) : (v || <span className="text-muted-foreground italic">—</span>)}
        </td>
      </tr>
    );
  };
  const FileLink = ({ name }: { name: string }) => (
    <a
      href={`/files/${encodeURIComponent(name)}`}
      download={name}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = toast.loading(`Đang tải file "${name}"…`, { description: "Vui lòng đợi trong giây lát" });
        setTimeout(() => {
          toast.success(`Đã tải xong "${name}"`, { id, description: "File đã được lưu vào thiết bị của bạn" });
        }, 1500);
      }}
      className="inline-flex items-center gap-1 text-info hover:underline cursor-pointer"
      title={`Tải về ${name}`}
    >
      <FileTextIcon className="w-4 h-4" /> {name}
    </a>
  );


  return (
    <div className="space-y-6">
      {/* Hero Header - mã, tên, mô tả, ngày bắt đầu, thời gian hoạt động, Kết thúc sandbox */}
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
            {(sandbox.status === "Đang hoạt động" || sandbox.status === "Sắp hết hạn") && (
              <Button className="bg-destructive hover:bg-destructive/90 gap-2" onClick={() => setEndDialog(true)}>
                <CircleStop className="w-4 h-4" /> Kết thúc sandbox
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{sandbox.name}</h1>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 rounded-md">
              <Star className="w-4 h-4 text-warning fill-warning" />
              <span className="font-semibold text-white">{avgStars.toFixed(1)}</span>
              <span className="text-xs text-white/60">/5 · {reviews.length} đánh giá</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-white/80">
              <Clock className="w-4 h-4 text-white/60" />
              <span className="text-white/60">Ngày đăng ký:</span>
              <span className="font-medium text-white">{sandbox.regDate}</span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <Clock className="w-4 h-4 text-white/60" />
              <span className="text-white/60">Ngày bắt đầu:</span>
              <span className="font-medium text-white">{sandbox.startTime}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {showActivity && <>
      {/* Thống kê tương tác */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Thống kê tương tác
              <Badge variant="outline" className="ml-2 text-xs">Định dạng: {reg.dataFormat}</Badge>
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={statsMode} onValueChange={(v) => setStatsMode(v as StatsMode)}>
                <SelectTrigger className="h-9 w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Theo ngày</SelectItem>
                  <SelectItem value="week">Theo tuần</SelectItem>
                  <SelectItem value="month">Theo tháng</SelectItem>
                  <SelectItem value="year">Theo năm</SelectItem>
                  <SelectItem value="custom">Tuỳ chọn</SelectItem>
                </SelectContent>
              </Select>
              {statsMode === "day" && (
                <Input type="date" value={statsDate} onChange={(e) => setStatsDate(e.target.value)} className="h-9 w-[150px]" />
              )}
              {statsMode === "week" && (
                <Select value={`${statsWeek}-${statsMonth}-${statsYear}`} onValueChange={(v) => { const [w, m, y] = v.split("-").map(Number); setStatsWeek(String(w)); setStatsMonth(m); setStatsYear(y); }}>
                  <SelectTrigger className="h-9 w-[170px]"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {[1, 2, 3, 4].map((w) => (
                      <SelectItem key={w} value={`${w}-${statsMonth}-${statsYear}`}>Tuần {w} · {String(statsMonth).padStart(2, "0")}/{statsYear}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {statsMode === "month" && (
                <Select value={`${statsMonth}-${statsYear}`} onValueChange={(v) => { const [m, y] = v.split("-").map(Number); setStatsMonth(m); setStatsYear(y); }}>
                  <SelectTrigger className="h-9 w-[130px]"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {[2024, 2025, 2026].flatMap((y) => Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <SelectItem key={`${m}-${y}`} value={`${m}-${y}`}>{String(m).padStart(2, "0")}/{y}</SelectItem>
                    )))}
                  </SelectContent>
                </Select>
              )}
              {statsMode === "year" && (
                <Select value={String(statsYear)} onValueChange={(v) => setStatsYear(Number(v))}>
                  <SelectTrigger className="h-9 w-[100px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[2024, 2025, 2026].map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              {statsMode === "custom" && (
                <div className="flex items-center gap-1">
                  <Input type="date" value={statsFrom} onChange={(e) => setStatsFrom(e.target.value)} className="h-9 w-[140px]" />
                  <span className="text-muted-foreground text-sm">–</span>
                  <Input type="date" value={statsTo} onChange={(e) => setStatsTo(e.target.value)} className="h-9 w-[140px]" />
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {sandbox.format === "File" ? (
            <>
              <div className="mb-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{fileData.reduce((s, d) => s + d.views, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Tổng số lần vào xem</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={fileData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <RechartsTooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="views" stroke="hsl(var(--info))" strokeWidth={2} dot={{ r: 3 }} name="Số lần vào xem" />
                </LineChart>
              </ResponsiveContainer>
            </>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{stackedTotal.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    Tổng {sandbox.format === "DB" ? "query" : "request"}
                  </p>
                </div>
                <div className="p-3 bg-success/10 rounded-lg text-center">
                  <p className="text-2xl font-bold text-success">{stackedData.reduce((s, d) => s + d.s2xx, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">2xx — Thành công</p>
                </div>
                <div className="p-3 bg-warning/10 rounded-lg text-center">
                  <p className="text-2xl font-bold text-warning">{stackedData.reduce((s, d) => s + d.s4xx, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">4xx — Lỗi client</p>
                </div>
                <div className="p-3 bg-destructive/10 rounded-lg text-center">
                  <p className="text-2xl font-bold text-destructive">{stackedData.reduce((s, d) => s + d.s5xx, 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">5xx — Lỗi server</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={stackedData}>
                  <defs>
                    <linearGradient id="g2xx" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0.15} />
                    </linearGradient>
                    <linearGradient id="g4xx" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--warning))" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="hsl(var(--warning))" stopOpacity={0.15} />
                    </linearGradient>
                    <linearGradient id="g5xx" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity={0.15} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <RechartsTooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const total = payload.reduce((s: number, p: any) => s + (p.value || 0), 0);
                      return (
                        <div className="bg-background border rounded-md p-2 shadow-md text-xs space-y-0.5 min-w-[160px]">
                          <p className="font-semibold mb-1">{label}</p>
                          {payload.map((p: any) => (
                            <p key={p.dataKey} className="flex items-center justify-between gap-3">
                              <span style={{ color: p.color }}>{p.name}</span>
                              <span className="font-mono">{(p.value || 0).toLocaleString()}</span>
                            </p>
                          ))}
                          <p className="flex items-center justify-between gap-3 pt-1 mt-1 border-t font-semibold">
                            <span>Tổng {sandbox.format === "DB" ? "query" : "request"}</span>
                            <span className="font-mono">{total.toLocaleString()}</span>
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Area type="monotone" dataKey="s2xx" stackId="a" stroke="hsl(var(--success))" fill="url(#g2xx)" name="2xx" />
                  <Area type="monotone" dataKey="s4xx" stackId="a" stroke="hsl(var(--warning))" fill="url(#g4xx)" name="4xx" />
                  <Area type="monotone" dataKey="s5xx" stackId="a" stroke="hsl(var(--destructive))" fill="url(#g5xx)" name="5xx" />
                </AreaChart>
              </ResponsiveContainer>
            </>
          )}
        </CardContent>
      </Card>
      </>}

      {/* Thông tin hoạt động - layout giống "Thông tin sản phẩm" */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardList className="w-5 h-5" /> Thông tin hoạt động
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isRejected && (
            <div className="p-3 rounded-md border border-destructive/40 bg-destructive/5 text-sm text-destructive">
              Đơn đăng ký sandbox bị từ chối. Những trường được đánh dấu đỏ phía dưới là thiếu hoặc không hợp lệ — vui lòng bổ sung trước khi gửi lại.
            </div>
          )}

          {(() => {
            const Field = ({ label, value, fk, full }: { label: string; value: React.ReactNode; fk?: string; full?: boolean }) => {
              const invalid = !!fk && isRejected && invalidSet.has(fk);
              const isEmpty = value === null || value === undefined || value === "";
              return (
                <div className={`${full ? "col-span-2 md:col-span-4" : ""} ${invalid ? "p-2 -m-2 rounded bg-destructive/5" : ""}`}>
                  <p className={`text-xs mb-1 ${invalid ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                    {label}{invalid && " *"}
                  </p>
                  <div className={`text-sm font-medium ${invalid ? "text-destructive" : ""}`}>
                    {invalid && isEmpty ? <span className="italic font-normal">Thiếu / không hợp lệ</span>
                      : isEmpty ? <span className="text-muted-foreground italic font-normal">—</span>
                      : value}
                  </div>
                </div>
              );
            };
            return (
              <>
                {/* Section 1: General info */}
                <section>
                  <p className="font-semibold text-base mb-3 flex items-center gap-2">
                    <FileTextIcon className="w-4 h-4 text-info" /> 1. Thông tin chung
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Field label="Mã sandbox" value={reg.code} fk="code" />
                    <Field label="Tên sandbox" value={reg.name} fk="name" />
                    <Field label="Tên tiếng Anh" value={reg.nameEn} fk="nameEn" />
                    <Field label="Phiên bản" value={reg.version} fk="version" />
                    <Field label="Lĩnh vực chính" value={reg.mainField} fk="mainField" />
                    <Field label="Danh mục con" value={reg.subCategory} fk="subCategory" />
                    <Field label="Đăng ký nguồn Dataset" value={<FileLink name={reg.datasetFileName} />} fk="datasetFile" />
                    <Field label="Giấy phép đăng ký" value={<FileLink name={reg.licenseFileName} />} fk="licenseFile" />
                    <Field full label="Mô tả (card catalog)" value={reg.description} fk="description" />
                    <Field full label="Tổng quan" value={reg.summary} fk="summary" />
                    <Field full label="Nội dung sandbox phục vụ" value={reg.servingContent} fk="servingContent" />
                    <Field full label="Tag & từ khoá" fk="tags" value={reg.tags.length ? (
                      <div className="flex flex-wrap gap-1">
                        {reg.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
                      </div>
                    ) : ""} />
                    <Field full label="Ảnh minh hoạ" fk="images" value={reg.images.length ? (
                      <ul className="list-disc pl-5 space-y-0.5 font-normal">
                        {reg.images.map((img, i) => <li key={i}>{img.name}</li>)}
                      </ul>
                    ) : ""} />
                  </div>
                </section>

                {/* Section 2: Exploitation */}
                <section className="pt-4 border-t">
                  <p className="font-semibold text-base mb-3 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-info" /> 2. Thông tin khai thác
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Field label="Định dạng dữ liệu" value={reg.dataFormat} fk="dataFormat" />
                    <Field label="Hình thức khai thác" value={reg.exploitMethod} fk="exploitMethod" />
                    {reg.dataFormat === "File" && (
                      <>
                        <Field label="Dữ liệu đính kèm" value={<FileLink name={reg.fileAttachmentName} />} fk="fileAttachment" />
                        <Field label="Data Dictionary" fk="fileDictionary" value={invalidSet.has("fileDictionary") ? "" : <FileLink name={reg.fileDictionaryName} />} />
                      </>
                    )}
                    {reg.dataFormat === "Database" && (
                      <>
                        <Field full label="Database demo" value={<span className="break-all">{reg.dbDemoLink}</span>} fk="dbDemoLink" />
                        <Field label="Data Dictionary" value={<FileLink name={reg.dbDictionaryName} />} fk="dbDictionary" />
                      </>
                    )}
                    {reg.dataFormat === "API" && (
                      <>
                        <Field label="Kiểu API" value={reg.apiType} fk="apiType" />
                        <Field label="Cơ chế xác thực" value={reg.apiAuth} fk="apiAuth" />
                        <Field label="Định dạng response" value={reg.apiResponseFormat} fk="apiResponseFormat" />
                        <Field label="Tài liệu API sandbox" value={<FileLink name={reg.apiDocName} />} fk="apiDoc" />
                        <Field full label="Base URL" value={<span className="break-all">{reg.apiBaseUrl}</span>} fk="apiBaseUrl" />
                        <Field full label="Schema response mẫu" fk="apiResponseSchema" value={
                          <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap font-normal">{reg.apiResponseSchema}</pre>
                        } />
                      </>
                    )}
                  </div>
                </section>

                {/* Section 3: Policy */}
                <section className="pt-4 border-t">
                  <p className="font-semibold text-base mb-3 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-info" /> 3. Chính sách khai thác
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Field label="Tổng số phiên" value={`${reg.totalSessions} phiên`} fk="totalSessions" />
                    
                    {reg.dataFormat === "File" && (
                      <Field label="Giới hạn ngày xem thử" value={`${reg.trialDays} ngày`} fk="trialDays" />
                    )}
                    {reg.dataFormat === "Database" && (
                      <>
                        <Field label="Giới hạn tổng số query" value={reg.queryLimit} fk="queryLimit" />
                        <Field label="Giới hạn tốc độ query" value={`${reg.queryRateNumber} ${reg.queryRateUnit}`} fk="queryRateNumber" />
                        <Field label="Chính sách hết hạn" value={reg.expiryPolicy} fk="dbExpiryPolicy" />
                        <Field full label="Các ràng buộc an toàn" value={reg.dbConstraints} fk="dbConstraints" />
                      </>
                    )}
                    {reg.dataFormat === "API" && (
                      <>
                        <Field label="Giới hạn số request" value={reg.requestLimit} fk="requestLimit" />
                        <Field label="Giới hạn tốc độ request" value={`${reg.rateNumber} ${reg.rateUnit}`} fk="rateNumber" />
                        <Field label="Chính sách hết hạn" value={reg.expiryPolicy} fk="apiExpiryPolicy" />
                        <Field full label="Các ràng buộc an toàn" value={reg.apiConstraints} fk="apiConstraints" />
                      </>
                    )}
                  </div>
                </section>

                {/* Section 4: Security */}
                <section className="pt-4 border-t">
                  <p className="font-semibold text-base mb-3 flex items-center gap-2">
                    <FileTextIcon className="w-4 h-4 text-info" /> 4. Điều khoản bảo mật
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Field full label="Điều khoản sử dụng" value={reg.termsOfUse} fk="termsOfUse" />
                    <Field full label="Chính sách chia sẻ dữ liệu" value={reg.dataSharingPolicy} fk="dataSharingPolicy" />
                    <Field full label="Mục đích sử dụng" value={reg.usagePurpose} fk="usagePurpose" />
                    <Field full label="Hạn chế khai thác" fk="exploitRestrictions" value={invalidSet.has("exploitRestrictions") ? "" : reg.exploitRestrictions} />
                    <Field full label="Checklist bảo mật" fk="securityChecklist" value={
                      invalidSet.has("securityChecklist") ? "" : (
                        <ul className="list-disc pl-5 space-y-0.5 font-normal">
                          {reg.securityChecklist.map((i) => <li key={i}>{i}</li>)}
                        </ul>
                      )
                    } />
                  </div>
                </section>
              </>
            );
          })()}
        </CardContent>
      </Card>

      {showActivity && <>
      {/* Bảng lịch sử tương tác (LSTT) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4" /> Bảng lịch sử tương tác
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">STT</TableHead>
                <TableHead>Tên khách hàng</TableHead>
                {sandbox.format === "File" && (
                  <>
                    <TableHead>Ngày cấp phép truy cập – Ngày hết hạn</TableHead>
                    <TableHead>Tổng số lần tương tác</TableHead>
                  </>
                )}
                {sandbox.format === "DB" && (
                  <>
                    <TableHead>Ngày cấp phép truy cập</TableHead>
                    <TableHead className="w-[200px]">% sử dụng query</TableHead>
                    <TableHead>Lần tương tác gần nhất</TableHead>
                  </>
                )}
                {sandbox.format === "API" && (
                  <>
                    <TableHead>Ngày cấp phép truy cập</TableHead>
                    <TableHead className="w-[200px]">% sử dụng request</TableHead>
                    <TableHead>Lần tương tác gần nhất</TableHead>
                  </>
                )}
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c, i) => (
                <TableRow key={c.customer}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell className="font-medium">{c.customer}</TableCell>
                  {sandbox.format === "File" && (
                    <>
                      <TableCell className="text-sm text-muted-foreground">{c.accessDate} – {c.expiryDate}</TableCell>
                      <TableCell className="tabular-nums">{c.fileViews}</TableCell>
                    </>
                  )}
                  {sandbox.format === "DB" && (
                    <>
                      <TableCell className="text-sm text-muted-foreground">{c.accessDate}</TableCell>
                      <TableCell><UsageGauge used={c.dbQueries ?? 0} limit={c.dbQueryLimit ?? 1} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.lastTime}</TableCell>
                    </>
                  )}
                  {sandbox.format === "API" && (
                    <>
                      <TableCell className="text-sm text-muted-foreground">{c.accessDate}</TableCell>
                      <TableCell><UsageGauge used={c.apiRequests ?? 0} limit={c.apiRequestLimit ?? 1} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{c.lastTime}</TableCell>
                    </>
                  )}
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCustomerDialog({ open: true, c })}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Đánh giá & bình luận */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="w-4 h-4 text-warning fill-warning" /> Đánh giá & bình luận
          </CardTitle>
          <p className="text-sm text-muted-foreground">{reviews.length} đánh giá · Trung bình {avgStars.toFixed(1)}/5</p>
        </CardHeader>
        <CardContent className="space-y-5">
          {reviews.map((r, i) => (
            <div key={r.id} className={i > 0 ? "pt-4 border-t" : ""}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-2 flex-1">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">{r.author.charAt(0)}</div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-semibold">{r.author} <span className="text-xs font-normal text-muted-foreground">· {r.org}</span></p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <Star key={si} className={`w-3.5 h-3.5 ${si < r.stars ? "text-warning fill-warning" : "text-muted"}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground shrink-0 ml-2">{r.date}</p>
              </div>
              <p className="text-sm text-foreground ml-10">{r.content}</p>

              {r.replies.length > 0 && (
                <div className="ml-10 mt-2 space-y-2">
                  {r.replies.map((rep) => (
                    <div key={rep.id} className="p-3 bg-muted/40 border-l-2 border-info rounded">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-info flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Phản hồi từ bên bán · {rep.date}</p>
                        {editingReply?.replyId !== rep.id && (
                          <Button size="sm" variant="ghost" className="h-6 px-2 text-xs gap-1" onClick={() => { setEditingReply({ reviewId: r.id, replyId: rep.id }); setEditDraft(rep.content); }}>
                            <Pencil className="w-3 h-3" /> Sửa
                          </Button>
                        )}
                      </div>
                      {editingReply?.replyId === rep.id ? (
                        <div className="space-y-2">
                          <Textarea value={editDraft} onChange={(e) => setEditDraft(e.target.value)} rows={2} />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleSaveEditReply}>Lưu</Button>
                            <Button size="sm" variant="outline" onClick={() => { setEditingReply(null); setEditDraft(""); }}>Hủy</Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm">{rep.content}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="ml-10 mt-2 space-y-2">
                <Textarea
                  placeholder={r.replies.length > 0 ? "Gửi phản hồi tiếp theo..." : "Viết phản hồi cho đánh giá này..."}
                  value={replyDraft[r.id] || ""}
                  onChange={(e) => setReplyDraft((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  rows={2}
                />
                <Button size="sm" onClick={() => handleSubmitReply(r.id)} className="gap-1">
                  <Send className="w-3 h-3" /> Gửi phản hồi
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      </>}



      {/* TTKH dialog */}
      <Dialog open={customerDialog.open} onOpenChange={(open) => setCustomerDialog((p) => ({ ...p, open }))}>
        <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lịch sử tương tác — {customerDialog.c?.customer}</DialogTitle>
            {customerDialog.c && (
              <div className="pt-2 text-sm text-muted-foreground space-y-1">
                {sandbox.format === "File" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs tracking-wide font-bold text-foreground">
                        <CalendarDays className="w-3.5 h-3.5" /> Ngày cấp phép
                      </div>
                      <p className="mt-1 text-base font-semibold text-foreground tabular-nums">{customerDialog.c.accessDate}</p>
                    </div>
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs tracking-wide font-bold text-foreground">
                        <CalendarDays className="w-3.5 h-3.5" /> Ngày hết hạn
                      </div>
                      <p className="mt-1 text-base font-semibold text-foreground tabular-nums">{customerDialog.c.expiryDate}</p>
                    </div>
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs tracking-wide font-bold text-foreground">
                        <FileTextIcon className="w-3.5 h-3.5" /> Tổng lần tương tác
                      </div>
                      <p className="mt-1 text-base font-semibold text-foreground tabular-nums">{customerDialog.c.fileViews}</p>
                    </div>
                  </div>
                )}
                {sandbox.format === "DB" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs tracking-wide font-bold text-foreground">
                        <CalendarDays className="w-3.5 h-3.5" /> Ngày cấp phép truy cập
                      </div>
                      <p className="mt-1 text-base font-semibold text-foreground tabular-nums">{customerDialog.c.accessDate}</p>
                    </div>
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 mb-1.5">
                        <span className="flex items-center gap-2 text-xs tracking-wide font-bold text-foreground">
                          <Database className="w-3.5 h-3.5" /> % sử dụng query
                        </span>
                      </div>
                      <UsageGauge used={customerDialog.c.dbQueries ?? 0} limit={customerDialog.c.dbQueryLimit ?? 1} />
                    </div>
                  </div>
                )}
                {sandbox.format === "API" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs tracking-wide font-bold text-foreground">
                        <CalendarDays className="w-3.5 h-3.5" /> Ngày cấp phép truy cập
                      </div>
                      <p className="mt-1 text-base font-semibold text-foreground tabular-nums">{customerDialog.c.accessDate}</p>
                    </div>
                    <div className="p-3 rounded-lg border bg-muted/40 text-center">
                      <div className="flex items-center justify-center gap-2 mb-1.5">
                        <span className="flex items-center gap-2 text-xs tracking-wide font-bold text-foreground">
                          <Activity className="w-3.5 h-3.5" /> % sử dụng request
                        </span>
                      </div>
                      <UsageGauge used={customerDialog.c.apiRequests ?? 0} limit={customerDialog.c.apiRequestLimit ?? 1} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogHeader>
          {customerDialog.c && sandbox.format === "File" && (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/10 hover:bg-primary/10">
                  <TableHead className="w-20 text-primary font-semibold">STT</TableHead>
                  <TableHead className="text-primary font-semibold">Thời điểm khách vào xem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerDialog.c.viewLog?.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell className="w-20 font-medium">{i + 1}</TableCell>
                    <TableCell>{r.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {customerDialog.c && sandbox.format === "DB" && (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/10 hover:bg-primary/10">
                  <TableHead className="w-14 text-primary font-semibold">STT</TableHead>
                  <TableHead className="text-primary font-semibold">Thời điểm</TableHead>
                  <TableHead className="text-primary font-semibold">Câu truy vấn</TableHead>
                  <TableHead className="text-primary font-semibold">Kết quả trả về</TableHead>
                  <TableHead className="w-24 text-primary font-semibold">Mã trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerDialog.c.dbLog?.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="text-sm">{r.time}</TableCell>
                    <TableCell className="font-mono text-xs">{r.query}</TableCell>
                    <TableCell className="text-sm">{r.result}</TableCell>
                    <TableCell>
                      <Badge className={r.code.startsWith("2") ? "bg-success text-success-foreground" : r.code.startsWith("4") ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"}>
                        {r.code}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {customerDialog.c && sandbox.format === "API" && (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/10 hover:bg-primary/10">
                  <TableHead className="w-14 text-primary font-semibold">STT</TableHead>
                  <TableHead className="text-primary font-semibold">Thời điểm</TableHead>
                  <TableHead className="text-primary font-semibold">Câu request</TableHead>
                  <TableHead className="text-primary font-semibold">Kết quả trả về</TableHead>
                  <TableHead className="w-24 text-primary font-semibold">Mã trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerDialog.c.apiLog?.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="text-sm">{r.time}</TableCell>
                    <TableCell className="font-mono text-xs">{r.request}</TableCell>
                    <TableCell className="text-sm">{r.result}</TableCell>
                    <TableCell>
                      <Badge className={r.code.startsWith("2") ? "bg-success text-success-foreground" : r.code.startsWith("4") ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"}>
                        {r.code}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomerDialog({ open: false, c: null })}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Kết thúc sandbox - hộp thoại xác nhận */}
      <AlertDialog open={endDialog} onOpenChange={(open) => { if (!open) setStopConfirmText(""); setEndDialog(open); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận kết thúc sandbox</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn kết thúc sandbox <span className="font-semibold text-foreground">{sandbox.name}</span>? Hành động này sẽ ngừng mọi tiến trình đang chạy và không thể hoàn tác.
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
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              Kết thúc sandbox
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerSandboxDetail;
