import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, Eye, Plus, HardDrive, Send, Clock, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { TablePagination, usePagination } from "@/components/TablePagination";

type StorageStatus = "Nháp" | "Chờ duyệt" | "Đã duyệt" | "Đang sử dụng" | "Từ chối" | "Hết hạn";

interface StoragePartition {
  id: string;
  name: string;
  sandboxCode: string;
  capacity: string;
  used: number;
  status: StorageStatus;
  purpose: string;
  requestDate: string;
  approvedDate?: string;
  expiryDate?: string;
}

const statusConfig: Record<StorageStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Chờ duyệt": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Đã duyệt": "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]",
  "Đang sử dụng": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]",
  "Từ chối": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
  "Hết hạn": "bg-muted text-muted-foreground",
};

const initialPartitions: StoragePartition[] = [
  { id: "PV-001", name: "Phân vùng test tín dụng", sandboxCode: "SBX-S-001", capacity: "50 GB", used: 68, status: "Đang sử dụng", purpose: "Lưu trữ dữ liệu thử nghiệm phân tích rủi ro tín dụng SME", requestDate: "01/04/2026", approvedDate: "02/04/2026", expiryDate: "30/06/2026" },
  { id: "PV-002", name: "Phân vùng load test API", sandboxCode: "SBX-S-002", capacity: "100 GB", used: 45, status: "Đang sử dụng", purpose: "Lưu trữ kết quả load test API credit report", requestDate: "02/04/2026", approvedDate: "03/04/2026", expiryDate: "30/06/2026" },
  { id: "PV-003", name: "Phân vùng schema migration", sandboxCode: "SBX-S-003", capacity: "20 GB", used: 100, status: "Hết hạn", purpose: "So sánh schema v2.3 và v2.4", requestDate: "01/03/2026", approvedDate: "02/03/2026", expiryDate: "31/03/2026" },
  { id: "PV-004", name: "Phân vùng test SP mới", sandboxCode: "SBX-S-004", capacity: "30 GB", used: 0, status: "Chờ duyệt", purpose: "Test schema sản phẩm SP-TC-007 trước khi publish", requestDate: "08/04/2026" },
];

const SellerSandboxStorage = () => {
  const [partitions] = useState<StoragePartition[]>(initialPartitions);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPartition, setSelectedPartition] = useState<StoragePartition | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const filtered = partitions.filter(p => {
    return !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase()) || p.sandboxCode.toLowerCase().includes(searchQuery.toLowerCase());
  });
  const { page, setPage, pageSize, setPageSize, total, totalPages, paged } = usePagination(filtered);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <HardDrive className="w-8 h-8" /> Phân vùng lưu trữ Sandbox
          </h1>
          <p className="text-base text-muted-foreground mt-2">Đăng ký và quản lý phân vùng lưu trữ phục vụ thử nghiệm có kiểm soát</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Đăng ký phân vùng</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng phân vùng</p><p className="text-2xl font-bold text-foreground mt-1">{partitions.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang sử dụng</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{partitions.filter(p => p.status === "Đang sử dụng").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Chờ duyệt</p><p className="text-2xl font-bold text-[hsl(var(--warning))] mt-1">{partitions.filter(p => p.status === "Chờ duyệt").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng dung lượng</p><p className="text-2xl font-bold text-foreground mt-1">200 GB</p></CardContent></Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Tìm phân vùng..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã PV</TableHead>
                <TableHead>Tên phân vùng</TableHead>
                <TableHead>Sandbox</TableHead>
                <TableHead>Dung lượng</TableHead>
                <TableHead>Sử dụng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-sm">{p.id}</TableCell>
                  <TableCell className="font-medium text-foreground text-sm">{p.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.sandboxCode}</TableCell>
                  <TableCell className="text-sm">{p.capacity}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 w-24">
                      <Progress value={p.used} className="h-2" />
                      <span className="text-xs text-muted-foreground">{p.used}%</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge className={cn("text-xs", statusConfig[p.status])}>{p.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedPartition(p)}><Eye className="w-4 h-4" /></Button>
                    {p.status === "Nháp" && <Button variant="ghost" size="sm" onClick={() => toast.success("Đã gửi duyệt")}><Send className="w-4 h-4" /></Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={total} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>


      <Dialog open={!!selectedPartition} onOpenChange={open => !open && setSelectedPartition(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedPartition && (
            <>
              <DialogHeader><DialogTitle>Chi tiết phân vùng {selectedPartition.id}</DialogTitle></DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Tên</p><p className="font-medium text-foreground">{selectedPartition.name}</p></div>
                  <div><p className="text-muted-foreground">Sandbox</p><p className="font-medium text-foreground">{selectedPartition.sandboxCode}</p></div>
                  <div><p className="text-muted-foreground">Dung lượng</p><p className="font-medium text-foreground">{selectedPartition.capacity}</p></div>
                  <div><p className="text-muted-foreground">Đã dùng</p><p className="font-medium text-foreground">{selectedPartition.used}%</p></div>
                  <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedPartition.status])}>{selectedPartition.status}</Badge></div>
                  <div><p className="text-muted-foreground">Ngày đăng ký</p><p className="font-medium text-foreground">{selectedPartition.requestDate}</p></div>
                  {selectedPartition.approvedDate && <div><p className="text-muted-foreground">Ngày duyệt</p><p className="font-medium text-foreground">{selectedPartition.approvedDate}</p></div>}
                  {selectedPartition.expiryDate && <div><p className="text-muted-foreground">Hạn sử dụng</p><p className="font-medium text-foreground">{selectedPartition.expiryDate}</p></div>}
                </div>
                <div><p className="text-muted-foreground">Mục đích</p><p className="text-foreground">{selectedPartition.purpose}</p></div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Đăng ký phân vùng lưu trữ</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Tên phân vùng *</Label><Input className="mt-1" placeholder="VD: Phân vùng test tín dụng" /></div>
            <div><Label>Mã phiên Sandbox *</Label><Input className="mt-1" placeholder="VD: SBX-S-001" /></div>
            <div>
              <Label>Dung lượng yêu cầu</Label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn dung lượng" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 GB</SelectItem>
                  <SelectItem value="20">20 GB</SelectItem>
                  <SelectItem value="50">50 GB</SelectItem>
                  <SelectItem value="100">100 GB</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Mục đích sử dụng *</Label><Textarea className="mt-1" placeholder="Mô tả mục đích sử dụng phân vùng..." rows={3} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Hủy</Button>
            <Button variant="secondary" onClick={() => { setShowCreate(false); toast.success("Đã lưu nháp"); }}>Lưu nháp</Button>
            <Button onClick={() => { setShowCreate(false); toast.success("Đã gửi yêu cầu đăng ký"); }}>Gửi duyệt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerSandboxStorage;
