import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger
} from "@/components/ui/tooltip";
import {
  Package, DollarSign, Layers, Pencil, Plus, Eye, Upload
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const products = [
  {
    name: "Báo cáo tín dụng DN toàn diện",
    code: "SP-TC-001",
    basePrice: "48.000.000 ₫",
    unit: "/bộ/quý",
    packages: 3,
    status: "Hoạt động",
    pricingMethod: "fixed" as const,
  },
  {
    name: "Chỉ số thị trường CK realtime",
    code: "SP-TC-002",
    basePrice: "15.000.000 ₫",
    unit: "/tháng",
    packages: 3,
    status: "Hoạt động",
    pricingMethod: "fixed" as const,
  },
  {
    name: "Dữ liệu tỷ giá 28 cặp",
    code: "SP-TC-003",
    basePrice: "8.000.000 ₫",
    unit: "/tháng",
    packages: 2,
    status: "Hoạt động",
    pricingMethod: "usage" as const,
  },
  {
    name: "Bộ DL lịch sử CK 2020-2025",
    code: "SP-TC-006",
    basePrice: "85.000.000 ₫",
    unit: "/bộ",
    packages: 1,
    status: "Hoạt động",
    pricingMethod: "fixed" as const,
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

const unitOptions = [
  { value: "/bộ/quý", label: "/bộ/quý" },
  { value: "/tháng", label: "/tháng" },
  { value: "/bộ", label: "/bộ" },
  { value: "/năm", label: "/năm" },
  { value: "/lượt", label: "/lượt" },
];

const SellerPricing = () => {
  const [editDialog, setEditDialog] = useState<{
    open: boolean;
    product: typeof products[0] | null;
    pricingMethod: "fixed" | "usage";
    price: string;
    unit: string;
    usagePrice: string;
    billingCycle: string;
  }>({
    open: false, product: null, pricingMethod: "fixed",
    price: "", unit: "", usagePrice: "", billingCycle: "monthly",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openEditDialog = (p: typeof products[0]) => {
    setEditDialog({
      open: true,
      product: p,
      pricingMethod: p.pricingMethod,
      price: p.basePrice.replace(" ₫", ""),
      unit: p.unit,
      usagePrice: "",
      billingCycle: "monthly",
    });
  };

  const handleSavePrice = () => {
    toast.success(`Đã cập nhật giá cho ${editDialog.product?.name}`);
    setEditDialog(prev => ({ ...prev, open: false }));
  };

  const handleBulkImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success(`Đã tải lên file ${file.name}. Đang xử lý cập nhật giá hàng loạt...`);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-8">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleFileChange}
      />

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
        {[
          { title: "Sản phẩm đang bán", value: products.length, icon: Package, color: "bg-gold" },
          { title: "Gói kết hợp", value: combos.length, icon: DollarSign, color: "bg-info" },
        ].map((stat) => (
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

      {/* Tabs */}
      <Tabs defaultValue="retail" className="space-y-4">
        <TabsList>
          <TabsTrigger value="retail">Giá lẻ ({products.length})</TabsTrigger>
          <TabsTrigger value="combo">Gói kết hợp ({combos.length})</TabsTrigger>
        </TabsList>

        {/* Tab Giá lẻ */}
        <TabsContent value="retail">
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
                <Button variant="outline" className="gap-2" onClick={handleBulkImport}>
                  <Upload className="w-4 h-4" /> Cập nhật hàng loạt
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">SẢN PHẨM</TableHead>
                    <TableHead>GIÁ CỐ ĐỊNH</TableHead>
                    <TableHead>ĐƠN VỊ</TableHead>
                    <TableHead className="text-center">SỐ GÓI</TableHead>
                    <TableHead>TRẠNG THÁI</TableHead>
                    <TableHead className="w-24"></TableHead>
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
                        <div className="flex items-center gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Link to={`/seller/products/${p.code}`}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </Link>
                              </TooltipTrigger>
                              <TooltipContent>Xem chi tiết</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(p)}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Sửa giá</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Gói kết hợp */}
        <TabsContent value="combo">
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
        </TabsContent>
      </Tabs>

      {/* Edit Price Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(open) => setEditDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sửa giá sản phẩm</DialogTitle>
            {editDialog.product && (
              <p className="text-sm text-muted-foreground">{editDialog.product.name} ({editDialog.product.code})</p>
            )}
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Cách tính giá</Label>
              <RadioGroup
                value={editDialog.pricingMethod}
                onValueChange={(v) => setEditDialog(prev => ({ ...prev, pricingMethod: v as "fixed" | "usage" }))}
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="fixed" id="edit-fixed" />
                  <Label htmlFor="edit-fixed">Giá cố định</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="usage" id="edit-usage" />
                  <Label htmlFor="edit-usage">Trả theo lượt dùng</Label>
                </div>
              </RadioGroup>
            </div>

            {editDialog.pricingMethod === "fixed" ? (
              <>
                <div>
                  <Label className="text-sm">Giá cố định</Label>
                  <Input
                    value={editDialog.price}
                    onChange={(e) => setEditDialog(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="Nhập giá"
                  />
                </div>
                <div>
                  <Label className="text-sm">Đơn vị tính</Label>
                  <Select
                    value={editDialog.unit}
                    onValueChange={(v) => setEditDialog(prev => ({ ...prev, unit: v }))}
                  >
                    <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                    <SelectContent>
                      {unitOptions.map(u => (
                        <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label className="text-sm">Giá mỗi lượt truy vấn</Label>
                  <Input
                    value={editDialog.usagePrice}
                    onChange={(e) => setEditDialog(prev => ({ ...prev, usagePrice: e.target.value }))}
                    placeholder="Nhập giá mỗi lượt"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Đơn vị: VND/lượt</p>
                </div>
                <div>
                  <Label className="text-sm">Chu kỳ tính tiền</Label>
                  <Select
                    value={editDialog.billingCycle}
                    onValueChange={(v) => setEditDialog(prev => ({ ...prev, billingCycle: v }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Hàng tuần</SelectItem>
                      <SelectItem value="monthly">Hàng tháng</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            <Button onClick={handleSavePrice}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerPricing;
