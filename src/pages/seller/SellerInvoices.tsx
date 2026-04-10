import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, Eye, Download, FileText, Printer } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type InvoiceStatus = "Đã xuất" | "Chờ xuất" | "Hủy";

interface Invoice {
  id: string;
  orderId: string;
  buyer: string;
  type: "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu";
  amount: string;
  tax: string;
  total: string;
  date: string;
  status: InvoiceStatus;
  serial: string;
}

const statusConfig: Record<InvoiceStatus, string> = {
  "Đã xuất": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]",
  "Chờ xuất": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Hủy": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
};

const invoices: Invoice[] = [
  { id: "HĐ-INV-001", orderId: "ĐH-2026-001", buyer: "CTCP Phân tích DL Việt", type: "Gói dữ liệu", amount: "45.000.000 ₫", tax: "3.600.000 ₫", total: "48.600.000 ₫", date: "05/04/2026", status: "Đã xuất", serial: "AA/26E-0001234" },
  { id: "HĐ-INV-002", orderId: "ĐH-2026-003", buyer: "Ngân hàng ACB", type: "Khai thác API", amount: "120.000.000 ₫", tax: "9.600.000 ₫", total: "129.600.000 ₫", date: "04/04/2026", status: "Đã xuất", serial: "AA/26E-0001235" },
  { id: "HĐ-INV-003", orderId: "ĐH-2026-005", buyer: "FPT Data Services", type: "Phân tích dữ liệu", amount: "65.000.000 ₫", tax: "5.200.000 ₫", total: "70.200.000 ₫", date: "03/04/2026", status: "Chờ xuất", serial: "" },
  { id: "HĐ-INV-004", orderId: "ĐG-2026-002", buyer: "Shopee Data Team", type: "Gói dữ liệu", amount: "28.000.000 ₫", tax: "2.240.000 ₫", total: "30.240.000 ₫", date: "01/04/2026", status: "Đã xuất", serial: "AA/26E-0001236" },
  { id: "HĐ-INV-005", orderId: "ĐH-2026-008", buyer: "Viettel Post", type: "Khai thác API", amount: "35.000.000 ₫", tax: "2.800.000 ₫", total: "37.800.000 ₫", date: "28/03/2026", status: "Hủy", serial: "" },
];

const SellerInvoices = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const filtered = invoices.filter(inv => {
    const matchSearch = !searchQuery || inv.buyer.toLowerCase().includes(searchQuery.toLowerCase()) || inv.id.toLowerCase().includes(searchQuery.toLowerCase()) || inv.orderId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = invoices.filter(i => i.status === "Đã xuất").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <FileText className="w-8 h-8" /> Quản lý hóa đơn
        </h1>
        <p className="text-base text-muted-foreground mt-2">Xuất và quản lý hóa đơn cho các giao dịch dịch vụ dữ liệu</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng hóa đơn</p><p className="text-2xl font-bold text-foreground mt-1">{invoices.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã xuất</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{totalRevenue}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Chờ xuất</p><p className="text-2xl font-bold text-[hsl(var(--warning))] mt-1">{invoices.filter(i => i.status === "Chờ xuất").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã hủy</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{invoices.filter(i => i.status === "Hủy").length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm hóa đơn..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="Đã xuất">Đã xuất</SelectItem>
            <SelectItem value="Chờ xuất">Chờ xuất</SelectItem>
            <SelectItem value="Hủy">Hủy</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Số HĐ</TableHead>
                <TableHead>Mã đơn hàng</TableHead>
                <TableHead>Bên mua</TableHead>
                <TableHead>Loại DV</TableHead>
                <TableHead>Thành tiền</TableHead>
                <TableHead>Ký hiệu</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(inv => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-sm">{inv.id}</TableCell>
                  <TableCell className="text-sm">{inv.orderId}</TableCell>
                  <TableCell className="font-medium text-foreground text-sm">{inv.buyer}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{inv.type}</Badge></TableCell>
                  <TableCell className="text-sm font-medium">{inv.total}</TableCell>
                  <TableCell className="text-xs text-muted-foreground font-mono">{inv.serial || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{inv.date}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[inv.status])}>{inv.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedInvoice(inv)}><Eye className="w-4 h-4" /></Button>
                      {inv.status === "Đã xuất" && <Button variant="ghost" size="sm" onClick={() => toast.success("Đang tải hóa đơn...")}><Download className="w-4 h-4" /></Button>}
                      {inv.status === "Chờ xuất" && <Button variant="ghost" size="sm" onClick={() => toast.success("Đã xuất hóa đơn")}><Printer className="w-4 h-4" /></Button>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedInvoice} onOpenChange={open => !open && setSelectedInvoice(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedInvoice && (
            <>
              <DialogHeader><DialogTitle>Chi tiết hóa đơn {selectedInvoice.id}</DialogTitle></DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Mã đơn hàng</p><p className="font-medium text-foreground">{selectedInvoice.orderId}</p></div>
                  <div><p className="text-muted-foreground">Bên mua</p><p className="font-medium text-foreground">{selectedInvoice.buyer}</p></div>
                  <div><p className="text-muted-foreground">Loại dịch vụ</p><p className="font-medium text-foreground">{selectedInvoice.type}</p></div>
                  <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedInvoice.status])}>{selectedInvoice.status}</Badge></div>
                </div>
                <div className="p-3 rounded-lg bg-muted space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Giá trước thuế</span><span className="font-medium text-foreground">{selectedInvoice.amount}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Thuế VAT (8%)</span><span className="font-medium text-foreground">{selectedInvoice.tax}</span></div>
                  <div className="flex justify-between border-t pt-1 mt-1"><span className="font-semibold text-foreground">Tổng cộng</span><span className="font-bold text-foreground">{selectedInvoice.total}</span></div>
                </div>
                {selectedInvoice.serial && <div><p className="text-muted-foreground">Ký hiệu HĐ</p><p className="font-mono font-medium text-foreground">{selectedInvoice.serial}</p></div>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerInvoices;
