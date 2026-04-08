import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Shield, Clock, Code, Database, CheckCircle,
  XCircle, AlertTriangle, Download, Terminal
} from "lucide-react";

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
  cleanRoomType: string;
  epsilon: string;
  delta: string;
  kAnonymity: string;
  budgetUsed: number;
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
    description: "Phân tích phân bố điểm tín dụng SME theo ngành nghề",
    datasets: ["dv_tckt_001.credit_scores", "dv_dn_042.companies"],
    cleanRoomType: "SMPC + DP", epsilon: "1.0", delta: "1e-5",
    kAnonymity: "≥ 100", budgetUsed: 68, startTime: "14:32 · 03/04",
    endTime: "14:32 · 10/04", queries: 42, activeTime: "4h 18m",
    cost: "Bao gồm trong gói",
  },
  "SBX-S-002": {
    code: "SBX-S-002", status: "Hoạt động",
    name: "Load test API credit report",
    description: "Test hiệu năng API với 10K concurrent users",
    datasets: ["dv_tckt_001.credit_scores"],
    cleanRoomType: "DP", epsilon: "0.5", delta: "1e-5",
    kAnonymity: "≥ 50", budgetUsed: 45, startTime: "09:00 · 02/04",
    endTime: "21:00 · 02/04", queries: 2480, activeTime: "12h 00m",
    cost: "Bao gồm trong gói",
  },
  "SBX-S-003": {
    code: "SBX-S-003", status: "Đã kết thúc",
    name: "Validate breaking changes v2.4",
    description: "So sánh schema v2.3 và v2.4",
    datasets: ["sp_tc_006.historical_data"],
    cleanRoomType: "SMPC", epsilon: "1.0", delta: "1e-5",
    kAnonymity: "≥ 200", budgetUsed: 100, startTime: "10:00 · 01/04",
    endTime: "12:00 · 01/04", queries: 128, activeTime: "2h 00m",
    cost: "Bao gồm trong gói",
  },
};

const schemaData = [
  { table: "dv_tckt_001.credit_scores", fields: [
    { name: "mst", type: "chuỗi", note: "đã che" },
    { name: "credit_score", type: "number", note: "" },
    { name: "risk_grade", type: "enum", note: "" },
    { name: "score_date", type: "date", note: "" },
    { name: "industry_code", type: "string", note: "" },
  ]},
  { table: "dv_dn_042.companies", fields: [
    { name: "mst", type: "chuỗi", note: "đã che" },
    { name: "company_name", type: "string", note: "PII" },
    { name: "industry_code", type: "string", note: "" },
    { name: "industry_name", type: "string", note: "" },
    { name: "revenue_tier", type: "enum", note: "" },
    { name: "founded_year", type: "int", note: "" },
  ]},
];

const securityFeatures = [
  { text: "Dữ liệu không rời nguồn", ok: true },
  { text: "Laplace noise auto-injected", ok: true },
  { text: "k-anonymity enforced (≥100)", ok: true },
  { text: "SELECT * bị chặn", ok: true },
  { text: "Chỉ ghép bảng trên các khoá đã che", ok: true },
  { text: "Mọi query ghi NDAChain", ok: true },
  { text: "Export kết quả cần approval", ok: true },
];

const queryHistory = [
  { time: "14:32", query: "SELECT COUNT(*) FROM sme_credit WHERE score >= 700...", budget: "0.08 ε", kanon: "842", ok: true },
  { time: "14:18", query: "SELECT AVG(score), industry FROM sme_credit GROUP BY industry", budget: "0.12 ε", kanon: "124", ok: true },
  { time: "13:45", query: "SELECT score_distribution FROM sme_credit WHERE region = 'HN'", budget: "0.15 ε", kanon: "2840", ok: true },
  { time: "13:28", query: "SELECT * FROM sme_credit LIMIT 100", budget: "—", kanon: "—", ok: false, reason: "Vi phạm k-anonymity (SELECT * không cho phép)" },
];

const resultData = [
  { industry: "Công nghệ thông tin", count: "2.847", avg: "742.4", stddev: "±84.2", median: "748" },
  { industry: "Tài chính - NH", count: "1.284", avg: "718.8", stddev: "±92.1", median: "720" },
  { industry: "Thương mại điện tử", count: "842", avg: "684.2", stddev: "±78.4", median: "688" },
  { industry: "Sản xuất công nghiệp", count: "3.124", avg: "672.1", stddev: "±88.6", median: "670" },
  { industry: "Bán lẻ & phân phối", count: "4.280", avg: "648.4", stddev: "±94.8", median: "645" },
  { industry: "Logistics & vận tải", count: "1.842", avg: "634.2", stddev: "±82.4", median: "638" },
];

const SellerSandboxDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const sandbox = id ? sandboxData[id] : null;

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
              <Badge variant="outline" className="text-white/80 border-white/30">{sandbox.cleanRoomType}</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="text-white border-white/30 hover:bg-white/10 gap-2">
                <Download className="w-4 h-4" /> Export kết quả
              </Button>
              {sandbox.status === "Hoạt động" && (
                <Button className="bg-destructive hover:bg-destructive/90 gap-2">Kết thúc session</Button>
              )}
            </div>
          </div>
          <h1 className="text-2xl font-bold">{sandbox.name}</h1>
          <p className="text-sm text-white/60 mt-1">
            Datasets: {sandbox.datasets.join(" + ")} · Hoạt động {sandbox.activeTime} · {sandbox.queries} queries đã chạy
          </p>

          <div className="grid grid-cols-4 gap-4 mt-6">
            <Card className="bg-[hsl(210,80%,20%)] border-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-white/60 uppercase">Cường độ bảo mật (ε)</p>
                <p className="text-2xl font-bold text-white">{sandbox.epsilon}</p>
                <p className="text-xs text-white/40">Bảo mật mạnh</p>
              </CardContent>
            </Card>
            <Card className="bg-[hsl(210,80%,20%)] border-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-white/60 uppercase">Xác suất rò rỉ (δ)</p>
                <p className="text-2xl font-bold text-white">{sandbox.delta}</p>
                <p className="text-xs text-white/40">Xác suất thất bại</p>
              </CardContent>
            </Card>
            <Card className="bg-[hsl(210,80%,20%)] border-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-white/60 uppercase">K-ẩn danh (K)</p>
                <p className="text-2xl font-bold text-white">{sandbox.kAnonymity}</p>
                <p className="text-xs text-white/40">Kích thước nhóm tối thiểu</p>
              </CardContent>
            </Card>
            <Card className="bg-[hsl(210,80%,20%)] border-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-white/60 uppercase">Hạn mức riêng tư</p>
                <p className="text-2xl font-bold text-white">đã dùng {sandbox.budgetUsed}%</p>
                <Progress value={sandbox.budgetUsed} className="mt-2 h-2 bg-white/20" />
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content - left 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* SQL Editor placeholder */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> SQL Query Editor
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Lưu</Button>
                  <Button size="sm" className="gap-1 bg-success hover:bg-success/90 text-success-foreground">
                    <Code className="w-3.5 h-3.5" /> Chạy query
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Chỉ SELECT + aggregate được phép · Output tự động thêm noise</p>
            </CardHeader>
            <CardContent>
              <div className="bg-[hsl(220,20%,12%)] rounded-lg p-4 font-mono text-sm text-[hsl(60,50%,80%)] min-h-[200px] whitespace-pre-wrap">
{`-- Phân tích phân bố điểm tín dụng SME theo ngành nghề
-- Budget dự kiến: 0.12 epsilon (sẽ còn 28% sau query này)

SELECT
  dn.industry_code,
  dn.industry_name,
  COUNT(*) AS total_sme,
  AVG(tc.credit_score) AS avg_score,
  STDDEV(tc.credit_score) AS score_stddev
FROM dv_dn_042.companies dn
INNER JOIN dv_tckt_001.credit_scores tc
  ON dn.mst = tc.mst
WHERE
  dn.revenue_tier = 'SME'
  AND tc.score_date >= '2026-01-01'
GROUP BY dn.industry_code, dn.industry_name
HAVING COUNT(*) >= 100
ORDER BY avg_score DESC
LIMIT 20;`}
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Query sẽ tiêu tốn 0.12 ε · HAVING COUNT ≥ 100 đảm bảo k-anonymity · Kết quả sẽ thêm Laplace noise với scale = 1/ε.
              </p>
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Kết quả (với differential privacy noise)</CardTitle>
                <Badge variant="outline" className="text-success border-success/30">
                  <CheckCircle className="w-3 h-3 mr-1" /> {resultData.length} nhóm sau k-anon
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Ngành</th>
                      <th className="text-right py-2 font-medium">Số DN</th>
                      <th className="text-right py-2 font-medium">Điểm TB</th>
                      <th className="text-right py-2 font-medium">Stddev</th>
                      <th className="text-right py-2 font-medium">Median</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultData.map((r, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2">{r.industry}</td>
                        <td className="text-right py-2">{r.count}</td>
                        <td className="text-right py-2 font-medium text-success">{r.avg}</td>
                        <td className="text-right py-2 text-muted-foreground">{r.stddev}</td>
                        <td className="text-right py-2">{r.median}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t text-xs text-muted-foreground">
                <span>{resultData.length} nhóm được trả về · Query execution: 842ms · Budget sau query: 0.32 còn lại</span>
                <Button variant="ghost" size="sm" className="gap-1 text-xs">
                  <Download className="w-3 h-3" /> Export CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Query History */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Lịch sử query</CardTitle>
              <p className="text-xs text-muted-foreground">Mọi query đều được ghi NDAChain để audit</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {queryHistory.map((q, i) => (
                <div key={i} className={`p-3 border rounded-lg ${q.ok ? "" : "border-destructive/30 bg-destructive/5"}`}>
                  <div className="flex items-start gap-2">
                    {q.ok ? (
                      <CheckCircle className="w-4 h-4 text-success mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">{q.time}</p>
                      <p className="text-sm font-mono truncate">{q.query}</p>
                      {q.ok ? (
                        <p className="text-xs text-muted-foreground">Budget tiêu thụ: {q.budget} · k-anon: {q.kanon}</p>
                      ) : (
                        <p className="text-xs text-destructive">Từ chối: {q.reason}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Schema */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="w-4 h-4" /> Schema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {schemaData.map(s => (
                <div key={s.table}>
                  <p className="text-sm font-bold mb-1">{s.table}</p>
                  <div className="space-y-0.5">
                    {s.fields.map(f => (
                      <div key={f.name} className="flex items-center gap-2 text-xs">
                        <span className="font-mono">{f.name}</span>
                        <span className="text-info">{f.type}</span>
                        {f.note && <span className="text-warning">({f.note})</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="p-2 bg-[hsl(38,92%,95%)] rounded text-[11px] text-[hsl(38,92%,30%)]">
                Trường dữ liệu cá nhân (đỏ) không được truy vấn trực tiếp · Trường đã che (vàng) chỉ dùng để ghép bảng.
              </div>
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-4 h-4" /> Bảo mật
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {securityFeatures.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-3.5 h-3.5 text-success shrink-0" />
                  <span>{f.text}</span>
                </div>
              ))}
            </CardContent>
          </Card>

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
        </div>
      </div>
    </div>
  );
};

export default SellerSandboxDetail;
