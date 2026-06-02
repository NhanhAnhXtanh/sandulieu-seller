import { useState, useMemo, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MessageSquare, Search, Send, Clock, CheckCircle, FileText,
  ArrowUpRight, DollarSign, Users, AlertCircle, TrendingUp,
  Building2, Eye, Filter, X, Trash2, History
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { TablePagination, usePagination } from "@/components/TablePagination";

const rfqStats = [
  { label: "Nhu cầu mới (7 ngày)", value: "42", icon: Clock, color: "text-[hsl(var(--info))]" },
  { label: "Phù hợp với bạn (≥70%)", value: "18", icon: TrendingUp, color: "text-[hsl(var(--success))]" },
  { label: "Chào giá đã gửi", value: "12", icon: Send, color: "text-[hsl(var(--warning))]" },
  { label: "Tổng budget tháng này", value: "45.200.000.000 đ", icon: DollarSign, color: "text-[hsl(var(--gold))]" },
];

const rfqList = [
  { id: "RFQ-2026-04-0842", title: "Cần dữ liệu giao dịch thẻ tín dụng 2023-2025", buyer: "Ngân hàng TMCP Quốc tế (VIB)", date: "Đăng 2 giờ trước", budget: "2.500.000.000 đ", budgetNum: 2500000000, deadline: "15/04/2026", status: "new", matchScore: 95, category: "Tài chính", sellersQuoted: 4, description: "Cần dataset giao dịch thẻ tín dụng bao gồm mã danh mục, giá trị giao dịch, thời gian, vùng miền. Phục vụ phân tích hành vi chi tiêu và mô hình rủi ro.", requirements: ["Ẩn danh hóa PDPA", "≥ 5 triệu records", "Chuẩn ISO 8583", "SLA 99.9%"], quoted: true },
  { id: "RFQ-2026-04-0838", title: "Dữ liệu sức khỏe cộng đồng theo vùng", buyer: "CTCP Bảo hiểm Bảo Việt", date: "Đăng 5 giờ trước", budget: "800.000.000 đ", budgetNum: 800000000, deadline: "20/04/2026", status: "new", matchScore: 72, category: "Y tế", sellersQuoted: 2, description: "Yêu cầu dữ liệu sức khỏe cộng đồng phân theo vùng địa lý, phục vụ định giá bảo hiểm sức khỏe.", requirements: ["Ẩn danh hóa", "Phân vùng 63 tỉnh", "Cập nhật hàng quý"], quoted: true },
  { id: "RFQ-2026-04-0832", title: "Dữ liệu quy hoạch đô thị 5 TP lớn", buyer: "Vingroup Real Estate", date: "Đăng 1 ngày trước", budget: "1.200.000.000 đ", budgetNum: 1200000000, deadline: "30/04/2026", status: "quoted", matchScore: 45, category: "Xây dựng", sellersQuoted: 6, description: "Cần dữ liệu quy hoạch sử dụng đất, giao thông, hạ tầng của 5 thành phố lớn nhất Việt Nam.", requirements: ["Bản đồ GIS", "Dữ liệu 2020-2026", "Format GeoJSON"], quoted: true },
  { id: "RFQ-2026-04-0825", title: "Dataset hành vi người dùng TMĐT", buyer: "Shopee Vietnam", date: "Đăng 2 ngày trước", budget: "600.000.000 đ", budgetNum: 600000000, deadline: "10/04/2026", status: "quoted", matchScore: 88, category: "TMĐT", sellersQuoted: 8, description: "Dữ liệu hành vi mua sắm, tìm kiếm, click-through trên nền tảng TMĐT Việt Nam.", requirements: ["Ẩn danh hóa", "≥ 10 triệu sessions", "Real-time API"], quoted: true },
  { id: "RFQ-2026-04-0818", title: "Dữ liệu logistics và vận chuyển toàn quốc", buyer: "Viettel Post", date: "Đăng 3 ngày trước", budget: "450.000.000 đ", budgetNum: 450000000, deadline: "08/04/2026", status: "responded", matchScore: 60, category: "Logistics", sellersQuoted: 3, description: "Yêu cầu dữ liệu tuyến đường vận chuyển, thời gian giao hàng, và chi phí logistics toàn quốc.", requirements: ["63 tỉnh thành", "API batch", "Cập nhật hàng tuần"], quoted: false },
  { id: "RFQ-2026-04-0810", title: "Dữ liệu IoT nông nghiệp thông minh", buyer: "TH True Milk", date: "Đăng 5 ngày trước", budget: "350.000.000 đ", budgetNum: 350000000, deadline: "05/04/2026", status: "expired", matchScore: 30, category: "Nông nghiệp", sellersQuoted: 1, description: "Dataset IoT sensor từ các trang trại bao gồm nhiệt độ, độ ẩm, pH đất, ánh sáng.", requirements: ["12 tháng dữ liệu", "Tần suất 5p/lần", "CSV/Parquet"], quoted: false },
];

type QuoteStatus = "sent" | "negotiating" | "rejected" | "accepted" | "quote_expired";

interface ChatMessage {
  sender: string;
  role: "buyer" | "seller";
  time: string;
  content: string;
}

const quoteStatusConfig: Record<QuoteStatus, { label: string; className: string }> = {
  sent: { label: "Đã gửi", className: "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))] border-[hsl(var(--info))]/30" },
  negotiating: { label: "Đang đàm phán", className: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/30" },
  rejected: { label: "Từ chối", className: "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/30" },
  accepted: { label: "Đã chấp thuận", className: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border-[hsl(var(--success))]/30" },
  quote_expired: { label: "Hết hạn chào", className: "bg-muted text-muted-foreground" },
};

const chatMessages: Record<string, ChatMessage[]> = {
  "QH-002": [
    { sender: "Vingroup Real Estate", role: "buyer", time: "04/04/2026 09:30", content: "Chúng tôi muốn thương lượng về phạm vi dữ liệu. Có thể bổ sung thêm dữ liệu quy hoạch giao thông không?" },
    { sender: "DataVN Corp", role: "seller", time: "04/04/2026 10:15", content: "Chào anh/chị, hoàn toàn có thể bổ sung dữ liệu giao thông. Chi phí sẽ tăng thêm khoảng 15%." },
    { sender: "Vingroup Real Estate", role: "buyer", time: "04/04/2026 14:00", content: "Mức tăng 15% hơi cao. Có thể giảm xuống 10% được không?" },
  ],
  "QH-003": [
    { sender: "Shopee Vietnam", role: "buyer", time: "06/04/2026 08:00", content: "Chúng tôi đồng ý với báo giá. Vui lòng chuẩn bị hợp đồng." },
    { sender: "DataVN Corp", role: "seller", time: "06/04/2026 09:30", content: "Cảm ơn quý công ty. Chúng tôi sẽ gửi bản hợp đồng trong ngày hôm nay." },
  ],
  "QH-004": [
    { sender: "Ngân hàng TMCP Quốc tế (VIB)", role: "buyer", time: "02/04/2026 11:00", content: "Giá chào quá cao so với ngân sách dự kiến. Chúng tôi cần xem xét lại." },
    { sender: "DataVN Corp", role: "seller", time: "02/04/2026 14:00", content: "Chúng tôi có thể điều chỉnh scope để phù hợp với ngân sách. Xin cho biết ngân sách cụ thể?" },
    { sender: "Ngân hàng TMCP Quốc tế (VIB)", role: "buyer", time: "03/04/2026 09:00", content: "Rất tiếc, chúng tôi đã chọn nhà cung cấp khác. Cảm ơn đã quan tâm." },
  ],
};

const quoteHistory = [
  { id: "QH-001", rfqId: "RFQ-2026-04-0838", rfqTitle: "Dữ liệu sức khỏe cộng đồng theo vùng", buyer: "CTCP Bảo hiểm Bảo Việt", quotedPrice: "750.000.000 đ", quotedDate: "06/04/2026", validity: "14 ngày", validUntil: "20/04/2026", description: "Cung cấp dataset sức khỏe cộng đồng phân vùng 63 tỉnh, cập nhật hàng quý, ẩn danh hóa đầy đủ.", product: "SP-YT-001 - Dataset Sức khỏe Cộng đồng", rfqDeadline: "20/04/2026", expired: false, quoteStatus: "sent" as QuoteStatus },
  { id: "QH-002", rfqId: "RFQ-2026-04-0832", rfqTitle: "Dữ liệu quy hoạch đô thị 5 TP lớn", buyer: "Vingroup Real Estate", quotedPrice: "1.100.000.000 đ", quotedDate: "03/04/2026", validity: "7 ngày", validUntil: "10/04/2026", description: "Dữ liệu quy hoạch GIS 5 TP lớn, format GeoJSON, bao gồm dữ liệu từ 2020-2026.", product: "SP-BDS-003 - Dữ liệu Quy hoạch Đô thị", rfqDeadline: "30/04/2026", expired: true, quoteStatus: "negotiating" as QuoteStatus },
  { id: "QH-003", rfqId: "RFQ-2026-04-0825", rfqTitle: "Dataset hành vi người dùng TMĐT", buyer: "Shopee Vietnam", quotedPrice: "550.000.000 đ", quotedDate: "05/04/2026", validity: "30 ngày", validUntil: "05/05/2026", description: "Dataset hành vi TMĐT với ≥ 10 triệu sessions, API real-time, ẩn danh hóa hoàn chỉnh.", product: "SP-TMDT-002 - Dataset Hành vi TMĐT", rfqDeadline: "10/04/2026", expired: false, quoteStatus: "accepted" as QuoteStatus },
  { id: "QH-004", rfqId: "RFQ-2026-04-0842", rfqTitle: "Cần dữ liệu giao dịch thẻ tín dụng 2023-2025", buyer: "Ngân hàng TMCP Quốc tế (VIB)", quotedPrice: "2.200.000.000 đ", quotedDate: "01/04/2026", validity: "7 ngày", validUntil: "08/04/2026", description: "Dataset giao dịch thẻ tín dụng ẩn danh hóa PDPA, ≥ 5 triệu records, chuẩn ISO 8583.", product: "SP-TC-001 - Dataset Tín dụng Ngân hàng", rfqDeadline: "15/04/2026", expired: true, quoteStatus: "rejected" as QuoteStatus },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  new: { label: "Mới", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" },
  quoted: { label: "Đã chào giá", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" },
  responded: { label: "Đã phản hồi", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]" },
  expired: { label: "Hết hạn", className: "bg-muted text-muted-foreground" },
};

const categoryOptions = ["Tài chính", "Y tế", "Xây dựng", "TMĐT", "Logistics", "Nông nghiệp"];

const SellerRFQ = () => {
  const location = useLocation();
  const [selectedRFQ, setSelectedRFQ] = useState<typeof rfqList[0] | null>(null);
  const [showQuoteDialog, setShowQuoteDialog] = useState(false);
  const [resendQuote, setResendQuote] = useState<typeof quoteHistory[0] | null>(null);
  const [filter, setFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [showQuoteHistory, setShowQuoteHistory] = useState(false);
  const [showQuoteDetail, setShowQuoteDetail] = useState<typeof quoteHistory[0] | null>(null);
  const [chatInput, setChatInput] = useState("");
  const quoteHistoryPg = usePagination(quoteHistory);



  // Reset detail view when navigating to this page via sidebar
  useEffect(() => {
    setSelectedRFQ(null);
  }, [location.key]);
  // Advanced filter state
  const [advSearch, setAdvSearch] = useState("");
  const [advStatuses, setAdvStatuses] = useState<string[]>([]);
  const [advCategories, setAdvCategories] = useState<string[]>([]);
  const [advBudgetFrom, setAdvBudgetFrom] = useState("");
  const [advBudgetTo, setAdvBudgetTo] = useState("");
  const [advScoreFrom, setAdvScoreFrom] = useState("");
  const [advScoreTo, setAdvScoreTo] = useState("");
  const [advSort, setAdvSort] = useState("");

  const [appliedFilters, setAppliedFilters] = useState<{
    search: string; statuses: string[]; categories: string[];
    budgetFrom: string; budgetTo: string; scoreFrom: string; scoreTo: string; sort: string;
  } | null>(null);

  const toggleArrayItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];

  const filterCount = useMemo(() => {
    if (!appliedFilters) return 0;
    let count = 0;
    if (appliedFilters.search) count++;
    if (appliedFilters.statuses.length) count++;
    if (appliedFilters.categories.length) count++;
    if (appliedFilters.budgetFrom || appliedFilters.budgetTo) count++;
    if (appliedFilters.scoreFrom || appliedFilters.scoreTo) count++;
    if (appliedFilters.sort) count++;
    return count;
  }, [appliedFilters]);

  const hasAnyAdvFilter = useMemo(() => {
    return !!(advSearch || advStatuses.length || advCategories.length ||
      advBudgetFrom || advBudgetTo || advScoreFrom || advScoreTo || advSort);
  }, [advSearch, advStatuses, advCategories, advBudgetFrom, advBudgetTo, advScoreFrom, advScoreTo, advSort]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: advSearch, statuses: [...advStatuses], categories: [...advCategories],
      budgetFrom: advBudgetFrom, budgetTo: advBudgetTo, scoreFrom: advScoreFrom, scoreTo: advScoreTo, sort: advSort,
    });
    setFilterOpen(false);
  };

  const handleClearFilters = () => {
    setAdvSearch(""); setAdvStatuses([]); setAdvCategories([]);
    setAdvBudgetFrom(""); setAdvBudgetTo(""); setAdvScoreFrom(""); setAdvScoreTo("");
    setAdvSort("");
    setAppliedFilters(null);
  };

  // Apply filters
  let filtered = filter === "all" ? rfqList : rfqList.filter(r => r.status === filter);

  if (appliedFilters) {
    if (appliedFilters.search) {
      const q = appliedFilters.search.toLowerCase();
      filtered = filtered.filter(r =>
        r.id.toLowerCase().includes(q) || r.title.toLowerCase().includes(q) || r.buyer.toLowerCase().includes(q)
      );
    }
    if (appliedFilters.statuses.length) {
      filtered = filtered.filter(r => appliedFilters.statuses.includes(r.status));
    }
    if (appliedFilters.categories.length) {
      filtered = filtered.filter(r => appliedFilters.categories.includes(r.category));
    }
    if (appliedFilters.budgetFrom) {
      filtered = filtered.filter(r => r.budgetNum >= Number(appliedFilters.budgetFrom));
    }
    if (appliedFilters.budgetTo) {
      filtered = filtered.filter(r => r.budgetNum <= Number(appliedFilters.budgetTo));
    }
    if (appliedFilters.scoreFrom) {
      filtered = filtered.filter(r => r.matchScore >= Number(appliedFilters.scoreFrom));
    }
    if (appliedFilters.scoreTo) {
      filtered = filtered.filter(r => r.matchScore <= Number(appliedFilters.scoreTo));
    }
    if (appliedFilters.sort === "score_asc") {
      filtered = [...filtered].sort((a, b) => a.matchScore - b.matchScore);
    } else if (appliedFilters.sort === "score_desc") {
      filtered = [...filtered].sort((a, b) => b.matchScore - a.matchScore);
    }
  }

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

  const getQuoteForRFQ = (rfqId: string) => quoteHistory.find(q => q.rfqId === rfqId);

  const isDeadlinePassed = (deadline: string) => {
    const [d, m, y] = deadline.split("/");
    return new Date(`${y}-${m}-${d}`) < new Date();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Nhu cầu mua từ thị trường</h1>
          <p className="text-base text-muted-foreground mt-2">Khám phá 247 yêu cầu dữ liệu đang mở · Chào giá trực tiếp đến khách hàng</p>
        </div>
        <Button variant="outline" onClick={() => setShowQuoteHistory(true)}>
          <History className="w-4 h-4 mr-2" />Lịch sử chào giá
        </Button>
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
                    <Badge variant="outline" className={getMatchBadge(selectedRFQ.matchScore)}>
                      Phù hợp {selectedRFQ.matchScore}%
                    </Badge>
                    {selectedRFQ.quoted && (
                      <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border-[hsl(var(--success))]/30" variant="outline">
                        Đã chào giá
                      </Badge>
                    )}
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

                {/* Show quote info if already quoted */}
                {selectedRFQ.quoted && getQuoteForRFQ(selectedRFQ.id) && (
                  <div>
                    <h3 className="text-base font-semibold text-foreground mb-2">Thông tin chào giá đã gửi</h3>
                    <div className="p-4 rounded-lg border border-[hsl(var(--success))]/30 bg-[hsl(var(--success))]/5 space-y-2">
                      {(() => {
                        const q = getQuoteForRFQ(selectedRFQ.id)!;
                        return (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Giá chào</span>
                              <span className="font-bold text-foreground">{q.quotedPrice}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Ngày chào</span>
                              <span className="text-foreground">{q.quotedDate}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Hiệu lực</span>
                              <span className="text-foreground">{q.validity} (đến {q.validUntil})</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Sản phẩm đề xuất</span>
                              <span className="text-foreground">{q.product}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-muted-foreground">Mô tả: </span>
                              <span className="text-foreground">{q.description}</span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Search + Filter bar - matching SellerProducts format */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm theo mã nhu cầu, tên nhu cầu, đơn vị đăng..." className="pl-9 h-10 text-base" />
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
                <Button variant="outline" className="gap-2 shrink-0" onClick={() => setFilterOpen(true)}>
                  <Filter className="w-4 h-4" /> Lọc nâng cao
                  {filterCount > 0 && (
                    <Badge className="bg-info text-info-foreground h-5 w-5 p-0 flex items-center justify-center text-[11px] rounded-full">
                      {filterCount}
                    </Badge>
                  )}
                </Button>
                {filterCount > 0 && (
                  <Button variant="ghost" size="sm" className="gap-1 text-destructive shrink-0" onClick={handleClearFilters}>
                    <Trash2 className="w-4 h-4" /> Xóa bộ lọc
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {filtered.map(rfq => (
              <Card key={rfq.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-muted-foreground">{rfq.id}</span>
                          <Badge variant="outline" className="text-sm">{rfq.category}</Badge>
                          <Badge variant="outline" className={`text-sm ${getMatchBadge(rfq.matchScore)}`}>
                            {rfq.matchScore >= 70 ? "🎯" : ""} Phù hợp {rfq.matchScore}%
                          </Badge>
                          {rfq.quoted && (
                            <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border-[hsl(var(--success))]/30" variant="outline">
                              Đã chào giá
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-foreground">{rfq.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{rfq.buyer}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{rfq.date}</span>
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{rfq.sellersQuoted} seller đã chào</span>
                        </div>
                      </div>
                    </div>
                  </div>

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

                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="default" className="w-full text-base" onClick={() => setSelectedRFQ(rfq)}>
                      <Eye className="w-4 h-4 mr-2" />Xem chi tiết yêu cầu
                    </Button>
                    {rfq.quoted ? (
                      <Button variant="outline" className="w-full text-base" onClick={() => {
                        const q = getQuoteForRFQ(rfq.id);
                        if (q) setShowQuoteDetail(q);
                      }}>
                        <Eye className="w-4 h-4 mr-2" />Xem chào giá
                      </Button>
                    ) : (
                      <Button className="w-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-base" onClick={() => { setSelectedRFQ(rfq); setShowQuoteDialog(true); }}>
                        <Send className="w-4 h-4 mr-2" />Gửi chào giá
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Filter Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent className="w-[400px] sm:w-[440px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Bộ lọc nâng cao</SheetTitle>
          </SheetHeader>
          <div className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label>Tìm kiếm</Label>
              <Input placeholder="Mã nhu cầu, tên nhu cầu, đơn vị đăng..." value={advSearch} onChange={(e) => setAdvSearch(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <div className="space-y-2">
                {["new", "quoted", "responded", "expired"].map(st => (
                  <label key={st} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advStatuses.includes(st)} onCheckedChange={() => setAdvStatuses(prev => toggleArrayItem(prev, st))} />
                    <span className="text-sm">{statusConfig[st].label}</span>
                  </label>
                ))}
              </div>
              {advStatuses.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advStatuses.map(st => (
                    <Badge key={st} variant="secondary" className="gap-1 text-xs">
                      {statusConfig[st].label} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvStatuses(prev => prev.filter(s => s !== st))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Lĩnh vực</Label>
              <div className="space-y-2">
                {categoryOptions.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advCategories.includes(cat)} onCheckedChange={() => setAdvCategories(prev => toggleArrayItem(prev, cat))} />
                    <span className="text-sm">{cat}</span>
                  </label>
                ))}
              </div>
              {advCategories.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advCategories.map(cat => (
                    <Badge key={cat} variant="secondary" className="gap-1 text-xs">
                      {cat} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvCategories(prev => prev.filter(c => c !== cat))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Ngân sách (đ)</Label>
              <div className="flex items-center gap-2">
                <Input placeholder="Từ" value={advBudgetFrom} onChange={(e) => setAdvBudgetFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input placeholder="Đến" value={advBudgetTo} onChange={(e) => setAdvBudgetTo(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Điểm phù hợp</Label>
              <div className="flex items-center gap-2">
                <Input placeholder="Từ" value={advScoreFrom} onChange={(e) => setAdvScoreFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input placeholder="Đến" value={advScoreTo} onChange={(e) => setAdvScoreTo(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Sắp xếp</Label>
              <Select value={advSort} onValueChange={setAdvSort}>
                <SelectTrigger><SelectValue placeholder="Chọn cách sắp xếp" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="score_asc">Điểm tăng dần</SelectItem>
                  <SelectItem value="score_desc">Điểm giảm dần</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <Button className="flex-1" onClick={handleApplyFilters}>Áp dụng</Button>
              <Button variant="outline" className="flex-1" onClick={() => setFilterOpen(false)}>Hủy</Button>
              {hasAnyAdvFilter && (
                <Button variant="ghost" className="gap-1" onClick={handleClearFilters}>
                  <Trash2 className="w-4 h-4" /> Xóa bộ lọc
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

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

      {/* Quote History Dialog */}
      <Dialog open={showQuoteHistory} onOpenChange={setShowQuoteHistory}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <History className="w-5 h-5" />Lịch sử chào giá
            </DialogTitle>
          </DialogHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nhu cầu</TableHead>
                <TableHead>Đơn vị mua</TableHead>
                <TableHead>Giá chào</TableHead>
                <TableHead>Ngày chào</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Hiệu lực</TableHead>
                <TableHead>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quoteHistoryPg.paged.map(q => {
                const deadlinePassed = isDeadlinePassed(q.rfqDeadline);
                const validityPassed = isDeadlinePassed(q.validUntil);
                return (
                  <TableRow key={q.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">{q.rfqId}</p>
                        <p className="text-sm font-medium text-foreground">{q.rfqTitle}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{q.buyer}</TableCell>
                    <TableCell className="font-semibold text-sm">{q.quotedPrice}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{q.quotedDate}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={quoteStatusConfig[q.quoteStatus].className}>
                        {quoteStatusConfig[q.quoteStatus].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={`text-sm ${validityPassed ? "text-[hsl(var(--destructive))]" : "text-[hsl(var(--success))]"}`}>
                        {q.validity} {validityPassed ? "(Hết)" : `(đến ${q.validUntil})`}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setShowQuoteDetail(q)}>
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {!deadlinePassed && validityPassed && (
                          <Button size="sm" className="h-7 px-2 bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]" onClick={() => { setResendQuote(q); }}>
                            <Send className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination page={quoteHistoryPg.page} pageSize={quoteHistoryPg.pageSize} total={quoteHistoryPg.total} totalPages={quoteHistoryPg.totalPages} onPageChange={quoteHistoryPg.setPage} onPageSizeChange={quoteHistoryPg.setPageSize} className="px-0" />
        </DialogContent>
      </Dialog>


      {/* Quote Detail Dialog with Chat */}
      <Dialog open={!!showQuoteDetail} onOpenChange={() => { setShowQuoteDetail(null); setChatInput(""); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Chi tiết chào giá
              {showQuoteDetail && (
                <Badge variant="outline" className={quoteStatusConfig[showQuoteDetail.quoteStatus].className}>
                  {quoteStatusConfig[showQuoteDetail.quoteStatus].label}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          {showQuoteDetail && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nhu cầu</span>
                  <span className="font-medium text-foreground text-right max-w-[250px]">{showQuoteDetail.rfqTitle}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Đơn vị mua</span>
                  <span className="font-medium text-foreground">{showQuoteDetail.buyer}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Giá chào</span>
                  <span className="font-bold text-foreground">{showQuoteDetail.quotedPrice}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ngày chào</span>
                  <span className="text-foreground">{showQuoteDetail.quotedDate}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Hiệu lực</span>
                  <span className="text-foreground">{showQuoteDetail.validity} (đến {showQuoteDetail.validUntil})</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sản phẩm đề xuất</span>
                  <span className="text-foreground text-right max-w-[250px]">{showQuoteDetail.product}</span>
                </div>
                <Separator />
                <div className="text-sm">
                  <span className="text-muted-foreground">Mô tả: </span>
                  <span className="text-foreground">{showQuoteDetail.description}</span>
                </div>
              </div>

              {/* Chat section for negotiating/accepted/rejected */}
              {["negotiating", "accepted", "rejected"].includes(showQuoteDetail.quoteStatus) && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Trao đổi
                  </h4>
                  <ScrollArea className="h-[220px] rounded-lg border p-3">
                    <div className="space-y-3">
                      {(chatMessages[showQuoteDetail.id] || []).map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === "seller" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === "seller" ? "bg-primary/10 text-foreground" : "bg-muted text-foreground"}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-semibold">{msg.sender}</span>
                              <span className="text-xs text-muted-foreground">{msg.time}</span>
                            </div>
                            <p className="text-sm">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                      {(!chatMessages[showQuoteDetail.id] || chatMessages[showQuoteDetail.id].length === 0) && (
                        <p className="text-sm text-muted-foreground text-center py-4">Chưa có tin nhắn trao đổi</p>
                      )}
                    </div>
                  </ScrollArea>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Nhập nội dung trả lời..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1"
                      onKeyDown={(e) => { if (e.key === "Enter" && chatInput.trim()) setChatInput(""); }}
                    />
                    <Button size="sm" className="h-10 px-3" onClick={() => setChatInput("")}>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Resend Quote Dialog */}
      <Dialog open={!!resendQuote} onOpenChange={() => setResendQuote(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Gửi lại chào giá</DialogTitle>
          </DialogHeader>
          {resendQuote && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted text-sm space-y-1">
                <p><span className="text-muted-foreground">Nhu cầu:</span> <span className="font-medium text-foreground">{resendQuote.rfqTitle}</span></p>
                <p><span className="text-muted-foreground">Đơn vị mua:</span> <span className="text-foreground">{resendQuote.buyer}</span></p>
                <p><span className="text-muted-foreground">Giá chào cũ:</span> <span className="text-foreground">{resendQuote.quotedPrice}</span></p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-base">Giá đề xuất mới (VNĐ)</Label>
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
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setResendQuote(null)}>Hủy</Button>
            <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))]" onClick={() => setResendQuote(null)}>
              <Send className="w-4 h-4 mr-2" />Gửi lại chào giá
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRFQ;
