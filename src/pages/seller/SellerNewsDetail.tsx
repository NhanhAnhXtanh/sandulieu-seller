import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, Clock, Eye, Heart, Share2, Bookmark, BookmarkCheck,
  MessageSquare, ThumbsUp, Send, Facebook, Twitter, Link2, Copy
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";

interface Comment {
  id: string;
  author: string;
  avatar: string;
  date: string;
  content: string;
  likes: number;
  liked: boolean;
}

const newsDetails: Record<string, { title: string; category: string; date: string; views: number; author: string; content: string }> = {
  "1": { title: "Chính sách mới về bảo vệ dữ liệu cá nhân áp dụng từ Q2/2026", category: "Chính sách", date: "09/04/2026", views: 1245, author: "Ban biên tập SDL",
    content: `Bộ Công an vừa ban hành Thông tư số 15/2026/TT-BCA hướng dẫn chi tiết về quy trình xử lý dữ liệu cá nhân trên các sàn giao dịch dữ liệu quốc gia.\n\nTheo đó, từ ngày 01/07/2026, tất cả các nhà cung cấp dữ liệu phải tuân thủ các quy định mới về:\n\n1. Phân loại dữ liệu cá nhân theo mức độ nhạy cảm\n2. Quy trình xin đồng ý của chủ thể dữ liệu\n3. Thời hạn lưu trữ và xóa dữ liệu\n4. Quy trình báo cáo sự cố dữ liệu\n\nNhà cung cấp có thời hạn 90 ngày để cập nhật hệ thống và quy trình nội bộ. SDL sẽ tổ chức các buổi hướng dẫn trực tuyến vào tuần tới.` },
  "2": { title: "Sàn Dữ liệu Quốc gia đạt mốc 10.000 giao dịch trong Q1/2026", category: "Tin nổi bật", date: "08/04/2026", views: 3421, author: "Phòng Truyền thông",
    content: `Với sự tham gia của hơn 500 nhà cung cấp dữ liệu, Sàn Dữ liệu Quốc gia đã vượt mốc 10.000 giao dịch thành công trong Quý 1 năm 2026.\n\nCác con số ấn tượng:\n- Tổng giá trị giao dịch: 45 tỷ VNĐ\n- Số sản phẩm dữ liệu: 2.500+\n- Tỷ lệ giao dịch thành công: 97,3%\n- Thời gian xử lý trung bình: 2,4 giờ` },
};

const commentsData: Comment[] = [
  { id: "1", author: "Nguyễn Văn Minh", avatar: "NM", date: "09/04/2026 15:30", content: "Rất hữu ích, cảm ơn ban biên tập!", likes: 5, liked: false },
  { id: "2", author: "Trần Thị Hoa", avatar: "TH", date: "09/04/2026 14:15", content: "Chúng tôi đã bắt đầu chuẩn bị cho các thay đổi này. Có tài liệu hướng dẫn chi tiết hơn không?", likes: 3, liked: true },
  { id: "3", author: "Lê Hoàng Nam", avatar: "LN", date: "08/04/2026 16:45", content: "Deadline 90 ngày có vẻ hơi gấp. Hy vọng SDL sẽ hỗ trợ tốt.", likes: 8, liked: false },
];

const SellerNewsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const news = id ? newsDetails[id] : null;
  const [bookmarked, setBookmarked] = useState(false);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(commentsData);
  const [newComment, setNewComment] = useState("");
  const [shareDialog, setShareDialog] = useState(false);
  const [commentLikes, setCommentLikes] = useState<Record<string, boolean>>(
    Object.fromEntries(commentsData.map(c => [c.id, c.liked]))
  );

  if (!news) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" className="gap-2" onClick={() => navigate("/seller/news")}>
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </Button>
        <p className="text-center text-muted-foreground py-12">Không tìm thấy bài viết</p>
      </div>
    );
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: Date.now().toString(),
      author: "Trần Thị Mai",
      avatar: "TM",
      date: new Date().toLocaleDateString("vi-VN") + " " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      content: newComment,
      likes: 0,
      liked: false,
    };
    setComments(prev => [comment, ...prev]);
    setNewComment("");
  };

  const toggleCommentLike = (commentId: string) => {
    setCommentLikes(prev => ({ ...prev, [commentId]: !prev[commentId] }));
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" className="gap-2" onClick={() => navigate("/seller/news")}>
        <ArrowLeft className="w-4 h-4" /> Quay lại Tin tức
      </Button>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-blue-100 text-blue-700">{news.category}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {news.date}</span>
            <span className="text-sm text-muted-foreground flex items-center gap-1"><Eye className="w-3 h-3" /> {news.views.toLocaleString()} lượt xem</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">{news.title}</h1>
          <p className="text-sm text-muted-foreground mb-4">Tác giả: {news.author}</p>

          <Separator className="mb-4" />

          <div className="prose prose-sm max-w-none text-foreground whitespace-pre-line">
            {news.content}
          </div>

          <Separator className="my-4" />

          <div className="flex items-center gap-3">
            <Button variant={liked ? "default" : "outline"} size="sm" className="gap-2" onClick={() => setLiked(!liked)}>
              <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} /> {liked ? "Đã thích" : "Thích"}
            </Button>
            <Button variant={bookmarked ? "default" : "outline"} size="sm" className="gap-2" onClick={() => setBookmarked(!bookmarked)}>
              {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {bookmarked ? "Đã lưu" : "Đánh dấu"}
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setShareDialog(true)}>
              <Share2 className="w-4 h-4" /> Chia sẻ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Bình luận ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Avatar className="w-9 h-9 shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">TM</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="Viết bình luận..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex justify-end">
                <Button size="sm" className="gap-2" onClick={handleAddComment} disabled={!newComment.trim()}>
                  <Send className="w-3.5 h-3.5" /> Gửi bình luận
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            {comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarFallback className="bg-muted text-xs">{c.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{c.author}</span>
                    <span className="text-xs text-muted-foreground">{c.date}</span>
                  </div>
                  <p className="text-sm mt-1">{c.content}</p>
                  <Button variant="ghost" size="sm" className="gap-1 mt-1 h-7 text-xs" onClick={() => toggleCommentLike(c.id)}>
                    <ThumbsUp className={`w-3 h-3 ${commentLikes[c.id] ? "fill-primary text-primary" : ""}`} />
                    {c.likes + (commentLikes[c.id] && !c.liked ? 1 : !commentLikes[c.id] && c.liked ? -1 : 0)}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <Dialog open={shareDialog} onOpenChange={setShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chia sẻ bài viết</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 gap-2"><Facebook className="w-4 h-4" /> Facebook</Button>
              <Button variant="outline" className="flex-1 gap-2"><Twitter className="w-4 h-4" /> Twitter</Button>
            </div>
            <div className="flex gap-2">
              <Input value={`https://sdl.gov.vn/news/${id}`} readOnly className="flex-1" />
              <Button variant="outline" size="icon"><Copy className="w-4 h-4" /></Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerNewsDetail;
