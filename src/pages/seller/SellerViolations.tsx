import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, Eye, AlertTriangle, ShieldAlert, UserX } from "lucide-react";
import { cn } from "@/lib/utils";

type ViolationType = "Cá nhân" | "Tổ chức";
type ViolationSeverity = "Nhẹ" | "Trung bình" | "Nghiêm trọng";

interface Violation {
  id: string;
  subjectName: string;
  subjectType: ViolationType;
  taxCode: string;
  violationType: string;
  severity: ViolationSeverity;
  description: string;
  date: string;
  penalty: string;
  status: "Đang xử lý" | "Đã xử lý" | "Khiếu nại";
}

const severityConfig: Record<ViolationSeverity, string> = {
  "Nhẹ": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Trung bình": "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]",
  "Nghiêm trọng": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
};

const violations: Violation[] = [
  { id: "VP-001", subjectName: "Nguyễn Văn A", subjectType: "Cá nhân", taxCode: "8012345678", violationType: "Sử dụng dữ liệu trái phép", severity: "Nghiêm trọng", description: "Chia sẻ dữ liệu tín dụng cho bên thứ 3 không được phép theo hợp đồng", date: "05/04/2026", penalty: "Khóa tài khoản 30 ngày", status: "Đang xử lý" },
  { id: "VP-002", subjectName: "CTCP Dữ liệu ABC", subjectType: "Tổ chức", taxCode: "0316123456", violationType: "Vi phạm SLA", severity: "Trung bình", description: "Uptime API dưới 95% trong 3 tháng liên tiếp", date: "01/04/2026", penalty: "Cảnh cáo, yêu cầu khắc phục", status: "Đã xử lý" },
  { id: "VP-003", subjectName: "Trần Văn B", subjectType: "Cá nhân", taxCode: "8098765432", violationType: "Vi phạm bản quyền dữ liệu", severity: "Nhẹ", description: "Sử dụng dataset quá hạn hợp đồng 7 ngày", date: "28/03/2026", penalty: "Nhắc nhở, gia hạn bắt buộc", status: "Đã xử lý" },
  { id: "VP-004", subjectName: "Công ty TNHH Data XYZ", subjectType: "Tổ chức", taxCode: "0318765432", violationType: "Giả mạo nguồn gốc dữ liệu", severity: "Nghiêm trọng", description: "Cung cấp dữ liệu không đúng nguồn gốc đã đăng ký", date: "20/03/2026", penalty: "Tạm khóa sản phẩm, điều tra", status: "Khiếu nại" },
];

const SellerViolations = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);

  const filtered = violations.filter(v => {
    const matchSearch = !searchQuery || v.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) || v.id.toLowerCase().includes(searchQuery.toLowerCase()) || v.taxCode.includes(searchQuery);
    const matchType = typeFilter === "all" || v.subjectType === typeFilter;
    return matchSearch && matchType;
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <ShieldAlert className="w-8 h-8" /> Tra cứu vi phạm
        </h1>
        <p className="text-base text-muted-foreground mt-2">Tra cứu cá nhân, tổ chức vi phạm trong lĩnh vực khai thác dịch vụ dữ liệu</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng vi phạm</p><p className="text-2xl font-bold text-foreground mt-1">47</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang xử lý</p><p className="text-2xl font-bold text-[hsl(var(--warning))] mt-1">8</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Nghiêm trọng</p><p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">5</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm theo tên, mã, MST..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="Cá nhân">Cá nhân</SelectItem>
            <SelectItem value="Tổ chức">Tổ chức</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã VP</TableHead>
                <TableHead>Đối tượng</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Vi phạm</TableHead>
                <TableHead>Mức độ</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Chi tiết</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(v => (
                <TableRow key={v.id}>
                  <TableCell className="font-mono text-sm">{v.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {v.subjectType === "Cá nhân" ? <UserX className="w-4 h-4 text-muted-foreground" /> : <AlertTriangle className="w-4 h-4 text-muted-foreground" />}
                      <span className="font-medium text-foreground">{v.subjectName}</span>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{v.subjectType}</Badge></TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">{v.violationType}</TableCell>
                  <TableCell><Badge className={cn("text-xs", severityConfig[v.severity])}>{v.severity}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{v.date}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{v.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedViolation(v)}><Eye className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>

      <Dialog open={!!selectedViolation} onOpenChange={open => !open && setSelectedViolation(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedViolation && (
            <>
              <DialogHeader>
                <DialogTitle>Chi tiết vi phạm {selectedViolation.id}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Đối tượng</p><p className="font-medium text-foreground">{selectedViolation.subjectName}</p></div>
                  <div><p className="text-muted-foreground">Loại</p><p className="font-medium text-foreground">{selectedViolation.subjectType}</p></div>
                  <div><p className="text-muted-foreground">MST/CCCD</p><p className="font-medium text-foreground">{selectedViolation.taxCode}</p></div>
                  <div><p className="text-muted-foreground">Mức độ</p><Badge className={cn("text-xs", severityConfig[selectedViolation.severity])}>{selectedViolation.severity}</Badge></div>
                </div>
                <div><p className="text-muted-foreground">Loại vi phạm</p><p className="font-medium text-foreground">{selectedViolation.violationType}</p></div>
                <div><p className="text-muted-foreground">Mô tả</p><p className="text-foreground">{selectedViolation.description}</p></div>
                <div><p className="text-muted-foreground">Hình thức xử lý</p><p className="font-medium text-foreground">{selectedViolation.penalty}</p></div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerViolations;
