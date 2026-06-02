import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Upload, Download, DollarSign, Receipt, FileText, Search, Filter,
  Eye, CreditCard, QrCode, X, Wallet, ArrowDownToLine, ArrowUpFromLine
} from "lucide-react";

const incomeList = [
  { id: "TT-2026-04-001", type: "Đơn hàng", ref: "ORD-12847", date: "05/04/2026 14:30", amount: "+48.000.000 ₫", status: "Hoàn tất", note: "Dataset Tín dụng Ngân hàng (sau thuế, phí)" },
  { id: "TT-2026-04-002", type: "Đơn hàng", ref: "ORD-12824+2", date: "02/04/2026 10:15", amount: "+120.000.000 ₫", status: "Hoàn tất", note: "Combo Tài chính Q1 (sau thuế, phí)" },
  { id: "TT-2026-04-003", type: "Nạp tiền", ref: "NAP-00412", date: "01/04/2026 09:00", amount: "+50.000.000 ₫", status: "Hoàn tất", note: "Nạp ví qua chuyển khoản" },
  { id: "TT-2026-03-004", type: "Đơn hàng", ref: "ORD-12812+5", date: "28/03/2026 16:45", amount: "+185.000.000 ₫", status: "Hoàn tất", note: "Dữ liệu BĐS TP.HCM (sau thuế, phí)" },
  { id: "TT-2026-03-005", type: "Đơn hàng", ref: "ORD-12798+3", date: "25/03/2026 11:20", amount: "+82.000.000 ₫", status: "Hoàn tất", note: "Dataset Y tế Ẩn danh (sau thuế, phí)" },
];

const expenseList = [
  { id: "RT-2026-04-001", bank: "Vietcombank", accountNo: "••••3847", accountName: "CTCP Dữ liệu Tài chính Việt", date: "05/04/2026 15:00", dateCreated: "05/04/2026 14:50", amount: "-48.000.000 ₫", status: "Hoàn tất" },
  { id: "RT-2026-04-002", bank: "Vietcombank", accountNo: "••••3847", accountName: "CTCP Dữ liệu Tài chính Việt", date: "02/04/2026 11:00", dateCreated: "02/04/2026 10:45", amount: "-120.000.000 ₫", status: "Hoàn tất" },
  { id: "RT-2026-04-003", bank: "Techcombank", accountNo: "••••9821", accountName: "CTCP Dữ liệu Tài chính Việt", date: "01/04/2026 10:30", dateCreated: "01/04/2026 10:00", amount: "-185.000.000 ₫", status: "Hoàn tất" },
  { id: "RT-2026-03-004", bank: "Vietcombank", accountNo: "••••3847", accountName: "CTCP Dữ liệu Tài chính Việt", date: "28/03/2026 17:30", dateCreated: "28/03/2026 17:00", amount: "-82.000.000 ₫", status: "Đang xử lý" },
  { id: "RT-2026-03-005", bank: "Vietcombank", accountNo: "••••3847", accountName: "CTCP Dữ liệu Tài chính Việt", date: "25/03/2026 12:00", dateCreated: "25/03/2026 11:30", amount: "-245.000.000 ₫", status: "Hoàn tất" },
];

