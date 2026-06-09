import { useMemo, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Layers, Play, AlertTriangle, CircleStop, XCircle,
  Eye, Plus, ArrowUpDown, ArrowUp, ArrowDown, Star,
  TrendingUp, TrendingDown, Trophy, Users, Activity,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TablePagination, usePagination } from "@/components/TablePagination";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

type SandboxStatus = "Đang hoạt động" | "Sắp hết hạn" | "Chờ kiểm duyệt" | "Từ chối" | "Đã dừng";
type DataFormat = "API" | "File" | "DB";
type KpiKey = "total" | "active" | "expiring" | "stopped" | "rejected";

interface SandboxSession {
  code: string;
  name: string;
  status: SandboxStatus;
  format: DataFormat;
  created: string; // dd/mm/yyyy
  rating: number; // 0..5
  reviewCount: number;
}

const initialSessions: SandboxSession[] = [
  { code: "SBX00001", name: "Sandbox Dân cư", status: "Đang hoạt động", format: "API", created: "15/05/2026", rating: 4.8, reviewCount: 124 },
  { code: "SBX00002", name: "Sandbox Doanh nghiệp", status: "Sắp hết hạn", format: "File", created: "10/05/2026", rating: 4.5, reviewCount: 87 },
  { code: "SBX00003", name: "Sandbox Đất đai", status: "Chờ kiểm duyệt", format: "API", created: "05/05/2026", rating: 0, reviewCount: 0 },
  { code: "SBX00004", name: "Sandbox Bảo hiểm", status: "Từ chối", format: "File", created: "28/04/2026", rating: 0, reviewCount: 0 },
  { code: "SBX00005", name: "Sandbox Giáo dục", status: "Đã dừng", format: "DB", created: "18/04/2026", rating: 4.2, reviewCount: 35 },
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
  File: "bg-warning/15 text-warning border-warning/40",
  DB: "bg-info/15 text-info border-info/30",
  API: "bg-success/15 text-success border-success/30",
};
const FORMAT_DOT: Record<DataFormat, string> = {
  File: "bg-warning",
  DB: "bg-info",
  API: "bg-success",
};

type SortKey = "code" | "name" | "created" | "format" | "status" | "rating";
type SortDir = "asc" | "desc";
type PeriodMode = "all" | "month" | "quarter" | "year";

const parseDate = (d: string) => {
  const [dd, mm, yyyy] = d.split("/").map(Number);
  return new Date(yyyy, mm - 1, dd).getTime();
};

const dateParts = (d: string) => {
  const [dd, mm, yyyy] = d.split("/").map(Number);
  return { day: dd, month: mm, quarter: Math.ceil(mm / 3), year: yyyy };
};

