import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Search, Star, MessageCircle, Reply, Eye, Pencil, Send, Download,
  Calendar, Smile, AlertTriangle, Filter, ChevronRight, Info, ArrowRight,
  Database, Building2, FileSpreadsheet, Users as UsersIcon, KeyRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

interface ReplyItem { id: number; content: string; date: string; }
interface Rating {
  id: string;
  author: string;
  authorMst?: string;
  product: string;
  productCode: string;
  productIcon: typeof Database;
  productIconColor: string;
  title: string;
  content: string;
  rating: number;
  date: string;
  time: string;
  status: "pending" | "replied";
  priority?: boolean;
  replies: ReplyItem[];
}

const productList = [
  { code: "API-DD-001", name: "API dữ liệu đất đai", icon: Database, color: "text-purple-600 bg-purple-100" },
  { code: "API-DN-001", name: "API thông tin doanh nghiệp", icon: Building2, color: "text-blue-600 bg-blue-100" },
  { code: "BQH-001", name: "Bộ dữ liệu quy hoạch", icon: FileSpreadsheet, color: "text-orange-600 bg-orange-100" },
  { code: "BDD-002", name: "Bộ dữ liệu đất đai", icon: Database, color: "text-emerald-600 bg-emerald-100" },
  { code: "DCC-001", name: "Bộ dữ liệu dân cư mở rộng", icon: UsersIcon, color: "text-sky-600 bg-sky-100" },
  { code: "API-DKKD-003", name: "API dữ liệu đăng ký kinh doanh", icon: KeyRound, color: "text-indigo-600 bg-indigo-100" },
];

const baseRatings: Rating[] = [
  {
    id: "DG-001", author: "Công ty TNHH ABC", authorMst: "0101234567",
    product: "API thông tin doanh nghiệp", productCode: "API-DN-001",
    productIcon: Building2, productIconColor: "text-blue-600 bg-blue-100",
    title: "API phản hồi chậm vào giờ cao điểm",
    content: "API phản hồi chậm vào giờ cao điểm, mong đơn vị cải thiện tốc độ để quá trình tích hợp ổn định hơn.",
    rating: 3, date: "31/05/2024", time: "10:15", status: "pending", priority: true, replies: [],
  },
  {
    id: "DG-002", author: "Sở Kế hoạch và Đầu tư Hà Nội", authorMst: "0107654321",
    product: "Bộ dữ liệu đất đai", productCode: "BDD-002",
    productIcon: Database, productIconColor: "text-emerald-600 bg-emerald-100",
    title: "Thiếu một số trường dữ liệu quan trọng",
    content: "Dữ liệu đầy đủ nhưng thiếu một số trường thông tin quan trọng, mong được bổ sung.",
    rating: 2, date: "30/05/2024", time: "15:20", status: "pending", priority: true, replies: [],
  },
  {
    id: "DG-003", author: "Ngân hàng TMCP XYZ", authorMst: "0309876543",
    product: "Bộ dữ liệu dân cư mở rộng", productCode: "DCC-001",
    productIcon: UsersIcon, productIconColor: "text-sky-600 bg-sky-100",
    title: "Dữ liệu tốt, hỗ trợ nhiệt tình",
    content: "Dữ liệu chính xác, hỗ trợ kỹ thuật nhanh chóng. Rất hài lòng!",
    rating: 5, date: "29/05/2024", time: "09:40", status: "replied",
    replies: [{ id: 1, content: "Cảm ơn quý khách đã tin tưởng sử dụng dịch vụ!", date: "29/05/2024" }],
  },
  {
    id: "DG-004", author: "Công ty CP Giải pháp số", authorMst: "0402468135",
    product: "API dữ liệu đăng ký kinh doanh", productCode: "API-DKKD-003",
    productIcon: KeyRound, productIconColor: "text-indigo-600 bg-indigo-100",
    title: "Gặp lỗi timeout khi gọi API",
    content: "Thường xuyên bị timeout khi gọi API, đặc biệt vào khung giờ 09h-11h.",
    rating: 1, date: "28/05/2024", time: "14:05", status: "pending", priority: true, replies: [],
  },
];

