import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle, Clock, Edit, XCircle, Eye, Pencil, Plus, Filter,
  Star, Search, X, Download, Ban, Send, Trash2, Play, Image as ImageIcon
} from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import SellerComboPackages from "./SellerComboPackages";
import SellerApiServices from "./SellerApiServices";

const statusStats = [
  { title: "Đang bán", value: 14, icon: CheckCircle, color: "bg-success" },
  { title: "Chờ thẩm định", value: 3, icon: Clock, color: "bg-warning" },
  { title: "Bản nháp", value: 1, icon: Edit, color: "bg-info" },
  { title: "Đã ngừng", value: 2, icon: XCircle, color: "bg-destructive" },
  { title: "Từ chối", value: 1, icon: Ban, color: "bg-muted" },
];

type ProductStatus = "Đang bán" | "Chờ thẩm định" | "Nháp" | "Đã ngừng" | "Từ chối";

interface Product {
  code: string;
  category: string;
  status: ProductStatus;
  name: string;
  price: string;
  unit: string;
  sold: string;
  rating: number | null;
  tags: string[];
  thumbnail?: string;
}

const statusBadgeStyles: Record<ProductStatus, string> = {
  "Đang bán": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Chờ thẩm định": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
  "Đã ngừng": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
  "Từ chối": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
};

const categoryBadgeStyles: Record<string, string> = {
  "Tài chính": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
  "Kinh tế": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Bất động sản": "bg-[hsl(38,92%,90%)] text-[hsl(38,92%,30%)] border-0",
  "Y tế": "bg-[hsl(340,70%,92%)] text-[hsl(340,70%,35%)] border-0",
  "Giáo dục": "bg-[hsl(270,60%,92%)] text-[hsl(270,60%,35%)] border-0",
};

const tagBadgeStyles: Record<string, string> = {
  "Credit Scoring": "bg-[hsl(200,70%,92%)] text-[hsl(200,70%,30%)] border-0",
  "SME": "bg-[hsl(160,50%,90%)] text-[hsl(160,50%,28%)] border-0",
  "Realtime": "bg-[hsl(350,60%,92%)] text-[hsl(350,60%,35%)] border-0",
  "Chứng khoán": "bg-[hsl(45,80%,90%)] text-[hsl(45,80%,30%)] border-0",
  "Ngoại tệ": "bg-[hsl(280,50%,92%)] text-[hsl(280,50%,35%)] border-0",
  "Ngân hàng": "bg-[hsl(220,60%,92%)] text-[hsl(220,60%,35%)] border-0",
  "Vĩ mô": "bg-[hsl(130,50%,90%)] text-[hsl(130,50%,28%)] border-0",
  "BĐS": "bg-[hsl(25,70%,92%)] text-[hsl(25,70%,32%)] border-0",
  "Rủi ro": "bg-[hsl(0,60%,92%)] text-[hsl(0,60%,35%)] border-0",
  "GDP": "bg-[hsl(180,50%,90%)] text-[hsl(180,50%,30%)] border-0",
};

