import { useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  ArrowLeft, Download, FileCode, Printer, Send, MailCheck, MailX,
  FileText, Building2, User, CalendarDays, Hash, Wallet, Receipt
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { invoices, statusConfig, sellerInfo } from "@/data/invoices";

const SellerInvoiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const invoice = useMemo(() => invoices.find(i => i.id === id), [id]);

  if (!invoice) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <Card><CardContent className="p-12 text-center text-muted-foreground">
          Không tìm thấy hóa đơn <span className="font-mono">{id}</span>
        </CardContent></Card>
      </div>
    );
  }

  const isIssued = invoice.status === "Đã xuất" || invoice.status === "Điều chỉnh";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/seller/invoices")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                <Receipt className="w-8 h-8" /> {invoice.id}
              </h1>
              <Badge className={cn("text-sm", statusConfig[invoice.status])}>{invoice.status}</Badge>
              {isIssued && (
                invoice.sent ? (
                  <Badge variant="outline" className="text-sm gap-1 border-[hsl(var(--success))]/30 text-[hsl(var(--success))]">
                    <MailCheck className="w-3.5 h-3.5" /> Đã gửi khách hàng
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-sm gap-1 border-[hsl(var(--warning))]/30 text-[hsl(var(--warning))]">
                    <MailX className="w-3.5 h-3.5" /> Chưa gửi
                  </Badge>
                )
              )}
            </div>
            <p className="text-base text-muted-foreground mt-2">
              Đơn hàng liên kết: <Link to="/seller/orders" className="text-primary hover:underline font-mono">{invoice.orderId}</Link>
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isIssued && (
            <>
              <Button variant="outline" className="gap-2" onClick={() => toast.success("Đang tải PDF...")}>
                <Download className="w-4 h-4" /> Tải PDF
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => toast.success("Đang tải XML...")}>
                <FileCode className="w-4 h-4" /> Tải XML
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => window.print()}>
                <Printer className="w-4 h-4" /> In hóa đơn
              </Button>
              {!invoice.sent && (
                <Button className="gap-2" onClick={() => toast.success("Đã gửi hóa đơn cho khách hàng")}>
                  <Send className="w-4 h-4" /> Gửi cho khách hàng
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Meta info row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Hash className="w-4 h-4" /> Ký hiệu HĐ</div>
          <p className="font-mono font-semibold text-foreground mt-1">{invoice.serial || "—"}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="w-4 h-4" /> Ngày xuất</div>
          <p className="font-semibold text-foreground mt-1">{isIssued ? invoice.date : "—"}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><FileText className="w-4 h-4" /> Loại hóa đơn</div>
          <p className="font-semibold text-foreground mt-1">{invoice.type}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Wallet className="w-4 h-4" /> Tổng thanh toán</div>
          <p className="text-lg font-bold text-primary mt-1">{invoice.total}</p>
        </CardContent></Card>
      </div>

      {/* Invoice body */}
      <Card>
        <CardContent className="p-8 space-y-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground tracking-wide">HÓA ĐƠN GIÁ TRỊ GIA TĂNG</p>
            <p className="text-sm text-muted-foreground mt-1">(VAT INVOICE)</p>
            <div className="mt-3 inline-flex flex-col items-center gap-1">
              <p className="text-sm">Ký hiệu: <span className="font-mono font-semibold">{invoice.serial || "—"}</span></p>
              <p className="text-sm">Ngày {isIssued ? invoice.date : "—"}</p>
              {invoice.cqtCode && <p className="text-xs text-muted-foreground">Mã CQT: <span className="font-mono">{invoice.cqtCode}</span></p>}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase">
                <Building2 className="w-4 h-4" /> Bên bán (Đơn vị bán hàng)
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="font-semibold text-foreground text-base">{sellerInfo.name}</p>
                <p><span className="text-muted-foreground">Mã số thuế: </span><span className="font-mono font-medium">{sellerInfo.taxCode}</span></p>
                <p><span className="text-muted-foreground">Địa chỉ: </span>{sellerInfo.address}</p>
                <p><span className="text-muted-foreground">Điện thoại: </span>{sellerInfo.phone}</p>
                <p><span className="text-muted-foreground">Email: </span>{sellerInfo.email}</p>
                <p><span className="text-muted-foreground">Tài khoản: </span>{sellerInfo.bank}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase">
                <User className="w-4 h-4" /> Bên mua (Khách hàng)
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="font-semibold text-foreground text-base">{invoice.buyer}</p>
                {invoice.buyerRep && <p><span className="text-muted-foreground">Người đại diện: </span>{invoice.buyerRep}</p>}
                <p><span className="text-muted-foreground">Mã số thuế: </span><span className="font-mono font-medium">{invoice.buyerTaxCode}</span></p>
                <p><span className="text-muted-foreground">Địa chỉ: </span>{invoice.buyerAddress}</p>
                {invoice.buyerEmail && <p><span className="text-muted-foreground">Email: </span>{invoice.buyerEmail}</p>}
                {invoice.paymentMethod && <p><span className="text-muted-foreground">HT thanh toán: </span>{invoice.paymentMethod}</p>}
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm font-semibold text-foreground mb-2">Chi tiết hàng hóa / dịch vụ</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">STT</TableHead>
                  <TableHead>Tên hàng hóa, dịch vụ</TableHead>
                  <TableHead className="w-20">ĐVT</TableHead>
                  <TableHead className="w-20 text-right">Số lượng</TableHead>
                  <TableHead className="w-36 text-right">Đơn giá</TableHead>
                  <TableHead className="w-36 text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((it, i) => (
                  <TableRow key={i}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-medium text-foreground">{it.name}</TableCell>
                    <TableCell>{it.unit}</TableCell>
                    <TableCell className="text-right">{it.qty}</TableCell>
                    <TableCell className="text-right">{it.price}</TableCell>
                    <TableCell className="text-right font-medium">{it.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <div className="w-full md:w-96 space-y-2 p-4 rounded-lg bg-muted">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cộng tiền hàng</span>
                <span className="font-medium text-foreground">{invoice.amount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Thuế suất VAT</span>
                <span className="font-medium text-foreground">{invoice.taxRate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tiền thuế GTGT</span>
                <span className="font-medium text-foreground">{invoice.tax}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-semibold text-foreground">Tổng thanh toán</span>
                <span className="text-lg font-bold text-primary">{invoice.total}</span>
              </div>
              {invoice.totalInWords && (
                <p className="text-xs italic text-muted-foreground pt-1">
                  Bằng chữ: {invoice.totalInWords}
                </p>
              )}
            </div>
          </div>

          {invoice.note && (
            <div className="p-3 rounded-lg border bg-[hsl(var(--info))]/5 border-[hsl(var(--info))]/20">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Ghi chú</p>
              <p className="text-sm text-foreground">{invoice.note}</p>
            </div>
          )}

          {isIssued && (invoice.issuedBy || invoice.sentAt) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-sm">
              {invoice.issuedBy && (
                <div><p className="text-muted-foreground">Người lập</p><p className="font-medium text-foreground">{invoice.issuedBy}</p></div>
              )}
              {invoice.sentAt && (
                <div><p className="text-muted-foreground">Thời điểm gửi</p><p className="font-medium text-foreground">{invoice.sentAt}</p></div>
              )}
              <div><p className="text-muted-foreground">Hình thức</p><p className="font-medium text-foreground">Hóa đơn điện tử có mã CQT</p></div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerInvoiceDetail;