const pad2 = (n: number) => String(n).padStart(2, "0");
const generateExtraRatings = (): Rating[] => {
  const list: Rating[] = [];
  let n = 5;
  for (let i = 0; i < 9; i++) {
    const p = productList[i % productList.length];
    const rating = i < 5 ? (i % 2 === 0 ? 1 : 2) : (3 + (i % 3));
    list.push({
      id: `DG-${String(n).padStart(3, "0")}`,
      author: `Công ty TNHH KH${n}`, authorMst: `010${1000000 + n}`,
      product: p.name, productCode: p.code,
      productIcon: p.icon, productIconColor: p.color,
      title: "Phản ánh chất lượng dịch vụ",
      content: "Cần cải thiện chất lượng dữ liệu và tốc độ phản hồi.",
      rating, date: `${pad2(10 + i)}/${pad2((i % 3) + 3)}/2024`, time: "09:30",
      status: "pending", priority: rating <= 2, replies: [],
    });
    n++;
  }
  for (let i = 0; i < 10; i++) {
    const p = productList[i % productList.length];
    const rating = i % 2 === 0 ? 1 : 2;
    list.push({
      id: `DG-${String(n).padStart(3, "0")}`,
      author: `Tổ chức ${n}`, authorMst: `030${2000000 + n}`,
      product: p.name, productCode: p.code,
      productIcon: p.icon, productIconColor: p.color,
      title: "Đánh giá thấp về dịch vụ",
      content: "Trải nghiệm chưa tốt, nhiều vấn đề cần khắc phục.",
      rating, date: `${pad2(5 + i)}/${pad2((i % 3) + 1)}/2024`, time: "11:00",
      status: "replied", priority: true,
      replies: [{ id: i + 1, content: "Cảm ơn phản hồi, chúng tôi đã ghi nhận và sẽ cải thiện.", date: `${pad2(6 + i)}/${pad2((i % 3) + 1)}/2024` }],
    });
    n++;
  }
  for (let i = 0; i < 20; i++) {
    const p = productList[i % productList.length];
    list.push({
      id: `DG-${String(n).padStart(3, "0")}`,
      author: `Doanh nghiệp ${n}`, authorMst: `040${3000000 + n}`,
      product: p.name, productCode: p.code,
      productIcon: p.icon, productIconColor: p.color,
      title: "Dữ liệu chất lượng tốt",
      content: "Hài lòng với dịch vụ và hỗ trợ kỹ thuật chuyên nghiệp.",
      rating: 4 + (i % 2), date: `${pad2((i % 28) + 1)}/${pad2((i % 5) + 1)}/2024`, time: "14:00",
      status: "replied",
      replies: [{ id: 100 + i, content: "Cảm ơn quý khách đã tin tưởng!", date: `${pad2(((i + 1) % 28) + 1)}/${pad2((i % 5) + 1)}/2024` }],
    });
    n++;
  }
  return list;
};

const initialRatings: Rating[] = [...baseRatings, ...generateExtraRatings()];

const productStats = [
  { idx: 1, code: "API-DD-001", name: "API dữ liệu đất đai", icon: Database, iconColor: "text-purple-600 bg-purple-100", avg: 3.2, satisfaction: 54, count: 28, critical: 7, noReply: 6, bar: "bg-red-500" },
  { idx: 2, code: "API-DN-001", name: "API thông tin doanh nghiệp", icon: Building2, iconColor: "text-blue-600 bg-blue-100", avg: 3.8, satisfaction: 71, count: 74, critical: 5, noReply: 4, bar: "bg-orange-500" },
  { idx: 3, code: "BQH-001", name: "Bộ dữ liệu quy hoạch", icon: FileSpreadsheet, iconColor: "text-orange-600 bg-orange-100", avg: 4.0, satisfaction: 75, count: 45, critical: 4, noReply: 2, bar: "bg-orange-400" },
  { idx: 4, code: "DCC-001", name: "Bộ dữ liệu dân cư mở rộng", icon: UsersIcon, iconColor: "text-sky-600 bg-sky-100", avg: 4.7, satisfaction: 95, count: 120, critical: 1, noReply: 0, bar: "bg-emerald-500" },
  { idx: 5, code: "API-DKKD-003", name: "API dữ liệu đăng ký kinh doanh", icon: KeyRound, iconColor: "text-indigo-600 bg-indigo-100", avg: 4.8, satisfaction: 93, count: 93, critical: 0, noReply: 0, bar: "bg-emerald-500" },
];

