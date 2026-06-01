import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  ArrowLeft, Shield, Clock, CheckCircle, Download, Eye,
  BarChart3, Users, Upload, FileDown, FileUp, File, Trash2
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

const sandboxStatusStyles: Record<string, string> = {
  "Hoạt động": "bg-success text-success-foreground",
  "Đã kết thúc": "bg-muted text-muted-foreground",
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)]",
};

interface SandboxDetail {
  code: string;
  status: string;
  name: string;
  description: string;
  datasets: string[];
  startTime: string;
  endTime: string;
  queries: number;
  activeTime: string;
  cost: string;
}

const sandboxData: Record<string, SandboxDetail> = {
  "SBX-S-001": {
    code: "SBX-S-001", status: "Hoạt động",
    name: "Phân tích rủi ro tín dụng SME",
    description: "Phân tích phân bố điểm tín dụng SME theo ngành nghề. Sử dụng dữ liệu tín dụng và doanh nghiệp để đánh giá rủi ro theo từng lĩnh vực kinh doanh.",
    datasets: ["dv_tckt_001.credit_scores", "dv_dn_042.companies"],
    startTime: "14:32 · 03/04", endTime: "14:32 · 10/04",
    queries: 42, activeTime: "4h 18m", cost: "Bao gồm trong gói",
  },
  "SBX-S-002": {
    code: "SBX-S-002", status: "Hoạt động",
    name: "Load test API credit report",
    description: "Test hiệu năng API với 10K concurrent users. Đánh giá khả năng chịu tải và thời gian phản hồi của hệ thống.",
    datasets: ["dv_tckt_001.credit_scores"],
    startTime: "09:00 · 02/04", endTime: "21:00 · 02/04",
    queries: 2480, activeTime: "12h 00m", cost: "Bao gồm trong gói",
  },
  "SBX-S-003": {
    code: "SBX-S-003", status: "Đã kết thúc",
    name: "Validate schema v2.4",
    description: "So sánh schema v2.3 và v2.4 để đảm bảo tương thích ngược.",
    datasets: ["sp_tc_006.historical_data"],
    startTime: "10:00 · 01/04", endTime: "12:00 · 01/04",
    queries: 128, activeTime: "2h 00m", cost: "Bao gồm trong gói",
  },
};

const securityFeatures = [
  "Dữ liệu không rời nguồn",
  "Laplace noise auto-injected",
  "k-anonymity enforced (≥100)",
  "SELECT * bị chặn",
  "Chỉ ghép bảng trên các khoá đã che",
  "Mọi query ghi NDAChain",
  "Export kết quả cần approval",
];

const usageStats = [
  { name: "Tuần 1", queries: 120, units: 3 },
  { name: "Tuần 2", queries: 245, units: 5 },
  { name: "Tuần 3", queries: 180, units: 4 },
  { name: "Tuần 4", queries: 310, units: 6 },
];

interface OrgQueryHistory {
  organization: string;
  queryCount: number;
  lastAccess: string;
  queries: { time: string; query: string; status: string }[];
}

const orgQueryData: OrgQueryHistory[] = [
  {
    organization: "Ngân hàng TMCP Ngoại thương VN",
    queryCount: 18,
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
    queryCount: 12,
    lastAccess: "07/04/2026 16:20",
    queries: [
      { time: "16:20", query: "SELECT AVG(credit_score) FROM scores WHERE industry = 'CNTT'", status: "Thành công" },
      { time: "15:45", query: "SELECT COUNT(*) FROM companies GROUP BY revenue_tier", status: "Thành công" },
    ],
  },
  {
    organization: "Công ty CP Chứng khoán SSI",
    queryCount: 8,
    lastAccess: "06/04/2026 11:00",
    queries: [
      { time: "11:00", query: "SELECT industry_name, COUNT(*) FROM companies GROUP BY industry_name", status: "Thành công" },
    ],
  },
  {
    organization: "Tập đoàn FPT",
    queryCount: 4,
    lastAccess: "05/04/2026 09:30",
    queries: [
      { time: "09:30", query: "SELECT COUNT(*) FROM sme_credit", status: "Thành công" },
    ],
  },
];

const SellerSandboxDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const originFrom = (location.state as { from?: string } | null)?.from;
  const handleBack = () => (originFrom ? navigate(originFrom) : navigate(-1));
  const sandbox = id ? sandboxData[id] : null;
  const [queryDetailDialog, setQueryDetailDialog] = useState<{ open: boolean; org: OrgQueryHistory | null }>({ open: false, org: null });

  if (!sandbox) {
    return (
      <div className="space-y-8">
        <Button variant="ghost" className="gap-2" onClick={() => navigate("/seller/sandbox")}>
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <p className="text-center text-muted-foreground py-12">Không tìm thấy phiên sandbox</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <Card className="bg-gradient-to-r from-[hsl(220,40%,15%)] to-[hsl(220,30%,25%)] text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10" onClick={() => navigate("/seller/sandbox")}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-white/60">{sandbox.code}</span>
              <Badge className={sandboxStatusStyles[sandbox.status]}>{sandbox.status}</Badge>
            </div>
            <div className="flex gap-2">
              {sandbox.status === "Hoạt động" && (
                <Button className="bg-destructive hover:bg-destructive/90 gap-2">Kết thúc session</Button>
              )}
            </div>
          </div>
          <h1 className="text-2xl font-bold">{sandbox.name}</h1>
          <p className="text-sm text-white/60 mt-1">
            Datasets: {sandbox.datasets.join(" + ")} · Hoạt động {sandbox.activeTime} · {sandbox.queries} queries đã chạy
          </p>

          {/* Description replaces privacy cards */}
          <div className="mt-4 p-4 bg-white/10 rounded-lg">
            <p className="text-xs text-white/50 uppercase mb-1">Mô tả</p>
            <p className="text-sm text-white/90">{sandbox.description}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Usage Statistics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> Thống kê sử dụng
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{orgQueryData.length}</p>
                  <p className="text-xs text-muted-foreground">Đơn vị sử dụng</p>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{orgQueryData.reduce((s, o) => s + o.queryCount, 0)}</p>
                  <p className="text-xs text-muted-foreground">Tổng queries</p>
                </div>
                <div className="p-3 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-foreground">{sandbox.activeTime}</p>
                  <p className="text-xs text-muted-foreground">Thời gian hoạt động</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={usageStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <RechartsTooltip />
                  <Bar dataKey="queries" fill="hsl(210, 80%, 55%)" name="Queries" radius={[4, 4, 0, 0]} />
                </BarChart>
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
                    <TableHead className="text-right">SL QUERY</TableHead>
                    <TableHead>SỬ DỤNG GẦN NHẤT</TableHead>
                    <TableHead className="w-20">THAO TÁC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orgQueryData.map((org, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{org.organization}</TableCell>
                      <TableCell className="text-right">{org.queryCount}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{org.lastAccess}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQueryDetailDialog({ open: true, org })}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">

          {/* Session Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4" /> Thông tin session
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "Bắt đầu", value: sandbox.startTime },
                { label: "Hết hạn", value: sandbox.endTime },
                { label: "Queries đã chạy", value: sandbox.queries.toString() },
                { label: "Thời gian hoạt động", value: sandbox.activeTime },
                { label: "Chi phí", value: sandbox.cost },
              ].map(item => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className={`font-medium ${item.label === "Chi phí" ? "text-success" : ""}`}>{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Upload/Download Data */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileUp className="w-4 h-4" /> Dữ liệu thử nghiệm
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full gap-2 h-9" size="sm">
                <Upload className="w-4 h-4" /> Upload dữ liệu test
              </Button>
              <Button variant="outline" className="w-full gap-2 h-9" size="sm">
                <FileDown className="w-4 h-4" /> Download kết quả
              </Button>
              <div className="space-y-2 mt-2">
                <p className="text-xs text-muted-foreground font-medium">Files đã upload:</p>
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
                    <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                      <Download className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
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
              <div className="flex gap-4 text-sm">
                <span className="text-muted-foreground">Tổng query: <strong className="text-foreground">{queryDetailDialog.org.queryCount}</strong></span>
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
    </div>
  );
};

export default SellerSandboxDetail;
