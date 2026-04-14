import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Search, Star, MessageCircle, Reply, EyeOff, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Rating {
  id: string;
  author: string;
  target: string;
  content: string;
  rating: number;
  date: string;
  status: "Hiển thị" | "Ẩn";
  reply?: string;
}

const initialRatings: Rating[] = [
  { id: "DG-001", author: "CTCP Phân tích DL Việt", target: "Dataset Tín dụng DN", content: "Dữ liệu rất chính xác và cập nhật. API ổn định, response time nhanh. Recommend cho các đơn vị tài chính.", rating: 5, date: "08/04/2026", status: "Hiển thị", reply: "Cảm ơn quý khách đã tin tưởng sử dụng dịch vụ!" },
  { id: "DG-002", author: "Nguyễn Văn An", target: "API Chỉ số CK Realtime", content: "Dữ liệu delay khoảng 2-3 giây so với sàn, cần cải thiện thêm.", rating: 3, date: "07/04/2026", status: "Hiển thị" },
  { id: "DG-003", author: "FPT Data Services", target: "Gói IoT Nông nghiệp", content: "Schema thay đổi không thông báo trước, gây lỗi pipeline. Cần cải thiện quy trình thông báo.", rating: 2, date: "05/04/2026", status: "Ẩn" },
  { id: "DG-004", author: "Lê Hoàng", target: "Dataset BĐS TP.HCM", content: "Dữ liệu chi tiết, phân bổ theo quận huyện rất tiện cho phân tích.", rating: 4, date: "04/04/2026", status: "Hiển thị" },
  { id: "DG-005", author: "Vingroup Data Lab", target: "Dataset TMĐT", content: "Chất lượng dữ liệu tốt, cập nhật đều đặn hàng tuần.", rating: 4, date: "03/04/2026", status: "Hiển thị" },
];

const SellerRatings = () => {
  const [ratings, setRatings] = useState<Rating[]>(initialRatings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRating, setSelectedRating] = useState<Rating | null>(null);
  const [replyText, setReplyText] = useState("");

  const filtered = ratings.filter(r => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return r.content.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.target.toLowerCase().includes(q);
  });

  const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

  const toggleVisibility = (id: string) => {
    setRatings(prev => prev.map(r => r.id === id ? { ...r, status: r.status === "Hiển thị" ? "Ẩn" : "Hiển thị" } : r));
    toast.success("Đã cập nhật trạng thái hiển thị");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Đánh giá chất lượng</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý đánh giá chất lượng dịch vụ dữ liệu từ khách hàng</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng đánh giá</p><p className="text-2xl font-bold text-foreground mt-1">{ratings.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Điểm TB</p><div className="flex items-center gap-1 mt-1"><Star className="w-5 h-5 text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" /><span className="text-2xl font-bold text-foreground">{avgRating.toFixed(1)}</span></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Đang hiển thị</p><p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{ratings.filter(r => r.status === "Hiển thị").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Chưa trả lời</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{ratings.filter(r => !r.reply).length}</p></CardContent></Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm đánh giá..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người đánh giá</TableHead>
                <TableHead>Sản phẩm / Dịch vụ</TableHead>
                <TableHead>Nội dung</TableHead>
                <TableHead>Điểm</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-foreground text-sm">{r.author}</TableCell>
                  <TableCell className="text-sm">{r.target}</TableCell>
                  <TableCell className="text-sm max-w-[200px] truncate">{r.content}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn("w-3.5 h-3.5", i < r.rating ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted")} />
                      ))}
                    </div>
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
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedRating(r); setReplyText(r.reply || ""); }}>
                        {r.reply ? <MessageCircle className="w-4 h-4" /> : <Reply className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedRating} onOpenChange={open => !open && setSelectedRating(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedRating && (
            <>
              <DialogHeader>
                <DialogTitle>Chi tiết đánh giá</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-foreground text-sm">{selectedRating.author}</p>
                    <p className="text-xs text-muted-foreground">{selectedRating.date}</p>
                  </div>
                  <div className="flex items-center gap-0.5 mb-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("w-4 h-4", i < selectedRating.rating ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted")} />
                    ))}
                  </div>
                  <p className="text-sm text-foreground">{selectedRating.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">Sản phẩm: {selectedRating.target}</p>
                </div>
                {selectedRating.reply && (
                  <div className="p-3 rounded-lg bg-primary/5 ml-6">
                    <p className="text-xs font-medium text-primary mb-1">Phản hồi của bạn</p>
                    <p className="text-sm text-foreground">{selectedRating.reply}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium mb-1">{selectedRating.reply ? "Sửa phản hồi" : "Trả lời"}</p>
                  <Textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Nhập phản hồi..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedRating(null)}>Đóng</Button>
                <Button onClick={() => {
                  setRatings(prev => prev.map(r => r.id === selectedRating.id ? { ...r, reply: replyText } : r));
                  setSelectedRating(null);
                  toast.success("Đã gửi phản hồi");
                }}>Gửi phản hồi</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRatings;
