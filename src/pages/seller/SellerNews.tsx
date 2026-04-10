import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Newspaper, Search, Star, Clock, Eye, Heart, Share2,
  ExternalLink, Globe, Phone, Mail, MapPin, Bookmark, BookmarkCheck
} from "lucide-react";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  views: number;
  bookmarked: boolean;
  image?: string;
}

const newsData: NewsItem[] = [
  { id: "1", title: "Chính sách mới về bảo vệ dữ liệu cá nhân áp dụng từ Q2/2026", summary: "Bộ Công an ban hành hướng dẫn chi tiết về quy trình xử lý dữ liệu cá nhân trên các sàn giao dịch dữ liệu quốc gia...", category: "Chính sách", date: "09/04/2026", views: 1245, bookmarked: false },
  { id: "2", title: "Sàn Dữ liệu Quốc gia đạt mốc 10.000 giao dịch trong Q1/2026", summary: "Với sự tham gia của hơn 500 nhà cung cấp dữ liệu, sàn đã vượt mốc 10.000 giao dịch thành công...", category: "Tin nổi bật", date: "08/04/2026", views: 3421, bookmarked: true },
  { id: "3", title: "Hướng dẫn tích hợp API v3.0 cho nhà cung cấp dữ liệu", summary: "Phiên bản API mới hỗ trợ streaming data, webhook notifications và cải thiện hiệu năng 40%...", category: "Kỹ thuật", date: "07/04/2026", views: 892, bookmarked: false },
  { id: "4", title: "Workshop: Định giá sản phẩm dữ liệu - Phương pháp và Thực tiễn", summary: "Sự kiện đào tạo miễn phí dành cho seller về cách định giá sản phẩm dữ liệu hiệu quả...", category: "Sự kiện", date: "06/04/2026", views: 567, bookmarked: true },
  { id: "5", title: "Cập nhật quy định về xác thực nguồn gốc dữ liệu", summary: "Từ 01/05/2026, tất cả sản phẩm dữ liệu mới phải trải qua quy trình xác thực nguồn gốc trước khi niêm yết...", category: "Chính sách", date: "05/04/2026", views: 2103, bookmarked: false },
  { id: "6", title: "Báo cáo thị trường dữ liệu Việt Nam 2025", summary: "Tổng quan thị trường dữ liệu Việt Nam với quy mô ước đạt 500 triệu USD, tăng trưởng 35% so với năm trước...", category: "Báo cáo", date: "04/04/2026", views: 4567, bookmarked: false },
];

const banners = [
  { id: 1, title: "Chương trình Platinum Seller 2026", desc: "Ưu đãi phí dịch vụ 50% cho seller mới", link: "#", type: "Khuyến mãi" },
  { id: 2, title: "Hội thảo An ninh Dữ liệu Quốc gia", desc: "15/04/2026 - Trung tâm Hội nghị Quốc gia", link: "#", type: "Sự kiện" },
  { id: 3, title: "Tài liệu hướng dẫn SDK v2.0", desc: "Tải xuống bộ SDK mới nhất cho nhà cung cấp", link: "#", type: "Tài liệu" },
];

const contacts = [
  { name: "Phòng Hỗ trợ Nhà cung cấp", phone: "1900 6868 (nhánh 2)", email: "seller-support@sdl.gov.vn", hours: "8:00 - 17:30 (T2-T6)" },
  { name: "Phòng Kỹ thuật API & Tích hợp", phone: "024 3824 5678", email: "tech@sdl.gov.vn", hours: "8:00 - 22:00 (T2-CN)" },
  { name: "Phòng Pháp chế & Hợp đồng", phone: "024 3824 5679", email: "legal@sdl.gov.vn", hours: "8:00 - 17:00 (T2-T6)" },
];

const categoryColors: Record<string, string> = {
  "Chính sách": "bg-blue-100 text-blue-700",
  "Tin nổi bật": "bg-amber-100 text-amber-700",
  "Kỹ thuật": "bg-purple-100 text-purple-700",
  "Sự kiện": "bg-green-100 text-green-700",
  "Báo cáo": "bg-red-100 text-red-700",
};

const SellerNews = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(
    Object.fromEntries(newsData.map(n => [n.id, n.bookmarked]))
  );

  const filteredNews = newsData.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.summary.toLowerCase().includes(search.toLowerCase())
  );

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tin tức & Thông tin</h1>
          <p className="text-base text-muted-foreground mt-1">Cập nhật tin tức nổi bật, banner và thông tin liên hệ</p>
        </div>
      </div>

      <Tabs defaultValue="news">
        <TabsList>
          <TabsTrigger value="news" className="gap-2"><Newspaper className="w-4 h-4" /> Tin tức nổi bật</TabsTrigger>
          <TabsTrigger value="banners" className="gap-2"><Globe className="w-4 h-4" /> Banner & Liên kết</TabsTrigger>
          <TabsTrigger value="contact" className="gap-2"><Phone className="w-4 h-4" /> Thông tin liên hệ</TabsTrigger>
        </TabsList>

        <TabsContent value="news" className="space-y-4 mt-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm kiếm tin tức..." className="pl-9 h-10" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="space-y-4">
            {filteredNews.map(news => (
              <Card key={news.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/seller/news/${news.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={categoryColors[news.category] || "bg-muted"}>{news.category}</Badge>
                        <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {news.date}</span>
                        <span className="text-sm text-muted-foreground flex items-center gap-1"><Eye className="w-3 h-3" /> {news.views.toLocaleString()}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">{news.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{news.summary}</p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); toggleBookmark(news.id); }}>
                        {bookmarks[news.id] ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); }}>
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="banners" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {banners.map(b => (
              <Card key={b.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <Badge variant="outline" className="mb-3">{b.type}</Badge>
                  <h3 className="font-semibold text-lg mb-1">{b.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{b.desc}</p>
                  <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="w-3.5 h-3.5" /> Xem chi tiết
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contact" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contacts.map((c, i) => (
              <Card key={i}>
                <CardContent className="p-5 space-y-3">
                  <h3 className="font-semibold text-lg">{c.name}</h3>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4" /> {c.phone}</p>
                    <p className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" /> {c.email}</p>
                    <p className="flex items-center gap-2 text-muted-foreground"><Clock className="w-4 h-4" /> {c.hours}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-semibold">Trung tâm Dữ liệu Quốc gia</p>
                  <p className="text-sm text-muted-foreground">Số 47 Phạm Văn Đồng, Cầu Giấy, Hà Nội</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SellerNews;
