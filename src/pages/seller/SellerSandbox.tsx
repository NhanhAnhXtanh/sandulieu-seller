import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Zap, Code, CheckCircle, AlertCircle, Play, FlaskConical,
  RefreshCw, ShieldCheck, Clock, Terminal, Plus
} from "lucide-react";

const stats = [
  { title: "Phiên đang hoạt động", value: 2, icon: Zap, color: "bg-gold" },
  { title: "Queries test hôm nay", value: "2.656", icon: Code, color: "bg-info" },
  { title: "Schema validations pass", value: "142/148", icon: CheckCircle, color: "bg-success" },
  { title: "Breaking changes phát hiện", value: 3, icon: AlertCircle, color: "bg-warning" },
];

const sessions = [
  {
    code: "SBX-S-001",
    status: "Hoạt động",
    statusColor: "bg-success",
    name: "Test SP-TC-007 schema",
    product: "SP-TC-007 (draft)",
    queries: 48,
    created: "Tạo 2 giờ trước",
  },
  {
    code: "SBX-S-002",
    status: "Hoạt động",
    statusColor: "bg-success",
    name: "Load test API credit report",
    product: "SP-TC-001",
    queries: 2480,
    created: "Tạo Hôm qua",
  },
  {
    code: "SBX-S-003",
    status: "Đã kết thúc",
    statusColor: "bg-muted-foreground",
    name: "Validate breaking changes v2.4",
    product: "SP-TC-006",
    queries: 128,
    created: "Tạo 2 ngày trước",
  },
];

const tools = [
  {
    icon: Code,
    name: "API Request Tester",
    desc: "Gửi request tới endpoint của bạn với custom payload, xem response",
  },
  {
    icon: Zap,
    name: "Load Testing",
    desc: "Simulate 100-10K concurrent users để test rate limit & performance",
  },
  {
    icon: RefreshCw,
    name: "Schema Migration Checker",
    desc: "So sánh 2 version schema để phát hiện breaking changes",
  },
  {
    icon: ShieldCheck,
    name: "Data Validation",
    desc: "Validate dataset mẫu theo JSON Schema, PII detection, quality rules",
  },
  {
    icon: Clock,
    name: "Latency Profiler",
    desc: "Đo latency p50/p95/p99 trên các endpoint và GROUP BY queries",
  },
  {
    icon: Terminal,
    name: "Error Injection",
    desc: "Mô phỏng lỗi 4xx/5xx để test error handling của buyers",
  },
];

const SellerSandbox = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sandbox kiểm thử sản phẩm</h1>
          <p className="text-base text-muted-foreground mt-2">
            Môi trường isolated để test API, schema, rate limit trước khi publish sản phẩm tới production
          </p>
        </div>
        <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
          <Plus className="w-4 h-4" /> Tạo phiên sandbox
        </Button>
      </div>

      {/* Info alert */}
      <Alert className="border-info/30 bg-info/5">
        <FlaskConical className="w-4 h-4 text-info" />
        <AlertDescription className="text-sm">
          <strong className="text-info">Tại sao cần sandbox?</strong>
          <span className="ml-1 text-foreground">
            Kiểm tra API endpoint của sản phẩm BẠN với test data trước khi publish · Load test để đảm bảo SLA · Validate schema thay đổi không gây breaking change cho khách hiện hữu · Dùng miễn phí, không tính quota.
          </span>
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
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

      {/* Sessions */}
      <div className="space-y-3">
        {sessions.map((session) => (
          <Card key={session.code}>
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <FlaskConical className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm text-muted-foreground">{session.code}</span>
                    <Badge className={`${session.statusColor} text-primary-foreground text-[11px]`}>
                      {session.status}
                    </Badge>
                  </div>
                  <p className="font-semibold text-foreground">{session.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Product: {session.product} · {session.queries} queries · {session.created}
                  </p>
                </div>
              </div>
              <Button variant="outline" className="gap-2">
                <Play className="w-4 h-4" /> Mở
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Test tools */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-info" />
            <CardTitle className="text-lg">Test tools sẵn có</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tools.map((tool) => (
              <Card key={tool.name} className="overflow-hidden">
                <CardContent className="p-5 flex flex-col h-full">
                  <tool.icon className="w-6 h-6 text-info mb-3" />
                  <p className="font-bold text-foreground">{tool.name}</p>
                  <p className="text-sm text-muted-foreground mt-1 flex-1">{tool.desc}</p>
                  <Button variant="outline" className="w-full mt-4">Chạy</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerSandbox;
