import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ArrowLeft, Wallet, Calendar, FileType, MapPin, Send, History, Ban, CheckCircle2, Clock,
} from "lucide-react";
import {
  getNhuCauById, linhVucLabel, linhVucColor, isHetHan, formatNgay, formatNganSach, ngayConLai,
} from "@/data/nhuCauMua";

const SellerRFQDetail = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);

  if (!n) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate("/seller/rfq")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại
        </Button>
        <Card><CardContent className="p-10 text-center text-base">Không tìm thấy nhu cầu.</CardContent></Card>
      </div>
    );
  }

  const expired = n.trangThai === "hetHan" || isHetHan(n.hanChaoGia);
  const quoted = n.trangThai === "daChaoGia" && !expired;
  const days = ngayConLai(n.hanChaoGia);

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href="/seller/rfq">Nhu cầu mua</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{n.id}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={() => navigate("/seller/rfq")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách
        </Button>
        <div className="flex gap-2">
          {expired ? (
            <Button disabled>Đã hết hạn</Button>
          ) : quoted ? (
            <Button variant="outline" className="border-teal-500 text-teal-700 dark:text-teal-300"
              onClick={() => navigate(`/seller/rfq/${n.id}/lich-su`)}>
              <History className="w-4 h-4 mr-2" /> Xem lịch sử chào giá
            </Button>
          ) : (
            <Button className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => navigate(`/seller/rfq/${n.id}/chao-gia`)}>
              <Send className="w-4 h-4 mr-2" /> Gửi chào giá
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm px-2 py-0.5 rounded bg-muted text-muted-foreground">{n.id}</span>
            <Badge variant="outline" className={`text-sm ${linhVucColor[n.linhVuc]}`}>{linhVucLabel[n.linhVuc]}</Badge>
            {expired ? (
              <Badge className="bg-red-600 text-white border-transparent text-sm gap-1"><Ban className="w-3.5 h-3.5" /> Hết hạn</Badge>
            ) : quoted ? (
              <Badge className="bg-teal-600 text-white border-transparent text-sm gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Đã chào giá</Badge>
            ) : (
              <Badge variant="outline" className="text-sm">Chưa chào giá</Badge>
            )}
            {!expired && days >= 0 && days <= 3 && (
              <Badge className="bg-amber-500 text-white border-transparent text-sm">⚡ Sắp hết hạn</Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold text-foreground">{n.ten}</h1>
          <p className="text-base text-muted-foreground leading-relaxed">{n.moTa}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Info icon={Wallet} label="Ngân sách" value={`${formatNganSach(n.nganSachMin, n.nganSachMax)} VNĐ`} />
            <Info icon={Calendar} label="Hạn chào giá" value={formatNgay(n.hanChaoGia)} />
            <Info icon={FileType} label="Định dạng" value={n.format.join(" / ")} />
            <Info icon={MapPin} label="Phạm vi" value={n.phamVi ?? "—"} />
            <Info icon={Clock} label="Ngày đăng" value={formatNgay(n.ngayDang)} />
            {quoted && n.ngayChaoGia && (
              <Info icon={Clock} label="Đã chào giá" value={formatNgay(n.ngayChaoGia)} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const Info = ({ icon: Icon, label, value }: { icon: any; label: string; value: string }) => (
  <div className="p-4 rounded-lg bg-muted/50 border border-border">
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Icon className="w-4 h-4" /> {label}
    </div>
    <p className="text-base font-semibold text-foreground mt-1">{value}</p>
  </div>
);

export default SellerRFQDetail;
