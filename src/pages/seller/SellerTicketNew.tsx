import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const SellerTicketNew = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/seller/tickets")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Tạo ticket mới</h1>
          <p className="text-base text-muted-foreground mt-1">
            Khởi tạo yêu cầu hỗ trợ mới gửi tới đối tác hoặc nội bộ
          </p>
        </div>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm">Loại ticket *</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Chọn loại ticket" /></SelectTrigger>
                <SelectContent>
                  {["Sandbox","Yêu cầu khai thác","Đơn hàng","Hợp đồng","Báo giá","Gia hạn","Hỗ trợ kỹ thuật","Khiếu nại / Chất lượng"].map(v => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm">Mức ưu tiên *</Label>
              <Select defaultValue="Trung bình">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Thấp","Trung bình","Cao","Khẩn cấp"].map(v => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-sm">Tiêu đề *</Label>
            <Input placeholder="VD: API doanh nghiệp bị timeout khi query lớn" />
          </div>
          <div>
            <Label className="text-sm">Mô tả chi tiết *</Label>
            <Textarea rows={6} placeholder="Mô tả vấn đề, bước tái hiện, log lỗi (nếu có)..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => navigate("/seller/tickets")}>Huỷ</Button>
            <Button
              className="bg-success text-success-foreground hover:bg-success/90"
              onClick={() => {
                toast.success("Đã tạo ticket mới");
                navigate("/seller/tickets");
              }}
            >
              Tạo ticket
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerTicketNew;
