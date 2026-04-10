import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, Eye, Plus, DollarSign, Send, Clock, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ValuationStatus = "Nháp" | "Chờ duyệt" | "Đang thẩm định" | "Hoàn thành" | "Từ chối";

interface ValuationRequest {
  id: string;
  datasetName: string;
  datasetCode: string;
  type: "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu";
  status: ValuationStatus;
  proposedPrice: string;
  valuatedPrice?: string;
  submittedDate: string;
  resultDate?: string;
  assessor?: string;
  notes?: string;
}

const statusConfig: Record<ValuationStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Chờ duyệt": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Đang thẩm định": "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]",
  "Hoàn thành": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]",
  "Từ chối": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
};

const initialRequests: ValuationRequest[] = [
  { id: "TĐ-001", datasetName: "Báo cáo tín dụng DN toàn diện", datasetCode: "DV-TCKT-001", type: "Gói dữ liệu", status: "Hoàn thành", proposedPrice: "50.000.000 ₫/năm", valuatedPrice: "45.000.000 ₫/năm", submittedDate: "15/01/2026", resultDate: "28/01/2026", assessor: "Hội đồng thẩm định SDL", notes: "Giá phù hợp với thị trường, giảm 10% so với đề xuất do có sản phẩm tương tự." },
  { id: "TĐ-002", datasetName: "API Chỉ số CK Realtime", datasetCode: "SP-TC-002", type: "Khai thác API", status: "Đang thẩm định", proposedPrice: "120.000.000 ₫/năm", submittedDate: "01/04/2026", assessor: "Hội đồng thẩm định SDL" },
  { id: "TĐ-003", datasetName: "Gói phân tích BĐS TP.HCM", datasetCode: "SP-BDS-001", type: "Phân tích dữ liệu", status: "Chờ duyệt", proposedPrice: "80.000.000 ₫/năm", submittedDate: "05/04/2026" },
  { id: "TĐ-004", datasetName: "Dữ liệu IoT Nông nghiệp", datasetCode: "SP-IOT-001", type: "Gói dữ liệu", status: "Nháp", proposedPrice: "35.000.000 ₫/năm", submittedDate: "08/04/2026" },
];

const SellerValuation = () => {
  const [requests] = useState<ValuationRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<ValuationRequest | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const filtered = requests.filter(r => {
    const matchSearch = !searchQuery || r.datasetName.toLowerCase().includes(searchQuery.toLowerCase()) || r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <DollarSign className="w-8 h-8" /> Thẩm định giá dữ liệu
          </h1>
          <p className="text-base text-muted-foreground mt-2">Đăng ký thẩm định giá cho sản phẩm dữ liệu theo các hình thức bán</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Tạo yêu cầu thẩm định</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng yêu cầu</p><p className="text-2xl font-bold text-foreground mt-1">{requests.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Hoàn thành</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{requests.filter(r => r.status === "Hoàn thành").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang xử lý</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{requests.filter(r => ["Đang thẩm định", "Chờ duyệt"].includes(r.status)).length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Từ chối</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{requests.filter(r => r.status === "Từ chối").length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm yêu cầu thẩm định..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            {Object.keys(statusConfig).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã</TableHead>
                <TableHead>Dataset</TableHead>
                <TableHead>Hình thức</TableHead>
                <TableHead>Giá đề xuất</TableHead>
                <TableHead>Giá thẩm định</TableHead>
                <TableHead>Ngày gửi</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-sm">{r.id}</TableCell>
                  <TableCell><div><p className="font-medium text-foreground text-sm">{r.datasetName}</p><p className="text-xs text-muted-foreground">{r.datasetCode}</p></div></TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                  <TableCell className="text-sm font-medium">{r.proposedPrice}</TableCell>
                  <TableCell className="text-sm font-medium text-[hsl(var(--success))]">{r.valuatedPrice || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.submittedDate}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[r.status])}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedRequest(r)}><Eye className="w-4 h-4" /></Button>
                    {r.status === "Nháp" && <Button variant="ghost" size="sm" onClick={() => toast.success("Đã gửi duyệt")}><Send className="w-4 h-4" /></Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={open => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedRequest && (
            <>
              <DialogHeader><DialogTitle>Chi tiết thẩm định {selectedRequest.id}</DialogTitle></DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetName}</p></div>
                  <div><p className="text-muted-foreground">Hình thức</p><p className="font-medium text-foreground">{selectedRequest.type}</p></div>
                  <div><p className="text-muted-foreground">Giá đề xuất</p><p className="font-medium text-foreground">{selectedRequest.proposedPrice}</p></div>
                  <div><p className="text-muted-foreground">Giá thẩm định</p><p className="font-medium text-[hsl(var(--success))]">{selectedRequest.valuatedPrice || "Chưa có"}</p></div>
                  <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedRequest.status])}>{selectedRequest.status}</Badge></div>
                  {selectedRequest.assessor && <div><p className="text-muted-foreground">Đơn vị thẩm định</p><p className="font-medium text-foreground">{selectedRequest.assessor}</p></div>}
                </div>
                {selectedRequest.notes && <div><p className="text-muted-foreground">Nhận xét</p><p className="text-foreground">{selectedRequest.notes}</p></div>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Tạo yêu cầu thẩm định giá</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Dataset *</Label><Input className="mt-1" placeholder="Tên dataset" /></div>
            <div><Label>Mã dataset</Label><Input className="mt-1" placeholder="VD: DV-TCKT-001" /></div>
            <div>
              <Label>Hình thức bán</Label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn hình thức" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="goi">Gói dữ liệu</SelectItem>
                  <SelectItem value="api">Khai thác API</SelectItem>
                  <SelectItem value="phantich">Phân tích dữ liệu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Giá đề xuất *</Label><Input className="mt-1" placeholder="VD: 50.000.000 ₫/năm" /></div>
            <div><Label>Ghi chú</Label><Textarea className="mt-1" placeholder="Căn cứ định giá, so sánh thị trường..." rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Hủy</Button>
            <Button variant="secondary" onClick={() => { setShowCreate(false); toast.success("Đã lưu nháp"); }}>Lưu nháp</Button>
            <Button onClick={() => { setShowCreate(false); toast.success("Đã gửi yêu cầu thẩm định"); }}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerValuation;
