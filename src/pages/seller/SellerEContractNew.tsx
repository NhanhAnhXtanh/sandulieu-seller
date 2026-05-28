import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, FileSignature } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  approvedOrders,
  createContractForOrder,
  getContractIdForOrder,
} from "@/data/contractDrafts";

/**
 * Điểm trung chuyển "Lập hợp đồng" — dùng chung cho cả 2 entry:
 *  - Từ màn Đơn hàng: ?orderId=...
 *  - Từ picker trong module Hợp đồng: ?orderId=...
 * Cùng đổ về 1 màn soạn hợp đồng (chi tiết hợp đồng vừa tạo, trạng thái "Nháp").
 *
 * Hành vi:
 *  - Nếu đơn đã có hợp đồng (guard 1-1) → redirect sang HĐ đã có, hiển thị toast.
 *  - Nếu chưa → LAZY-CREATE bản ghi HĐ mới đã prefill (bên mua, bên bán,
 *    sản phẩm, giá trị) gắn orderId, rồi redirect sang màn soạn.
 */
const SellerEContractNew = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("orderId") ?? "";
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    if (!orderId) {
      toast({
        title: "Thiếu thông tin đơn hàng",
        description: "Vui lòng chọn đơn hàng từ danh sách hợp đồng.",
        variant: "destructive",
      });
      navigate("/seller/e-contracts", { replace: true });
      return;
    }

    const order = approvedOrders.find(o => o.id === orderId);
    if (!order) {
      toast({
        title: "Không tìm thấy đơn hàng phù hợp",
        description: `Đơn ${orderId} không thuộc danh sách đơn đã duyệt.`,
        variant: "destructive",
      });
      navigate("/seller/e-contracts", { replace: true });
      return;
    }

    const existing = getContractIdForOrder(orderId);
    if (existing) {
      toast({
        title: "Đơn hàng đã có hợp đồng",
        description: `Mỗi đơn hàng chỉ có tối đa 1 hợp đồng gốc. Mở hợp đồng ${existing}.`,
      });
      navigate(`/seller/e-contracts/${existing}`, { replace: true });
      return;
    }

    const contractId = createContractForOrder(orderId);
    toast({
      title: "Đã lập hợp đồng (Nháp)",
      description: `Hợp đồng ${contractId} đã được tạo từ đơn ${orderId}, prefill bên mua, bên bán, sản phẩm và giá trị.`,
    });
    navigate(`/seller/e-contracts/${contractId}?from=order&orderId=${orderId}`, {
      replace: true,
    });
  }, [orderId, navigate]);

  return (
    <div className="flex items-center justify-center py-20">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center space-y-3">
          <div className="inline-flex w-12 h-12 rounded-full bg-primary/10 items-center justify-center">
            <FileSignature className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-lg font-semibold flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Đang khởi tạo hợp đồng...
          </h2>
          <p className="text-base text-muted-foreground">
            Hệ thống đang tạo bản ghi hợp đồng nháp và prefill thông tin từ đơn hàng {orderId}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerEContractNew;
