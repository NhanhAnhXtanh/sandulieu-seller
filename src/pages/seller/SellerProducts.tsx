import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  CheckCircle, Clock, Edit, XCircle, Eye, Pencil, Plus, Filter,
  MoreVertical, Star, Package
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const statusStats = [
  { title: "Đang bán", value: 14, icon: CheckCircle, color: "bg-success" },
  { title: "Chờ thẩm định", value: 3, icon: Clock, color: "bg-warning" },
  { title: "Bản nháp", value: 1, icon: Edit, color: "bg-info" },
  { title: "Đã ngừng", value: 2, icon: XCircle, color: "bg-destructive" },
];

const products = [
  {
    code: "SP-TC-001",
    category: "Tài chính",
    status: "Đang bán",
    statusColor: "bg-success",
    name: "Báo cáo tín dụng doanh nghiệp toàn diện",
    price: "48.000.000 ₫",
    unit: "/bộ/quý",
    sold: "142 lượt",
    rating: 4.9,
  },
  {
    code: "SP-TC-002",
    category: "Tài chính",
    status: "Đang bán",
    statusColor: "bg-success",
    name: "Chỉ số thị trường chứng khoán realtime",
    price: "15.000.000 ₫",
    unit: "/tháng",
    sold: "89 lượt",
    rating: 4.8,
  },
  {
    code: "SP-TC-003",
    category: "Tài chính",
    status: "Đang bán",
    statusColor: "bg-success",
    name: "Dữ liệu tỷ giá ngoại tệ 28 cặp",
    price: "8.000.000 ₫",
    unit: "/tháng",
    sold: "124 lượt",
    rating: 4.7,
  },
  {
    code: "SP-TC-004",
    category: "Tài chính",
    status: "Đang bán",
    statusColor: "bg-success",
    name: "Phân tích ngành ngân hàng Q1/2026",
    price: "25.000.000 ₫",
    unit: "/bộ",
    sold: "48 lượt",
    rating: 4.6,
  },
  {
    code: "SP-TC-005",
    category: "Kinh tế",
    status: "Chờ thẩm định",
    statusColor: "bg-warning",
    name: "Dự báo kinh tế vĩ mô 2026-2027",
    price: "35.000.000 ₫",
    unit: "/bộ",
    sold: "—",
    rating: null,
  },
  {
    code: "SP-TC-006",
    category: "Tài chính",
    status: "Đang bán",
    statusColor: "bg-success",
    name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025",
    price: "85.000.000 ₫",
    unit: "/bộ",
    sold: "32 lượt",
    rating: 4.8,
  },
];

const SellerProducts = () => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sản phẩm của tôi</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý 18 sản phẩm dữ liệu đang chào bán trên Sàn Dữ liệu Quốc gia
          </p>
        </div>
        <Button asChild className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
          <Link to="/seller/products/new">
            <Plus className="w-4 h-4" /> Đăng sản phẩm mới
          </Link>
        </Button>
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

      {/* Filters */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Eye className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo tên sản phẩm, mã, danh mục..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                <SelectItem value="tai-chinh">Tài chính</SelectItem>
                <SelectItem value="kinh-te">Kinh tế</SelectItem>
                <SelectItem value="bat-dong-san">Bất động sản</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="dang-ban">Đang bán</SelectItem>
                <SelectItem value="cho-tham-dinh">Chờ thẩm định</SelectItem>
                <SelectItem value="ban-nhap">Bản nháp</SelectItem>
                <SelectItem value="da-ngung">Đã ngừng</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Lọc nâng cao
          </Button>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {products.map((product) => (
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
                        <Badge className={`${product.statusColor} text-primary-foreground text-[12px]`}>
                          {product.status}
                        </Badge>
                      </div>
                      <p className="text-base font-semibold text-foreground mt-1">{product.name}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Xem chi tiết</DropdownMenuItem>
                      <DropdownMenuItem>Chỉnh sửa</DropdownMenuItem>
                      <DropdownMenuItem>Tạm ngừng bán</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Info row */}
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

              {/* Actions */}
              <div className="grid grid-cols-2 border-t">
                <Button variant="ghost" className="rounded-none h-11 gap-2 text-sm" asChild>
                  <Link to={`/seller/products/${product.code}`}>
                    <Eye className="w-4 h-4" /> Xem
                  </Link>
                </Button>
                <Button variant="ghost" className="rounded-none h-11 gap-2 text-sm border-l">
                  <Pencil className="w-4 h-4" /> Chỉnh sửa
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SellerProducts;
