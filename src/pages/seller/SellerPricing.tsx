import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Package, DollarSign, Layers, Pencil, Plus
} from "lucide-react";

const stats = [
  { title: "Sản phẩm đang bán", value: 18, icon: Package, color: "bg-gold" },
  { title: "Gói kết hợp", value: 3, icon: DollarSign, color: "bg-info" },
];

const products = [
  {
    name: "Báo cáo tín dụng DN toàn diện",
    code: "SP-TC-001",
    basePrice: "48.000.000 ₫",
    unit: "/bộ/quý",
    packages: 3,
    status: "Hoạt động",
  },
  {
    name: "Chỉ số thị trường CK realtime",
    code: "SP-TC-002",
    basePrice: "15.000.000 ₫",
    unit: "/tháng",
    packages: 3,
    status: "Hoạt động",
  },
  {
    name: "Dữ liệu tỷ giá 28 cặp",
    code: "SP-TC-003",
    basePrice: "8.000.000 ₫",
    unit: "/tháng",
    packages: 2,
    status: "Hoạt động",
  },
  {
    name: "Bộ DL lịch sử CK 2020-2025",
    code: "SP-TC-006",
    basePrice: "85.000.000 ₫",
    unit: "/bộ",
    packages: 1,
    status: "Hoạt động",
  },
];

const combos = [
  {
    discount: "-20%",
    name: "Combo Tài chính toàn diện",
    count: "4 sản phẩm trong gói",
    oldPrice: "156.000.000 ₫",
    newPrice: "125.000.000 ₫",
    sold: "Đã bán: 18 lượt",
  },
  {
    discount: "-22%",
    name: "Gói Khởi nghiệp FinTech",
    count: "2 sản phẩm trong gói",
    oldPrice: "23.000.000 ₫",
    newPrice: "18.000.000 ₫",
    sold: "Đã bán: 42 lượt",
  },
  {
    discount: "-25%",
    name: "Enterprise Finance Pack",
    count: "6 sản phẩm trong gói",
    oldPrice: "320.000.000 ₫",
    newPrice: "240.000.000 ₫",
    sold: "Đã bán: 8 lượt",
  },
];

const SellerPricing = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý giá</h1>
          <p className="text-base text-muted-foreground mt-2">
            Cấu hình giá sản phẩm và gói kết hợp
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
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

      {/* Base pricing table */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-info" />
              <div>
                <CardTitle className="text-lg">Giá cơ bản sản phẩm</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Đơn giá theo từng sản phẩm · Mỗi sản phẩm có thể có nhiều gói (Khởi nghiệp/Tiêu chuẩn/Doanh nghiệp)
                </p>
              </div>
            </div>
            <Button variant="outline" className="gap-2">
              Cập nhật hàng loạt
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%]">SẢN PHẨM</TableHead>
                <TableHead>GIÁ BASE</TableHead>
                <TableHead>ĐƠN VỊ</TableHead>
                <TableHead className="text-center">SỐ GÓI</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.code}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.code}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{p.basePrice}</TableCell>
                  <TableCell className="text-muted-foreground">{p.unit}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{p.packages} gói</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-success text-success-foreground">{p.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Combo packages */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-info" />
              <div>
                <CardTitle className="text-lg">Gói kết hợp</CardTitle>
                <p className="text-sm text-muted-foreground">Đóng gói nhiều sản phẩm với giá ưu đãi</p>
              </div>
            </div>
            <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground">
              <Plus className="w-4 h-4" /> Tạo gói kết hợp
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {combos.map((combo) => (
              <Card key={combo.name} className="overflow-hidden">
                <CardContent className="p-5 space-y-3">
                  <Badge className="bg-destructive text-destructive-foreground">{combo.discount}</Badge>
                  <div>
                    <p className="font-bold text-foreground">{combo.name}</p>
                    <p className="text-sm text-muted-foreground">{combo.count}</p>
                  </div>
                  <div>
                    <p className="text-sm line-through text-muted-foreground">{combo.oldPrice}</p>
                    <p className="text-xl font-bold text-success">{combo.newPrice}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{combo.sold}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerPricing;
