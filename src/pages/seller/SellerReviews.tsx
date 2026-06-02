import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, Star, MessageCircle, Reply, EyeOff, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Review {
  id: string;
  type: "Bình luận tin tức" | "Bình luận sản phẩm" | "Đánh giá chất lượng";
  author: string;
  target: string;
  content: string;
  rating?: number;
  date: string;
  status: "Hiển thị" | "Ẩn";
  reply?: string;
}

const initialReviews: Review[] = [
  { id: "BL-001", type: "Đánh giá chất lượng", author: "CTCP Phân tích DL Việt", target: "Dataset Tín dụng DN", content: "Dữ liệu rất chính xác và cập nhật. API ổn định, response time nhanh. Recommend cho các đơn vị tài chính.", rating: 5, date: "08/04/2026", status: "Hiển thị", reply: "Cảm ơn quý khách đã tin tưởng sử dụng dịch vụ!" },
  { id: "BL-002", type: "Bình luận sản phẩm", author: "Nguyễn Văn An", target: "API Chỉ số CK Realtime", content: "Dữ liệu delay khoảng 2-3 giây so với sàn, cần cải thiện thêm.", rating: 3, date: "07/04/2026", status: "Hiển thị" },
  { id: "BL-003", type: "Bình luận tin tức", author: "Trần Minh", target: "Xu hướng dữ liệu mở 2026", content: "Bài viết rất hữu ích, cung cấp nhiều thông tin giá trị về thị trường dữ liệu.", date: "06/04/2026", status: "Hiển thị" },
  { id: "BL-004", type: "Đánh giá chất lượng", author: "FPT Data Services", target: "Gói IoT Nông nghiệp", content: "Schema thay đổi không thông báo trước, gây lỗi pipeline. Cần cải thiện quy trình thông báo.", rating: 2, date: "05/04/2026", status: "Ẩn" },
  { id: "BL-005", type: "Bình luận sản phẩm", author: "Lê Hoàng", target: "Dataset BĐS TP.HCM", content: "Dữ liệu chi tiết, phân bổ theo quận huyện rất tiện cho phân tích.", rating: 4, date: "04/04/2026", status: "Hiển thị" },
];

const SellerReviews = () => {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");

  const filtered = reviews.filter(r => {
    const matchSearch = !searchQuery || r.content.toLowerCase().includes(searchQuery.toLowerCase()) || r.author.toLowerCase().includes(searchQuery.toLowerCase()) || r.target.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = typeFilter === "all" || r.type === typeFilter;
    return matchSearch && matchType;
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const avgRating = reviews.filter(r => r.rating).reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.filter(r => r.rating).length;

  const toggleVisibility = (id: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: r.status === "Hiển thị" ? "Ẩn" : "Hiển thị" } : r));
    toast.success("Đã cập nhật trạng thái hiển thị");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Đánh giá & Bình luận</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý bình luận tin tức, sản phẩm và đánh giá chất lượng dữ liệu</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng đánh giá</p><p className="text-2xl font-bold text-foreground mt-1">{reviews.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Điểm TB</p><div className="flex items-center gap-1 mt-1"><Star className="w-5 h-5 text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" /><span className="text-2xl font-bold text-foreground">{avgRating.toFixed(1)}</span></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang hiển thị</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{reviews.filter(r => r.status === "Hiển thị").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Chưa trả lời</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{reviews.filter(r => !r.reply).length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm đánh giá..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả loại</SelectItem>
            <SelectItem value="Bình luận tin tức">Bình luận tin tức</SelectItem>
            <SelectItem value="Bình luận sản phẩm">Bình luận sản phẩm</SelectItem>
            <SelectItem value="Đánh giá chất lượng">Đánh giá chất lượng</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loại</TableHead>
                <TableHead>Người đánh giá</TableHead>
                <TableHead>Đối tượng</TableHead>
                <TableHead>Nội dung</TableHead>
                <TableHead>Điểm</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(r => (
                <TableRow key={r.id}>
                  <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                  <TableCell className="font-medium text-foreground text-sm">{r.author}</TableCell>
                  <TableCell className="text-sm">{r.target}</TableCell>
                  <TableCell className="text-sm max-w-[200px] truncate">{r.content}</TableCell>
                  <TableCell>
                    {r.rating ? (
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={cn("w-3.5 h-3.5", i < r.rating! ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted")} />
                        ))}
                      </div>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.date}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("text-xs",
                      r.status === "Hiển thị" && "border-[hsl(var(--success))] text-[hsl(var(--success))]",
                      r.status === "Ẩn" && "border-muted-foreground text-muted-foreground",
                    )}>{r.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => toggleVisibility(r.id)}>
                        {r.status === "Hiển thị" ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedReview(r); setReplyText(r.reply || ""); }}>
                        {r.reply ? <MessageCircle className="w-4 h-4" /> : <Reply className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </CardContent>
      </Card>

      <Dialog open={!!selectedReview} onOpenChange={open => !open && setSelectedReview(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedReview && (
            <>
              <DialogHeader>
                <DialogTitle>Chi tiết đánh giá</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-foreground text-sm">{selectedReview.author}</p>
                    <p className="text-xs text-muted-foreground">{selectedReview.date}</p>
                  </div>
                  {selectedReview.rating && (
                    <div className="flex items-center gap-0.5 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn("w-4 h-4", i < selectedReview.rating! ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted")} />
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-foreground">{selectedReview.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">Đối tượng: {selectedReview.target}</p>
                </div>
                {selectedReview.reply && (
                  <div className="p-3 rounded-lg bg-primary/5 ml-6">
                    <p className="text-xs font-medium text-primary mb-1">Phản hồi của bạn</p>
                    <p className="text-sm text-foreground">{selectedReview.reply}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium mb-1">{selectedReview.reply ? "Sửa phản hồi" : "Trả lời"}</p>
                  <Textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Nhập phản hồi..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedReview(null)}>Đóng</Button>
                <Button onClick={() => { setSelectedReview(null); toast.success("Đã gửi phản hồi"); }}>Gửi phản hồi</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerReviews;
