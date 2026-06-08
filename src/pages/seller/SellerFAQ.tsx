import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from "@/components/ui/accordion";
import { Search, HelpCircle } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  { id: "1", category: "Tài khoản", question: "Làm thế nào để đăng ký tài khoản nhà cung cấp dữ liệu?", answer: "Bạn có thể đăng ký tài khoản bằng cách nhập form thông tin hoặc xác thực qua VNeID. Sau khi đăng ký, tài khoản sẽ được xét duyệt trong vòng 1-3 ngày làm việc. Bạn sẽ nhận thông báo qua email khi tài khoản được kích hoạt." },
  { id: "2", category: "Tài khoản", question: "Tôi quên mật khẩu, phải làm sao?", answer: "Tại trang đăng nhập, chọn 'Quên mật khẩu'. Nhập email đã đăng ký, hệ thống sẽ gửi link đặt lại mật khẩu. Link có hiệu lực trong 24 giờ." },
  { id: "3", category: "Sản phẩm", question: "Quy trình đăng ký sản phẩm dữ liệu mới như thế nào?", answer: "Vào menu Sản phẩm > Tạo sản phẩm mới. Điền thông tin mô tả, chọn danh mục, cấu hình giá. Sản phẩm sẽ ở trạng thái 'Chờ duyệt' và được CB-SDL xem xét trong 2-5 ngày làm việc." },
  { id: "4", category: "Sản phẩm", question: "Có bao nhiêu hình thức bán dữ liệu?", answer: "Sàn hỗ trợ 5 hình thức: Gói dữ liệu (Dataset), Dịch vụ API, Dịch vụ phân tích, Streaming Data và Sandbox/Clean Room. Mỗi hình thức có mô hình giá và SLA riêng." },
  { id: "5", category: "Giao dịch", question: "Quy trình đấu giá dữ liệu diễn ra như thế nào?", answer: "Seller tạo phiên đấu giá với giá khởi điểm, thời gian bắt đầu/kết thúc. Buyer đặt giá trong thời gian đấu giá. Kết thúc phiên, người trả giá cao nhất sẽ được chọn và tiến hành ký hợp đồng." },
  { id: "6", category: "Giao dịch", question: "Hợp đồng được ký số như thế nào?", answer: "Hợp đồng được ký số điện tử qua các nhà cung cấp chứng thư số (VNPT-CA, Viettel-CA...). Bạn cần cấu hình thông tin ký số tại Cài đặt > tab Ký số trước khi ký." },
  { id: "7", category: "Thanh toán", question: "Phí dịch vụ của Sàn là bao nhiêu?", answer: "Phí dịch vụ dao động từ 3-10% tùy theo loại giao dịch và gói thành viên. Seller Platinum được ưu đãi giảm 50% phí. Chi tiết phí xem tại menu Ví & Thanh toán." },
  { id: "8", category: "Thanh toán", question: "Khi nào tôi nhận được thanh toán?", answer: "Thanh toán được xử lý T+3 (3 ngày làm việc sau khi giao dịch hoàn tất). Tiền sẽ chuyển vào ví SDL, bạn có thể rút về tài khoản ngân hàng bất cứ lúc nào." },
  { id: "9", category: "Bảo mật", question: "Dữ liệu của tôi được bảo vệ như thế nào trên Sandbox?", answer: "Sandbox áp dụng các biện pháp: dữ liệu không rời nguồn, Differential Privacy (Laplace noise), k-anonymity (≥100), audit trail NDAChain. Kết quả export cần được phê duyệt." },
  { id: "10", category: "Kỹ thuật", question: "API có giới hạn rate limit không?", answer: "Có. Rate limit mặc định: 100 requests/phút (Basic), 1000 requests/phút (Pro), 10000 requests/phút (Enterprise). Có thể tùy chỉnh theo nhu cầu." },
];

const categories = ["Tất cả", "Tài khoản", "Sản phẩm", "Giao dịch", "Thanh toán", "Bảo mật", "Kỹ thuật"];

const categoryColors: Record<string, { badge: string; activeBadge: string }> = {
  "Tài khoản":  { badge: "border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100",       activeBadge: "bg-blue-600 text-white border-blue-600 hover:bg-blue-700" },
  "Sản phẩm":   { badge: "border-green-300 text-green-700 bg-green-50 hover:bg-green-100",   activeBadge: "bg-green-600 text-white border-green-600 hover:bg-green-700" },
  "Giao dịch":  { badge: "border-purple-300 text-purple-700 bg-purple-50 hover:bg-purple-100", activeBadge: "bg-purple-600 text-white border-purple-600 hover:bg-purple-700" },
  "Thanh toán": { badge: "border-orange-300 text-orange-700 bg-orange-50 hover:bg-orange-100", activeBadge: "bg-orange-600 text-white border-orange-600 hover:bg-orange-700" },
  "Bảo mật":    { badge: "border-red-300 text-red-700 bg-red-50 hover:bg-red-100",           activeBadge: "bg-red-600 text-white border-red-600 hover:bg-red-700" },
  "Kỹ thuật":   { badge: "border-teal-300 text-teal-700 bg-teal-50 hover:bg-teal-100",       activeBadge: "bg-teal-600 text-white border-teal-600 hover:bg-teal-700" },
  "Tất cả":     { badge: "border-slate-300 text-slate-700 bg-slate-50 hover:bg-slate-100",   activeBadge: "bg-slate-700 text-white border-slate-700 hover:bg-slate-800" },
};

const SellerFAQ = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  const filtered = faqData.filter(f => {
    const matchSearch = f.question.toLowerCase().includes(search.toLowerCase()) || f.answer.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "Tất cả" || f.category === activeCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><HelpCircle className="w-8 h-8" /> Câu hỏi thường gặp</h1>
        <p className="text-base text-muted-foreground mt-1">Tìm câu trả lời nhanh cho các thắc mắc phổ biến</p>
      </div>

      <div className="relative max-w-lg">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Tìm kiếm câu hỏi..." className="pl-9 h-10" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <Badge key={cat} variant={activeCategory === cat ? "default" : "outline"} className="cursor-pointer px-3 py-1" onClick={() => setActiveCategory(cat)}>
            {cat}
          </Badge>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
        {categories.map(cat => {
          const c = categoryColors[cat];
          const isActive = activeCategory === cat;
          return (
            <Badge key={cat} variant="outline" className={`cursor-pointer px-3 py-1 transition-colors ${isActive ? c.activeBadge : c.badge}`} onClick={() => setActiveCategory(cat)}>
              {cat}
            </Badge>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-4">
          {filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Không tìm thấy câu hỏi phù hợp</p>
          ) : (
            <Accordion type="multiple" className="w-full">
              {filtered.map(faq => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`shrink-0 text-xs ${categoryColors[faq.category]?.badge ?? ""}`}>{faq.category}</Badge>
                      <span>{faq.question}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pl-[72px]">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerFAQ;
