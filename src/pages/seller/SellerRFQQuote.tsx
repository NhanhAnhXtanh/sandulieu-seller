import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getNhuCauById, formatNganSach } from "@/data/nhuCauMua";

const SellerRFQQuote = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);

  const [gia, setGia] = useState("");
  const [hieuLuc, setHieuLuc] = useState("14");
  const [sanPham, setSanPham] = useState("");
  const [moTa, setMoTa] = useState("");

  const handleSubmit = () => {
    if (!gia || !sanPham) {
      toast({ title: "Thiếu thông tin", description: "Vui lòng nhập giá chào và chọn sản phẩm.", variant: "destructive" });
      return;
    }
    toast({ title: "Đã gửi chào giá", description: `Báo giá cho ${n?.id} đã được gửi tới Bên mua.` });
    navigate(`/seller/rfq/${id}/lich-su`);
  };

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

  return (
    <div className="space-y-6 max-w-3xl">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href="/seller/rfq">Nhu cầu mua</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink href={`/seller/rfq/${id}`}>{id}</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Gửi chào giá</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Gửi chào giá</h1>
        <Button variant="ghost" onClick={() => navigate(`/seller/rfq/${id}`)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại chi tiết
        </Button>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div>
            <Label className="text-base">Nhu cầu</Label>
            <p className="text-base text-muted-foreground mt-1">{n.ten}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Ngân sách Bên mua: <span className="font-medium text-foreground">{formatNganSach(n.nganSachMin, n.nganSachMax)} VNĐ</span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-base">Giá chào (triệu VNĐ) *</Label>
              <Input value={gia} onChange={e => setGia(e.target.value)} placeholder="VD: 220" className="mt-1 h-11 text-base" />
            </div>
            <div>
              <Label className="text-base">Hiệu lực báo giá</Label>
              <Select value={hieuLuc} onValueChange={setHieuLuc}>
                <SelectTrigger className="mt-1 h-11 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 ngày</SelectItem>
                  <SelectItem value="14">14 ngày</SelectItem>
                  <SelectItem value="30">30 ngày</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-base">Sản phẩm đề xuất *</Label>
            <Select value={sanPham} onValueChange={setSanPham}>
              <SelectTrigger className="mt-1 h-11 text-base"><SelectValue placeholder="Chọn sản phẩm" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sp1">SP-TC-001 · Dataset Tín dụng SME</SelectItem>
                <SelectItem value="sp2">SP-BDS-002 · Dữ liệu BĐS TP.HCM</SelectItem>
                <SelectItem value="sp3">SP-TMDT-003 · Dataset Thương mại Điện tử</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-base">Mô tả chào giá</Label>
            <Textarea
              value={moTa}
              onChange={e => setMoTa(e.target.value)}
              rows={5}
              placeholder="Chi tiết về dataset, SLA, điều khoản..."
              className="mt-1 text-base"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => navigate(`/seller/rfq/${id}`)}>Hủy</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSubmit}>
              <Send className="w-4 h-4 mr-2" /> Gửi chào giá
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerRFQQuote;
