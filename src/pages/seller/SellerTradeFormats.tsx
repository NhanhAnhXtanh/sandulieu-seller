import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search, Globe, Package, Lock, CheckCircle, Gavel
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";

interface TradeFormat {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: React.ElementType;
  features: string[];
  pricing: string;
  sla: string;
  status: "Đang hoạt động" | "Sắp triển khai";
  usageCount: number;
}

const tradeFormats: TradeFormat[] = [
  {
    id: "1", name: "Gói dữ liệu (Dataset)", code: "PKG", icon: Package,
    description: "Mua bán dữ liệu dưới dạng file tĩnh (CSV, JSON, Parquet). Phù hợp cho phân tích batch và báo cáo.",
    features: ["Download file trực tiếp", "Hỗ trợ nhiều định dạng", "Cập nhật theo lịch", "Xem trước mẫu dữ liệu"],
    pricing: "Theo dung lượng/bản ghi", sla: "Giao hàng trong 24h", status: "Đang hoạt động", usageCount: 4521,
  },
  {
    id: "2", name: "Dịch vụ khai thác dữ liệu (API)", code: "API", icon: Globe,
    description: "Truy vấn dữ liệu realtime qua REST/GraphQL API. Phù hợp cho tích hợp hệ thống và ứng dụng.",
    features: ["Truy vấn realtime", "Rate limiting linh hoạt", "Webhook notifications", "SDK đa ngôn ngữ"],
    pricing: "Theo lượt gọi/tháng", sla: "Uptime 99.9%", status: "Đang hoạt động", usageCount: 3892,
  },
  {
    id: "3", name: "Đấu giá dữ liệu", code: "AUC", icon: Gavel,
    description: "Mua bán dữ liệu thông qua hình thức đấu giá công khai. Phù hợp cho dữ liệu hiếm, giá trị cao hoặc độc quyền.",
    features: ["Đấu giá công khai minh bạch", "Đặt giá khởi điểm & bước giá", "Thời gian đấu giá linh hoạt", "Hợp đồng tự động sau đấu giá"],
    pricing: "Theo giá trúng đấu giá", sla: "Ký hợp đồng trong 48h", status: "Đang hoạt động", usageCount: 1856,
  },
  {
    id: "4", name: "Sandbox/Clean Room", code: "SBX", icon: Lock,
    description: "Môi trường thử nghiệm bảo mật cho phép bên mua chạy truy vấn trên dữ liệu mà không tiếp cận dữ liệu thô.",
    features: ["Dữ liệu không rời nguồn", "Differential privacy", "Audit trail đầy đủ", "Kết quả được phê duyệt"],
    pricing: "Theo session/queries", sla: "Phê duyệt trong 2h", status: "Đang hoạt động", usageCount: 892,
  },
];

const SellerTradeFormats = () => {
  const [search, setSearch] = useState("");
  const [detailDialog, setDetailDialog] = useState<TradeFormat | null>(null);

  const filtered = tradeFormats.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hình thức mua bán dữ liệu</h1>
          <p className="text-base text-muted-foreground mt-1">Tra cứu các hình thức giao dịch dữ liệu được hỗ trợ trên Sàn</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Tìm kiếm hình thức..." className="pl-9 h-10" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {filtered.map(format => (
          <Card key={format.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDetailDialog(format)}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <format.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{format.name}</h3>
                    <Badge variant="outline" className="text-xs">{format.code}</Badge>
                  </div>
                  <Badge className={format.status === "Đang hoạt động" ? "bg-success/10 text-success border-success/20 mt-1" : "bg-amber-100 text-amber-700 mt-1"}>
                    {format.status}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{format.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Giá: <strong className="text-foreground">{format.pricing}</strong></span>
                {format.usageCount > 0 && (
                  <span className="text-muted-foreground">{format.usageCount.toLocaleString()} giao dịch</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!detailDialog} onOpenChange={(open) => !open && setDetailDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {detailDialog && <detailDialog.icon className="w-5 h-5" />}
              {detailDialog?.name}
            </DialogTitle>
          </DialogHeader>
          {detailDialog && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{detailDialog.description}</p>
              <div>
                <h4 className="font-semibold text-sm mb-2">Tính năng chính:</h4>
                <div className="space-y-1">
                  {detailDialog.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Mô hình giá</p>
                  <p className="font-medium text-sm">{detailDialog.pricing}</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">SLA cam kết</p>
                  <p className="font-medium text-sm">{detailDialog.sla}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerTradeFormats;