const SellerSandboxList = () => {
  const navigate = useNavigate();
  const [sessions] = useState<SandboxSession[]>(initialSessions);
  const [activeKpi, setActiveKpi] = useState<KpiKey>("total");
  const tableRef = useRef<HTMLDivElement>(null);

  // per-column filter & sort
  const [fCode, setFCode] = useState("");
  const [fName, setFName] = useState("");
  const now = new Date();
  const [fPeriodMode, setFPeriodMode] = useState<PeriodMode>("all");
  const [fPeriodMonth, setFPeriodMonth] = useState<number>(now.getMonth() + 1);
  const [fPeriodQuarter, setFPeriodQuarter] = useState<number>(Math.ceil((now.getMonth() + 1) / 3));
  const [fPeriodYear, setFPeriodYear] = useState<number>(now.getFullYear());
  const [fFormat, setFFormat] = useState<string>("all");
  const [fStatus, setFStatus] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const toggleSort = (k: SortKey) => {
    if (sortKey !== k) { setSortKey(k); setSortDir("asc"); }
    else if (sortDir === "asc") setSortDir("desc");
    else { setSortKey(null); setSortDir("asc"); }
  };
  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ArrowUpDown className="w-3.5 h-3.5 opacity-50" />;
    return sortDir === "asc" ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />;
  };

  const counts = useMemo(() => ({
    total: sessions.length,
    active: sessions.filter((s) => s.status === "Đang hoạt động").length,
    expiring: sessions.filter((s) => s.status === "Sắp hết hạn").length,
    stopped: sessions.filter((s) => s.status === "Đã dừng").length,
    rejected: sessions.filter((s) => s.status === "Từ chối").length,
  }), [sessions]);

  // Delta so với tháng trước; positive = tốt cho total/active, xấu cho expiring/stopped/rejected
  const kpiCards: {
    key: KpiKey; label: string; icon: typeof Layers; value: number; color: string;
    delta: number; deltaGood: boolean;
  }[] = [
    { key: "total", label: "Tổng sandbox", icon: Layers, value: counts.total, color: "text-[hsl(var(--info))]", delta: 2, deltaGood: true },
    { key: "active", label: "Đang hoạt động", icon: Play, value: counts.active, color: "text-[hsl(var(--success))]", delta: 1, deltaGood: true },
    { key: "expiring", label: "Sắp hết hạn", icon: AlertTriangle, value: counts.expiring, color: "text-[hsl(var(--warning))]", delta: 1, deltaGood: false },
    { key: "stopped", label: "Đã dừng", icon: CircleStop, value: counts.stopped, color: "text-muted-foreground", delta: -1, deltaGood: true },
    { key: "rejected", label: "Bị từ chối", icon: XCircle, value: counts.rejected, color: "text-[hsl(var(--destructive))]", delta: 0, deltaGood: true },
  ];

  const handleKpiClick = (k: KpiKey) => {
    setActiveKpi(k);
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const filteredSessions = useMemo(() => {
    let list = sessions;
    if (activeKpi === "active") list = list.filter((s) => s.status === "Đang hoạt động");
    else if (activeKpi === "expiring") list = list.filter((s) => s.status === "Sắp hết hạn");
    else if (activeKpi === "stopped") list = list.filter((s) => s.status === "Đã dừng");
    else if (activeKpi === "rejected") list = list.filter((s) => s.status === "Từ chối");

    if (fCode.trim()) list = list.filter((s) => s.code.toLowerCase().includes(fCode.toLowerCase()));
    if (fName.trim()) list = list.filter((s) => s.name.toLowerCase().includes(fName.toLowerCase()));
    if (fPeriodMode !== "all") {
      list = list.filter((s) => {
        const p = dateParts(s.created);
        if (fPeriodMode === "month") return p.month === fPeriodMonth && p.year === fPeriodYear;
        if (fPeriodMode === "quarter") return p.quarter === fPeriodQuarter && p.year === fPeriodYear;
        return p.year === fPeriodYear;
      });
    }
    if (fFormat !== "all") list = list.filter((s) => s.format === fFormat);
    if (fStatus !== "all") list = list.filter((s) => s.status === fStatus);

    if (sortKey) {
      const dir = sortDir === "asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        if (sortKey === "created") return (parseDate(a.created) - parseDate(b.created)) * dir;
        if (sortKey === "rating") return (a.rating - b.rating) * dir;
        const av = String(a[sortKey]).toLowerCase();
        const bv = String(b[sortKey]).toLowerCase();
        return av < bv ? -1 * dir : av > bv ? 1 * dir : 0;
      });
    }
    return list;
  }, [sessions, activeKpi, fCode, fName, fPeriodMode, fPeriodMonth, fPeriodQuarter, fPeriodYear, fFormat, fStatus, sortKey, sortDir]);

  const pg = usePagination(filteredSessions);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Danh sách Sandbox</h1>
          <p className="text-base text-muted-foreground mt-2">
            Môi trường thử nghiệm mở cho bên mua trải nghiệm dữ liệu trước khi ký hợp đồng chính thức
          </p>
        </div>
        <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={() => navigate("/seller/sandbox/new")}>
          <Plus className="w-4 h-4" /> Tạo sandbox
        </Button>
      </div>

      {/* KPI cards - same style as "Yêu cầu khai thác" */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          const active = activeKpi === k.key;
          return (
            <Card
              key={k.key}
              onClick={() => handleKpiClick(k.key)}
              className={`cursor-pointer transition-all hover:shadow-md ${active ? "ring-2 ring-primary" : ""}`}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{k.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-2">{String(k.value).padStart(2, "0")}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${k.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                {(() => {
                  const up = k.delta > 0;
                  const flat = k.delta === 0;
                  const good = flat ? true : (up === k.deltaGood);
                  const cls = flat
                    ? "text-muted-foreground"
                    : good ? "text-success" : "text-destructive";
                  const TrendIcon = flat ? ArrowUpDown : up ? TrendingUp : TrendingDown;
                  const sign = flat ? "" : up ? "+" : "";
                  return (
                    <div className={`mt-3 flex items-center gap-1 text-xs ${cls}`}>
                      <TrendIcon className="w-3.5 h-3.5" />
                      <span className="font-medium">
                        {flat ? "Không đổi" : `${sign}${k.delta}`}
                      </span>
                      <span className="text-muted-foreground">so với tháng trước</span>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Ranking dashboards */}
      {(() => {
        const sandboxRanking = [
          { code: "SBX00001", name: "Sandbox Dân cư", format: "API" as DataFormat, interactions: 12480 },
          { code: "SBX00002", name: "Sandbox Doanh nghiệp", format: "File" as DataFormat, interactions: 9342 },
          { code: "SBX00005", name: "Sandbox Giáo dục", format: "DB" as DataFormat, interactions: 7120 },
          { code: "SBX00003", name: "Sandbox Đất đai", format: "API" as DataFormat, interactions: 5380 },
          { code: "SBX00004", name: "Sandbox Bảo hiểm", format: "File" as DataFormat, interactions: 2104 },
        ];
        const customerRanking = [
          { name: "Công ty CP FPT", type: "Doanh nghiệp", sandboxes: 4, interactions: 8420 },
          { name: "Ngân hàng Vietcombank", type: "Doanh nghiệp", sandboxes: 3, interactions: 6915 },
          { name: "Sở TN&MT Hà Nội", type: "Cơ quan nhà nước", sandboxes: 3, interactions: 5230 },
          { name: "Bảo hiểm Bảo Việt", type: "Doanh nghiệp", sandboxes: 2, interactions: 3870 },
          { name: "Trường ĐH Bách Khoa", type: "Cơ quan nhà nước", sandboxes: 2, interactions: 2640 },
        ];
        const maxSb = Math.max(...sandboxRanking.map((s) => s.interactions));
        const maxCu = Math.max(...customerRanking.map((c) => c.interactions));
        const medal = (i: number) =>
          i === 0 ? "bg-warning text-warning-foreground"
          : i === 1 ? "bg-muted-foreground/30 text-foreground"
          : i === 2 ? "bg-warning/40 text-foreground"
          : "bg-muted text-muted-foreground";

        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-warning/15 text-warning flex items-center justify-center">
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-foreground">Xếp hạng sandbox có tương tác nhiều</h3>
                      <p className="text-xs text-muted-foreground">Top 5 theo tổng lượt xem / query / request</p>
                    </div>
                  </div>
                  <Activity className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="space-y-3">
                  {sandboxRanking.map((s, i) => (
                    <div key={s.code} className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${medal(i)}`}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/seller/sandbox/${s.code}`)}
                            className="font-medium text-sm text-foreground hover:text-primary truncate text-left"
                          >
                            {s.name}
                          </button>
                          <span className="text-sm font-semibold text-foreground tabular-nums">{s.interactions.toLocaleString("vi-VN")}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{s.code}</span>
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0 rounded-full border text-[10px] ${FORMAT_PILL[s.format]}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${FORMAT_DOT[s.format]}`} />{s.format}
                          </span>
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden ml-1">
                            <div className="h-full bg-warning rounded-full" style={{ width: `${(s.interactions / maxSb) * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-info/15 text-info flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-foreground">Xếp hạng khách hàng có tương tác nhiều</h3>
                      <p className="text-xs text-muted-foreground">Tổng tương tác trên tất cả sandbox đã tham gia</p>
                    </div>
                  </div>
                  <Activity className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="space-y-3">
                  {customerRanking.map((c, i) => (
                    <div key={c.name} className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${medal(i)}`}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm text-foreground truncate">{c.name}</span>
                          <span className="text-sm font-semibold text-foreground tabular-nums">{c.interactions.toLocaleString("vi-VN")}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{c.type}</span>
                          <span className="text-xs text-muted-foreground">· {c.sandboxes} sandbox</span>
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden ml-1">
                            <div className="h-full bg-info rounded-full" style={{ width: `${(c.interactions / maxCu) * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Table */}
      <Card ref={tableRef as any}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">STT</TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("code")} className="inline-flex items-center gap-1 font-medium">
                    Mã sandbox <SortIcon k="code" />
                  </button>
                </TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("name")} className="inline-flex items-center gap-1 font-medium">
                    Tên sandbox <SortIcon k="name" />
                  </button>
                </TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("format")} className="inline-flex items-center gap-1 font-medium">
                    Hình thức khai thác <SortIcon k="format" />
                  </button>
                </TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("status")} className="inline-flex items-center gap-1 font-medium">
                    Trạng thái <SortIcon k="status" />
                  </button>
                </TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("created")} className="inline-flex items-center gap-1 font-medium">
                    Ngày bắt đầu <SortIcon k="created" />
                  </button>
                </TableHead>
                <TableHead>
                  <button type="button" onClick={() => toggleSort("rating")} className="inline-flex items-center gap-1 font-medium">
                    Đánh giá <SortIcon k="rating" />
                  </button>
                </TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
              {/* Filter row */}
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead />
                <TableHead><Input value={fCode} onChange={(e) => setFCode(e.target.value)} placeholder="Lọc mã…" className="h-8" /></TableHead>
                <TableHead><Input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="Lọc tên…" className="h-8" /></TableHead>
                <TableHead>
                  <Select value={fFormat} onValueChange={setFFormat}>
                    <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="API">API</SelectItem>
                      <SelectItem value="File">File</SelectItem>
                      <SelectItem value="DB">DB</SelectItem>
                    </SelectContent>
                  </Select>
                </TableHead>
                <TableHead>
                  <Select value={fStatus} onValueChange={setFStatus}>
                    <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      {(["Đang hoạt động", "Sắp hết hạn", "Chờ kiểm duyệt", "Từ chối", "Đã dừng"] as SandboxStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableHead>
                <TableHead>
                  <div className="flex items-center gap-1">
                    <Select value={fPeriodMode} onValueChange={(v) => setFPeriodMode(v as PeriodMode)}>
                      <SelectTrigger className="h-8 w-[110px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả</SelectItem>
                        <SelectItem value="month">Theo tháng</SelectItem>
                        <SelectItem value="quarter">Theo quý</SelectItem>
                        <SelectItem value="year">Theo năm</SelectItem>
                      </SelectContent>
                    </Select>
                    {fPeriodMode === "month" && (
                      <Select value={`${fPeriodMonth}-${fPeriodYear}`} onValueChange={(v) => { const [m, y] = v.split("-").map(Number); setFPeriodMonth(m); setFPeriodYear(y); }}>
                        <SelectTrigger className="h-8 w-[110px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="max-h-72">
                          {[2024, 2025, 2026].flatMap((y) => Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                            <SelectItem key={`${m}-${y}`} value={`${m}-${y}`}>{String(m).padStart(2, "0")}/{y}</SelectItem>
                          )))}
                        </SelectContent>
                      </Select>
                    )}
                    {fPeriodMode === "quarter" && (
                      <Select value={`${fPeriodQuarter}-${fPeriodYear}`} onValueChange={(v) => { const [q, y] = v.split("-").map(Number); setFPeriodQuarter(q); setFPeriodYear(y); }}>
                        <SelectTrigger className="h-8 w-[110px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[2024, 2025, 2026].flatMap((y) => [1, 2, 3, 4].map((q) => (
                            <SelectItem key={`${q}-${y}`} value={`${q}-${y}`}>Q{q}/{y}</SelectItem>
                          )))}
                        </SelectContent>
                      </Select>
                    )}
                    {fPeriodMode === "year" && (
                      <Select value={String(fPeriodYear)} onValueChange={(v) => setFPeriodYear(Number(v))}>
                        <SelectTrigger className="h-8 w-[90px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[2024, 2025, 2026].map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </TableHead>
                <TableHead />
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {pg.paged.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">Không có sandbox phù hợp</TableCell>
                </TableRow>
              )}
              {pg.paged.map((s, idx) => (
                <TableRow key={s.code}>
                  <TableCell>{(pg.page - 1) * pg.pageSize + idx + 1}</TableCell>
                  <TableCell className="font-medium">{s.code}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs ${FORMAT_PILL[s.format]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${FORMAT_DOT[s.format]}`} />
                      {s.format}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs ${STATUS_PILL[s.status]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[s.status]}`} />
                      {s.status}
                    </span>
                  </TableCell>
                  <TableCell>{s.status === "Chờ kiểm duyệt" || s.status === "Từ chối" ? "—" : s.created}</TableCell>
                  <TableCell>
                    {s.reviewCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-sm">
                        <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                        <span className="font-semibold">{s.rating.toFixed(1)}</span>
                        <span className="text-xs text-muted-foreground">({s.reviewCount})</span>
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Chưa có</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/seller/sandbox/${s.code}`)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Xem chi tiết</TooltipContent>
                        </Tooltip>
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
    </div>
  );
};

export default SellerSandboxList;
