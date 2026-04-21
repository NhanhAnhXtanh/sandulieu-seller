import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  XCircle, Eye, Pencil, Filter,
  Star, Search, X, Ban, Send, Trash2, Image as ImageIcon,
  Inbox, ThumbsUp, RotateCcw,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ApiStatus =
  | "Nháp" | "Chờ tiếp nhận" | "Từ chối tiếp nhận"
  | "Chờ duyệt" | "Đang bán" | "Từ chối duyệt";

interface ApiProduct {
  code: string;
  category: string;
  status: ApiStatus;
  name: string;
  price: string;
  unit: string;
  calls: string;
  rating: number | null;
  rateLimit: string;
  authMethod: string;
  tags: string[];
  thumbnail?: string;
}

const allStatuses: ApiStatus[] = [
  "Nháp", "Chờ tiếp nhận", "Từ chối tiếp nhận", "Chờ duyệt", "Đang bán", "Từ chối duyệt",
];

const statusBadgeStyles: Record<ApiStatus, string> = {
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
  "Chờ tiếp nhận": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Từ chối tiếp nhận": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
  "Chờ duyệt": "bg-[hsl(45,90%,90%)] text-[hsl(45,90%,30%)] border-0",
  "Đang bán": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Từ chối duyệt": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
};

const categoryBadgeStyles: Record<string, string> = {
  "Tài chính": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
  "Kinh tế": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Bất động sản": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Y tế": "bg-[hsl(340,70%,92%)] text-[hsl(340,70%,35%)] border-0",
  "Giáo dục": "bg-[hsl(270,60%,92%)] text-[hsl(270,60%,35%)] border-0",
};

