import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { FileSignature, Search, Eye, AlertTriangle, ShieldCheck, Plus, ArrowRight, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { eContracts, computeLifecycle, formatVND, type ContractStatus } from "@/data/eContracts";
import { getOrdersWithoutContract } from "@/data/contractDrafts";

const statusBadge: Record<ContractStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Đang thương thảo": "bg-info text-info-foreground",
  "Chờ ký": "bg-info text-info-foreground",
  "Chờ thanh toán": "bg-warning text-warning-foreground",
  "Chờ bàn giao": "bg-warning text-warning-foreground",
  "Có hiệu lực": "bg-success text-success-foreground",
  "Hết hiệu lực": "bg-muted text-muted-foreground",
};

const SellerEContracts = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const eligibleOrders = useMemo(() => getOrdersWithoutContract(), [pickerOpen]);
  const filteredEligible = eligibleOrders.filter(o => {
    if (!pickerSearch) return true;
    const q = pickerSearch.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.buyer.toLowerCase().includes(q) ||
      o.product.toLowerCase().includes(q)
    );
  });

  const handleConfirmPick = () => {
    if (!selectedOrderId) return;
    setPickerOpen(false);
    navigate(`/seller/e-contracts/new?orderId=${selectedOrderId}`);
  };

  const rows = useMemo(
    () => eContracts.map(c => {
      const live = computeLifecycle(c);
      return { ...c, status: live.status, subStatus: live.subStatus };
    }),
    []
  );
  const filtered = rows.filter(c => {
    if (status !== "all" && c.status !== status) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!c.id.toLowerCase().includes(q) && !c.buyer.name.toLowerCase().includes(q) && !c.product.name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const total = rows.length;
  const countByStatus = (s: ContractStatus) => rows.filter(c => c.status === s).length;
  const expiringSoon = rows.filter(c => c.subStatus === "Sắp hết hiệu lực").length;
  const terminated = rows.filter(c => c.subStatus === "Đã chấm dứt" || c.subStatus === "Đã thanh lý").length;

  const statusCards: { label: string; value: number; color: string }[] = [
    { label: "Tổng hợp đồng", value: total, color: "text-info" },
    { label: "Nháp", value: countByStatus("Nháp"), color: "text-muted-foreground" },
    { label: "Đang thương thảo", value: countByStatus("Đang thương thảo"), color: "text-info" },
    { label: "Chờ ký", value: countByStatus("Chờ ký"), color: "text-info" },
    { label: "Chờ thanh toán", value: countByStatus("Chờ thanh toán"), color: "text-warning" },
    { label: "Chờ bàn giao", value: countByStatus("Chờ bàn giao"), color: "text-warning" },
    { label: "Có hiệu lực", value: countByStatus("Có hiệu lực"), color: "text-success" },
    { label: "Hết hiệu lực", value: countByStatus("Hết hiệu lực"), color: "text-muted-foreground" },
    { label: "Sắp hết hiệu lực", value: expiringSoon, color: "text-warning" },
    { label: "Đã chấm dứt / thanh lý", value: terminated, color: "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileSignature className="w-7 h-7 text-info" /> Hợp đồng điện tử
          </h1>
          <p className="text-base text-muted-foreground mt-1">
            Quản lý hồ sơ hợp đồng gắn với đơn hàng. Việc lập, thương thảo và ký kết do hai bên thực hiện ngoài hệ thống; sàn lưu trữ hồ sơ và theo dõi trạng thái phục vụ thanh toán, bàn giao và ghi nhận doanh thu.
          </p>
        </div>
        <Button onClick={() => { setSelectedOrderId(null); setPickerSearch(""); setPickerOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />Lập hợp đồng
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {statusCards.map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className={cn("text-3xl font-bold mt-1", s.color)}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {expiringSoon > 0 && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <p className="text-sm">Có <strong>{expiringSoon}</strong> hợp đồng sắp hết hiệu lực trong vòng 30 ngày tới.</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2">
            <Label className="text-xs invisible">Tìm</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Tìm theo mã, bên mua, sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Trạng thái</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {Object.keys(statusBadge).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã hợp đồng</TableHead>
                <TableHead>Bên mua</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Hiệu lực</TableHead>
                <TableHead>Giá trị</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono font-semibold text-info">{c.id}</TableCell>
                  <TableCell>{c.buyer.name}</TableCell>
                  <TableCell>{c.product.name} <Badge variant="outline" className="ml-1">{c.product.format}</Badge></TableCell>
                  <TableCell className="text-sm">
                    {c.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${c.effectiveFrom} → ${c.effectiveTo}`}
                  </TableCell>
                  <TableCell className="font-medium">{formatVND(c.pricing.total)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge className={statusBadge[c.status]}>{c.status}</Badge>
                      {c.subStatus && <span className="text-xs text-muted-foreground">{c.subStatus}</span>}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/seller/e-contracts/${c.id}`}><Eye className="w-4 h-4" /></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Không có hợp đồng</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-info" /> Hợp đồng ký ngoài hệ thống</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Hai bên ký kết hợp đồng theo quy trình nội bộ (ký cứng hoặc ký số ngoài hệ thống). Sàn dữ liệu chỉ lưu trữ hồ sơ hợp đồng,
          liên kết với đơn hàng và theo dõi trạng thái để vận hành thanh toán, bàn giao dữ liệu và ghi nhận doanh thu.
        </CardContent>
      </Card>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="w-5 h-5 text-primary" />
              Chọn đơn hàng để lập hợp đồng
            </DialogTitle>
            <DialogDescription>
              Chỉ hiển thị đơn hàng đã được Bên bán duyệt và <strong>chưa có hợp đồng</strong>.
              Mỗi đơn hàng chỉ được gắn tối đa 1 hợp đồng gốc (ràng buộc 1–1).
            </DialogDescription>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Tìm theo mã đơn, bên mua, sản phẩm..."
              value={pickerSearch}
              onChange={e => setPickerSearch(e.target.value)}
            />
          </div>

          <div className="max-h-[420px] overflow-y-auto border rounded-lg">
            {filteredEligible.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground space-y-2">
                <Inbox className="w-8 h-8 mx-auto opacity-60" />
                <p className="text-base">Không có đơn hàng nào đủ điều kiện lập hợp đồng.</p>
                <p className="text-sm">Đơn cần được duyệt và chưa gắn hợp đồng nào.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Mã đơn hàng</TableHead>
                    <TableHead>Bên mua</TableHead>
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>Ngày duyệt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEligible.map(o => (
                    <TableRow
                      key={o.id}
                      className={cn(
                        "cursor-pointer",
                        selectedOrderId === o.id && "bg-primary/5"
                      )}
                      onClick={() => setSelectedOrderId(o.id)}
                    >
                      <TableCell>
                        <input
                          type="radio"
                          checked={selectedOrderId === o.id}
                          onChange={() => setSelectedOrderId(o.id)}
                          className="w-4 h-4 accent-primary"
                        />
                      </TableCell>
                      <TableCell className="font-mono font-semibold text-info">{o.id}</TableCell>
                      <TableCell>{o.buyer}</TableCell>
                      <TableCell>
                        <div>{o.product}</div>
                        <div className="text-xs text-muted-foreground">{o.productCode}</div>
                      </TableCell>
                      <TableCell className="font-medium">{formatVND(o.value)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{o.approvedAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPickerOpen(false)}>Hủy</Button>
            <Button onClick={handleConfirmPick} disabled={!selectedOrderId}>
              Lập hợp đồng từ đơn đã chọn
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerEContracts;