const trendByPeriod = {
  month: [
    { month: "01/2024", avg: 4.2, satisfaction: 86 },
    { month: "02/2024", avg: 4.5, satisfaction: 90 },
    { month: "03/2024", avg: 4.3, satisfaction: 88 },
    { month: "04/2024", avg: 4.7, satisfaction: 93 },
    { month: "05/2024", avg: 4.6, satisfaction: 92 },
  ],
  week: [
    { month: "T18", avg: 4.4, satisfaction: 88 },
    { month: "T19", avg: 4.5, satisfaction: 90 },
    { month: "T20", avg: 4.3, satisfaction: 87 },
    { month: "T21", avg: 4.7, satisfaction: 94 },
    { month: "T22", avg: 4.6, satisfaction: 92 },
    { month: "T23", avg: 4.8, satisfaction: 95 },
  ],
  quarter: [
    { month: "Q2/2023", avg: 4.0, satisfaction: 80 },
    { month: "Q3/2023", avg: 4.2, satisfaction: 84 },
    { month: "Q4/2023", avg: 4.4, satisfaction: 88 },
    { month: "Q1/2024", avg: 4.5, satisfaction: 90 },
    { month: "Q2/2024", avg: 4.6, satisfaction: 92 },
  ],
} as const;

const StarRow = ({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) => {
  const sz = size === "md" ? "w-4 h-4" : "w-3.5 h-3.5";
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn(sz, i < value ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted-foreground/30")} />
      ))}
    </div>
  );
};

