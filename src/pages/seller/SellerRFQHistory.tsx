import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ArrowLeft, Send, History } from "lucide-react";
import { getNhuCauById, getLichSuByNcm, formatNgay } from "@/data/nhuCauMua";

const statusMeta: Record<string, { label: string; className: string }> = {
  daGui: { label: "Đã gửi", className: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30" },
  dangThuongLuong: { label: "Đang thương lượng", className: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30" },
  daChapNhan: { label: "Đã chấp nhận", className: "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30" },
  tuChoi: { label: "Từ chối", className: "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30" },
  hetHanChao: { label: "Hết hạn báo giá", className: "bg-muted text-muted-foreground border-border" },
};

const SellerRFQHistory = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);
  const history = getLichSuByNcm(id);

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href="/seller/rfq">Nhu cầu mua</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href={`/seller/rfq/${id}`}>{id}</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Lịch sử chào giá</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <History className="w-7 h-7" /> Lịch sử chào giá
          </h1>
          {n && <p className="text-base text-muted-foreground mt-1">{n.id} · {n.ten}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate(`/seller/rfq/${id}`)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Chi tiết yêu cầu
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => navigate(`/seller/rfq/${id}/chao-gia`)}>
            <Send className="w-4 h-4 mr-2" /> Gửi báo giá mới
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {history.length === 0 && (
          <Card><CardContent className="p-10 text-center text-base text-muted-foreground">
            Chưa có chào giá nào cho nhu cầu này.
          </CardContent></Card>
        )}
        {history.map(q => (
          <Card key={q.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm px-2 py-0.5 rounded bg-muted text-muted-foreground">{q.id}</span>
                <Badge variant="outline" className={`text-sm ${statusMeta[q.trangThai].className}`}>
                  {statusMeta[q.trangThai].label}
                </Badge>
                <span className="text-sm text-muted-foreground">Gửi ngày {formatNgay(q.ngayGui)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm text-muted-foreground">Giá chào</p>
                  <p className="text-lg font-bold text-foreground mt-1">{q.giaChao.toLocaleString("vi-VN")} triệu VNĐ</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm text-muted-foreground">Hiệu lực</p>
                  <p className="text-base font-semibold text-foreground mt-1">{q.hieuLuc}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <p className="text-sm text-muted-foreground">Sản phẩm đề xuất</p>
                  <p className="text-base font-semibold text-foreground mt-1">{q.sanPham}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mô tả</p>
                <p className="text-base text-foreground mt-1">{q.moTa}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SellerRFQHistory;
