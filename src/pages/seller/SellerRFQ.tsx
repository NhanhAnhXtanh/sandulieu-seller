import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  MessageSquare, Search, Send, Clock, CheckCircle, FileText,
  ArrowUpRight, DollarSign, Users, AlertCircle, TrendingUp,
  Building2, Eye
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

const rfqStats = [
  { label: "Nhu cầu mới (7 ngày)", value: "42", icon: Clock, color: "text-[hsl(var(--info))]" },
  { label: "Phù hợp với bạn (≥70%)", value: "18", icon: TrendingUp, color: "text-[hsl(var(--success))]" },
  { label: "Chào giá đã gửi", value: "12", icon: Send, color: "text-[hsl(var(--warning))]" },
  { label: "Tổng budget tháng này", value: "45.200.000.000 đ", icon: DollarSign, color: "text-[hsl(var(--gold))]" },
];

const rfqList = [
  { id: "RFQ-2026-04-0842", title: "Cần dữ liệu giao dịch thẻ tín dụng 2023-2025", buyer: "Ngân hàng TMCP Quốc tế (VIB)", date: "Đăng 2 giờ trước", budget: "2.500.000.000 đ", deadline: "15/04/2026", status: "new", matchScore: 95, category: "Tài chính", tier: "Enterprise", sellersQuoted: 4, description: "Cần dataset giao dịch thẻ tín dụng bao gồm mã danh mục, giá trị giao dịch, thời gian, vùng miền. Phục vụ phân tích hành vi chi tiêu và mô hình rủi ro.", requirements: ["Ẩn danh hóa PDPA", "≥ 5 triệu records", "Chuẩn ISO 8583", "SLA 99.9%"] },
  { id: "RFQ-2026-04-0838", title: "Dữ liệu sức khỏe cộng đồng theo vùng", buyer: "CTCP Bảo hiểm Bảo Việt", date: "Đăng 5 giờ trước", budget: "800.000.000 đ", deadline: "20/04/2026", status: "new", matchScore: 72, category: "Y tế", tier: "Enterprise", sellersQuoted: 2, description: "Yêu cầu dữ liệu sức khỏe cộng đồng phân theo vùng địa lý, phục vụ định giá bảo hiểm sức khỏe.", requirements: ["Ẩn danh hóa", "Phân vùng 63 tỉnh", "Cập nhật hàng quý"] },
  { id: "RFQ-2026-04-0832", title: "Dữ liệu quy hoạch đô thị 5 TP lớn", buyer: "Vingroup Real Estate", date: "Đăng 1 ngày trước", budget: "1.200.000.000 đ", deadline: "30/04/2026", status: "quoted", matchScore: 45, category: "Xây dựng", tier: "Enterprise", sellersQuoted: 6, description: "Cần dữ liệu quy hoạch sử dụng đất, giao thông, hạ tầng của 5 thành phố lớn nhất Việt Nam.", requirements: ["Bản đồ GIS", "Dữ liệu 2020-2026", "Format GeoJSON"] },
  { id: "RFQ-2026-04-0825", title: "Dataset hành vi người dùng TMĐT", buyer: "Shopee Vietnam", date: "Đăng 2 ngày trước", budget: "600.000.000 đ", deadline: "10/04/2026", status: "quoted", matchScore: 88, category: "TMĐT", tier: "Enterprise", sellersQuoted: 8, description: "Dữ liệu hành vi mua sắm, tìm kiếm, click-through trên nền tảng TMĐT Việt Nam.", requirements: ["Ẩn danh hóa", "≥ 10 triệu sessions", "Real-time API"] },
  { id: "RFQ-2026-04-0818", title: "Dữ liệu logistics và vận chuyển toàn quốc", buyer: "Viettel Post", date: "Đăng 3 ngày trước", budget: "450.000.000 đ", deadline: "08/04/2026", status: "responded", matchScore: 60, category: "Logistics", tier: "Enterprise", sellersQuoted: 3, description: "Yêu cầu dữ liệu tuyến đường vận chuyển, thời gian giao hàng, và chi phí logistics toàn quốc.", requirements: ["63 tỉnh thành", "API batch", "Cập nhật hàng tuần"] },
  { id: "RFQ-2026-04-0810", title: "Dữ liệu IoT nông nghiệp thông minh", buyer: "TH True Milk", date: "Đăng 5 ngày trước", budget: "350.000.000 đ", deadline: "05/04/2026", status: "expired", matchScore: 30, category: "Nông nghiệp", tier: "Standard", sellersQuoted: 1, description: "Dataset IoT sensor từ các trang trại bao gồm nhiệt độ, độ ẩm, pH đất, ánh sáng.", requirements: ["12 tháng dữ liệu", "Tần suất 5p/lần", "CSV/Parquet"] },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  new: { label: "Mới", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  quoted: { label: "Đã chào giá", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  responded: { label: "Đã phản hồi", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  expired: { label: "Hết hạn", className: "bg-muted text-muted-foreground" },
};

const SellerRFQ = () => {
  const [selectedRFQ, setSelectedRFQ] = useState<typeof rfqList[0] | null>(null);
  const [showQuoteDialog, setShowQuoteDialog] = useState(false);
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? rfqList : rfqList.filter(r => r.status === filter);

  const getMatchColor = (score: number) => {
    if (score >= 70) return "text-[hsl(var(--success))]";
    if (score >= 40) return "text-[hsl(var(--warning))]";
    return "text-[hsl(var(--destructive))]";
  };

  const getMatchBadge = (score: number) => {
    if (score >= 70) return "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] border-[hsl(var(--success))]/30";
    if (score >= 40) return "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30";
    return "bg-muted text-muted-foreground";
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Nhu cầu mua từ thị trường</h1>
          <p className="text-base text-muted-foreground mt-2">Khám phá 247 yêu cầu dữ liệu đang mở · Chào giá trực tiếp đến khách hàng</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="default">
            <Search className="w-4 h-4 mr-2" />Bộ lọc nâng cao
          </Button>
          <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]">
            <TrendingUp className="w-4 h-4 mr-2" />AI Match cho tôi
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {rfqStats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedRFQ ? (
        <div className="space-y-4">
          <Button variant="ghost" size="default" onClick={() => setSelectedRFQ(null)}>
            ← Quay lại danh sách
          </Button>
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-mono text-sm text-muted-foreground">{selectedRFQ.id}</span>
                    <Badge className={statusConfig[selectedRFQ.status].className}>{statusConfig[selectedRFQ.status].label}</Badge>
                    <Badge variant="outline">{selectedRFQ.category}</Badge>
                    <Badge variant="outline">{selectedRFQ.tier}</Badge>
                    <Badge variant="outline" className={getMatchBadge(selectedRFQ.matchScore)}>
                      Phù hợp {selectedRFQ.matchScore}%
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{selectedRFQ.title}</h2>
                  <div className="flex items-center gap-4 mt-2 text-base text-muted-foreground">
                    <span className="flex items-center gap-1"><Building2 className="w-4 h-4" />{selectedRFQ.buyer}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{selectedRFQ.date}</span>
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" />{selectedRFQ.sellersQuoted} seller đã chào</span>
                  </div>
                </div>
                <Button
                  className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]"
                  size="lg"
                  onClick={() => setShowQuoteDialog(true)}
                >
                  <Send className="w-4 h-4 mr-2" />Gửi chào giá
                </Button>
              </div>

              <div className="space-y-6 mt-6">
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-2">Mô tả yêu cầu</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">{selectedRFQ.description}</p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-2">Yêu cầu cụ thể</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedRFQ.requirements.map((r, i) => (
                      <Badge key={i} variant="outline" className="text-sm py-1 px-3">{r}</Badge>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Ngân sách</p>
                    <p className="text-xl font-bold text-foreground mt-1">{selectedRFQ.budget}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Hạn chào giá</p>
                    <p className="text-xl font-bold text-foreground mt-1">{selectedRFQ.deadline}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Điểm phù hợp AI</p>
                    <p className={`text-xl font-bold mt-1 ${getMatchColor(selectedRFQ.matchScore)}`}>{selectedRFQ.matchScore}/100</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm yêu cầu..." className="pl-9 h-10 text-base" />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[160px] h-10 text-base">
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

          <div className="grid grid-cols-1 gap-4">
            {filtered.map(rfq => (
              <Card key={rfq.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[hsl(var(--primary))] flex items-center justify-center text-[hsl(var(--primary-foreground))]">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-muted-foreground">{rfq.id}</span>
                          <Badge variant="outline" className="text-sm">{rfq.category}</Badge>
                          <Badge variant="outline" className="text-sm">{rfq.tier}</Badge>
                          <Badge variant="outline" className={`text-sm ${getMatchBadge(rfq.matchScore)}`}>
                            {rfq.matchScore >= 70 ? "🎯" : ""} Phù hợp {rfq.matchScore}%
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold text-foreground">{rfq.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{rfq.buyer}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{rfq.date}</span>
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{rfq.sellersQuoted} seller đã chào</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="default" onClick={() => setSelectedRFQ(rfq)}>
                      Theo dõi trực tiếp <ArrowUpRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>

                  {/* 3-column info */}
                  <div className="grid grid-cols-3 gap-4 mt-4 mb-4">
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Ngân sách</p>
                      <p className="text-lg font-bold text-foreground mt-1">{rfq.budget}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Hạn chào giá</p>
                      <p className="text-lg font-bold text-foreground mt-1">{rfq.deadline}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Điểm phù hợp AI</p>
                      <p className={`text-lg font-bold mt-1 ${getMatchColor(rfq.matchScore)}`}>{rfq.matchScore}/100</p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="default" className="w-full text-base" onClick={() => setSelectedRFQ(rfq)}>
                      <Eye className="w-4 h-4 mr-2" />Xem chi tiết yêu cầu
                    </Button>
                    <Button className="w-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-base" onClick={() => { setSelectedRFQ(rfq); setShowQuoteDialog(true); }}>
                      <Send className="w-4 h-4 mr-2" />Gửi chào giá
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Quote Dialog */}
      <Dialog open={showQuoteDialog} onOpenChange={setShowQuoteDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Gửi chào giá</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Yêu cầu</Label>
              <p className="text-base text-muted-foreground mt-1">{selectedRFQ?.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-base">Giá đề xuất (VNĐ)</Label>
                <Input placeholder="500.000.000" className="mt-1 text-base h-10" />
              </div>
              <div>
                <Label className="text-base">Thời hạn hiệu lực</Label>
                <Select>
                  <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 ngày</SelectItem>
                    <SelectItem value="14">14 ngày</SelectItem>
                    <SelectItem value="30">30 ngày</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-base">Mô tả chào giá</Label>
              <Textarea placeholder="Chi tiết về dataset, SLA, và điều khoản..." className="mt-1 text-base" rows={4} />
            </div>
            <div>
              <Label className="text-base">Sản phẩm đề xuất</Label>
              <Select>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn sản phẩm có sẵn" /></SelectTrigger>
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