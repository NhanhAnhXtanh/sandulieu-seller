import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  CheckCircle, Clock, Edit, XCircle, Eye, Pencil, Plus, Filter,
  Star, Package, Search, X, Download, Ban, Send, Trash2, Play
} from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const statusStats = [
  { title: "Đang bán", value: 14, icon: CheckCircle, color: "bg-success" },
  { title: "Chờ thẩm định", value: 3, icon: Clock, color: "bg-warning" },
  { title: "Bản nháp", value: 1, icon: Edit, color: "bg-info" },
  { title: "Đã ngừng", value: 2, icon: XCircle, color: "bg-destructive" },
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
}

const statusBadgeStyles: Record<ProductStatus, string> = {
  "Đang bán": "bg-success/15 text-[hsl(152,60%,30%)] border-0",
  "Chờ thẩm định": "bg-warning/15 text-[hsl(38,92%,35%)] border-0",
  "Nháp": "bg-info/15 text-[hsl(210,80%,40%)] border-0",
  "Đã ngừng": "bg-destructive/15 text-[hsl(0,84%,45%)] border-0",
  "Từ chối": "bg-destructive/15 text-[hsl(0,84%,45%)] border-0",
};

const products: Product[] = [
  { code: "SP-TC-001", category: "Tài chính", status: "Đang bán", name: "Báo cáo tín dụng doanh nghiệp toàn diện", price: "48.000.000 ₫", unit: "/bộ/quý", sold: "142 lượt", rating: 4.9 },
  { code: "SP-TC-002", category: "Tài chính", status: "Đang bán", name: "Chỉ số thị trường chứng khoán realtime", price: "15.000.000 ₫", unit: "/tháng", sold: "89 lượt", rating: 4.8 },
  { code: "SP-TC-003", category: "Tài chính", status: "Đang bán", name: "Dữ liệu tỷ giá ngoại tệ 28 cặp", price: "8.000.000 ₫", unit: "/tháng", sold: "124 lượt", rating: 4.7 },
  { code: "SP-TC-004", category: "Tài chính", status: "Đang bán", name: "Phân tích ngành ngân hàng Q1/2026", price: "25.000.000 ₫", unit: "/bộ", sold: "48 lượt", rating: 4.6 },
  { code: "SP-TC-005", category: "Kinh tế", status: "Chờ thẩm định", name: "Dự báo kinh tế vĩ mô 2026-2027", price: "35.000.000 ₫", unit: "/bộ", sold: "—", rating: null },
  { code: "SP-TC-006", category: "Tài chính", status: "Đang bán", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", price: "85.000.000 ₫", unit: "/bộ", sold: "32 lượt", rating: 4.8 },
  { code: "SP-TC-007", category: "Bất động sản", status: "Nháp", name: "Báo cáo thị trường bất động sản TP.HCM Q1/2026", price: "18.000.000 ₫", unit: "/bộ", sold: "—", rating: null },
  { code: "SP-TC-008", category: "Tài chính", status: "Đã ngừng", name: "Phân tích rủi ro tín dụng cá nhân 2025", price: "12.000.000 ₫", unit: "/bộ", sold: "67 lượt", rating: 4.3 },
  { code: "SP-TC-009", category: "Kinh tế", status: "Từ chối", name: "Dữ liệu GDP theo tỉnh thành 2020-2025", price: "22.000.000 ₫", unit: "/bộ", sold: "—", rating: null },
];

const categories = ["Tài chính", "Kinh tế", "Bất động sản", "Y tế", "Giáo dục"];
const statusOptions: ProductStatus[] = ["Đang bán", "Chờ thẩm định", "Nháp", "Đã ngừng", "Từ chối"];
const ratingOptions = ["4.5 - 5", "4.0 - 4.5", "3.0 - 4.0", "< 3.0", "Chưa có đánh giá"];
const sortOptions = [
  "Giá tăng dần", "Giá giảm dần",
  "Đánh giá tăng dần", "Đánh giá giảm dần",
  "Lượt bán tăng dần", "Lượt bán giảm dần",
  "Doanh thu tăng dần", "Doanh thu giảm dần",
];

function getActions(status: ProductStatus) {
  switch (status) {
    case "Đang bán":
      return [
        { label: "Xem chi tiết", icon: Eye, variant: "ghost" as const },
        { label: "Chỉnh sửa", icon: Pencil, variant: "ghost" as const },
        { label: "Ngừng bán", icon: Ban, variant: "ghost" as const },
      ];
    case "Nháp":
      return [
        { label: "Xem chi tiết", icon: Eye, variant: "ghost" as const },
        { label: "Gửi thẩm định", icon: Send, variant: "ghost" as const },
        { label: "Chỉnh sửa", icon: Pencil, variant: "ghost" as const },
        { label: "Xóa", icon: Trash2, variant: "ghost" as const },
      ];
    case "Chờ thẩm định":
      return [
        { label: "Xem chi tiết", icon: Eye, variant: "ghost" as const },
      ];
    case "Từ chối":
      return [
        { label: "Xem chi tiết", icon: Eye, variant: "ghost" as const },
        { label: "Chỉnh sửa", icon: Pencil, variant: "ghost" as const },
        { label: "Xóa", icon: Trash2, variant: "ghost" as const },
      ];
    case "Đã ngừng":
      return [
        { label: "Xem chi tiết", icon: Eye, variant: "ghost" as const },
        { label: "Mở bán", icon: Play, variant: "ghost" as const },
      ];
  }
}

const SellerProducts = () => {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  // Advanced filter state
  const [advSearch, setAdvSearch] = useState("");
  const [advCategories, setAdvCategories] = useState<string[]>([]);
  const [advStatuses, setAdvStatuses] = useState<string[]>([]);
  const [advPriceFrom, setAdvPriceFrom] = useState("");
  const [advPriceTo, setAdvPriceTo] = useState("");
  const [advRating, setAdvRating] = useState("");
  const [advSort, setAdvSort] = useState("");

  // Applied advanced filters
  const [appliedFilters, setAppliedFilters] = useState<{
    search: string; categories: string[]; statuses: string[];
    priceFrom: string; priceTo: string; rating: string; sort: string;
  } | null>(null);

  const filterCount = useMemo(() => {
    if (!appliedFilters) return 0;
    let count = 0;
    if (appliedFilters.search) count++;
    if (appliedFilters.categories.length) count++;
    if (appliedFilters.statuses.length) count++;
    if (appliedFilters.priceFrom || appliedFilters.priceTo) count++;
    if (appliedFilters.rating) count++;
    if (appliedFilters.sort) count++;
    return count;
  }, [appliedFilters]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: advSearch, categories: [...advCategories], statuses: [...advStatuses],
      priceFrom: advPriceFrom, priceTo: advPriceTo, rating: advRating, sort: advSort,
    });
    setFilterOpen(false);
  };

  const handleClearFilters = () => {
    setAdvSearch(""); setAdvCategories([]); setAdvStatuses([]);
    setAdvPriceFrom(""); setAdvPriceTo(""); setAdvRating(""); setAdvSort("");
    setAppliedFilters(null);
  };

  const toggleArrayItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sản phẩm của tôi</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý {products.length} sản phẩm dữ liệu đang chào bán trên Sàn Dữ liệu Quốc gia
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
            <Link to="/seller/products/new">
              <Plus className="w-4 h-4" /> Đăng sản phẩm mới
            </Link>
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Xuất Excel
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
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
                className="pl-9 pr-24"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") setAppliedSearch(search); }}
              />
              {search && (
                <button
                  onClick={() => { setSearch(""); setAppliedSearch(""); }}
                  className="absolute right-20 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {search && (
                <Button
                  size="sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 text-xs"
                  onClick={() => setAppliedSearch(search)}
                >
                  Tìm kiếm
                </Button>
              )}
            </div>
            <Button variant="outline" className="gap-2 shrink-0" onClick={() => setFilterOpen(true)}>
              <Filter className="w-4 h-4" /> Lọc nâng cao
              {filterCount > 0 && (
                <Badge className="bg-info text-info-foreground h-5 w-5 p-0 flex items-center justify-center text-[11px] rounded-full">
                  {filterCount}
                </Badge>
              )}
            </Button>
            {(appliedSearch || appliedFilters) && (
              <Button variant="ghost" size="sm" className="gap-1 text-destructive shrink-0" onClick={() => {
                setSearch(""); setAppliedSearch(""); handleClearFilters();
              }}>
                <Trash2 className="w-4 h-4" /> Xóa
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
            {/* Search */}
            <div className="space-y-2">
              <Label>Tìm kiếm</Label>
              <Input
                placeholder="Tên sản phẩm, mã sản phẩm..."
                value={advSearch}
                onChange={(e) => setAdvSearch(e.target.value)}
              />
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <Label>Danh mục</Label>
              <div className="space-y-2">
                {categories.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={advCategories.includes(cat)}
                      onCheckedChange={() => setAdvCategories(prev => toggleArrayItem(prev, cat))}
                    />
                    <span className="text-sm">{cat}</span>
                  </label>
                ))}
              </div>
              {advCategories.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advCategories.map(cat => (
                    <Badge key={cat} variant="secondary" className="gap-1 text-xs">
                      {cat}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvCategories(prev => prev.filter(c => c !== cat))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Statuses */}
            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <div className="space-y-2">
                {statusOptions.map(st => (
                  <label key={st} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={advStatuses.includes(st)}
                      onCheckedChange={() => setAdvStatuses(prev => toggleArrayItem(prev, st))}
                    />
                    <span className="text-sm">{st}</span>
                  </label>
                ))}
              </div>
              {advStatuses.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advStatuses.map(st => (
                    <Badge key={st} variant="secondary" className="gap-1 text-xs">
                      {st}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvStatuses(prev => prev.filter(s => s !== st))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Price range */}
            <div className="space-y-2">
              <Label>Giá (₫)</Label>
              <div className="flex items-center gap-2">
                <Input placeholder="Từ" value={advPriceFrom} onChange={(e) => setAdvPriceFrom(e.target.value)} />
                <span className="text-muted-foreground">—</span>
                <Input placeholder="Đến" value={advPriceTo} onChange={(e) => setAdvPriceTo(e.target.value)} />
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label>Đánh giá</Label>
              <Select value={advRating} onValueChange={setAdvRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn khoảng đánh giá" />
                </SelectTrigger>
                <SelectContent>
                  {ratingOptions.map(r => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {advRating && (
                <Badge variant="secondary" className="gap-1 text-xs mt-1">
                  {advRating}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvRating("")} />
                </Badge>
              )}
            </div>

            {/* Sort */}
            <div className="space-y-2">
              <Label>Sắp xếp</Label>
              <Select value={advSort} onValueChange={setAdvSort}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn cách sắp xếp" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-4 border-t">
              <Button className="flex-1" onClick={handleApplyFilters}>Áp dụng</Button>
              <Button variant="outline" className="flex-1" onClick={() => setFilterOpen(false)}>Hủy</Button>
              <Button variant="ghost" className="gap-1" onClick={handleClearFilters}>
                <Trash2 className="w-4 h-4" /> Xóa bộ lọc
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {products.map((product) => {
          const actions = getActions(product.status);
          return (
            <Card key={product.code} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Package className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-muted-foreground">{product.code}</span>
                          <Badge variant="outline" className="text-[12px]">{product.category}</Badge>
                          <Badge className={`${statusBadgeStyles[product.status]} text-[12px]`}>
                            {product.status}
                          </Badge>
                        </div>
                        <p className="text-base font-semibold text-foreground mt-1">{product.name}</p>
                      </div>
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

                {/* Actions based on status */}
                <div className={`grid border-t`} style={{ gridTemplateColumns: `repeat(${actions.length}, 1fr)` }}>
                  {actions.map((action, idx) => (
                    <Button
                      key={action.label}
                      variant="ghost"
                      className={`rounded-none h-11 gap-2 text-sm ${idx > 0 ? "border-l" : ""}`}
                      asChild={action.label === "Xem chi tiết" ? true : undefined}
                    >
                      {action.label === "Xem chi tiết" ? (
                        <Link to={`/seller/products/${product.code}`}>
                          <action.icon className="w-4 h-4" /> {action.label}
                        </Link>
                      ) : (
                        <>
                          <action.icon className="w-4 h-4" /> {action.label}
                        </>
                      )}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default SellerProducts;
