import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Search, Star, MessageCircle, Reply, Eye, Pencil, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ReplyItem { id: number; content: string; date: string; }
interface Rating {
  id: string;
  author: string;
  target: string;
  content: string;
  rating: number;
  date: string;
  replies: ReplyItem[];
}

const initialRatings: Rating[] = [
  { id: "DG-001", author: "CTCP Phân tích DL Việt", target: "Dataset Tín dụng DN", content: "Dữ liệu rất chính xác và cập nhật. API ổn định, response time nhanh. Recommend cho các đơn vị tài chính.", rating: 5, date: "08/04/2026", replies: [{ id: 1, content: "Cảm ơn quý khách đã tin tưởng sử dụng dịch vụ!", date: "08/04/2026" }] },
  { id: "DG-002", author: "Nguyễn Văn An", target: "API Chỉ số CK Realtime", content: "Dữ liệu delay khoảng 2-3 giây so với sàn, cần cải thiện thêm.", rating: 3, date: "07/04/2026", replies: [] },
  { id: "DG-003", author: "FPT Data Services", target: "Gói IoT Nông nghiệp", content: "Schema thay đổi không thông báo trước, gây lỗi pipeline. Cần cải thiện quy trình thông báo.", rating: 2, date: "05/04/2026", replies: [] },
  { id: "DG-004", author: "Lê Hoàng", target: "Dataset BĐS TP.HCM", content: "Dữ liệu chi tiết, phân bổ theo quận huyện rất tiện cho phân tích.", rating: 4, date: "04/04/2026", replies: [] },
  { id: "DG-005", author: "Vingroup Data Lab", target: "Dataset TMĐT", content: "Chất lượng dữ liệu tốt, cập nhật đều đặn hàng tuần.", rating: 4, date: "03/04/2026", replies: [] },
];

const SellerRatings = () => {
  const [ratings, setRatings] = useState<Rating[]>(initialRatings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRating, setSelectedRating] = useState<Rating | null>(null);
  const [newReply, setNewReply] = useState("");
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [viewDetail, setViewDetail] = useState<Rating | null>(null);

  const filtered = ratings.filter(r => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return r.content.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.target.toLowerCase().includes(q);
  });

  const avgRating = ratings.length > 0 ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : 0;

  const sendReply = () => {
    if (!selectedRating || !newReply.trim()) return;
    const item: ReplyItem = { id: Date.now(), content: newReply.trim(), date: new Date().toLocaleDateString("vi-VN") };
    setRatings(prev => prev.map(r => r.id === selectedRating.id ? { ...r, replies: [...r.replies, item] } : r));
    setSelectedRating(prev => prev ? { ...prev, replies: [...prev.replies, item] } : prev);
    setNewReply("");
    toast.success("Đã gửi phản hồi");
  };

  const saveEditReply = () => {
    if (!selectedRating || editingReplyId === null) return;
    setRatings(prev => prev.map(r => r.id === selectedRating.id ? { ...r, replies: r.replies.map(rp => rp.id === editingReplyId ? { ...rp, content: editingText } : rp) } : r));
    setSelectedRating(prev => prev ? { ...prev, replies: prev.replies.map(rp => rp.id === editingReplyId ? { ...rp, content: editingText } : rp) } : prev);
    setEditingReplyId(null);
    setEditingText("");
    toast.success("Đã cập nhật phản hồi");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Đánh giá chất lượng</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý đánh giá chất lượng dịch vụ dữ liệu từ khách hàng</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Tổng đánh giá</p><p className="text-2xl font-bold text-foreground mt-1">{ratings.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Điểm TB</p><div className="flex items-center gap-1 mt-1"><Star className="w-5 h-5 text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" /><span className="text-2xl font-bold text-foreground">{avgRating.toFixed(1)}</span></div></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Chưa trả lời</p><p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{ratings.filter(r => r.replies.length === 0).length}</p></CardContent></Card>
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
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setViewDetail(r)}><Eye className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedRating(r); setNewReply(""); setEditingReplyId(null); }}>
                        {r.replies.length > 0 ? <MessageCircle className="w-4 h-4" /> : <Reply className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Detail Dialog */}
      <Dialog open={!!viewDetail} onOpenChange={open => !open && setViewDetail(null)}>
        <DialogContent className="sm:max-w-lg">
          {viewDetail && (
            <>
              <DialogHeader><DialogTitle>Chi tiết đánh giá</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">{viewDetail.author}</p>
                    <p className="text-xs text-muted-foreground">{viewDetail.date}</p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("w-4 h-4", i < viewDetail.rating ? "text-[hsl(var(--warning))] fill-[hsl(var(--warning))]" : "text-muted")} />
                    ))}
                    <span className="text-sm text-muted-foreground ml-2">{viewDetail.rating}/5</span>
                  </div>
                  <p className="text-sm text-foreground">{viewDetail.content}</p>
                  <p className="text-xs text-muted-foreground">Sản phẩm: {viewDetail.target}</p>
                </div>
                {viewDetail.replies.map(rp => (
                  <div key={rp.id} className="p-3 rounded-lg bg-primary/5 ml-6">
                    <p className="text-xs font-medium text-primary mb-1">Phản hồi của bạn · {rp.date}</p>
                    <p className="text-sm text-foreground">{rp.content}</p>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={() => setViewDetail(null)}>Đóng</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reply Dialog */}
      <Dialog open={!!selectedRating} onOpenChange={open => !open && setSelectedRating(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedRating && (
            <>
              <DialogHeader>
                <DialogTitle>Phản hồi đánh giá</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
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
                {selectedRating.replies.map(rp => (
                  <div key={rp.id} className="p-3 rounded-lg bg-primary/5 ml-6">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-primary">Phản hồi của bạn · {rp.date}</p>
                      {editingReplyId !== rp.id && (
                        <Button variant="ghost" size="sm" className="h-6 px-2" onClick={() => { setEditingReplyId(rp.id); setEditingText(rp.content); }}>
                          <Pencil className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    {editingReplyId === rp.id ? (
                      <div className="space-y-2">
                        <Textarea value={editingText} onChange={e => setEditingText(e.target.value)} rows={3} />
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" size="sm" onClick={() => setEditingReplyId(null)}>Hủy</Button>
                          <Button size="sm" onClick={saveEditReply}>Lưu</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-foreground">{rp.content}</p>
                    )}
                  </div>
                ))}
                <div className="pt-2 border-t">
                  <Label className="text-sm font-medium mb-1">Gửi phản hồi mới</Label>
                  <Textarea value={newReply} onChange={e => setNewReply(e.target.value)} placeholder="Nhập phản hồi..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedRating(null)}>Đóng</Button>
                <Button onClick={sendReply} className="gap-2"><Send className="w-4 h-4" /> Gửi phản hồi</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRatings;
