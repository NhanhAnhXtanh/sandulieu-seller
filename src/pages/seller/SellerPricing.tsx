import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger
} from "@/components/ui/tooltip";
import { DollarSign, Pencil, Eye, Upload, Package, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

type ProductType = "retail" | "combo";

interface PricingItem {
  name: string;
  code: string;
  basePrice: string;
  unit: string;
  status: string;
  pricingMethod: "fixed" | "usage";
  productType: ProductType;
}

interface DataPackage {
  id: string;
  productCode: string;
  productName: string;
  packageName: string;
  duration: string;
  dataVolume: string;
  price: string;
  discount: string;
  status: "Đang bán" | "Ngừng bán" | "Nháp";
}

const allProducts: PricingItem[] = [
  { name: "Báo cáo tín dụng DN toàn diện", code: "SP-TC-001", basePrice: "48.000.000 ₫", unit: "/bộ/quý", status: "Hoạt động", pricingMethod: "fixed", productType: "retail" },
  { name: "Chỉ số thị trường CK realtime", code: "SP-TC-002", basePrice: "15.000.000 ₫", unit: "/tháng", status: "Hoạt động", pricingMethod: "fixed", productType: "retail" },
  { name: "Dữ liệu tỷ giá 28 cặp", code: "SP-TC-003", basePrice: "8.000.000 ₫", unit: "/tháng", status: "Hoạt động", pricingMethod: "usage", productType: "retail" },
  { name: "Bộ DL lịch sử CK 2020-2025", code: "SP-TC-006", basePrice: "85.000.000 ₫", unit: "/bộ", status: "Hoạt động", pricingMethod: "fixed", productType: "retail" },
  { name: "Combo Tài chính toàn diện", code: "GKH-001", basePrice: "125.000.000 ₫", unit: "/gói", status: "Hoạt động", pricingMethod: "fixed", productType: "combo" },
  { name: "Gói Khởi nghiệp FinTech", code: "GKH-002", basePrice: "18.000.000 ₫", unit: "/gói", status: "Hoạt động", pricingMethod: "fixed", productType: "combo" },
  { name: "Enterprise Finance Pack", code: "GKH-003", basePrice: "240.000.000 ₫", unit: "/gói", status: "Ngừng bán", pricingMethod: "fixed", productType: "combo" },
];

const initialDataPackages: DataPackage[] = [
  { id: "PKG-001", productCode: "SP-TC-001", productName: "Báo cáo tín dụng DN toàn diện", packageName: "Gói 1 tháng", duration: "1 tháng", dataVolume: "1.000 bản ghi", price: "48.000.000 ₫", discount: "0%", status: "Đang bán" },
  { id: "PKG-002", productCode: "SP-TC-001", productName: "Báo cáo tín dụng DN toàn diện", packageName: "Gói 3 tháng", duration: "3 tháng", dataVolume: "3.000 bản ghi", price: "130.000.000 ₫", discount: "10%", status: "Đang bán" },
  { id: "PKG-003", productCode: "SP-TC-001", productName: "Báo cáo tín dụng DN toàn diện", packageName: "Gói 12 tháng", duration: "12 tháng", dataVolume: "12.000 bản ghi", price: "460.000.000 ₫", discount: "20%", status: "Đang bán" },
  { id: "PKG-004", productCode: "SP-TC-002", productName: "Chỉ số thị trường CK realtime", packageName: "Gói Cơ bản", duration: "1 tháng", dataVolume: "10.000 lượt/tháng", price: "15.000.000 ₫", discount: "0%", status: "Đang bán" },
  { id: "PKG-005", productCode: "SP-TC-002", productName: "Chỉ số thị trường CK realtime", packageName: "Gói Nâng cao", duration: "1 tháng", dataVolume: "50.000 lượt/tháng", price: "55.000.000 ₫", discount: "25%", status: "Đang bán" },
  { id: "PKG-006", productCode: "SP-TC-002", productName: "Chỉ số thị trường CK realtime", packageName: "Gói Enterprise", duration: "12 tháng", dataVolume: "Không giới hạn", price: "150.000.000 ₫", discount: "17%", status: "Đang bán" },
  { id: "PKG-007", productCode: "SP-TC-003", productName: "Dữ liệu tỷ giá 28 cặp", packageName: "Gói Starter", duration: "1 tháng", dataVolume: "5.000 lượt/tháng", price: "8.000.000 ₫", discount: "0%", status: "Đang bán" },
  { id: "PKG-008", productCode: "SP-TC-003", productName: "Dữ liệu tỷ giá 28 cặp", packageName: "Gói Pro", duration: "6 tháng", dataVolume: "30.000 lượt/tháng", price: "40.000.000 ₫", discount: "17%", status: "Đang bán" },
  { id: "PKG-009", productCode: "SP-TC-006", productName: "Bộ DL lịch sử CK 2020-2025", packageName: "Gói Standard", duration: "Vĩnh viễn", dataVolume: "Toàn bộ dữ liệu", price: "85.000.000 ₫", discount: "0%", status: "Đang bán" },
  { id: "PKG-010", productCode: "SP-TC-006", productName: "Bộ DL lịch sử CK 2020-2025", packageName: "Gói Premium + API", duration: "Vĩnh viễn", dataVolume: "Toàn bộ + API truy vấn", price: "120.000.000 ₫", discount: "0%", status: "Nháp" },
];

const unitOptions = [
  { value: "/bộ/quý", label: "/bộ/quý" },
  { value: "/tháng", label: "/tháng" },
  { value: "/bộ", label: "/bộ" },
  { value: "/năm", label: "/năm" },
  { value: "/lượt", label: "/lượt" },
];

const SellerPricing = () => {
  const [dataPackages, setDataPackages] = useState<DataPackage[]>(initialDataPackages);
  const [packageFilter, setPackageFilter] = useState("all");

  const [editDialog, setEditDialog] = useState<{
    open: boolean;
    product: PricingItem | null;
    pricingMethod: "fixed" | "usage";
    price: string;
    unit: string;
    usagePrice: string;
    billingCycle: string;
  }>({
    open: false, product: null, pricingMethod: "fixed",
    price: "", unit: "", usagePrice: "", billingCycle: "monthly",
  });

  const [comboEditDialog, setComboEditDialog] = useState<{
    open: boolean;
    product: PricingItem | null;
    price: string;
  }>({ open: false, product: null, price: "" });

  const [packageDialog, setPackageDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    pkg: DataPackage | null;
    productCode: string;
    packageName: string;
    duration: string;
    dataVolume: string;
    price: string;
    discount: string;
  }>({
    open: false, mode: "create", pkg: null,
    productCode: "", packageName: "", duration: "", dataVolume: "", price: "", discount: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openEditDialog = (p: PricingItem) => {
    if (p.productType === "combo") {
      setComboEditDialog({
        open: true, product: p, price: p.basePrice.replace(" ₫", ""),
      });
    } else {
      setEditDialog({
        open: true, product: p, pricingMethod: p.pricingMethod,
        price: p.basePrice.replace(" ₫", ""), unit: p.unit,
        usagePrice: "", billingCycle: "monthly",
      });
    }
  };

  const handleSavePrice = () => {
    toast.success(`Đã cập nhật giá cho ${editDialog.product?.name}`);
    setEditDialog(prev => ({ ...prev, open: false }));
  };

  const handleSaveComboPrice = () => {
    toast.success(`Đã cập nhật giá gói cho ${comboEditDialog.product?.name}`);
    setComboEditDialog(prev => ({ ...prev, open: false }));
  };

  const handleBulkImport = () => { fileInputRef.current?.click(); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success(`Đã tải lên file ${file.name}. Đang xử lý cập nhật giá hàng loạt...`);
      e.target.value = "";
    }
  };

  const openCreatePackage = () => {
    setPackageDialog({
      open: true, mode: "create", pkg: null,
      productCode: "", packageName: "", duration: "", dataVolume: "", price: "", discount: "",
    });
  };

  const openEditPackage = (pkg: DataPackage) => {
    setPackageDialog({
      open: true, mode: "edit", pkg,
      productCode: pkg.productCode, packageName: pkg.packageName,
      duration: pkg.duration, dataVolume: pkg.dataVolume,
      price: pkg.price.replace(" ₫", ""), discount: pkg.discount.replace("%", ""),
    });
  };

  const handleSavePackage = () => {
    if (packageDialog.mode === "create") {
      toast.success("Đã tạo gói dữ liệu mới");
    } else {
      toast.success("Đã cập nhật gói dữ liệu");
    }
    setPackageDialog(prev => ({ ...prev, open: false }));
  };

  const handleDeletePackage = (id: string) => {
    setDataPackages(prev => prev.filter(p => p.id !== id));
    toast.success("Đã xóa gói dữ liệu");
  };

  const filteredPackages = packageFilter === "all"
    ? dataPackages
    : dataPackages.filter(p => p.productCode === packageFilter);

  const retailProducts = allProducts.filter(p => p.productType === "retail");

  const productsPg = usePagination(allProducts);
  const packagesPg = usePagination(filteredPackages);

  return (
    <div className="space-y-8">
      <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFileChange} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý giá</h1>
          <p className="text-base text-muted-foreground mt-2">Cấu hình giá sản phẩm</p>
        </div>
      </div>

      {/* Section 1: Base pricing table */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-info" />
              <CardTitle className="text-lg">Giá cơ bản sản phẩm</CardTitle>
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
                <TableHead className="w-[30%]">SẢN PHẨM</TableHead>
                <TableHead>LOẠI SẢN PHẨM</TableHead>
                <TableHead>GIÁ CỐ ĐỊNH</TableHead>
                <TableHead>ĐƠN VỊ</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productsPg.paged.map((p) => (
                <TableRow key={p.code}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.code}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={p.productType === "combo"
                      ? "bg-[hsl(270,60%,95%)] text-[hsl(270,60%,35%)] border-0"
                      : "bg-[hsl(210,80%,95%)] text-[hsl(210,80%,35%)] border-0"
                    }>
                      {p.productType === "combo" ? "Gói kết hợp" : "Sản phẩm bán lẻ"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{p.basePrice}</TableCell>
                  <TableCell className="text-muted-foreground">{p.unit}</TableCell>
                  <TableCell>
                    <Badge className={p.status === "Hoạt động" ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link to={p.productType === "combo" ? `/seller/combos/${p.code}` : `/seller/products/${p.code}`}>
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
          <TablePagination page={productsPg.page} pageSize={productsPg.pageSize} total={allProducts.length} totalPages={productsPg.totalPages} onPageChange={productsPg.setPage} onPageSizeChange={productsPg.setPageSize} />
        </CardContent>
      </Card>

      {/* Section 2: Data Package Pricing */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Bán theo gói dữ liệu</CardTitle>
            </div>
            <div className="flex items-center gap-3">
              <Select value={packageFilter} onValueChange={setPackageFilter}>
                <SelectTrigger className="w-[240px]"><SelectValue placeholder="Lọc theo sản phẩm" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả sản phẩm</SelectItem>
                  {retailProducts.map(p => (
                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button className="gap-2" onClick={openCreatePackage}>
                <Plus className="w-4 h-4" /> Thêm gói
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SẢN PHẨM</TableHead>
                <TableHead>TÊN GÓI</TableHead>
                <TableHead>THỜI HẠN</TableHead>
                <TableHead>DUNG LƯỢNG / LƯỢT</TableHead>
                <TableHead>GIÁ GÓI</TableHead>
                <TableHead>GIẢM GIÁ</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packagesPg.paged.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{pkg.productName}</p>
                      <p className="text-xs text-muted-foreground">{pkg.productCode}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{pkg.packageName}</TableCell>
                  <TableCell className="text-muted-foreground">{pkg.duration}</TableCell>
                  <TableCell className="text-muted-foreground">{pkg.dataVolume}</TableCell>
                  <TableCell className="font-medium">{pkg.price}</TableCell>
                  <TableCell>
                    {pkg.discount !== "0%" ? (
                      <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]">{pkg.discount}</Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={
                      pkg.status === "Đang bán" ? "bg-success text-success-foreground" :
                      pkg.status === "Nháp" ? "bg-muted text-muted-foreground" :
                      "bg-destructive/15 text-destructive"
                    }>
                      {pkg.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditPackage(pkg)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Sửa gói</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeletePackage(pkg.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Xóa gói</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredPackages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Không có gói dữ liệu nào</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <TablePagination page={packagesPg.page} pageSize={packagesPg.pageSize} total={filteredPackages.length} totalPages={packagesPg.totalPages} onPageChange={packagesPg.setPage} onPageSizeChange={packagesPg.setPageSize} />
        </CardContent>
      </Card>

      {/* Edit Price Dialog - Retail */}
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
                  <Input value={editDialog.price} onChange={(e) => setEditDialog(prev => ({ ...prev, price: e.target.value }))} placeholder="Nhập giá" />
                </div>
                <div>
                  <Label className="text-sm">Đơn vị tính</Label>
                  <Select value={editDialog.unit} onValueChange={(v) => setEditDialog(prev => ({ ...prev, unit: v }))}>
                    <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                    <SelectContent>
                      {unitOptions.map(u => (<SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label className="text-sm">Giá mỗi lượt truy vấn</Label>
                  <Input value={editDialog.usagePrice} onChange={(e) => setEditDialog(prev => ({ ...prev, usagePrice: e.target.value }))} placeholder="Nhập giá mỗi lượt" />
                  <p className="text-xs text-muted-foreground mt-1">Đơn vị: VND/lượt</p>
                </div>
                <div>
                  <Label className="text-sm">Chu kỳ tính tiền</Label>
                  <Select value={editDialog.billingCycle} onValueChange={(v) => setEditDialog(prev => ({ ...prev, billingCycle: v }))}>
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

      {/* Edit Price Dialog - Combo */}
      <Dialog open={comboEditDialog.open} onOpenChange={(open) => setComboEditDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sửa giá gói kết hợp</DialogTitle>
            {comboEditDialog.product && (
              <p className="text-sm text-muted-foreground">{comboEditDialog.product.name} ({comboEditDialog.product.code})</p>
            )}
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Giá gói (₫)</Label>
              <Input
                value={comboEditDialog.price}
                onChange={(e) => setComboEditDialog(prev => ({ ...prev, price: e.target.value }))}
                placeholder="Nhập giá gói"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComboEditDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            <Button onClick={handleSaveComboPrice}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Data Package Dialog */}
      <Dialog open={packageDialog.open} onOpenChange={(open) => setPackageDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{packageDialog.mode === "create" ? "Thêm gói dữ liệu" : "Sửa gói dữ liệu"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Sản phẩm *</Label>
              <Select
                value={packageDialog.productCode}
                onValueChange={(v) => setPackageDialog(prev => ({ ...prev, productCode: v }))}
                disabled={packageDialog.mode === "edit"}
              >
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn sản phẩm" /></SelectTrigger>
                <SelectContent>
                  {retailProducts.map(p => (
                    <SelectItem key={p.code} value={p.code}>{p.name} ({p.code})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm">Tên gói *</Label>
              <Input
                className="mt-1"
                value={packageDialog.packageName}
                onChange={(e) => setPackageDialog(prev => ({ ...prev, packageName: e.target.value }))}
                placeholder="VD: Gói 3 tháng, Gói Premium..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Thời hạn</Label>
                <Select
                  value={packageDialog.duration}
                  onValueChange={(v) => setPackageDialog(prev => ({ ...prev, duration: v }))}
                >
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 tháng">1 tháng</SelectItem>
                    <SelectItem value="3 tháng">3 tháng</SelectItem>
                    <SelectItem value="6 tháng">6 tháng</SelectItem>
                    <SelectItem value="12 tháng">12 tháng</SelectItem>
                    <SelectItem value="Vĩnh viễn">Vĩnh viễn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm">Dung lượng / Lượt</Label>
                <Input
                  className="mt-1"
                  value={packageDialog.dataVolume}
                  onChange={(e) => setPackageDialog(prev => ({ ...prev, dataVolume: e.target.value }))}
                  placeholder="VD: 10.000 bản ghi"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Giá gói (₫) *</Label>
                <Input
                  className="mt-1"
                  value={packageDialog.price}
                  onChange={(e) => setPackageDialog(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="Nhập giá"
                />
              </div>
              <div>
                <Label className="text-sm">Giảm giá (%)</Label>
                <Input
                  className="mt-1"
                  value={packageDialog.discount}
                  onChange={(e) => setPackageDialog(prev => ({ ...prev, discount: e.target.value }))}
                  placeholder="VD: 10"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPackageDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            <Button onClick={handleSavePackage}>
              {packageDialog.mode === "create" ? "Thêm gói" : "Cập nhật"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerPricing;
