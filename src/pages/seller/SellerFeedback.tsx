import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Search, Plus, MessageSquare, Clock, CheckCircle, AlertCircle, Eye,
  Paperclip, Send, RotateCcw, Download, FileSpreadsheet, FileJson, FileText
} from "lucide-react";
import { toast } from "sonner";

interface FeedbackItem {
  id: string;
  title: string;
  category: string;
  status: string;
  date: string;
  content?: string;
  response?: string;
  responseDate?: string;
}

const initialData: FeedbackItem[] = [
  { id: "FB-001", title: "Đề xuất thêm bộ lọc nâng cao cho trang sản phẩm", category: "Cải tiến tính năng", status: "Đã tiếp nhận", date: "08/04/2026", content: "Cần bổ sung bộ lọc theo khu vực, loại dữ liệu và mức giá.", response: "Cảm ơn góp ý của bạn. Chúng tôi đã ghi nhận và đưa vào roadmap Q3/2026.", responseDate: "09/04/2026" },
  { id: "FB-002", title: "Giao diện dashboard cần tối ưu cho mobile", category: "Giao diện", status: "Đang xử lý", date: "05/04/2026", content: "Dashboard hiện tại không responsive tốt trên thiết bị di động." },
  { id: "FB-003", title: "Báo cáo doanh thu thiếu biểu đồ so sánh năm", category: "Cải tiến tính năng", status: "Đã hoàn thành", date: "01/04/2026", content: "Cần thêm biểu đồ so sánh doanh thu theo năm.", response: "Đã cập nhật biểu đồ so sánh năm trong phiên bản v3.2.", responseDate: "07/04/2026" },
  { id: "FB-004", title: "Phản ánh tốc độ tải trang chậm khi truy cập CRM", category: "Hiệu năng", status: "Đã gửi", date: "03/04/2026", content: "Trang CRM mất trên 10 giây để tải xong." },
  { id: "FB-005", title: "Kiến nghị cho phép xuất hóa đơn hàng loạt", category: "Cải tiến tính năng", status: "Đã gửi", date: "07/04/2026", content: "Cho phép chọn nhiều hóa đơn và xuất cùng lúc." },
];

const statusConfig: Record<string, { color: string }> = {
  "Chờ xử lý": { color: "bg-muted text-muted-foreground" },
  "Đã gửi": { color: "bg-blue-100 text-blue-700" },
  "Đã tiếp nhận": { color: "bg-indigo-100 text-indigo-700" },
  "Đang xử lý": { color: "bg-amber-100 text-amber-700" },
  "Đã hoàn thành": { color: "bg-green-100 text-green-700" },
  "Đã thu hồi": { color: "bg-red-100 text-red-700" },
};

