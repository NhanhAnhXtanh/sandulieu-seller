import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle, Clock, Edit, XCircle, Eye, Pencil, Plus, Filter,
  Star, Search, X, Download, Ban, Send, Trash2, Image as ImageIcon,
  Inbox, ThumbsUp, RotateCcw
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
import SellerApiProducts from "./SellerApiProducts";
import SellerAnalysisProducts from "./SellerAnalysisProducts";

type ProductStatus =
  | "Nháp"
  | "Chờ tiếp nhận"
  | "Từ chối tiếp nhận"
  | "Chờ duyệt"
  | "Đang bán"
  | "Từ chối duyệt";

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

const allStatuses: ProductStatus[] = [
  "Nháp", "Chờ tiếp nhận", "Từ chối tiếp nhận", "Chờ duyệt", "Đang bán", "Từ chối duyệt",
];

const statusBadgeStyles: Record<ProductStatus, string> = {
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

const initialProducts: Product[] = [
  { code: "SP-TC-001", category: "Tài chính", status: "Đang bán", name: "Báo cáo tín dụng doanh nghiệp toàn diện", price: "48.000.000 ₫", unit: "/bộ/quý", sold: "142 lượt", rating: 4.9, tags: ["Credit Scoring", "SME", "Ngân hàng"], thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&h=80&fit=crop" },
  { code: "SP-TC-002", category: "Tài chính", status: "Đang bán", name: "Chỉ số thị trường chứng khoán realtime", price: "15.000.000 ₫", unit: "/tháng", sold: "89 lượt", rating: 4.8, tags: ["Realtime", "Chứng khoán"], thumbnail: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=120&h=80&fit=crop" },
  { code: "SP-TC-003", category: "Tài chính", status: "Đang bán", name: "Dữ liệu tỷ giá ngoại tệ 28 cặp", price: "8.000.000 ₫", unit: "/tháng", sold: "124 lượt", rating: 4.7, tags: ["Ngoại tệ", "Realtime"], thumbnail: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=120&h=80&fit=crop" },
  { code: "SP-TC-004", category: "Kinh tế", status: "Chờ tiếp nhận", name: "Dự báo kinh tế vĩ mô 2026-2027", price: "35.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["Vĩ mô", "GDP"], thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=120&h=80&fit=crop" },
  { code: "SP-TC-005", category: "Tài chính", status: "Chờ duyệt", name: "Phân tích ngành ngân hàng Q1/2026", price: "25.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["Ngân hàng", "SME"], thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=120&h=80&fit=crop" },
  { code: "SP-TC-006", category: "Bất động sản", status: "Nháp", name: "Báo cáo thị trường bất động sản TP.HCM Q1/2026", price: "18.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["BĐS"], thumbnail: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=120&h=80&fit=crop" },
  { code: "SP-TC-007", category: "Tài chính", status: "Từ chối tiếp nhận", name: "Phân tích rủi ro tín dụng cá nhân 2025", price: "12.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["Rủi ro", "Credit Scoring"], thumbnail: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=120&h=80&fit=crop" },
  { code: "SP-TC-008", category: "Kinh tế", status: "Từ chối duyệt", name: "Dữ liệu GDP theo tỉnh thành 2020-2025", price: "22.000.000 ₫", unit: "/bộ", sold: "—", rating: null, tags: ["GDP", "Vĩ mô"], thumbnail: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=120&h=80&fit=crop" },
  { code: "SP-TC-009", category: "Tài chính", status: "Đang bán", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", price: "85.000.000 ₫", unit: "/bộ", sold: "32 lượt", rating: 4.8, tags: ["Chứng khoán"], thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=120&h=80&fit=crop" },
];

const categories = ["Tài chính", "Kinh tế", "Bất động sản", "Y tế", "Giáo dục"];
const allTags = ["Credit Scoring", "SME", "Realtime", "Chứng khoán", "Ngoại tệ", "Ngân hàng", "Vĩ mô", "BĐS", "Rủi ro", "GDP"];
const ratingOptions = ["4.5 - 5", "4.0 - 4.5", "3.0 - 4.0", "< 3.0", "Chưa có đánh giá"];
const frequencyOptions = ["Realtime", "Hàng giờ", "Hàng ngày", "Hàng tuần", "Hàng tháng", "Hàng quý", "Hàng năm"];
const formatOptions = ["API", "DB", "File"];
const sortOptions = [
  "Giá tăng dần", "Giá giảm dần",
  "Đánh giá tăng dần", "Đánh giá giảm dần",
  "Lượt bán tăng dần", "Lượt bán giảm dần",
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
  newStatus?: ProductStatus;
  isDelete?: boolean;
}

function getActions(status: ProductStatus): ActionDef[] {
  const view: ActionDef = { label: "Xem chi tiết", icon: Eye };
  const edit: ActionDef = { label: "Chỉnh sửa", icon: Pencil };
  const del: ActionDef = { label: "Xóa", icon: Trash2, needsConfirm: true, confirmTitle: "Xác nhận xóa", confirmDesc: "Bạn có chắc chắn muốn xóa đăng ký này? Hành động không thể hoàn tác.", isDelete: true };
  switch (status) {
    case "Nháp":
      return [
        view, edit,
        { label: "Gửi duyệt", icon: Send, needsConfirm: true, confirmTitle: "Xác nhận gửi duyệt", confirmDesc: "Đăng ký sẽ được gửi tới đơn vị tiếp nhận.", newStatus: "Chờ tiếp nhận" },
        del,
      ];
    case "Chờ tiếp nhận":
      return [
        view,
        { label: "Tiếp nhận", icon: Inbox, needsConfirm: true, confirmTitle: "Xác nhận tiếp nhận", confirmDesc: "Tiếp nhận đăng ký để chuyển sang chờ duyệt.", newStatus: "Chờ duyệt" },
        { label: "Từ chối tiếp nhận", icon: XCircle, needsConfirm: true, confirmTitle: "Xác nhận từ chối tiếp nhận", confirmDesc: "Đăng ký sẽ chuyển sang trạng thái Từ chối tiếp nhận.", newStatus: "Từ chối tiếp nhận" },
        { label: "Thu hồi gửi duyệt", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi gửi duyệt", confirmDesc: "Đăng ký sẽ được thu hồi về Nháp.", newStatus: "Nháp" },
      ];
    case "Từ chối tiếp nhận":
      return [
        view, edit,
        { label: "Gửi duyệt", icon: Send, needsConfirm: true, confirmTitle: "Xác nhận gửi duyệt lại", confirmDesc: "Đăng ký sẽ được gửi lại tới đơn vị tiếp nhận.", newStatus: "Chờ tiếp nhận" },
      ];
    case "Chờ duyệt":
      return [
        view,
        { label: "Duyệt", icon: ThumbsUp, needsConfirm: true, confirmTitle: "Xác nhận duyệt", confirmDesc: "Đăng ký sẽ được duyệt và chuyển sang Đang bán.", newStatus: "Đang bán" },
        { label: "Từ chối duyệt", icon: Ban, needsConfirm: true, confirmTitle: "Xác nhận từ chối duyệt", confirmDesc: "Đăng ký sẽ chuyển sang trạng thái Từ chối duyệt.", newStatus: "Từ chối duyệt" },
        { label: "Thu hồi đăng ký", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi đăng ký", confirmDesc: "Đăng ký chưa được duyệt sẽ được thu hồi về Nháp.", newStatus: "Nháp" },
        del,
      ];
    case "Đang bán":
      return [
        view, edit,
        { label: "Thu hồi đăng ký", icon: RotateCcw, needsConfirm: true, confirmTitle: "Xác nhận thu hồi đăng ký", confirmDesc: "Sản phẩm sẽ ngừng bán và quay về trạng thái Nháp.", newStatus: "Nháp" },
      ];
    case "Từ chối duyệt":
      return [view, edit, del];
  }
}

const SellerProducts = () => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("retail");
  const [statusTab, setStatusTab] = useState<"all" | ProductStatus>("all");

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
    open: boolean; title: string; desc: string; productCode: string; newStatus?: ProductStatus; isDelete?: boolean;
  }>({ open: false, title: "", desc: "", productCode: "" });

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
    if (confirmDialog.isDelete) {
      setProducts(prev => prev.filter(p => p.code !== confirmDialog.productCode));
    } else if (confirmDialog.newStatus) {
      const newSt = confirmDialog.newStatus;
      setProducts(prev => prev.map(p =>
        p.code === confirmDialog.productCode ? { ...p, status: newSt } : p
      ));
    }
    setConfirmDialog(prev => ({ ...prev, open: false }));
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    allStatuses.forEach(s => { counts[s] = products.filter(p => p.status === s).length; });
    return counts;
  }, [products]);

  const visibleProducts = useMemo(() => {
    return products.filter(p => statusTab === "all" || p.status === statusTab);
  }, [products, statusTab]);

  const comboCount = 4;
  const apiCount = 3;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sản phẩm của tôi</h1>
        <p className="text-base text-muted-foreground mt-2">
          Quản lý {products.length} đăng ký gói dữ liệu trên Sàn Dữ liệu Quốc gia
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="retail">Gói dữ liệu ({products.length})</TabsTrigger>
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
          {/* Status sub-tabs */}
          <Tabs value={statusTab} onValueChange={(v) => setStatusTab(v as typeof statusTab)}>
            <TabsList className="flex-wrap h-auto">
              <TabsTrigger value="all">Tất cả ({statusCounts.all})</TabsTrigger>
              {allStatuses.map(s => (
                <TabsTrigger key={s} value={s}>{s} ({statusCounts[s] || 0})</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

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
        {visibleProducts.map((product) => {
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

                <div className="flex flex-wrap border-t">
                  {actions.map((action, idx) => {
                    const colorStyle = actionStyles[action.label] || "";
                    const flexBasis = `${100 / Math.min(actions.length, 4)}%`;
                    const handleClick = () => {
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

                    if (action.label === "Xem chi tiết") {
                      return (
                        <Button
                          key={action.label}
                          variant="ghost"
                          className={`rounded-none h-11 gap-2 text-sm flex-1 min-w-[120px] ${idx > 0 ? "border-l" : ""} ${colorStyle}`}
                          style={{ flexBasis }}
                          asChild
                        >
                          <Link to={`/seller/products/${product.code}`}>
                            <action.icon className="w-4 h-4" /> {action.label}
                          </Link>
                        </Button>
                      );
                    }

                    if (action.label === "Chỉnh sửa") {
                      return (
                        <Button
                          key={action.label}
                          variant="ghost"
                          className={`rounded-none h-11 gap-2 text-sm flex-1 min-w-[120px] ${idx > 0 ? "border-l" : ""} ${colorStyle}`}
                          style={{ flexBasis }}
                          asChild
                        >
                          <Link to="/seller/products/new">
                            <action.icon className="w-4 h-4" /> {action.label}
                          </Link>
                        </Button>
                      );
                    }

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
              Không có đăng ký nào ở trạng thái này.
            </CardContent>
          </Card>
        )}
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