const initialProducts: ApiProduct[] = [
  { code: "API-TC-001", category: "Tài chính", status: "Đang bán", name: "API tra cứu điểm tín dụng SME realtime", price: "3.500 ₫", unit: "/lượt gọi", calls: "1.2M lượt", rating: 4.9, rateLimit: "1000 req/phút", authMethod: "OAuth 2.0", tags: ["Credit Scoring", "Realtime", "REST"], thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&h=80&fit=crop" },
  { code: "API-TC-002", category: "Tài chính", status: "Đang bán", name: "API tỷ giá ngoại tệ realtime 28 cặp", price: "1.200 ₫", unit: "/lượt gọi", calls: "850K lượt", rating: 4.8, rateLimit: "5000 req/phút", authMethod: "API Key", tags: ["Ngoại tệ", "Realtime", "REST"], thumbnail: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=120&h=80&fit=crop" },
  { code: "API-TC-003", category: "Tài chính", status: "Đang bán", name: "API dữ liệu chứng khoán Level 2", price: "5.000 ₫", unit: "/lượt gọi", calls: "420K lượt", rating: 4.7, rateLimit: "2000 req/phút", authMethod: "OAuth 2.0", tags: ["Chứng khoán", "Realtime"], thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=120&h=80&fit=crop" },
  { code: "API-TC-004", category: "Kinh tế", status: "Chờ tiếp nhận", name: "API chỉ số kinh tế vĩ mô theo tỉnh", price: "2.000 ₫", unit: "/lượt gọi", calls: "—", rating: null, rateLimit: "500 req/phút", authMethod: "API Key", tags: ["Vĩ mô", "GDP"], thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=120&h=80&fit=crop" },
  { code: "API-TC-005", category: "Tài chính", status: "Chờ duyệt", name: "API xác thực thông tin khách hàng KYC", price: "8.000 ₫", unit: "/lượt gọi", calls: "—", rating: null, rateLimit: "1000 req/phút", authMethod: "OAuth 2.0", tags: ["KYC", "Ngân hàng"], thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=120&h=80&fit=crop" },
  { code: "API-TC-006", category: "Bất động sản", status: "Nháp", name: "API tra cứu giá BĐS theo địa chỉ", price: "4.500 ₫", unit: "/lượt gọi", calls: "—", rating: null, rateLimit: "300 req/phút", authMethod: "API Key", tags: ["BĐS"], thumbnail: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=120&h=80&fit=crop" },
  { code: "API-TC-007", category: "Tài chính", status: "Từ chối tiếp nhận", name: "API chấm điểm rủi ro tín dụng cá nhân", price: "6.000 ₫", unit: "/lượt gọi", calls: "—", rating: null, rateLimit: "800 req/phút", authMethod: "OAuth 2.0", tags: ["Rủi ro", "Credit Scoring"], thumbnail: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=120&h=80&fit=crop" },
  { code: "API-TC-008", category: "Kinh tế", status: "Từ chối duyệt", name: "API truy vấn dữ liệu GDP theo ngành", price: "2.500 ₫", unit: "/lượt gọi", calls: "—", rating: null, rateLimit: "500 req/phút", authMethod: "API Key", tags: ["GDP", "Vĩ mô"], thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=120&h=80&fit=crop" },
];

const categories = ["Tài chính", "Kinh tế", "Bất động sản", "Y tế", "Giáo dục"];
const allTags = ["Credit Scoring", "Realtime", "REST", "Ngoại tệ", "Chứng khoán", "KYC", "Ngân hàng", "Vĩ mô", "BĐS", "Rủi ro", "GDP"];
const ratingOptions = ["4.5 - 5", "4.0 - 4.5", "3.0 - 4.0", "< 3.0", "Chưa có đánh giá"];
const protocolOptions = ["REST", "GraphQL", "gRPC", "WebSocket"];
const authOptions = ["API Key", "OAuth 2.0", "JWT", "Basic Auth"];
const sortOptions = [
  "Giá tăng dần", "Giá giảm dần",
  "Đánh giá tăng dần", "Đánh giá giảm dần",
  "Lượt gọi tăng dần", "Lượt gọi giảm dần",
];

const actionStyles: Record<string, string> = {
  "Xem chi tiết": "text-[hsl(30,90%,40%)] bg-[hsl(30,90%,94%)] hover:bg-[hsl(30,90%,88%)]",
  "Chỉnh sửa": "text-[hsl(210,80%,40%)] bg-[hsl(210,80%,93%)] hover:bg-[hsl(210,80%,87%)]",
  "Gửi duyệt": "text-[hsl(270,60%,40%)] bg-[hsl(270,60%,93%)] hover:bg-[hsl(270,60%,87%)]",
  "Thu hồi gửi duyệt": "text-[hsl(215,30%,40%)] bg-[hsl(215,30%,93%)] hover:bg-[hsl(215,30%,87%)]",
  "Thu hồi đăng ký": "text-[hsl(215,30%,40%)] bg-[hsl(215,30%,93%)] hover:bg-[hsl(215,30%,87%)]",
  "Tiếp nhận": "text-[hsl(190,70%,35%)] bg-[hsl(190,70%,93%)] hover:bg-[hsl(190,70%,87%)]",
  "Từ chối tiếp nhận": "text-[hsl(0,84%,45%)] bg-[hsl(0,84%,94%)] hover:bg-[hsl(0,84%,88%)]",
  "Duyệt": "text-[hsl(152,60%,30%)] bg-[hsl(152,60%,90%)] hover:bg-[hsl(152,60%,84%)]",
  "Từ chối duyệt": "text-[hsl(0,84%,45%)] bg-[hsl(0,84%,94%)] hover:bg-[hsl(0,84%,88%)]",
  "Xóa": "text-[hsl(0,84%,45%)] bg-[hsl(0,84%,94%)] hover:bg-[hsl(0,84%,88%)]",
};

interface ActionDef {
  label: string;
  icon: typeof Eye;
  needsConfirm?: boolean;
  confirmTitle?: string;
  confirmDesc?: string;
  newStatus?: ApiStatus;
  isDelete?: boolean;
}

function getActions(status: ApiStatus): ActionDef[] {
  const view: ActionDef = { label: "Xem chi tiết", icon: Eye };
  const edit: ActionDef = { label: "Chỉnh sửa", icon: Pencil };
  const del: ActionDef = { label: "Xóa", icon: Trash2, needsConfirm: true, confirmTitle: "Xác nhận xóa", confirmDesc: "Bạn có chắc chắn muốn xóa đăng ký dịch vụ API này?", isDelete: true };
  switch (status) {
    case "Nháp":
      return [view, edit,
        { label: "Gửi duyệt", icon: Send, needsConfirm: true, confirmTitle: "Xác nhận gửi duyệt", confirmDesc: "Đăng ký dịch vụ API sẽ được gửi tới đơn vị tiếp nhận.", newStatus: "Chờ tiếp nhận" },
        del];
    case "Chờ tiếp nhận":
      return [view,
        { label: "Tiếp nhận", icon: Inbox, needsConfirm: true, confirmTitle: "Xác nhận tiếp nhận", confirmDesc: "Tiếp nhận đăng ký dịch vụ API để chuyển sang chờ duyệt.", newStatus: "Chờ duyệt" },
        { label: "Từ chối tiếp nhận", icon: XCircle, needsConfirm: true, confirmTitle: "Xác nhận từ chối tiếp nhận", confirmDesc: "Đăng ký sẽ chuyển sang trạng thái Từ chối tiếp nhận.", newStatus: "Từ chối tiếp nhận" },
        { label: "Thu hồi gửi duyệt", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi", confirmDesc: "Đăng ký sẽ được thu hồi về Nháp.", newStatus: "Nháp" }];
    case "Từ chối tiếp nhận":
      return [view, edit,
        { label: "Gửi duyệt", icon: Send, needsConfirm: true, confirmTitle: "Xác nhận gửi duyệt lại", confirmDesc: "Đăng ký sẽ được gửi lại tới đơn vị tiếp nhận.", newStatus: "Chờ tiếp nhận" }];
    case "Chờ duyệt":
      return [view,
        { label: "Duyệt", icon: ThumbsUp, needsConfirm: true, confirmTitle: "Xác nhận duyệt", confirmDesc: "Dịch vụ API sẽ được duyệt và mở bán.", newStatus: "Đang bán" },
        { label: "Từ chối duyệt", icon: Ban, needsConfirm: true, confirmTitle: "Xác nhận từ chối duyệt", confirmDesc: "Đăng ký sẽ chuyển sang trạng thái Từ chối duyệt.", newStatus: "Từ chối duyệt" },
        { label: "Thu hồi đăng ký", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi đăng ký", confirmDesc: "Đăng ký chưa được duyệt sẽ được thu hồi về Nháp.", newStatus: "Nháp" },
        del];
    case "Đang bán":
      return [view, edit,
        { label: "Thu hồi đăng ký", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi", confirmDesc: "Dịch vụ API sẽ ngừng bán và quay về Nháp.", newStatus: "Nháp" }];
    case "Từ chối duyệt":
      return [view, edit, del];
  }
}

const SellerApiProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ApiProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [, setAppliedSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusTab, setStatusTab] = useState<"all" | ApiStatus>("all");

  const [advSearch, setAdvSearch] = useState("");
  const [advCategories, setAdvCategories] = useState<string[]>([]);
  const [advStatuses, setAdvStatuses] = useState<string[]>([]);
  const [advPriceFrom, setAdvPriceFrom] = useState("");
  const [advPriceTo, setAdvPriceTo] = useState("");
  const [advRating, setAdvRating] = useState("");
  const [advSort, setAdvSort] = useState("");
  const [advProtocols, setAdvProtocols] = useState<string[]>([]);
  const [advAuth, setAdvAuth] = useState<string[]>([]);
  const [advDateFrom, setAdvDateFrom] = useState("");
  const [advDateTo, setAdvDateTo] = useState("");
  const [advTags, setAdvTags] = useState<string[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<{
    search: string; categories: string[]; statuses: string[];
    priceFrom: string; priceTo: string; rating: string; sort: string;
    protocols: string[]; auth: string[]; dateFrom: string; dateTo: string; tags: string[];
  } | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean; title: string; desc: string; productCode: string; newStatus?: ApiStatus; isDelete?: boolean;
  }>({ open: false, title: "", desc: "", productCode: "" });

  const filterCount = useMemo(() => {
    if (!appliedFilters) return 0;
    let c = 0;
    if (appliedFilters.search) c++;
    if (appliedFilters.categories.length) c++;
    if (appliedFilters.statuses.length) c++;
    if (appliedFilters.priceFrom || appliedFilters.priceTo) c++;
    if (appliedFilters.rating) c++;
    if (appliedFilters.sort) c++;
    if (appliedFilters.protocols.length) c++;
    if (appliedFilters.auth.length) c++;
    if (appliedFilters.dateFrom || appliedFilters.dateTo) c++;
    if (appliedFilters.tags.length) c++;
    return c;
  }, [appliedFilters]);

  const hasAnyAdvFilter = useMemo(() => !!(advSearch || advCategories.length || advStatuses.length ||
    advPriceFrom || advPriceTo || advRating || advSort ||
    advProtocols.length || advAuth.length || advDateFrom || advDateTo || advTags.length),
    [advSearch, advCategories, advStatuses, advPriceFrom, advPriceTo, advRating, advSort, advProtocols, advAuth, advDateFrom, advDateTo, advTags]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: advSearch, categories: [...advCategories], statuses: [...advStatuses],
      priceFrom: advPriceFrom, priceTo: advPriceTo, rating: advRating, sort: advSort,
      protocols: [...advProtocols], auth: [...advAuth], dateFrom: advDateFrom, dateTo: advDateTo, tags: [...advTags],
    });
    setFilterOpen(false);
  };

  const handleClearFilters = () => {
    setAdvSearch(""); setAdvCategories([]); setAdvStatuses([]);
    setAdvPriceFrom(""); setAdvPriceTo(""); setAdvRating(""); setAdvSort("");
    setAdvProtocols([]); setAdvAuth([]); setAdvDateFrom(""); setAdvDateTo(""); setAdvTags([]);
    setAppliedFilters(null);
  };

  const toggleArrayItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];

  const handleConfirmAction = () => {
    if (confirmDialog.isDelete) {
      setProducts(prev => prev.filter(p => p.code !== confirmDialog.productCode));
    } else if (confirmDialog.newStatus) {
      const newSt = confirmDialog.newStatus;
      setProducts(prev => prev.map(p => p.code === confirmDialog.productCode ? { ...p, status: newSt } : p));
    }
    setConfirmDialog(prev => ({ ...prev, open: false }));
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    allStatuses.forEach(s => { counts[s] = products.filter(p => p.status === s).length; });
    return counts;
  }, [products]);

  const visibleProducts = useMemo(() =>
    products.filter(p => statusTab === "all" || p.status === statusTab),
    [products, statusTab]);

  return (
    <div className="space-y-6">
      <Tabs value={statusTab} onValueChange={(v) => setStatusTab(v as typeof statusTab)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="all">Tất cả ({statusCounts.all})</TabsTrigger>
          {allStatuses.map(s => (
            <TabsTrigger key={s} value={s}>{s} ({statusCounts[s] || 0})</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên dịch vụ API, mã dịch vụ"
                className="pl-9 pr-28"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") setAppliedSearch(search); }}
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {search && (
                  <button onClick={() => { setSearch(""); setAppliedSearch(""); }} className="text-muted-foreground hover:text-foreground p-1">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <Button size="sm" className="h-7 text-xs" onClick={() => setAppliedSearch(search)}>
                  Tìm kiếm
                </Button>
              </div>
            </div>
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

      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent className="w-[400px] sm:w-[440px] overflow-y-auto">
          <SheetHeader><SheetTitle>Bộ lọc nâng cao</SheetTitle></SheetHeader>
          <div className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label>Tìm kiếm</Label>
              <Input placeholder="Tên dịch vụ API, mã dịch vụ..." value={advSearch} onChange={(e) => setAdvSearch(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Danh mục</Label>
              <div className="space-y-2">
                {categories.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advCategories.includes(cat)} onCheckedChange={() => setAdvCategories(prev => toggleArrayItem(prev, cat))} />
                    <span className="text-sm">{cat}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="space-y-2">
                {allTags.map(tag => (
                  <label key={tag} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advTags.includes(tag)} onCheckedChange={() => setAdvTags(prev => toggleArrayItem(prev, tag))} />
                    <span className="text-sm">{tag}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <div className="space-y-2">
                {allStatuses.map(st => (
                  <label key={st} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advStatuses.includes(st)} onCheckedChange={() => setAdvStatuses(prev => toggleArrayItem(prev, st))} />
                    <span className="text-sm">{st}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Giá (₫/lượt gọi)</Label>
              <div className="flex items-center gap-2">
                <Input placeholder="Từ" value={advPriceFrom} onChange={(e) => setAdvPriceFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input placeholder="Đến" value={advPriceTo} onChange={(e) => setAdvPriceTo(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Đánh giá</Label>
              <Select value={advRating} onValueChange={setAdvRating}>
                <SelectTrigger><SelectValue placeholder="Chọn khoảng đánh giá" /></SelectTrigger>
                <SelectContent>
                  {ratingOptions.map(r => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Giao thức</Label>
              <div className="space-y-2">
                {protocolOptions.map(f => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advProtocols.includes(f)} onCheckedChange={() => setAdvProtocols(prev => toggleArrayItem(prev, f))} />
                    <span className="text-sm">{f}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Phương thức xác thực</Label>
              <div className="space-y-2">
                {authOptions.map(f => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advAuth.includes(f)} onCheckedChange={() => setAdvAuth(prev => toggleArrayItem(prev, f))} />
                    <span className="text-sm">{f}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Ngày tạo</Label>
              <div className="flex items-center gap-2">
                <Input type="date" value={advDateFrom} onChange={(e) => setAdvDateFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input type="date" value={advDateTo} onChange={(e) => setAdvDateTo(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Sắp xếp</Label>
              <Select value={advSort} onValueChange={setAdvSort}>
                <SelectTrigger><SelectValue placeholder="Chọn cách sắp xếp" /></SelectTrigger>
                <SelectContent>
                  {sortOptions.map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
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

      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmDialog.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAction}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleProducts.map((product) => {
          const actions = getActions(product.status);
          return (
            <Card key={product.code} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-muted shrink-0 flex items-center justify-center">
                      {product.thumbnail ? (
                        <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-muted-foreground">{product.code}</span>
                        <Badge className={`${categoryBadgeStyles[product.category] || "bg-secondary text-secondary-foreground border-0"} text-[12px]`}>
                          {product.category}
                        </Badge>
                        <Badge className={`${statusBadgeStyles[product.status]} text-[12px]`}>
                          {product.status}
                        </Badge>
                      </div>
                      <p className="text-base font-semibold text-foreground mt-1">{product.name}</p>
                      {product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {product.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="bg-background text-foreground border-border text-[11px] font-normal">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3 mt-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Giá</p>
                      <p className="text-base font-bold text-success">{product.price}</p>
                      <p className="text-sm text-muted-foreground">{product.unit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Lượt gọi</p>
                      <p className="text-base font-bold">{product.calls}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Rate limit</p>
                      <p className="text-sm font-medium">{product.rateLimit}</p>
                      <p className="text-xs text-muted-foreground">{product.authMethod}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Đánh giá</p>
                      <p className="text-base font-bold flex items-center gap-1">
                        {product.rating ?? "—"}
                        {product.rating && <Star className="w-4 h-4 text-warning fill-warning" />}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap border-t">
                  {actions.map((action, idx) => {
                    const colorStyle = actionStyles[action.label] || "";
                    const flexBasis = `${100 / Math.min(actions.length, 4)}%`;
                    const handleClick = () => {
                      if (action.label === "Xem chi tiết") {
                        navigate(`/seller/api-products/${product.code}`);
                        return;
                      }
                      if (action.label === "Chỉnh sửa") {
                        navigate(`/seller/api-products/${product.code}/edit`);
                        return;
                      }
                      if (action.needsConfirm) {
                        setConfirmDialog({
                          open: true,
                          title: action.confirmTitle || "Xác nhận",
                          desc: action.confirmDesc || "",
                          productCode: product.code,
                          newStatus: action.newStatus,
                          isDelete: action.isDelete,
                        });
                      }
                    };
                    return (
                      <Button
                        key={action.label}
                        variant="ghost"
                        className={`rounded-none h-11 gap-2 text-sm flex-1 min-w-[120px] ${idx > 0 ? "border-l" : ""} ${colorStyle}`}
                        style={{ flexBasis }}
                        onClick={handleClick}
                      >
                        <action.icon className="w-4 h-4" /> {action.label}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {visibleProducts.length === 0 && (
          <Card className="lg:col-span-2">
            <CardContent className="p-10 text-center text-muted-foreground">
              Không có đăng ký dịch vụ khai thác dữ liệu (API) nào ở trạng thái này.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SellerApiProducts;
