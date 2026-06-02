import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Search, Plus, FlaskConical, Clock, CheckCircle, Eye, Send,
  FileText, AlertTriangle, XCircle, RotateCcw
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TablePagination, usePagination } from "@/components/TablePagination";

interface Experiment {
  id: string;
  name: string;
  purpose: string;
  status: string;
  submittedDate: string;
  approvedDate?: string;
  startDate?: string;
  endDate?: string;
  datasets: string[];
  restrictions: string[];
}

const experimentData: Experiment[] = [
  {
    id: "EXP-001", name: "Thử nghiệm mô hình AI dự đoán tín dụng", purpose: "Đánh giá độ chính xác mô hình ML trên dữ liệu tín dụng thực tế trong môi trường có kiểm soát",
    status: "Đã phê duyệt", submittedDate: "01/04/2026", approvedDate: "03/04/2026", startDate: "05/04/2026", endDate: "15/04/2026",
    datasets: ["dv_tckt_001.credit_scores", "dv_dn_042.companies"],
    restrictions: ["Chỉ đọc dữ liệu", "Không export raw data", "Max 1000 records/query", "Kết quả phải qua phê duyệt"]
  },
  {
    id: "EXP-002", name: "Kiểm thử tích hợp API v3.0 với hệ thống nội bộ", purpose: "Xác nhận tính tương thích của API v3.0 với hệ thống quản lý nội bộ",
    status: "Đang chờ duyệt", submittedDate: "07/04/2026",
    datasets: ["dv_tckt_001.credit_scores"],
    restrictions: ["Chỉ đọc dữ liệu", "Rate limit: 100 req/phút"]
  },
  {
    id: "EXP-003", name: "Phân tích schema dữ liệu thị trường chứng khoán", purpose: "So sánh cấu trúc dữ liệu giữa các phiên bản để đảm bảo tương thích ngược",
    status: "Từ chối", submittedDate: "25/03/2026",
    datasets: ["sp_tc_006.historical_data"],
    restrictions: []
  },
  {
    id: "EXP-004", name: "Benchmark hiệu năng truy vấn dữ liệu lớn", purpose: "Đánh giá thời gian phản hồi với các dataset lớn > 1TB",
    status: "Đã hoàn thành", submittedDate: "15/03/2026", approvedDate: "17/03/2026", startDate: "20/03/2026", endDate: "30/03/2026",
    datasets: ["dv_tckt_001.credit_scores", "dv_dn_042.companies", "sp_tc_006.historical_data"],
    restrictions: ["Chỉ đọc dữ liệu", "Giới hạn 24h/session"]
  },
];

const statusConfig: Record<string, { color: string; icon: React.ElementType }> = {
  "Đang chờ duyệt": { color: "bg-amber-100 text-amber-700", icon: Clock },
  "Đã phê duyệt": { color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  "Đang thực hiện": { color: "bg-purple-100 text-purple-700", icon: FlaskConical },
  "Đã hoàn thành": { color: "bg-green-100 text-green-700", icon: CheckCircle },
  "Từ chối": { color: "bg-red-100 text-red-700", icon: XCircle },
};

const SellerExperiments = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createDialog, setCreateDialog] = useState(false);
  const [detailDialog, setDetailDialog] = useState<Experiment | null>(null);

  const filtered = experimentData.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const { page, setPage, pageSize, setPageSize, total, totalPages, paged } = usePagination(filtered);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><FlaskConical className="w-8 h-8" /> Thử nghiệm có kiểm soát</h1>
          <p className="text-base text-muted-foreground mt-1">Đăng ký và quản lý hoạt động thử nghiệm dữ liệu trong môi trường kiểm soát</p>
        </div>
        <Button className="gap-2" onClick={() => setCreateDialog(true)}>
          <Plus className="w-4 h-4" /> Đăng ký thử nghiệm
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng đăng ký", value: experimentData.length, icon: FileText },
          { label: "Chờ duyệt", value: experimentData.filter(e => e.status === "Đang chờ duyệt").length, icon: Clock },
          { label: "Đã phê duyệt", value: experimentData.filter(e => e.status === "Đã phê duyệt" || e.status === "Đang thực hiện").length, icon: CheckCircle },
          { label: "Từ chối", value: experimentData.filter(e => e.status === "Từ chối").length, icon: AlertTriangle },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm kiếm thử nghiệm..." className="pl-9 h-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48 h-10"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="Đang chờ duyệt">Chờ duyệt</SelectItem>
            <SelectItem value="Đã phê duyệt">Đã phê duyệt</SelectItem>
            <SelectItem value="Đã hoàn thành">Đã hoàn thành</SelectItem>
            <SelectItem value="Từ chối">Từ chối</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Mã</TableHead>
                <TableHead>Tên thử nghiệm</TableHead>
                <TableHead>Datasets</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày nộp</TableHead>
                <TableHead className="w-24">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(exp => (
                <TableRow key={exp.id}>
                  <TableCell className="font-mono text-sm">{exp.id}</TableCell>
                  <TableCell className="font-medium max-w-[300px] truncate">{exp.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{exp.datasets.length} dataset(s)</TableCell>
                  <TableCell><Badge className={statusConfig[exp.status]?.color}>{exp.status}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{exp.submittedDate}</TableCell>
                  <TableCell className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetailDialog(exp)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    {exp.status === "Từ chối" && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Gửi lại">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={total} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>


      {/* Create Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Đăng ký thử nghiệm có kiểm soát</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Tên thử nghiệm *</label>
              <Input className="mt-1" placeholder="VD: Thử nghiệm mô hình dự đoán..." />
            </div>
            <div>
              <label className="text-sm font-medium">Mục đích *</label>
              <Textarea className="mt-1" placeholder="Mô tả mục đích và phạm vi thử nghiệm..." />
            </div>
            <div>
              <label className="text-sm font-medium">Datasets yêu cầu</label>
              <Input className="mt-1" placeholder="VD: dv_tckt_001.credit_scores" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Thời gian bắt đầu</label>
                <Input type="date" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Thời gian kết thúc</label>
                <Input type="date" className="mt-1" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Hủy</Button>
            <Button className="gap-2" onClick={() => setCreateDialog(false)}><Send className="w-4 h-4" /> Gửi đăng ký</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailDialog} onOpenChange={(open) => !open && setDetailDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{detailDialog?.id} - Chi tiết thử nghiệm</DialogTitle>
          </DialogHeader>
          {detailDialog && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Tên thử nghiệm</p>
                <p className="font-medium">{detailDialog.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Mục đích</p>
                <p className="text-sm">{detailDialog.purpose}</p>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Trạng thái</p>
                  <Badge className={statusConfig[detailDialog.status]?.color}>{detailDialog.status}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ngày nộp</p>
                  <p className="text-sm">{detailDialog.submittedDate}</p>
                </div>
                {detailDialog.approvedDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Ngày duyệt</p>
                    <p className="text-sm">{detailDialog.approvedDate}</p>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Datasets</p>
                <div className="flex flex-wrap gap-1">
                  {detailDialog.datasets.map(d => <Badge key={d} variant="outline" className="font-mono text-xs">{d}</Badge>)}
                </div>
              </div>
              {detailDialog.restrictions.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ràng buộc</p>
                  <div className="space-y-1">
                    {detailDialog.restrictions.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {r}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailDialog.startDate && detailDialog.endDate && (
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p>Thời gian thực hiện: <strong>{detailDialog.startDate}</strong> → <strong>{detailDialog.endDate}</strong></p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialog(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerExperiments;
