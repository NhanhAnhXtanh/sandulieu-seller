import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus, Eye, Pencil, Trash2, Search, X
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type ComboStatus = "Đang bán" | "Ngừng bán" | "Nháp";

interface ComboProduct {
  code: string;
  name: string;
  price: number;
}

interface Combo {
  code: string;
  name: string;
  description: string;
  status: ComboStatus;
  products: ComboProduct[];
  discount: string;
  oldPrice: string;
  newPrice: string;
  comboPrice: number;
  sold: string;
  createdAt: string;
}

const availableProducts: ComboProduct[] = [
  { code: "SP-TC-001", name: "Báo cáo tín dụng DN toàn diện", price: 48000000 },
  { code: "SP-TC-002", name: "Chỉ số thị trường CK realtime", price: 15000000 },
  { code: "SP-TC-003", name: "Dữ liệu tỷ giá 28 cặp", price: 8000000 },
  { code: "SP-TC-004", name: "Phân tích ngành ngân hàng Q1/2026", price: 25000000 },
  { code: "SP-TC-006", name: "Bộ DL lịch sử CK 2020-2025", price: 85000000 },
];

const initialCombos: Combo[] = [
  {
    code: "GKH-001", name: "Combo Tài chính toàn diện", description: "Gói combo bao gồm các sản phẩm tài chính chủ chốt, phục vụ phân tích toàn diện cho doanh nghiệp.", status: "Đang bán",
    products: [availableProducts[0], availableProducts[1], availableProducts[2], availableProducts[3]],
    discount: "-20%", oldPrice: "156.000.000 ₫", newPrice: "125.000.000 ₫", comboPrice: 125000000, sold: "Đã bán: 18 lượt", createdAt: "15/01/2026",
  },
  {
    code: "GKH-002", name: "Gói Khởi nghiệp FinTech", description: "Gói dữ liệu cơ bản dành cho startup trong lĩnh vực FinTech.", status: "Đang bán",
    products: [availableProducts[1], availableProducts[2]],
    discount: "-22%", oldPrice: "23.000.000 ₫", newPrice: "18.000.000 ₫", comboPrice: 18000000, sold: "Đã bán: 42 lượt", createdAt: "20/02/2026",
  },
  {
    code: "GKH-003", name: "Enterprise Finance Pack", description: "Gói dữ liệu tài chính toàn diện dành cho doanh nghiệp lớn.", status: "Ngừng bán",
    products: [availableProducts[0], availableProducts[1], availableProducts[2], availableProducts[3], availableProducts[4]],
    discount: "-25%", oldPrice: "320.000.000 ₫", newPrice: "240.000.000 ₫", comboPrice: 240000000, sold: "Đã bán: 8 lượt", createdAt: "05/03/2026",
  },
  {
    code: "GKH-004", name: "Gói Nghiên cứu thị trường", description: "Gói combo phục vụ nghiên cứu thị trường tài chính.", status: "Nháp",
    products: [availableProducts[0], availableProducts[4]],
    discount: "-15%", oldPrice: "133.000.000 ₫", newPrice: "113.000.000 ₫", comboPrice: 113000000, sold: "—", createdAt: "01/04/2026",
  },
];

const comboStatusStyles: Record<ComboStatus, string> = {
  "Đang bán": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Ngừng bán": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
};

const formatCurrency = (n: number) => n.toLocaleString("vi-VN") + " ₫";