const initialProducts: Product[] = [
  { code: "SP-TC-001", category: "Tài chính", status: "Đang bán", name: "Báo cáo tín dụng doanh nghiệp toàn diện", price: "48.000.000 ₫", unit: "/bộ/quý", sold: "142 lượt", rating: 4.9, tags: ["Credit Scoring", "SME", "Ngân hàng"], thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&h=80&fit=crop" },
  { code: "SP-TC-002", category: "Tài chính", status: "Đang bán", name: "Chỉ số thị trường chứng khoán realtime", price: "15.000.000 ₫", unit: "/tháng", sold: "89 lượt", rating: 4.8, tags: ["Realtime", "Chứng khoán"], thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=120&h=80&fit=crop" },
  { code: "SP-TC-003", category: "Tài chính", status: "Đang bán", name: "Dữ liệu tỷ giá ngoại tệ 28 cặp", price: "8.000.000 ₫", unit: "/tháng", sold: "124 lượt", rating: 4.7, tags: ["Ngoại tệ", "Realtime"], thumbnail: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=120&h=80&fit=crop" },
  { code: "SP-TC-004", category: "Tài chính", status: "Đang bán", name: "Phân tích ngành ngân hàng Q1/2026", price: "25.000.000 ₫", unit: "/bộ", sold: "48 lượt", rating: 4.6, tags: ["Ngân hàng", "SME"], thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=120&h=80&fit=crop" },
  { code: "SP-TC-005", category: "Kinh tế", status: "Chờ thẩm định", name: "Dự báo kinh tế vĩ mô 2026-2027", price: "35.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["Vĩ mô", "GDP"], thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=120&h=80&fit=crop" },
  { code: "SP-TC-006", category: "Tài chính", status: "Đang bán", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", price: "85.000.000 ₫", unit: "/bộ", sold: "32 lượt", rating: 4.8, tags: ["Chứng khoán"], thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=120&h=80&fit=crop" },
  { code: "SP-TC-007", category: "Bất động sản", status: "Nháp", name: "Báo cáo thị trường bất động sản TP.HCM Q1/2026", price: "18.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["BĐS"], thumbnail: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=120&h=80&fit=crop" },
  { code: "SP-TC-008", category: "Tài chính", status: "Đã ngừng", name: "Phân tích rủi ro tín dụng cá nhân 2025", price: "12.000.000 ₫", unit: "/bộ", sold: "67 lượt", rating: 4.3, tags: ["Rủi ro", "Credit Scoring"], thumbnail: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=120&h=80&fit=crop" },
  { code: "SP-TC-009", category: "Kinh tế", status: "Từ chối", name: "Dữ liệu GDP theo tỉnh thành 2020-2025", price: "22.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["GDP", "Vĩ mô"], thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=120&h=80&fit=crop" },
];

const categories = ["Tài chính", "Kinh tế", "Bất động sản", "Y tế", "Giáo dục"];
const allTags = ["Credit Scoring", "SME", "Realtime", "Chứng khoán", "Ngoại tệ", "Ngân hàng", "Vĩ mô", "BĐS", "Rủi ro", "GDP"];
const statusOptions: ProductStatus[] = ["Đang bán", "Chờ thẩm định", "Nháp", "Đã ngừng", "Từ chối"];
const ratingOptions = ["4.5 - 5", "4.0 - 4.5", "3.0 - 4.0", "< 3.0", "Chưa có đánh giá"];
const frequencyOptions = ["Realtime", "Hàng giờ", "Hàng ngày", "Hàng tuần", "Hàng tháng", "Hàng quý", "Hàng năm"];
const formatOptions = ["API", "DB", "File"];
const sortOptions = [
  "Giá tăng dần", "Giá giảm dần",
  "Đánh giá tăng dần", "Đánh giá giảm dần",
  "Lượt bán tăng dần", "Lượt bán giảm dần",
  "Doanh thu tăng dần", "Doanh thu giảm dần",
];

const actionButtonStyles: Record<string, string> = {
  "Xem chi tiết": "text-[hsl(30,90%,40%)] bg-[hsl(30,90%,94%)] hover:bg-[hsl(30,90%,88%)]",
  "Chỉnh sửa": "text-[hsl(210,80%,40%)] bg-[hsl(210,80%,93%)] hover:bg-[hsl(210,80%,87%)]",
  "Ngừng bán": "text-[hsl(215,10%,40%)] bg-[hsl(215,10%,93%)] hover:bg-[hsl(215,10%,87%)]",
  "Mở bán": "text-[hsl(152,60%,30%)] bg-[hsl(152,60%,90%)] hover:bg-[hsl(152,60%,84%)]",
  "Xóa": "text-[hsl(0,84%,45%)] bg-[hsl(0,84%,94%)] hover:bg-[hsl(0,84%,88%)]",
  "Gửi thẩm định": "text-[hsl(270,60%,40%)] bg-[hsl(270,60%,93%)] hover:bg-[hsl(270,60%,87%)]",
};

interface ActionDef {
  label: string;
  icon: typeof Eye;
  needsConfirm?: boolean;
  confirmTitle?: string;
  confirmDesc?: string;
  newStatus?: ProductStatus;
}

function getActions(status: ProductStatus): ActionDef[] {
  switch (status) {
    case "Đang bán":
      return [
        { label: "Xem chi tiết", icon: Eye },
        { label: "Chỉnh sửa", icon: Pencil },
        { label: "Ngừng bán", icon: Ban, needsConfirm: true, confirmTitle: "Xác nhận ngừng bán", confirmDesc: "Bạn có chắc chắn muốn ngừng bán sản phẩm này?", newStatus: "Đã ngừng" },
      ];
    case "Nháp":
      return [
        { label: "Xem chi tiết", icon: Eye },
        { label: "Gửi thẩm định", icon: Send, needsConfirm: true, confirmTitle: "Xác nhận gửi thẩm định", confirmDesc: "Sản phẩm sẽ được gửi đến hội đồng thẩm định. Bạn có muốn tiếp tục?", newStatus: "Chờ thẩm định" },
        { label: "Chỉnh sửa", icon: Pencil },
        { label: "Xóa", icon: Trash2 },
      ];
    case "Chờ thẩm định":
      return [{ label: "Xem chi tiết", icon: Eye }];
    case "Từ chối":
      return [
        { label: "Xem chi tiết", icon: Eye },
        { label: "Chỉnh sửa", icon: Pencil },
        { label: "Xóa", icon: Trash2 },
      ];
    case "Đã ngừng":
      return [
        { label: "Xem chi tiết", icon: Eye },
        { label: "Mở bán", icon: Play, needsConfirm: true, confirmTitle: "Xác nhận mở bán", confirmDesc: "Sản phẩm sẽ được mở bán trở lại. Bạn có muốn tiếp tục?", newStatus: "Đang bán" },
      ];
  }
}

const SellerProducts = () => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("retail");

  const [advSearch, setAdvSearch] = useState("");
  const [advCategories, setAdvCategories] = useState<string[]>([]);
  const [advStatuses, setAdvStatuses] = useState<string[]>([]);
  const [advPriceFrom, setAdvPriceFrom] = useState("");
  const [advPriceTo, setAdvPriceTo] = useState("");
  const [advRating, setAdvRating] = useState("");
  const [advSort, setAdvSort] = useState("");
  const [advFrequencies, setAdvFrequencies] = useState<string[]>([]);
  const [advFormats, setAdvFormats] = useState<string[]>([]);
  const [advDateFrom, setAdvDateFrom] = useState("");
  const [advDateTo, setAdvDateTo] = useState("");
  const [advTags, setAdvTags] = useState<string[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<{
    search: string; categories: string[]; statuses: string[];
    priceFrom: string; priceTo: string; rating: string; sort: string;
    frequencies: string[]; formats: string[]; dateFrom: string; dateTo: string;
    tags: string[];
  } | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean; title: string; desc: string; productCode: string; newStatus: ProductStatus;
  }>({ open: false, title: "", desc: "", productCode: "", newStatus: "Đang bán" });

  const filterCount = useMemo(() => {
    if (!appliedFilters) return 0;
    let count = 0;
    if (appliedFilters.search) count++;
    if (appliedFilters.categories.length) count++;
    if (appliedFilters.statuses.length) count++;
    if (appliedFilters.priceFrom || appliedFilters.priceTo) count++;
    if (appliedFilters.rating) count++;
    if (appliedFilters.sort) count++;
    if (appliedFilters.frequencies.length) count++;
    if (appliedFilters.formats.length) count++;
    if (appliedFilters.dateFrom || appliedFilters.dateTo) count++;
    if (appliedFilters.tags.length) count++;
    return count;
  }, [appliedFilters]);

  const hasAnyAdvFilter = useMemo(() => {
    return !!(advSearch || advCategories.length || advStatuses.length ||
      advPriceFrom || advPriceTo || advRating || advSort ||
      advFrequencies.length || advFormats.length || advDateFrom || advDateTo || advTags.length);
  }, [advSearch, advCategories, advStatuses, advPriceFrom, advPriceTo, advRating, advSort, advFrequencies, advFormats, advDateFrom, advDateTo, advTags]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: advSearch, categories: [...advCategories], statuses: [...advStatuses],
      priceFrom: advPriceFrom, priceTo: advPriceTo, rating: advRating, sort: advSort,
      frequencies: [...advFrequencies], formats: [...advFormats], dateFrom: advDateFrom, dateTo: advDateTo,
      tags: [...advTags],
    });
    setFilterOpen(false);
  };

  const handleClearFilters = () => {
    setAdvSearch(""); setAdvCategories([]); setAdvStatuses([]);
    setAdvPriceFrom(""); setAdvPriceTo(""); setAdvRating(""); setAdvSort("");
    setAdvFrequencies([]); setAdvFormats([]); setAdvDateFrom(""); setAdvDateTo("");
    setAdvTags([]);
    setAppliedFilters(null);
  };

  const toggleArrayItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];

  const handleConfirmAction = () => {
    setProducts(prev => prev.map(p =>
      p.code === confirmDialog.productCode ? { ...p, status: confirmDialog.newStatus } : p
    ));
    setConfirmDialog(prev => ({ ...prev, open: false }));
  };

  const comboCount = 4; // Static count for demo
  const apiCount = 3; // Static count for demo

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sản phẩm của tôi</h1>
        <p className="text-base text-muted-foreground mt-2">
          Quản lý {products.length} sản phẩm dữ liệu đang chào bán trên Sàn Dữ liệu Quốc gia
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="retail">Sản phẩm bán lẻ ({products.length})</TabsTrigger>
            <TabsTrigger value="combo">Gói kết hợp ({comboCount})</TabsTrigger>
            <TabsTrigger value="api">Dịch vụ phân tích dữ liệu ({apiCount})</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            {activeTab === "retail" && (
              <>
                <Button asChild className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
                  <Link to="/seller/products/new">
                    <Plus className="w-4 h-4" /> Đăng sản phẩm mới
                  </Link>
                </Button>
                <Button variant="outline" className="gap-2">
                  <Download className="w-4 h-4" /> Xuất Excel
                </Button>
              </>
            )}
            {activeTab === "combo" && (
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Xuất Excel
              </Button>
            )}
            {activeTab === "api" && (
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Xuất Excel
              </Button>
            )}
          </div>
        </div>

        <TabsContent value="retail" className="space-y-6 mt-0">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {statusStats.map((stat) => (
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

      {/* Search + Filter bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên sản phẩm, mã sản phẩm"
                className="pl-9 pr-28"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") setAppliedSearch(search); }}
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {search && (
                  <button
                    onClick={() => { setSearch(""); setAppliedSearch(""); }}
                    className="text-muted-foreground hover:text-foreground p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <Button
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setAppliedSearch(search)}
                >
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
              <Button variant="ghost" size="sm" className="gap-1 text-destructive shrink-0" onClick={() => {
                handleClearFilters();
              }}>
                <Trash2 className="w-4 h-4" /> Xóa bộ lọc
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Advanced Filter Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent className="w-[400px] sm:w-[440px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Bộ lọc nâng cao</SheetTitle>
          </SheetHeader>
          <div className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label>Tìm kiếm</Label>
              <Input placeholder="Tên sản phẩm, mã sản phẩm..." value={advSearch} onChange={(e) => setAdvSearch(e.target.value)} />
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

            {/* Tags */}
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
              {advTags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advTags.map(tag => (
                    <Badge key={tag} variant="secondary" className="gap-1 text-xs">
                      {tag} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvTags(prev => prev.filter(t => t !== tag))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <div className="space-y-2">
                {statusOptions.map(st => (
                  <label key={st} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advStatuses.includes(st)} onCheckedChange={() => setAdvStatuses(prev => toggleArrayItem(prev, st))} />
                    <span className="text-sm">{st}</span>
                  </label>
                ))}
              </div>
              {advStatuses.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advStatuses.map(st => (
                    <Badge key={st} variant="secondary" className="gap-1 text-xs">
                      {st} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvStatuses(prev => prev.filter(s => s !== st))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Giá (₫)</Label>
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
              {advRating && (
                <Badge variant="secondary" className="gap-1 text-xs mt-1">
                  {advRating} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvRating("")} />
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Label>Tần suất cập nhật</Label>
              <div className="space-y-2">
                {frequencyOptions.map(f => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advFrequencies.includes(f)} onCheckedChange={() => setAdvFrequencies(prev => toggleArrayItem(prev, f))} />
                    <span className="text-sm">{f}</span>
                  </label>
                ))}
              </div>
              {advFrequencies.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advFrequencies.map(f => (
                    <Badge key={f} variant="secondary" className="gap-1 text-xs">
                      {f} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvFrequencies(prev => prev.filter(x => x !== f))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Định dạng</Label>
              <div className="space-y-2">
                {formatOptions.map(f => (
                  <label key={f} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advFormats.includes(f)} onCheckedChange={() => setAdvFormats(prev => toggleArrayItem(prev, f))} />
                    <span className="text-sm">{f}</span>
                  </label>
                ))}
              </div>
              {advFormats.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advFormats.map(f => (
                    <Badge key={f} variant="secondary" className="gap-1 text-xs">
                      {f} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvFormats(prev => prev.filter(x => x !== f))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Ngày tạo</Label>
              <div className="flex items-center gap-2">
                <Input type="date" placeholder="Từ ngày" value={advDateFrom} onChange={(e) => setAdvDateFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input type="date" placeholder="Đến ngày" value={advDateTo} onChange={(e) => setAdvDateTo(e.target.value)} />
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

      {/* Confirm Dialog */}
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

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {products.map((product) => {
          const actions = getActions(product.status);
          return (
            <Card key={product.code} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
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
                      {/* Tag badges */}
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

                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Giá</p>
                      <p className="text-base font-bold text-success">{product.price}</p>
                      <p className="text-sm text-muted-foreground">{product.unit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Đã bán</p>
                      <p className="text-base font-bold">{product.sold}</p>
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

                <div className="grid border-t" style={{ gridTemplateColumns: `repeat(${actions.length}, 1fr)` }}>
                  {actions.map((action, idx) => {
                    const colorStyle = actionButtonStyles[action.label] || "";
                    const handleClick = () => {
                      if (action.needsConfirm && action.newStatus) {
                        setConfirmDialog({
                          open: true,
                          title: action.confirmTitle || "Xác nhận",
                          desc: action.confirmDesc || "",
                          productCode: product.code,
                          newStatus: action.newStatus,
                        });
                      }
                    };

                    if (action.label === "Xem chi tiết") {
                      return (
                        <Button
                          key={action.label}
                          variant="ghost"
                          className={`rounded-none h-11 gap-2 text-sm ${idx > 0 ? "border-l" : ""} ${colorStyle}`}
                          asChild
                        >
                          <Link to={`/seller/products/${product.code}`}>
                            <action.icon className="w-4 h-4" /> {action.label}
                          </Link>
                        </Button>
                      );
                    }

                    return (
                      <Button
                        key={action.label}
                        variant="ghost"
                        className={`rounded-none h-11 gap-2 text-sm ${idx > 0 ? "border-l" : ""} ${colorStyle}`}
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
      </div>
        </TabsContent>

        <TabsContent value="combo" className="mt-0">
          <SellerComboPackages />
        </TabsContent>

        <TabsContent value="api" className="mt-0">
          <SellerApiServices />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SellerProducts;