const SellerRatings = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const focus = searchParams.get("focus"); // "unanswered" | "critical" | null
  const tableRef = useRef<HTMLDivElement>(null);
  const [ratings, setRatings] = useState<Rating[]>(initialRatings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRating, setSelectedRating] = useState<Rating | null>(null);
  const [newReply, setNewReply] = useState("");
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [viewDetail, setViewDetail] = useState<Rating | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "replied">("pending");
  const [starFilter, setStarFilter] = useState("all");
  const [productPick, setProductPick] = useState("all");
  const [productSort, setProductSort] = useState<"priority" | "avg" | "count">("priority");
  const [trendPeriod, setTrendPeriod] = useState<"month" | "week" | "quarter">("month");
  const [periodType, setPeriodType] = useState<"month" | "quarter" | "year">("month");
  const [periodMonth, setPeriodMonth] = useState<number>(5);
  const [periodQuarter, setPeriodQuarter] = useState<number>(2);
  const [periodYear, setPeriodYear] = useState<number>(2024);

  const sortedProductStats = useMemo(() => {
    const arr = [...productStats];
    if (productSort === "avg") arr.sort((a, b) => b.avg - a.avg);
    else if (productSort === "count") arr.sort((a, b) => b.count - a.count);
    else arr.sort((a, b) => (b.critical * 2 + b.noReply) - (a.critical * 2 + a.noReply) || a.avg - b.avg);
    return arr.map((p, i) => ({ ...p, idx: i + 1 }));
  }, [productSort]);

  const trendData = [...trendByPeriod[trendPeriod]];

  useEffect(() => {
    if (focus === "unanswered") setActiveTab("pending");
    if (focus === "critical") { setActiveTab("all"); setStarFilter("1-2"); }
    if (focus) {
      setTimeout(() => tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  }, [focus]);

  const refDate = new Date(2024, 4, 31);
  const inPeriod = (dateStr: string) => {
    const [, m, y] = dateStr.split("/").map(Number);
    if (periodType === "year") return y === periodYear;
    if (periodType === "month") return y === periodYear && m === periodMonth;
    if (periodType === "quarter") {
      const q = Math.floor((m - 1) / 3) + 1;
      return y === periodYear && q === periodQuarter;
    }
    return true;
  };

  const filtered = useMemo(() => ratings.filter(r => {
    if (focus === "unanswered") return r.status === "pending";
    if (focus === "critical") return r.rating <= 2;
    if (activeTab === "pending" && r.status !== "pending") return false;
    if (activeTab === "replied" && r.status !== "replied") return false;
    if (starFilter === "1-2") {
      if (r.rating > 2) return false;
    } else if (starFilter !== "all" && r.rating !== parseInt(starFilter)) return false;
    if (productPick !== "all" && r.productCode !== productPick) return false;
    if (!inPeriod(r.date)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!r.content.toLowerCase().includes(q) && !r.author.toLowerCase().includes(q) && !r.product.toLowerCase().includes(q) && !r.title.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [ratings, focus, activeTab, starFilter, productPick, searchQuery, periodType, periodMonth, periodQuarter, periodYear]);

  const counts = {
    all: ratings.length,
    pending: ratings.filter(r => r.status === "pending").length,
    replied: ratings.filter(r => r.status === "replied").length,
  };
  const unansweredCount = ratings.filter(r => r.status === "pending").length;
  const criticalCount = ratings.filter(r => r.rating <= 2).length;

  const sendReply = () => {
    if (!selectedRating || !newReply.trim()) return;
    const item: ReplyItem = { id: Date.now(), content: newReply.trim(), date: new Date().toLocaleDateString("vi-VN") };
    setRatings(prev => prev.map(r => r.id === selectedRating.id ? { ...r, replies: [...r.replies, item], status: "replied" as const } : r));
    setSelectedRating(prev => prev ? { ...prev, replies: [...prev.replies, item], status: "replied" } : prev);
    setNewReply("");
    toast.success("Đã gửi phản hồi");
  };

  const saveEditReply = () => {
    if (!selectedRating || editingReplyId === null) return;
    setRatings(prev => prev.map(r => r.id === selectedRating.id ? { ...r, replies: r.replies.map(rp => rp.id === editingReplyId ? { ...rp, content: editingText } : rp) } : r));
    setSelectedRating(prev => prev ? { ...prev, replies: prev.replies.map(rp => rp.id === editingReplyId ? { ...rp, content: editingText } : rp) } : prev);
    setEditingReplyId(null);
    setEditingText("");
    toast.success("Đã cập nhật phản hồi");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đánh giá chất lượng</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý đánh giá, phản hồi và theo dõi mức độ hài lòng của khách hàng
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button className="gap-2 text-base"><Download className="w-4 h-4" /> Xuất báo cáo</Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">Điểm đánh giá trung bình <Info className="w-3.5 h-3.5" /></p>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-3xl font-bold text-foreground">4.6</span>
                  <span className="text-base text-muted-foreground">/5</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <StarRow value={5} />
                </div>
                <p className="text-sm text-emerald-600 mt-2">↑ 0.2 so với kỳ trước</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <Star className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">Tỷ lệ hài lòng (4-5 sao) <Info className="w-3.5 h-3.5" /></p>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-3xl font-bold text-[hsl(var(--info))]">92</span>
                  <span className="text-base text-muted-foreground">%</span>
                </div>
                <p className="text-sm text-emerald-600 mt-7">↑ 5% so với kỳ trước</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
                <Smile className="w-6 h-6 text-sky-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">Đánh giá chưa phản hồi <Info className="w-3.5 h-3.5" /></p>
                <p className="text-3xl font-bold text-[hsl(var(--warning))] mt-3">{unansweredCount}</p>
                <button onClick={() => setSearchParams({ focus: "unanswered" })} className="text-sm text-[hsl(var(--warning))] mt-7 flex items-center gap-1 hover:underline">
                  Xem chi tiết <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">Đánh giá cần xử lý (1-2 sao) <Info className="w-3.5 h-3.5" /></p>
                <p className="text-3xl font-bold text-[hsl(var(--danger))] mt-3">{criticalCount}</p>
                <button onClick={() => setSearchParams({ focus: "critical" })} className="text-sm text-[hsl(var(--danger))] mt-7 flex items-center gap-1 hover:underline">
                  Xem chi tiết <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two-column: products table + trend chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-base font-semibold text-foreground flex items-center gap-1">
                  Đánh giá theo sản phẩm dữ liệu <Info className="w-3.5 h-3.5 text-muted-foreground" />
                </h3>
              </div>
              <Select value={productSort} onValueChange={(v) => setProductSort(v as typeof productSort)}>
                <SelectTrigger className="w-[140px] h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="priority">Ưu tiên xử lý</SelectItem>
                  <SelectItem value="avg">Điểm TB</SelectItem>
                  <SelectItem value="count">Lượt đánh giá</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 mb-2 text-sm">
              <p className="font-medium text-amber-700 flex items-center gap-1">⚡ Ưu tiên xử lý (mặc định)</p>
              <p className="text-xs text-amber-700/80 mt-0.5">Sắp xếp theo mức độ cần xử lý: Ưu tiên sản phẩm có điểm thấp, tỷ lệ hài lòng thấp, nhiều đánh giá 1-2 sao và chưa phản hồi.</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">#</TableHead>
                  <TableHead>Sản phẩm dữ liệu</TableHead>
                  <TableHead className="w-16">Điểm TB</TableHead>
                  <TableHead className="w-28">Tỷ lệ hài lòng</TableHead>
                  <TableHead className="w-20 text-center">Lượt đánh giá</TableHead>
                  <TableHead className="w-20 text-center">Cần xử lý</TableHead>
                  <TableHead className="w-20 text-center">Chưa phản hồi</TableHead>
                  <TableHead className="w-8"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedProductStats.map(p => {
                  const Icon = p.icon;
                  return (
                    <TableRow key={p.code} className="cursor-pointer">
                      <TableCell className="text-sm text-muted-foreground">{p.idx}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={cn("w-7 h-7 rounded-md flex items-center justify-center", p.iconColor)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium text-foreground">{p.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold">{p.avg}</span>
                          <Star className="w-3.5 h-3.5 text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium w-9">{p.satisfaction}%</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", p.bar)} style={{ width: `${p.satisfaction}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-sm">{p.count}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={cn("text-xs", p.critical > 3 ? "bg-red-50 text-red-600 border-red-200" : p.critical > 0 ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-emerald-50 text-emerald-600 border-emerald-200")}>
                          {p.critical}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={cn("text-xs", p.noReply > 3 ? "bg-red-50 text-red-600 border-red-200" : p.noReply > 0 ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-emerald-50 text-emerald-600 border-emerald-200")}>
                          {p.noReply}
                        </Badge>
                      </TableCell>
                      <TableCell><ChevronRight className="w-4 h-4 text-muted-foreground" /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Button variant="link" className="text-sm px-0 mt-2 gap-1">
              Xem tất cả sản phẩm <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-base font-semibold text-foreground flex items-center gap-1">
                Xu hướng mức độ hài lòng <Info className="w-3.5 h-3.5 text-muted-foreground" />
              </h3>
              <Select value={trendPeriod} onValueChange={(v) => setTrendPeriod(v as typeof trendPeriod)}>
                <SelectTrigger className="w-[120px] h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">Theo tháng</SelectItem>
                  <SelectItem value="week">Theo tuần</SelectItem>
                  <SelectItem value="quarter">Theo quý</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis yAxisId="left" domain={[1, 5]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 12 }} tickFormatter={v => `${v}%`} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line yAxisId="left" type="monotone" dataKey="avg" name="Điểm trung bình" stroke="hsl(160, 70%, 40%)" strokeWidth={2} dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="satisfaction" name="Tỷ lệ hài lòng" stroke="hsl(210, 80%, 55%)" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent reviews */}
      <Card ref={tableRef}>
        <CardContent className="p-5">
          {focus && (
            <div className="mb-4 flex items-center justify-between rounded-md border bg-muted/40 px-4 py-3">
              <div>
                <p className="text-base font-semibold text-foreground">
                  {focus === "unanswered" ? `Đánh giá chưa phản hồi (${counts.pending})` : `Đánh giá cần xử lý 1-2 sao (${filtered.length})`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {focus === "unanswered"
                    ? "Đang hiển thị toàn bộ đánh giá chưa được phản hồi."
                    : "Đang hiển thị toàn bộ đánh giá 1-2 sao cần xử lý."}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setSearchParams({}); setActiveTab("all"); setStarFilter("all"); }}>
                Quay lại tổng quan
              </Button>
            </div>
          )}
          {!focus && (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between mb-4">
            <div className="flex items-center gap-4">
              <h3 className="text-base font-semibold text-foreground">
                Đánh giá gần đây <span className="text-muted-foreground font-normal">({counts.all})</span>
              </h3>
              <div className="flex items-center gap-1">
                <button onClick={() => setActiveTab("all")} className={cn("text-sm px-3 py-1.5 rounded-md font-medium", activeTab === "all" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}>
                  Tất cả ({counts.all})
                </button>
                <button onClick={() => setActiveTab("pending")} className={cn("text-sm px-3 py-1.5 rounded-md font-medium", activeTab === "pending" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}>
                  Chưa phản hồi ({counts.pending})
                </button>
                <button onClick={() => setActiveTab("replied")} className={cn("text-sm px-3 py-1.5 rounded-md font-medium", activeTab === "replied" ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}>
                  Đã phản hồi ({counts.replied})
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm kiếm đánh giá, khách hàng, sản phẩm..."
                  className="pl-9 w-[260px] text-base"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={starFilter} onValueChange={setStarFilter}>
                <SelectTrigger className="w-[120px] text-base"><SelectValue placeholder="Mức sao" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Mức sao</SelectItem>
                  <SelectItem value="5">5 sao</SelectItem>
                  <SelectItem value="4">4 sao</SelectItem>
                  <SelectItem value="3">3 sao</SelectItem>
                  <SelectItem value="2">2 sao</SelectItem>
                  <SelectItem value="1">1 sao</SelectItem>
                </SelectContent>
              </Select>
              <Select value={productPick} onValueChange={setProductPick}>
                <SelectTrigger className="w-[170px] text-base"><SelectValue placeholder="Sản phẩm dữ liệu" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Sản phẩm dữ liệu</SelectItem>
                  {productList.map(p => <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={periodType} onValueChange={(v) => setPeriodType(v as typeof periodType)}>
                <SelectTrigger className="w-[130px] text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">Theo tháng</SelectItem>
                  <SelectItem value="quarter">Theo quý</SelectItem>
                  <SelectItem value="year">Theo năm</SelectItem>
                </SelectContent>
              </Select>
              {periodType === "month" && (
                <Select value={`${periodMonth}-${periodYear}`} onValueChange={(v) => { const [m, y] = v.split("-").map(Number); setPeriodMonth(m); setPeriodYear(y); }}>
                  <SelectTrigger className="w-[130px] text-base"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {[2023, 2024, 2025].flatMap(y => Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                      <SelectItem key={`${m}-${y}`} value={`${m}-${y}`}>{pad2(m)}/{y}</SelectItem>
                    )))}
                  </SelectContent>
                </Select>
              )}
              {periodType === "quarter" && (
                <Select value={`${periodQuarter}-${periodYear}`} onValueChange={(v) => { const [q, y] = v.split("-").map(Number); setPeriodQuarter(q); setPeriodYear(y); }}>
                  <SelectTrigger className="w-[130px] text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[2023, 2024, 2025].flatMap(y => [1, 2, 3, 4].map(q => (
                      <SelectItem key={`${q}-${y}`} value={`${q}-${y}`}>Q{q}/{y}</SelectItem>
                    )))}
                  </SelectContent>
                </Select>
              )}
              {periodType === "year" && (
                <Select value={String(periodYear)} onValueChange={(v) => setPeriodYear(Number(v))}>
                  <SelectTrigger className="w-[110px] text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[2023, 2024, 2025].map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              <Button variant="outline" className="gap-2 text-base"><Filter className="w-4 h-4" /> Bộ lọc</Button>
            </div>
          </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Đánh giá</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Sản phẩm dữ liệu</TableHead>
                <TableHead>Mức sao</TableHead>
                <TableHead>Ngày đánh giá</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(r => {
                const Icon = r.productIcon;
                return (
                  <TableRow key={r.id}>
                    <TableCell className="max-w-[320px]">
                      <div className="flex items-start gap-2">
                        <div className={cn("w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0", r.productIconColor)}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">{r.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">"{r.content}"</p>
                          {r.priority && (
                            <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 text-xs mt-1.5">
                              Đánh giá cần xử lý
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium text-foreground">{r.author}</p>
                        <p className="text-xs text-muted-foreground">MST: {r.authorMst}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm text-foreground">{r.product}</p>
                        <p className="text-xs text-muted-foreground">Mã: {r.productCode}</p>
                      </div>
                    </TableCell>
                    <TableCell><StarRow value={r.rating} /></TableCell>
                    <TableCell>
                      <p className="text-sm text-foreground">{r.date}</p>
                      <p className="text-xs text-muted-foreground">{r.time}</p>
                    </TableCell>
                    <TableCell>
                      {r.status === "pending" ? (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Chưa phản hồi</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Đã phản hồi</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {r.status === "pending" ? (
                          <Button variant="outline" size="sm" onClick={() => navigate(`/seller/products/${r.productCode}?tab=reviews&from=ratings#reviews`)}>
                            Phản hồi
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => setViewDetail(r)}>
                            Xem phản hồi
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => setViewDetail(r)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
            <p>Hiển thị 1-{filtered.length} trên {ratings.length} đánh giá</p>
            <Select defaultValue="10">
              <SelectTrigger className="w-[110px] h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 / trang</SelectItem>
                <SelectItem value="20">20 / trang</SelectItem>
                <SelectItem value="50">50 / trang</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* View Detail Dialog */}
      <Dialog open={!!viewDetail} onOpenChange={open => !open && setViewDetail(null)}>
        <DialogContent className="sm:max-w-lg">
          {viewDetail && (
            <>
              <DialogHeader><DialogTitle>Chi tiết đánh giá</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">{viewDetail.author}</p>
                    <p className="text-xs text-muted-foreground">{viewDetail.date} {viewDetail.time}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRow value={viewDetail.rating} size="md" />
                    <span className="text-sm text-muted-foreground">{viewDetail.rating}/5</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{viewDetail.title}</p>
                  <p className="text-sm text-foreground">{viewDetail.content}</p>
                  <p className="text-xs text-muted-foreground">Sản phẩm: {viewDetail.product}</p>
                </div>
                {viewDetail.replies.map(rp => (
                  <div key={rp.id} className="p-3 rounded-lg bg-primary/5 ml-6">
                    <p className="text-xs font-medium text-primary mb-1">Phản hồi của bạn · {rp.date}</p>
                    <p className="text-sm text-foreground">{rp.content}</p>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={() => setViewDetail(null)}>Đóng</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reply Dialog */}
      <Dialog open={!!selectedRating} onOpenChange={open => !open && setSelectedRating(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedRating && (
            <>
              <DialogHeader>
                <DialogTitle>Phản hồi đánh giá</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-foreground text-sm">{selectedRating.author}</p>
                    <p className="text-xs text-muted-foreground">{selectedRating.date}</p>
                  </div>
                  <StarRow value={selectedRating.rating} size="md" />
                  <p className="text-sm font-semibold text-foreground mt-1">{selectedRating.title}</p>
                  <p className="text-sm text-foreground">{selectedRating.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">Sản phẩm: {selectedRating.product}</p>
                </div>
                {selectedRating.replies.map(rp => (
                  <div key={rp.id} className="p-3 rounded-lg bg-primary/5 ml-6">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-primary">Phản hồi của bạn · {rp.date}</p>
                      {editingReplyId !== rp.id && (
                        <Button variant="ghost" size="sm" className="h-6 px-2" onClick={() => { setEditingReplyId(rp.id); setEditingText(rp.content); }}>
                          <Pencil className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    {editingReplyId === rp.id ? (
                      <div className="space-y-2">
                        <Textarea value={editingText} onChange={e => setEditingText(e.target.value)} rows={3} />
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" size="sm" onClick={() => setEditingReplyId(null)}>Hủy</Button>
                          <Button size="sm" onClick={saveEditReply}>Lưu</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-foreground">{rp.content}</p>
                    )}
                  </div>
                ))}
                <div className="pt-2 border-t">
                  <Label className="text-sm font-medium mb-1">Gửi phản hồi mới</Label>
                  <Textarea value={newReply} onChange={e => setNewReply(e.target.value)} placeholder="Nhập phản hồi..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedRating(null)}>Đóng</Button>
                <Button onClick={sendReply} className="gap-2"><Send className="w-4 h-4" /> Gửi phản hồi</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRatings;
