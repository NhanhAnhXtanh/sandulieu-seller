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
import { Search, Eye, Plus, ShieldCheck, Send, Clock, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type VerificationStatus = "Nháp" | "Chờ duyệt" | "Đang xác thực" | "Đã xác thực" | "Từ chối";

interface VerificationRequest {
  id: string;
  datasetName: string;
  datasetCode: string;
  source: string;
  method: string;
  status: VerificationStatus;
  submittedDate: string;
  resultDate?: string;
  notes?: string;
}

const statusConfig: Record<VerificationStatus, { color: string; icon: React.ElementType }> = {
  "Nháp": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Chờ duyệt": { color: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]", icon: Clock },
  "Đang xác thực": { color: "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]", icon: ShieldCheck },
  "Đã xác thực": { color: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]", icon: CheckCircle },
  "Từ chối": { color: "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]", icon: XCircle },
};

const initialRequests: VerificationRequest[] = [
  { id: "XTH-001", datasetName: "Báo cáo tín dụng DN toàn diện", datasetCode: "DV-TCKT-001", source: "Ngân hàng Nhà nước Việt Nam", method: "Xác minh trực tiếp qua API NHNN", status: "Đã xác thực", submittedDate: "01/03/2026", resultDate: "15/03/2026", notes: "Dữ liệu đạt chuẩn, nguồn gốc xác thực." },
  { id: "XTH-002", datasetName: "Chỉ số thị trường CK realtime", datasetCode: "SP-TC-002", source: "Sở GDCK TP.HCM (HOSE)", method: "Đối chiếu nguồn cấp dữ liệu", status: "Đang xác thực", submittedDate: "20/03/2026" },
  { id: "XTH-003", datasetName: "Dữ liệu doanh nghiệp toàn quốc", datasetCode: "DV-DN-042", source: "Cục Đăng ký Kinh doanh", method: "Cross-check với DMDC quốc gia", status: "Chờ duyệt", submittedDate: "05/04/2026" },
  { id: "XTH-004", datasetName: "Bộ DL lịch sử CK 2020-2025", datasetCode: "SP-TC-006", source: "Bloomberg / Reuters", method: "So sánh dữ liệu lịch sử", status: "Nháp", submittedDate: "08/04/2026" },
];

const SellerDataVerification = () => {
  const [requests] = useState<VerificationRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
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
            <ShieldCheck className="w-8 h-8" /> Xác thực nguồn gốc dữ liệu
          </h1>
          <p className="text-base text-muted-foreground mt-2">Tra cứu, đăng ký và theo dõi quy trình xác thực nguồn gốc dữ liệu</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Tạo yêu cầu xác thực</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng yêu cầu</p><p className="text-2xl font-bold text-foreground mt-1">{requests.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đã xác thực</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{requests.filter(r => r.status === "Đã xác thực").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang xử lý</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{requests.filter(r => r.status === "Đang xác thực" || r.status === "Chờ duyệt").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Từ chối</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{requests.filter(r => r.status === "Từ chối").length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm yêu cầu xác thực..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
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
                <TableHead>Nguồn gốc</TableHead>
                <TableHead>Phương pháp</TableHead>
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
                  <TableCell className="text-sm">{r.source}</TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{r.method}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.submittedDate}</TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[r.status].color)}>{r.status}</Badge></TableCell>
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
              <DialogHeader><DialogTitle>Chi tiết xác thực {selectedRequest.id}</DialogTitle></DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetName}</p></div>
                  <div><p className="text-muted-foreground">Mã dataset</p><p className="font-medium text-foreground">{selectedRequest.datasetCode}</p></div>
                  <div><p className="text-muted-foreground">Nguồn gốc</p><p className="font-medium text-foreground">{selectedRequest.source}</p></div>
                  <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedRequest.status].color)}>{selectedRequest.status}</Badge></div>
                </div>
                <div><p className="text-muted-foreground">Phương pháp xác thực</p><p className="text-foreground">{selectedRequest.method}</p></div>
                {selectedRequest.resultDate && <div><p className="text-muted-foreground">Ngày trả kết quả</p><p className="font-medium text-foreground">{selectedRequest.resultDate}</p></div>}
                {selectedRequest.notes && <div><p className="text-muted-foreground">Kết quả</p><p className="text-foreground">{selectedRequest.notes}</p></div>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Tạo yêu cầu xác thực nguồn gốc</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Dataset *</Label><Input className="mt-1" placeholder="Tên dataset cần xác thực" /></div>
            <div><Label>Mã dataset</Label><Input className="mt-1" placeholder="VD: DV-TCKT-001" /></div>
            <div><Label>Nguồn gốc dữ liệu *</Label><Input className="mt-1" placeholder="VD: Ngân hàng Nhà nước Việt Nam" /></div>
            <div><Label>Phương pháp xác thực</Label><Textarea className="mt-1" placeholder="Mô tả phương pháp xác thực nguồn gốc..." rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Hủy</Button>
            <Button variant="secondary" onClick={() => { setShowCreate(false); toast.success("Đã lưu nháp"); }}>Lưu nháp</Button>
            <Button onClick={() => { setShowCreate(false); toast.success("Đã gửi yêu cầu xác thực"); }}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerDataVerification;