const SellerComboPackages = () => {
  const navigate = useNavigate();
  const [combos, setCombos] = useState<Combo[]>(initialCombos);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [productSearch, setProductSearch] = useState("");

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    code: string;
    name: string;
    description: string;
    selectedProducts: string[];
    comboPrice: string;
    editingCode: string | null;
  }>({
    open: false, mode: "create", code: "", name: "", description: "",
    selectedProducts: [], comboPrice: "", editingCode: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean; comboCode: string; comboName: string;
  }>({ open: false, comboCode: "", comboName: "" });

  const totalPrice = useMemo(() => {
    return formDialog.selectedProducts.reduce((sum, code) => {
      const p = availableProducts.find(ap => ap.code === code);
      return sum + (p?.price || 0);
    }, 0);
  }, [formDialog.selectedProducts]);

  const filteredCombos = useMemo(() => {
    let result = combos;
    if (statusFilter !== "all") {
      result = result.filter(c => c.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.products.some(p => p.name.toLowerCase().includes(q))
      );
    }
    return result;
  }, [combos, search, statusFilter]);

  const filteredAvailableProducts = useMemo(() => {
    if (!productSearch.trim()) return availableProducts;
    const q = productSearch.toLowerCase();
    return availableProducts.filter(p =>
      p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
  }, [productSearch]);

  const openCreateDialog = () => {
    setProductSearch("");
    setFormDialog({
      open: true, mode: "create", code: "", name: "", description: "",
      selectedProducts: [], comboPrice: "", editingCode: null,
    });
  };

  const openEditDialog = (combo: Combo) => {
    setProductSearch("");
    setFormDialog({
      open: true, mode: "edit", code: combo.code, name: combo.name,
      description: combo.description,
      selectedProducts: combo.products.map(p => p.code),
      comboPrice: combo.comboPrice.toString(), editingCode: combo.code,
    });
  };

  const handleSaveCombo = () => {
    if (!formDialog.code.trim() || !formDialog.name.trim()) {
      toast.error("Vui lòng nhập đầy đủ mã gói và tên gói");
      return;
    }
    if (formDialog.selectedProducts.length < 2) {
      toast.error("Vui lòng chọn ít nhất 2 sản phẩm");
      return;
    }
    if (!formDialog.comboPrice || Number(formDialog.comboPrice) <= 0) {
      toast.error("Vui lòng nhập giá gói hợp lệ");
      return;
    }
    const codeExists = combos.some(c => c.code === formDialog.code && c.code !== formDialog.editingCode);
    if (codeExists) { toast.error("Mã gói đã tồn tại"); return; }
    const nameExists = combos.some(c => c.name === formDialog.name && c.code !== formDialog.editingCode);
    if (nameExists) { toast.error("Tên gói đã tồn tại"); return; }

    const selectedProds = formDialog.selectedProducts.map(code => availableProducts.find(p => p.code === code)!);
    const comboPrice = Number(formDialog.comboPrice);
    const discountPct = Math.round((1 - comboPrice / totalPrice) * 100);

    if (formDialog.mode === "create") {
      const newCombo: Combo = {
        code: formDialog.code, name: formDialog.name, description: formDialog.description,
        status: "Nháp", products: selectedProds,
        discount: `-${discountPct}%`, oldPrice: formatCurrency(totalPrice),
        newPrice: formatCurrency(comboPrice), comboPrice, sold: "—",
        createdAt: new Date().toLocaleDateString("vi-VN"),
      };
      setCombos(prev => [...prev, newCombo]);
      toast.success("Đã tạo gói kết hợp mới");
    } else {
      setCombos(prev => prev.map(c => {
        if (c.code !== formDialog.editingCode) return c;
        return {
          ...c, name: formDialog.name, description: formDialog.description,
          products: selectedProds, discount: `-${discountPct}%`,
          oldPrice: formatCurrency(totalPrice), newPrice: formatCurrency(comboPrice), comboPrice,
        };
      }));
      toast.success("Đã cập nhật gói kết hợp");
    }
    setFormDialog(prev => ({ ...prev, open: false }));
  };

  const handleDeleteCombo = () => {
    setCombos(prev => prev.filter(c => c.code !== deleteDialog.comboCode));
    setDeleteDialog({ open: false, comboCode: "", comboName: "" });
    toast.success("Đã xóa gói kết hợp");
  };

  const toggleProduct = (code: string) => {
    setFormDialog(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.includes(code)
        ? prev.selectedProducts.filter(c => c !== code)
        : [...prev.selectedProducts, code],
    }));
  };

  // Listen for create button click from parent
  const handleCreateFromParent = () => openCreateDialog();

  // Expose create function via DOM event
  useState(() => {
    const btn = document.getElementById("combo-create-btn");
    if (btn) {
      btn.onclick = handleCreateFromParent;
    }
  });

  return (
    <div className="space-y-6">
      {/* Search + Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm theo tên gói, mã gói, sản phẩm trong gói..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="Đang bán">Đang bán</SelectItem>
                <SelectItem value="Ngừng bán">Ngừng bán</SelectItem>
                <SelectItem value="Nháp">Nháp</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Combo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredCombos.map((combo) => {
          const canDelete = combo.status === "Ngừng bán" || combo.status === "Nháp";
          return (
            <Card key={combo.code} className="overflow-hidden">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className="bg-destructive text-destructive-foreground">{combo.discount}</Badge>
                  <Badge className={comboStatusStyles[combo.status]}>{combo.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{combo.code}</p>
                  <p className="font-bold text-foreground">{combo.name}</p>
                  <p className="text-sm text-muted-foreground">{combo.products.length} sản phẩm trong gói</p>
                </div>
                <div>
                  <p className="text-sm line-through text-muted-foreground">{combo.oldPrice}</p>
                  <p className="text-xl font-bold text-success">{combo.newPrice}</p>
                </div>
                <p className="text-xs text-muted-foreground">{combo.sold}</p>
                <div className="flex items-center gap-1 pt-2 border-t">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => navigate(`/seller/combos/${combo.code}`)}>
                    <Eye className="w-3.5 h-3.5" /> Xem chi tiết
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => openEditDialog(combo)}>
                    <Pencil className="w-3.5 h-3.5" /> Chỉnh sửa
                  </Button>
                  {canDelete && (
                    <Button
                      variant="ghost" size="sm"
                      className="gap-1 text-xs text-destructive hover:text-destructive"
                      onClick={() => setDeleteDialog({ open: true, comboCode: combo.code, comboName: combo.name })}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredCombos.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            Không tìm thấy gói kết hợp nào
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={formDialog.open} onOpenChange={(open) => setFormDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formDialog.mode === "create" ? "Tạo gói kết hợp" : "Chỉnh sửa gói kết hợp"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Mã gói</Label>
              <Input
                value={formDialog.code}
                onChange={(e) => setFormDialog(prev => ({ ...prev, code: e.target.value }))}
                placeholder="VD: GKH-005"
                disabled={formDialog.mode === "edit"}
              />
            </div>
            <div>
              <Label className="text-sm">Tên gói</Label>
              <Input
                value={formDialog.name}
                onChange={(e) => setFormDialog(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nhập tên gói kết hợp"
              />
            </div>
            <div>
              <Label className="text-sm">Mô tả</Label>
              <Textarea
                value={formDialog.description}
                onChange={(e) => setFormDialog(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Nhập mô tả gói kết hợp"
                rows={3}
              />
            </div>
            <div>
              <Label className="text-sm mb-2 block">Chọn sản phẩm (tối thiểu 2)</Label>
              <div className="border rounded-lg p-3 space-y-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Tìm sản phẩm theo tên, mã..."
                    className="pl-8 h-8 text-sm"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {filteredAvailableProducts.map(p => (
                    <label key={p.code} className="flex items-center gap-3 cursor-pointer py-1.5 px-1 rounded hover:bg-muted">
                      <Checkbox
                        checked={formDialog.selectedProducts.includes(p.code)}
                        onCheckedChange={() => toggleProduct(p.code)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.code}</p>
                      </div>
                      <span className="text-sm font-medium text-muted-foreground shrink-0">
                        {formatCurrency(p.price)}
                      </span>
                    </label>
                  ))}
                  {filteredAvailableProducts.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-2">Không tìm thấy sản phẩm</p>
                  )}
                </div>
              </div>
              {formDialog.selectedProducts.length > 0 && (
                <div className="mt-2 p-3 bg-muted rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Đã chọn: {formDialog.selectedProducts.length} sản phẩm</span>
                    <span className="font-bold">Tổng: {formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              )}
            </div>
            <div>
              <Label className="text-sm">Giá gói (₫)</Label>
              <Input
                type="number"
                value={formDialog.comboPrice}
                onChange={(e) => setFormDialog(prev => ({ ...prev, comboPrice: e.target.value }))}
                placeholder="Nhập giá gói kết hợp"
              />
              {formDialog.comboPrice && totalPrice > 0 && Number(formDialog.comboPrice) < totalPrice && (
                <p className="text-xs text-success mt-1">
                  Giảm {Math.round((1 - Number(formDialog.comboPrice) / totalPrice) * 100)}% so với giá lẻ
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            <Button onClick={handleSaveCombo}>
              {formDialog.mode === "create" ? "Tạo gói" : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa gói kết hợp</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa gói "{deleteDialog.comboName}"? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCombo} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerComboPackages;
