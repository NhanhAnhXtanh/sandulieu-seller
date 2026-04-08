import { useParams, Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Layers, Star, DollarSign, ShoppingCart,
  TrendingUp, Eye, BarChart3, Users, Pencil, Trash2, Calendar
} from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { toast } from "sonner";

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

const combos: Combo[] = [
  {
    code: "GKH-001", name: "Combo Tài chính toàn diện", description: "Gói combo bao gồm các sản phẩm tài chính chủ chốt, phục vụ phân tích toàn diện cho doanh nghiệp.", status: "Đang bán",
    products: [availableProducts[0], availableProducts[1], availableProducts[2], availableProducts[3]],
    discount: "-20%", oldPrice: "156.000.000 ₫", newPrice: "125.000.000 ₫", comboPrice: 125000000, sold: "18 lượt", createdAt: "15/01/2026",
  },
  {
    code: "GKH-002", name: "Gói Khởi nghiệp FinTech", description: "Gói dữ liệu cơ bản dành cho startup trong lĩnh vực FinTech.", status: "Đang bán",
    products: [availableProducts[1], availableProducts[2]],
    discount: "-22%", oldPrice: "23.000.000 ₫", newPrice: "18.000.000 ₫", comboPrice: 18000000, sold: "42 lượt", createdAt: "20/02/2026",
  },
  {
    code: "GKH-003", name: "Enterprise Finance Pack", description: "Gói dữ liệu tài chính toàn diện dành cho doanh nghiệp lớn với đầy đủ các bộ dữ liệu.", status: "Ngừng bán",
    products: [availableProducts[0], availableProducts[1], availableProducts[2], availableProducts[3], availableProducts[4]],
    discount: "-25%", oldPrice: "320.000.000 ₫", newPrice: "240.000.000 ₫", comboPrice: 240000000, sold: "8 lượt", createdAt: "05/03/2026",
  },
  {
    code: "GKH-004", name: "Gói Nghiên cứu thị trường", description: "Gói combo phục vụ nghiên cứu thị trường tài chính với dữ liệu lịch sử và phân tích tín dụng.", status: "Nháp",
    products: [availableProducts[0], availableProducts[4]],
    discount: "-15%", oldPrice: "133.000.000 ₫", newPrice: "113.000.000 ₫", comboPrice: 113000000, sold: "—", createdAt: "01/04/2026",
  },
];

const comboStatusStyles: Record<ComboStatus, string> = {
  "Đang bán": "bg-[hsl(152,60%,90%)] text-[hsl(152,60%,25%)] border-0",
  "Ngừng bán": "bg-[hsl(0,84%,93%)] text-[hsl(0,84%,40%)] border-0",
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)] border-0",
};

const topCustomers = [
  { name: "Ngân hàng TMCP Ngoại thương VN", orders: 5, revenue: "625.000.000 ₫" },
  { name: "Công ty CP Chứng khoán SSI", orders: 3, revenue: "375.000.000 ₫" },
  { name: "Tập đoàn FPT", orders: 2, revenue: "250.000.000 ₫" },
  { name: "Công ty TNHH Manulife VN", orders: 2, revenue: "250.000.000 ₫" },
  { name: "Ngân hàng TMCP Công Thương VN", orders: 1, revenue: "125.000.000 ₫" },
];

const comboReviews = [
  { user: "Nguyễn Văn A - Vietcombank", time: "02/04/2026", rating: 5, content: "Gói combo rất tiện lợi, tiết kiệm chi phí đáng kể so với mua lẻ từng sản phẩm." },
  { user: "Trần Thị B - SSI", time: "28/03/2026", rating: 4, content: "Dữ liệu chất lượng tốt, giao hàng đúng hạn. Giá combo hợp lý." },
  { user: "Lê Văn C - FPT", time: "15/03/2026", rating: 5, content: "Rất hài lòng với combo, đặc biệt là phần báo cáo tín dụng và dữ liệu CK." },
];

const formatCurrency = (n: number) => n.toLocaleString("vi-VN") + " ₫";

const SellerComboDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const combo = combos.find(c => c.code === id);
  const [deleteDialog, setDeleteDialog] = useState(false);

  if (!combo) {
    return (
      <div className="space-y-8">
        <Button variant="ghost" className="gap-2" onClick={() => navigate("/seller/products")}>
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <p className="text-center text-muted-foreground py-12">Không tìm thấy gói kết hợp</p>
      </div>
    );
  }

  const canDelete = combo.status === "Ngừng bán" || combo.status === "Nháp";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="gap-2" onClick={() => navigate("/seller/products")}>
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={() => navigate(`/seller/combos/${combo.code}/edit`)}>
            <Pencil className="w-4 h-4" /> Chỉnh sửa
          </Button>
          {canDelete && (
            <Button variant="outline" className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => setDeleteDialog(true)}>
              <Trash2 className="w-4 h-4" /> Xóa
            </Button>
          )}
        </div>
      </div>

      {/* Hero Card */}
      <Card className="bg-gradient-to-r from-[hsl(210,80%,97%)] to-[hsl(270,60%,97%)] border-[hsl(210,80%,90%)]">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Badge className={comboStatusStyles[combo.status]}>{combo.status}</Badge>
                <span className="text-sm text-muted-foreground">{combo.code}</span>
              </div>
              <h1 className="text-2xl font-bold text-foreground">{combo.name}</h1>
              {combo.description && (
                <p className="text-sm text-muted-foreground max-w-xl">{combo.description}</p>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Ngày tạo: {combo.createdAt}
              </div>
            </div>
            <div className="text-right space-y-1">
              <p className="text-sm text-muted-foreground line-through">{combo.oldPrice}</p>
              <p className="text-2xl font-bold text-success">{combo.newPrice}</p>
              <Badge className="bg-destructive text-destructive-foreground">{combo.discount}</Badge>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border/40">
            <div>
              <p className="text-sm text-muted-foreground">Tổng doanh thu</p>
              <p className="text-lg font-bold">1.125.000.000 ₫</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tổng đơn</p>
              <p className="text-lg font-bold">18</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tổng lượt bán</p>
              <p className="text-lg font-bold">{combo.sold}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Doanh thu tháng", value: "250.000.000 ₫", icon: DollarSign, color: "bg-[hsl(152,60%,95%)]" },
          { label: "Đơn trong tháng", value: "3", icon: ShoppingCart, color: "bg-[hsl(210,80%,95%)]" },
          { label: "Tỷ lệ chuyển đổi", value: "5.3%", icon: TrendingUp, color: "bg-[hsl(38,92%,95%)]" },
          { label: "Tổng lượt xem", value: "342", icon: Eye, color: "bg-[hsl(270,60%,95%)]" },
        ].map(stat => (
          <Card key={stat.label} className={stat.color}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <stat.icon className="w-4 h-4" />
                <span className="text-xs">{stat.label}</span>
              </div>
              <p className="text-xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products in combo */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="w-4 h-4" /> Sản phẩm trong gói ({combo.products.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {combo.products.map(p => (
              <Link
                key={p.code}
                to={`/seller/products/${p.code}`}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-foreground hover:underline">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.code}</p>
                </div>
                <span className="text-sm font-medium">{formatCurrency(p.price)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" /> Top 5 khách mua gói
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topCustomers.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.orders} đơn hàng</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-success">{c.revenue}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Reviews */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="w-4 h-4" /> Đánh giá sản phẩm
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {comboReviews.map((r, i) => (
            <div key={i} className="p-3 border rounded-lg space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{r.user}</p>
                <span className="text-xs text-muted-foreground">{r.time}</span>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star key={si} className={`w-3.5 h-3.5 ${si < r.rating ? "text-warning fill-warning" : "text-muted"}`} />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{r.content}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa gói kết hợp</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa gói "{combo.name}"? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                toast.success("Đã xóa gói kết hợp");
                navigate("/seller/products");
              }}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerComboDetail;
