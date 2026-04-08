import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter
} from "@/components/ui/dialog";
import {
  MessageSquare, Search, Eye, Send, Clock, CheckCircle, FileText,
  ArrowUpRight, DollarSign, Users, AlertCircle, ChevronRight
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

const rfqStats = [
  { label: "Yêu cầu mới", value: "8", icon: MessageSquare, color: "text-[hsl(var(--info))]" },
  { label: "Đã gửi chào giá", value: "15", icon: Send, color: "text-[hsl(var(--success))]" },
  { label: "Đang chờ phản hồi", value: "5", icon: Clock, color: "text-[hsl(var(--warning))]" },
  { label: "Giá trị tiềm năng", value: "3.5 tỷ", icon: DollarSign, color: "text-[hsl(var(--gold))]" },
];

const rfqList = [
  { id: "RFQ-2026-042", title: "Dữ liệu giao dịch tài chính realtime", buyer: "CTCP Chứng khoán SSI", date: "05/04/2026", budget: "500-800 triệu", status: "new", priority: "high", category: "Tài chính", description: "Cần dataset giao dịch chứng khoán realtime bao gồm giá, khối lượng, thời gian khớp lệnh từ HOSE và HNX. Yêu cầu API streaming với độ trễ < 100ms.", requirements: ["API realtime", "Lịch sử 3 năm", "Chuẩn FIX protocol", "SLA 99.9%"] },
  { id: "RFQ-2026-041", title: "Dataset khách hàng ngân hàng ẩn danh", buyer: "Ngân hàng BIDV", date: "04/04/2026", budget: "300-500 triệu", status: "new", priority: "medium", category: "Ngân hàng", description: "Yêu cầu dataset hành vi khách hàng ngân hàng đã ẩn danh hóa, phục vụ xây dựng mô hình credit scoring.", requirements: ["Ẩn danh hóa PDPA", "≥ 1 triệu records", "Cập nhật hàng quý"] },
  { id: "RFQ-2026-040", title: "Dữ liệu thị trường BĐS miền Nam", buyer: "Vingroup Data Lab", date: "03/04/2026", budget: "200-400 triệu", status: "quoted", priority: "high", category: "BĐS", description: "Cần dữ liệu giá giao dịch BĐS thực tế tại TP.HCM, Bình Dương, Đồng Nai từ 2020-2026.", requirements: ["Giá giao dịch thực", "Tọa độ GPS", "Phân loại loại hình"] },
  { id: "RFQ-2026-039", title: "IoT sensor data nông nghiệp", buyer: "TH True Milk", date: "02/04/2026", budget: "100-200 triệu", status: "quoted", priority: "low", category: "Nông nghiệp", description: "Dataset IoT sensor từ các trang trại bao gồm nhiệt độ, độ ẩm, pH đất.", requirements: ["Dữ liệu 12 tháng", "Tần suất 5 phút/lần", "Format CSV/Parquet"] },
  { id: "RFQ-2026-038", title: "Dữ liệu logistics và vận chuyển", buyer: "Viettel Post", date: "01/04/2026", budget: "150-300 triệu", status: "responded", priority: "medium", category: "Logistics", description: "Yêu cầu dữ liệu tuyến đường vận chuyển, thời gian giao hàng, và chi phí logistics.", requirements: ["Toàn quốc 63 tỉnh", "API batch", "Cập nhật hàng tuần"] },
  { id: "RFQ-2026-037", title: "Dataset y tế cộng đồng", buyer: "Bộ Y tế", date: "30/03/2026", budget: "400-600 triệu", status: "expired", priority: "high", category: "Y tế", description: "Dữ liệu dịch tễ và sức khỏe cộng đồng phục vụ chính sách y tế quốc gia.", requirements: ["Tuân thủ Luật ATTP", "Ẩn danh", "Phân vùng địa lý"] },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  new: { label: "Mới", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  quoted: { label: "Đã chào giá", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  responded: { label: "Đã phản hồi", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  expired: { label: "Hết hạn", className: "bg-muted text-muted-foreground" },
};

const priorityConfig: Record<string, { label: string; className: string }> = {
  high: { label: "Cao", className: "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" },
  medium: { label: "Trung bình", className: "border-[hsl(var(--warning))] text-[hsl(var(--warning))]" },
  low: { label: "Thấp", className: "border-muted-foreground text-muted-foreground" },
};

const SellerRFQ = () => {
  const [selectedRFQ, setSelectedRFQ] = useState<typeof rfqList[0] | null>(null);
  const [showQuoteDialog, setShowQuoteDialog] = useState(false);
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? rfqList : rfqList.filter(r => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Nhu cầu mua (RFQ)</h1>
          <p className="text-sm text-muted-foreground mt-1">Tiếp nhận yêu cầu báo giá và gửi chào giá cho khách mua</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {rfqStats.map(stat => (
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

      {selectedRFQ ? (
        // Detail view
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedRFQ(null)}>
            ← Quay lại danh sách
          </Button>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-[hsl(var(--info))]">{selectedRFQ.id}</span>
                    <Badge className={statusConfig[selectedRFQ.status].className}>{statusConfig[selectedRFQ.status].label}</Badge>
                    <Badge variant="outline" className={priorityConfig[selectedRFQ.priority].className}>
                      {priorityConfig[selectedRFQ.priority].label}
                    </Badge>
                  </div>
                  <CardTitle>{selectedRFQ.title}</CardTitle>
                  <CardDescription className="mt-1">
                    Từ: <span className="font-medium text-foreground">{selectedRFQ.buyer}</span> • Ngày gửi: {selectedRFQ.date}
                  </CardDescription>
                </div>
                <Button
                  className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]"
                  onClick={() => setShowQuoteDialog(true)}
                >
                  <Send className="w-4 h-4 mr-2" />Gửi chào giá
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Mô tả yêu cầu</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedRFQ.description}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Yêu cầu cụ thể</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedRFQ.requirements.map((r, i) => (
                    <Badge key={i} variant="outline" className="text-xs">{r}</Badge>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Ngân sách dự kiến</p>
                  <p className="text-lg font-bold text-foreground">{selectedRFQ.budget}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Danh mục</p>
                  <p className="text-lg font-bold text-foreground">{selectedRFQ.category}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Mức ưu tiên</p>
                  <p className="text-lg font-bold text-foreground">{priorityConfig[selectedRFQ.priority].label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        // List view
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Danh sách yêu cầu báo giá</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm yêu cầu..." className="pl-9 h-9" />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-[140px] h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="new">Mới</SelectItem>
                    <SelectItem value="quoted">Đã chào giá</SelectItem>
                    <SelectItem value="responded">Đã phản hồi</SelectItem>
                    <SelectItem value="expired">Hết hạn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã RFQ</TableHead>
                  <TableHead>Tiêu đề</TableHead>
                  <TableHead>Khách mua</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead>Ngân sách</TableHead>
                  <TableHead>Ưu tiên</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(rfq => (
                  <TableRow key={rfq.id} className="cursor-pointer" onClick={() => setSelectedRFQ(rfq)}>
                    <TableCell className="font-mono text-xs text-[hsl(var(--info))]">{rfq.id}</TableCell>
                    <TableCell className="font-medium text-foreground max-w-[200px] truncate">{rfq.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{rfq.buyer}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{rfq.category}</Badge></TableCell>
                    <TableCell className="font-semibold text-foreground text-sm">{rfq.budget}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={priorityConfig[rfq.priority].className}>
                        {priorityConfig[rfq.priority].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusConfig[rfq.status].className}>{statusConfig[rfq.status].label}</Badge>
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Quote Dialog */}
      <Dialog open={showQuoteDialog} onOpenChange={setShowQuoteDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Gửi chào giá</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Yêu cầu</Label>
              <p className="text-sm text-muted-foreground mt-1">{selectedRFQ?.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Giá đề xuất (VNĐ)</Label>
                <Input placeholder="500.000.000" className="mt-1" />
              </div>
              <div>
                <Label>Thời hạn hiệu lực</Label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 ngày</SelectItem>
                    <SelectItem value="14">14 ngày</SelectItem>
                    <SelectItem value="30">30 ngày</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Mô tả chào giá</Label>
              <Textarea placeholder="Chi tiết về dataset, SLA, và điều khoản..." className="mt-1" rows={4} />
            </div>
            <div>
              <Label>Sản phẩm đề xuất</Label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn sản phẩm có sẵn" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sp1">SP-TC-001 - Dataset Tín dụng Ngân hàng</SelectItem>
                  <SelectItem value="sp2">SP-BDS-002 - Dữ liệu BĐS TP.HCM</SelectItem>
                  <SelectItem value="sp3">SP-TMDT-003 - Dataset Thương mại Điện tử</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQuoteDialog(false)}>Hủy</Button>
            <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]" onClick={() => setShowQuoteDialog(false)}>
              <Send className="w-4 h-4 mr-2" />Gửi chào giá
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRFQ;
