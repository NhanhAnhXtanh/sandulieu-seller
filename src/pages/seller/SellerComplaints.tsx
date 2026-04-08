import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle, Search, MessageCircle, Clock, CheckCircle,
  XCircle, BarChart3
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const complaintStats = [
  { label: "Khiếu nại mới", value: "3", icon: AlertTriangle, color: "text-[hsl(var(--destructive))]" },
  { label: "Đang xử lý", value: "5", icon: Clock, color: "text-[hsl(var(--warning))]" },
  { label: "Đã giải quyết", value: "42", icon: CheckCircle, color: "text-[hsl(var(--success))]" },
  { label: "Tỷ lệ giải quyết", value: "89%", icon: BarChart3, color: "text-[hsl(var(--info))]" },
];

const complaints = [
  { id: "KN-2026-018", title: "Dữ liệu không khớp với mô tả sản phẩm", product: "Dataset Tín dụng Ngân hàng", buyer: "CTCP Phân tích DL Việt", date: "05/04/2026", status: "new", severity: "high", category: "Chất lượng dữ liệu", description: "Dữ liệu dataset tín dụng Q1/2026 thiếu 15% records so với cam kết. Nhiều trường dữ liệu bị null không giải thích." },
  { id: "KN-2026-017", title: "API response time vượt SLA", product: "API Giao dịch Realtime", buyer: "Ngân hàng ACB", date: "04/04/2026", status: "processing", severity: "high", category: "SLA", description: "API response time trung bình 350ms, vượt cam kết SLA 200ms. Ảnh hưởng đến hệ thống trading." },
  { id: "KN-2026-016", title: "Format dữ liệu không đúng schema", product: "Dữ liệu BĐS TP.HCM", buyer: "Vingroup Data Lab", date: "03/04/2026", status: "processing", severity: "medium", category: "Schema", description: "Một số trường dữ liệu không tuân thủ schema DCAT-VN đã công bố. Cần cập nhật mapping." },
  { id: "KN-2026-015", title: "Trùng lặp dữ liệu trong batch giao", product: "Dataset TMĐT", buyer: "Shopee Data Team", date: "01/04/2026", status: "resolved", severity: "medium", category: "Chất lượng dữ liệu", description: "Phát hiện 8% records trùng lặp trong batch giao ngày 01/04. Đã được xử lý và giao lại." },
  { id: "KN-2026-014", title: "Chậm trễ giao dữ liệu 3 ngày", product: "IoT Nông nghiệp", buyer: "TH True Milk", date: "28/03/2026", status: "resolved", severity: "low", category: "Giao hàng", description: "Dữ liệu IoT tháng 3 bị giao chậm 3 ngày so với lịch cam kết." },
  { id: "KN-2026-013", title: "Không hỗ trợ đúng format yêu cầu", product: "Dữ liệu Logistics", buyer: "Viettel Post", date: "25/03/2026", status: "rejected", severity: "low", category: "Hỗ trợ", description: "Yêu cầu export format Avro nhưng chỉ hỗ trợ CSV/Parquet. Đã giải thích và đề xuất giải pháp thay thế." },
];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  new: { label: "Mới", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: AlertTriangle },
  processing: { label: "Đang xử lý", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Clock },
  resolved: { label: "Đã giải quyết", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  rejected: { label: "Từ chối", className: "bg-muted text-muted-foreground", icon: XCircle },
};

const severityConfig: Record<string, { label: string; className: string }> = {
  high: { label: "Cao", className: "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" },
  medium: { label: "Trung bình", className: "border-[hsl(var(--warning))] text-[hsl(var(--warning))]" },
  low: { label: "Thấp", className: "border-muted-foreground text-muted-foreground" },
};

const SellerComplaints = () => {
  const [selectedComplaint, setSelectedComplaint] = useState<typeof complaints[0] | null>(null);
  const [replyDialog, setReplyDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = statusFilter === "all" ? complaints : complaints.filter(c => c.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Khiếu nại</h1>
          <p className="text-sm text-muted-foreground mt-1">Quản lý và xử lý khiếu nại từ khách mua dữ liệu</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {complaintStats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedComplaint ? (
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedComplaint(null)}>← Quay lại danh sách</Button>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-[hsl(var(--info))]">{selectedComplaint.id}</span>
                    <Badge className={statusConfig[selectedComplaint.status].className}>
                      {statusConfig[selectedComplaint.status].label}
                    </Badge>
                    <Badge variant="outline" className={severityConfig[selectedComplaint.severity].className}>
                      {severityConfig[selectedComplaint.severity].label}
                    </Badge>
                  </div>
                  <CardTitle>{selectedComplaint.title}</CardTitle>
                </div>
                {selectedComplaint.status !== "resolved" && selectedComplaint.status !== "rejected" && (
                  <Button
                    className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]"
                    onClick={() => setReplyDialog(true)}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />Phản hồi
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Sản phẩm</p>
                  <p className="text-sm font-medium text-foreground mt-1">{selectedComplaint.product}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Khách hàng</p>
                  <p className="text-sm font-medium text-foreground mt-1">{selectedComplaint.buyer}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Danh mục</p>
                  <p className="text-sm font-medium text-foreground mt-1">{selectedComplaint.category}</p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Chi tiết khiếu nại</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedComplaint.description}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm khiếu nại..." className="pl-9 h-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="new">Mới</SelectItem>
                <SelectItem value="processing">Đang xử lý</SelectItem>
                <SelectItem value="resolved">Đã giải quyết</SelectItem>
                <SelectItem value="rejected">Từ chối</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {filtered.map(c => {
              const sc = statusConfig[c.status];
              const StatusIcon = sc.icon;
              return (
                <Card key={c.id} className={`cursor-pointer hover:shadow-md transition-shadow ${c.severity === "high" ? "border-[hsl(var(--destructive))]/30" : ""}`} onClick={() => setSelectedComplaint(c)}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge className={sc.className}>
                          <StatusIcon className="w-3 h-3 mr-1" />{sc.label}
                        </Badge>
                        <Badge variant="outline" className={severityConfig[c.severity].className}>
                          {severityConfig[c.severity].label}
                        </Badge>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                    </div>

                    <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{c.title}</h3>

                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{c.description}</p>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Sản phẩm</p>
                        <p className="text-sm font-medium text-foreground truncate">{c.product}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Khách hàng</p>
                        <p className="text-sm font-medium text-foreground truncate">{c.buyer}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">{c.category}</Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {c.date}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <Dialog open={replyDialog} onOpenChange={setReplyDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Phản hồi khiếu nại</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Khiếu nại</Label>
              <p className="text-sm text-muted-foreground mt-1">{selectedComplaint?.title}</p>
            </div>
            <div>
              <Label>Trạng thái xử lý</Label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn trạng thái" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="processing">Đang xử lý</SelectItem>
                  <SelectItem value="resolved">Đã giải quyết</SelectItem>
                  <SelectItem value="rejected">Từ chối</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nội dung phản hồi</Label>
              <Textarea placeholder="Chi tiết phản hồi và giải pháp khắc phục..." className="mt-1" rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialog(false)}>Hủy</Button>
            <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]" onClick={() => setReplyDialog(false)}>
              <MessageCircle className="w-4 h-4 mr-2" />Gửi phản hồi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerComplaints;