const SellerWallet = () => {
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [depositMethod, setDepositMethod] = useState("");
  const [selectedExpense, setSelectedExpense] = useState<typeof expenseList[0] | null>(null);
  const incomePg = usePagination(incomeList);
  const expensePg = usePagination(expenseList);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ví & Thanh toán</h1>
          <p className="text-base text-muted-foreground mt-2">
            Quản lý số dư, nạp tiền, rút tiền và lịch sử thanh toán
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="text-base h-10">
            <FileText className="w-4 h-4 mr-2" /> Xuất sao kê
          </Button>
          <Button variant="outline" className="text-base h-10" onClick={() => setShowWithdraw(true)}>
            <Upload className="w-4 h-4 mr-2" /> Rút tiền
          </Button>
          <Button className="text-base h-10" onClick={() => setShowDeposit(true)}>
            <Download className="w-4 h-4 mr-2" /> Nạp tiền
          </Button>
        </div>
      </div>

      {/* Hero balance banner */}
      <div className="rounded-xl bg-navy-gradient text-primary-foreground p-8">
        <div className="grid grid-cols-3 gap-8">
          <div>
            <p className="text-sm opacity-70">Số dư khả dụng</p>
            <p className="text-4xl font-bold mt-1">284.500.000 ₫</p>
            <p className="text-sm opacity-60 mt-1">Có thể rút ngay</p>
          </div>
          <div>
            <p className="text-sm opacity-70">Đang chờ về ví</p>
            <p className="text-4xl font-bold mt-1">148.200.000 ₫</p>
            <p className="text-sm opacity-60 mt-1">T+3 sau bàn giao</p>
          </div>
          <div>
            <p className="text-sm opacity-70">Tổng thu 2026</p>
            <p className="text-4xl font-bold mt-1">9.842.000.000 ₫</p>
            <p className="text-sm text-emerald-300 mt-1">↑ 28,4% YoY</p>
          </div>
        </div>
      </div>

      {/* Secondary stats - removed Lãi tiền gửi */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Đã rút tháng này", value: "680.000.000 ₫", icon: Upload },
          { label: "Phí nền tảng SDL", value: "49.210.000 ₫", icon: Receipt },
          { label: "Thuế VAT giữ lại", value: "787.360.000 ₫", icon: DollarSign },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <s.icon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Payment History with Thu/Chi tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Lịch sử thanh toán</CardTitle>
          <CardDescription className="text-base">
            Theo dõi các giao dịch thu chi qua ví
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="income" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="income" className="gap-2">
                <ArrowDownToLine className="w-4 h-4" /> Thu
              </TabsTrigger>
              <TabsTrigger value="expense" className="gap-2">
                <ArrowUpFromLine className="w-4 h-4" /> Chi
              </TabsTrigger>
            </TabsList>

            <TabsContent value="income" className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm theo mã thanh toán, mã tham chiếu..." className="pl-9 h-10 text-base" />
                </div>
                <Select>
                  <SelectTrigger className="w-[160px] h-10"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="done">Hoàn tất</SelectItem>
                    <SelectItem value="pending">Đang xử lý</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="date" className="w-[160px] h-10" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã thanh toán</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead>Tham chiếu</TableHead>
                    <TableHead>Ngày</TableHead>
                    <TableHead>Số tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ghi chú</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomePg.paged.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm">{item.id}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{item.type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{item.ref}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{item.date}</TableCell>
                      <TableCell className="font-bold text-[hsl(var(--success))]">{item.amount}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs border-[hsl(var(--success))] text-[hsl(var(--success))]">{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{item.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination page={incomePg.page} pageSize={incomePg.pageSize} total={incomeList.length} totalPages={incomePg.totalPages} onPageChange={incomePg.setPage} onPageSizeChange={incomePg.setPageSize} />
            </TabsContent>

            <TabsContent value="expense" className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm theo mã rút tiền..." className="pl-9 h-10 text-base" />
                </div>
                <Select>
                  <SelectTrigger className="w-[160px] h-10"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="done">Hoàn tất</SelectItem>
                    <SelectItem value="pending">Đang xử lý</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="date" className="w-[160px] h-10" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã rút tiền</TableHead>
                    <TableHead>Ngân hàng</TableHead>
                    <TableHead>STK</TableHead>
                    <TableHead>Ngày</TableHead>
                    <TableHead>Số tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expensePg.paged.map(item => (
                    <TableRow key={item.id} className="cursor-pointer" onClick={() => setSelectedExpense(item)}>
                      <TableCell className="font-mono text-sm">{item.id}</TableCell>
                      <TableCell className="text-sm">{item.bank}</TableCell>
                      <TableCell className="text-sm">{item.accountNo}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{item.date}</TableCell>
                      <TableCell className="font-bold text-[hsl(var(--destructive))]">{item.amount}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs ${item.status === "Hoàn tất" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--warning))] text-[hsl(var(--warning))]"}`}>
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 px-2">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination page={expensePg.page} pageSize={expensePg.pageSize} total={expenseList.length} totalPages={expensePg.totalPages} onPageChange={expensePg.setPage} onPageSizeChange={expensePg.setPageSize} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Deposit Dialog */}
      <Dialog open={showDeposit} onOpenChange={setShowDeposit}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Nạp tiền vào ví</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Số tiền cần nạp (VNĐ)</Label>
              <Input placeholder="Nhập số tiền" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Hình thức nạp</Label>
              <Select value={depositMethod} onValueChange={setDepositMethod}>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn hình thức" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Chuyển khoản ngân hàng</SelectItem>
                  <SelectItem value="credit_card">Thẻ tín dụng / ghi nợ</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {depositMethod === "credit_card" && (
              <div className="space-y-3 p-4 rounded-lg border bg-muted/50">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                  <CreditCard className="w-4 h-4" /> Thông tin thẻ
                </div>
                <div>
                  <Label className="text-sm">Số thẻ</Label>
                  <Input placeholder="XXXX XXXX XXXX XXXX" className="mt-1 h-10" />
                </div>
                <div>
                  <Label className="text-sm">Tên chủ thẻ</Label>
                  <Input placeholder="NGUYEN VAN A" className="mt-1 h-10" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm">Ngày hết hạn</Label>
                    <Input placeholder="MM/YY" className="mt-1 h-10" />
                  </div>
                  <div>
                    <Label className="text-sm">CVV</Label>
                    <Input placeholder="•••" className="mt-1 h-10" type="password" />
                  </div>
                </div>
              </div>
            )}

            {depositMethod === "bank_transfer" && (
              <div className="space-y-3 p-4 rounded-lg border bg-muted/50">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                  <QrCode className="w-4 h-4" /> Quét mã QR để chuyển khoản
                </div>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-48 h-48 bg-background border-2 border-dashed rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <QrCode className="w-16 h-16 text-muted-foreground mx-auto" />
                      <p className="text-xs text-muted-foreground mt-2">QR Code thanh toán</p>
                    </div>
                  </div>
                  <div className="text-center text-sm text-muted-foreground space-y-1">
                    <p>Ngân hàng: <strong className="text-foreground">Vietcombank</strong></p>
                    <p>STK: <strong className="text-foreground">0316789012</strong></p>
                    <p>Chủ TK: <strong className="text-foreground">CTCP Sàn Dữ liệu Quốc gia</strong></p>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="w-4 h-4" /> Tải mã QR
                  </Button>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDeposit(false); setDepositMethod(""); }}>Hủy</Button>
            <Button onClick={() => { setShowDeposit(false); setDepositMethod(""); }}>
              <Download className="w-4 h-4 mr-2" /> Xác nhận nạp tiền
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Rút tiền từ ví</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Số tiền cần rút (VNĐ)</Label>
              <Input placeholder="Nhập số tiền" className="mt-1 h-10 text-base" />
              <p className="text-xs text-muted-foreground mt-1">Số dư khả dụng: 284.500.000 ₫</p>
            </div>
            <div>
              <Label className="text-base">Ngân hàng nhận</Label>
              <Select>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn ngân hàng" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vcb">Vietcombank</SelectItem>
                  <SelectItem value="tcb">Techcombank</SelectItem>
                  <SelectItem value="acb">ACB</SelectItem>
                  <SelectItem value="bidv">BIDV</SelectItem>
                  <SelectItem value="vtin">Vietinbank</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base">Số tài khoản nhận</Label>
              <Input placeholder="Nhập số tài khoản" className="mt-1 h-10 text-base" />
            </div>
            <div>
              <Label className="text-base">Tên chủ tài khoản</Label>
              <Input placeholder="Nhập tên chủ tài khoản" className="mt-1 h-10 text-base" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWithdraw(false)}>Hủy</Button>
            <Button onClick={() => setShowWithdraw(false)}>
              <Upload className="w-4 h-4 mr-2" /> Xác nhận rút tiền
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Expense Detail Dialog */}
      <Dialog open={!!selectedExpense} onOpenChange={() => setSelectedExpense(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chi tiết rút tiền</DialogTitle>
          </DialogHeader>
          {selectedExpense && (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mã giao dịch</span>
                  <span className="font-mono font-medium text-foreground">{selectedExpense.id}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ngày tạo yêu cầu</span>
                  <span className="text-foreground">{selectedExpense.dateCreated}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ngày xử lý</span>
                  <span className="text-foreground">{selectedExpense.date}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Số tài khoản</span>
                  <span className="text-foreground">{selectedExpense.accountNo}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Chủ tài khoản</span>
                  <span className="text-foreground">{selectedExpense.accountName}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ngân hàng</span>
                  <span className="text-foreground">{selectedExpense.bank}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Số tiền</span>
                  <span className="font-bold text-[hsl(var(--destructive))]">{selectedExpense.amount}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Trạng thái</span>
                  <Badge variant="outline" className={`text-xs ${selectedExpense.status === "Hoàn tất" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--warning))] text-[hsl(var(--warning))]"}`}>
                    {selectedExpense.status}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerWallet;
