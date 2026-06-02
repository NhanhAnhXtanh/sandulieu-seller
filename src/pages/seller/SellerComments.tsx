import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Search, MessageCircle, Reply, EyeOff, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Comment {
  id: string;
  author: string;
  target: string;
  content: string;
  date: string;
  status: "Hiển thị" | "Ẩn";
  reply?: string;
}

const newsComments: Comment[] = [
  { id: "BL-N01", author: "Trần Minh", target: "Xu hướng dữ liệu mở 2026", content: "Bài viết rất hữu ích, cung cấp nhiều thông tin giá trị về thị trường dữ liệu.", date: "06/04/2026", status: "Hiển thị" },
  { id: "BL-N02", author: "Nguyễn Hải", target: "Chính sách mới về dữ liệu cá nhân", content: "Cần thêm phân tích chi tiết về tác động đến doanh nghiệp nhỏ.", date: "05/04/2026", status: "Hiển thị" },
  { id: "BL-N03", author: "Lê Thảo", target: "Top 10 bộ dữ liệu được mua nhiều nhất Q1/2026", content: "Bài viết hay, mong có thêm phân tích theo ngành.", date: "04/04/2026", status: "Hiển thị", reply: "Cảm ơn bạn, chúng tôi sẽ bổ sung trong bài viết tới!" },
  { id: "BL-N04", author: "Phạm Đức", target: "Hướng dẫn sử dụng API Sandbox", content: "Hướng dẫn dễ hiểu, đã áp dụng thành công.", date: "03/04/2026", status: "Ẩn" },
];

const serviceComments: Comment[] = [
  { id: "BL-S01", author: "Nguyễn Văn An", target: "API Chỉ số CK Realtime", content: "Dữ liệu delay khoảng 2-3 giây so với sàn, cần cải thiện thêm.", date: "07/04/2026", status: "Hiển thị" },
  { id: "BL-S02", author: "Lê Hoàng", target: "Dataset BĐS TP.HCM", content: "Dữ liệu chi tiết, phân bổ theo quận huyện rất tiện cho phân tích.", date: "04/04/2026", status: "Hiển thị" },
  { id: "BL-S03", author: "CTCP ABC", target: "Gói IoT Nông nghiệp", content: "Cần thêm tài liệu hướng dẫn tích hợp API chi tiết hơn.", date: "03/04/2026", status: "Hiển thị", reply: "Chúng tôi đã cập nhật tài liệu mới, mời bạn tham khảo." },
  { id: "BL-S04", author: "Trần Quốc", target: "Dataset Tín dụng DN", content: "Mong muốn có thêm dữ liệu theo quý thay vì chỉ theo năm.", date: "02/04/2026", status: "Ẩn" },
  { id: "BL-S05", author: "FPT Data", target: "API Giao dịch Realtime", content: "Response format rõ ràng, dễ parse. Rất hài lòng.", date: "01/04/2026", status: "Hiển thị" },
];

const CommentTable = ({ comments: initialComments }: { comments: Comment[] }) => {
  const [items, setItems] = useState<Comment[]>(initialComments);
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<Comment | null>(null);
  const [replyText, setReplyText] = useState("");

  const filtered = items.filter(r => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return r.content.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.target.toLowerCase().includes(q);
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const toggleVisibility = (id: string) => {
    setItems(prev => prev.map(r => r.id === id ? { ...r, status: r.status === "Hiển thị" ? "Ẩn" : "Hiển thị" } : r));
    toast.success("Đã cập nhật trạng thái hiển thị");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm bình luận..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <div className="text-sm text-muted-foreground">
          Tổng: <span className="font-semibold text-foreground">{items.length}</span> · Hiển thị: <span className="font-semibold text-[hsl(var(--success))]">{items.filter(r => r.status === "Hiển thị").length}</span>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người bình luận</TableHead>
                <TableHead>Đối tượng</TableHead>
                <TableHead>Nội dung</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-foreground text-sm">{r.author}</TableCell>
                  <TableCell className="text-sm">{r.target}</TableCell>
                  <TableCell className="text-sm max-w-[250px] truncate">{r.content}</TableCell>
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
                      <Button variant="ghost" size="sm" onClick={() => { setSelected(r); setReplyText(r.reply || ""); }}>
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

      <Dialog open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader><DialogTitle>Chi tiết bình luận</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-foreground text-sm">{selected.author}</p>
                    <p className="text-xs text-muted-foreground">{selected.date}</p>
                  </div>
                  <p className="text-sm text-foreground">{selected.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">Đối tượng: {selected.target}</p>
                </div>
                {selected.reply && (
                  <div className="p-3 rounded-lg bg-primary/5 ml-6">
                    <p className="text-xs font-medium text-primary mb-1">Phản hồi của bạn</p>
                    <p className="text-sm text-foreground">{selected.reply}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium mb-1">{selected.reply ? "Sửa phản hồi" : "Trả lời"}</p>
                  <Textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Nhập phản hồi..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelected(null)}>Đóng</Button>
                <Button onClick={() => {
                  setItems(prev => prev.map(r => r.id === selected.id ? { ...r, reply: replyText } : r));
                  setSelected(null);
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

const SellerComments = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Bình luận</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý bình luận tin tức và dịch vụ dữ liệu</p>
      </div>

      <Tabs defaultValue="news">
        <TabsList>
          <TabsTrigger value="news">Tin tức</TabsTrigger>
          <TabsTrigger value="services">Dịch vụ dữ liệu</TabsTrigger>
        </TabsList>
        <TabsContent value="news" className="mt-4">
          <CommentTable comments={newsComments} />
        </TabsContent>
        <TabsContent value="services" className="mt-4">
          <CommentTable comments={serviceComments} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SellerComments;