const SellerFeedback = () => {
  const [data, setData] = useState<FeedbackItem[]>(initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createDialog, setCreateDialog] = useState(false);
  const [detailDialog, setDetailDialog] = useState<FeedbackItem | null>(null);

  const filtered = data.filter(f => {
    const matchSearch = f.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || f.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const handleRecall = (item: FeedbackItem) => {
    setData(prev => prev.map(f => f.id === item.id ? { ...f, status: "Đã thu hồi" } : f));
    toast.success(`Đã thu hồi phản ánh ${item.id}`);
  };

  const handleExport = (format: "csv" | "json" | "excel") => {
    const exportData = filtered.map(f => ({
      "Mã": f.id, "Tiêu đề": f.title, "Phân loại": f.category,
      "Trạng thái": f.status, "Ngày gửi": f.date, "Nội dung": f.content || "",
      "Phản hồi": f.response || ""
    }));

    let content: string, mimeType: string, ext: string;
    if (format === "json") {
      content = JSON.stringify(exportData, null, 2);
      mimeType = "application/json"; ext = "json";
    } else {
      const headers = Object.keys(exportData[0]);
      const sep = format === "excel" ? "\t" : ",";
      const rows = exportData.map(r => headers.map(h => `"${(r as any)[h]}"`).join(sep));
      content = [headers.join(sep), ...rows].join("\n");
      mimeType = format === "excel" ? "application/vnd.ms-excel" : "text/csv";
      ext = format === "excel" ? "xls" : "csv";
    }

    const blob = new Blob(["\uFEFF" + content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `phan-anh-kien-nghi.${ext}`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã kết xuất dữ liệu định dạng ${ext.toUpperCase()}`);
  };

  const canRecall = (status: string) => status === "Đã gửi" || status === "Đã tiếp nhận";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Phản ánh & Kiến nghị</h1>
          <p className="text-base text-muted-foreground mt-1">Gửi phản ánh, kiến nghị cải tiến hệ thống</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" /> Kết xuất
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                <FileText className="w-4 h-4 mr-2" /> Xuất CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("excel")}>
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Xuất Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("json")}>
                <FileJson className="w-4 h-4 mr-2" /> Xuất JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button className="gap-2" onClick={() => setCreateDialog(true)}>
            <Plus className="w-4 h-4" /> Tạo phản ánh mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng phản ánh", value: data.length, icon: MessageSquare, tone: "bg-primary/10 text-primary" },
          { label: "Đã gửi", value: data.filter(f => f.status === "Đã gửi").length, icon: Clock, tone: "bg-blue-100 text-blue-700" },
          { label: "Đang xử lý", value: data.filter(f => f.status === "Đang xử lý" || f.status === "Đã tiếp nhận").length, icon: AlertCircle, tone: "bg-amber-100 text-amber-700" },
          { label: "Đã hoàn thành", value: data.filter(f => f.status === "Đã hoàn thành").length, icon: CheckCircle, tone: "bg-green-100 text-green-700" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.tone}`}>
                <s.icon className="w-5 h-5" />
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
          <Input placeholder="Tìm kiếm phản ánh..." className="pl-9 h-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48 h-10"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="Đã gửi">Đã gửi</SelectItem>
            <SelectItem value="Đã tiếp nhận">Đã tiếp nhận</SelectItem>
            <SelectItem value="Đang xử lý">Đang xử lý</SelectItem>
            <SelectItem value="Đã hoàn thành">Đã hoàn thành</SelectItem>
            <SelectItem value="Đã thu hồi">Đã thu hồi</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Mã</TableHead>
                <TableHead>Tiêu đề</TableHead>
                <TableHead>Phân loại</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày gửi</TableHead>
                <TableHead className="w-28 text-center">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(fb => (
                <TableRow key={fb.id}>
                  <TableCell className="font-mono text-sm">{fb.id}</TableCell>
                  <TableCell className="font-medium">{fb.title}</TableCell>
                  <TableCell><Badge variant="outline">{fb.category}</Badge></TableCell>
                  <TableCell><Badge className={statusConfig[fb.status]?.color}>{fb.status}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{fb.date}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetailDialog(fb)} title="Xem chi tiết">
                        <Eye className="w-4 h-4" />
                      </Button>
                      {canRecall(fb.status) && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleRecall(fb)} title="Thu hồi">
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tạo phản ánh / kiến nghị mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Phân loại</label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn phân loại..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="feature">Cải tiến tính năng</SelectItem>
                  <SelectItem value="ui">Giao diện</SelectItem>
                  <SelectItem value="perf">Hiệu năng</SelectItem>
                  <SelectItem value="other">Khác</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Tiêu đề</label>
              <Input className="mt-1" placeholder="Mô tả ngắn gọn vấn đề..." />
            </div>
            <div>
              <label className="text-sm font-medium">Nội dung chi tiết</label>
              <Textarea className="mt-1 min-h-[120px]" placeholder="Mô tả chi tiết phản ánh hoặc kiến nghị của bạn..." />
            </div>
            <Button variant="outline" className="gap-2"><Paperclip className="w-4 h-4" /> Đính kèm file</Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialog(false)}>Hủy</Button>
            <Button className="gap-2" onClick={() => setCreateDialog(false)}><Send className="w-4 h-4" /> Gửi phản ánh</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailDialog} onOpenChange={(open) => !open && setDetailDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Chi tiết phản ánh {detailDialog?.id}</DialogTitle>
          </DialogHeader>
          {detailDialog && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Tiêu đề</p>
                <p className="font-medium">{detailDialog.title}</p>
              </div>
              {detailDialog.content && (
                <div>
                  <p className="text-sm text-muted-foreground">Nội dung</p>
                  <p className="text-sm">{detailDialog.content}</p>
                </div>
              )}
              <div className="flex gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Phân loại</p>
                  <Badge variant="outline">{detailDialog.category}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Trạng thái</p>
                  <Badge className={statusConfig[detailDialog.status]?.color}>{detailDialog.status}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ngày gửi</p>
                  <p className="text-sm">{detailDialog.date}</p>
                </div>
              </div>
              {detailDialog.response && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Phản hồi từ CB-SDL ({detailDialog.responseDate})</p>
                  <p className="text-sm">{detailDialog.response}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {detailDialog && canRecall(detailDialog.status) && (
              <Button variant="destructive" className="gap-2 mr-auto" onClick={() => { handleRecall(detailDialog); setDetailDialog(null); }}>
                <RotateCcw className="w-4 h-4" /> Thu hồi
              </Button>
            )}
            <Button variant="outline" onClick={() => setDetailDialog(null)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerFeedback;
