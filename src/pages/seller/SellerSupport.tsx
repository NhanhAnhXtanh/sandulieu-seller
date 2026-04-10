import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Clock, CheckCircle, MessageSquare, Star, Phone, Mail,
  Headphones, Calendar, Plus, FileText, Paperclip, Users
} from "lucide-react";

const consultations = [
  { title: "Tư vấn định giá sản phẩm", by: "Chuyên gia Kinh tế SDL · 30 phút", icon: DollarIcon },
  { title: "Hỗ trợ tích hợp API & SDK", by: "Senior Engineer · 45 phút", icon: CodeIcon },
  { title: "Review chiến lược tháng", by: "Account Manager · 60 phút", icon: CalendarIcon },
  { title: "Đào tạo Clean Room & Privacy", by: "Data Privacy Specialist · 90 phút", icon: ShieldIcon },
];

function DollarIcon(p: any) { return <Users {...p} />; }
function CodeIcon(p: any) { return <Users {...p} />; }
function CalendarIcon(p: any) { return <Users {...p} />; }
function ShieldIcon(p: any) { return <Users {...p} />; }

const docs = [
  "Hướng dẫn định giá sản phẩm dữ liệu",
  "Chiến lược marketing cho Platinum Seller",
  "Tích hợp API cho seller",
  "Quy trình thẩm định & SLA",
  "Best practices bảo mật dữ liệu",
  "Chính sách phí & thanh toán",
];

const SellerSupport = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Hỗ trợ nhà cung cấp Premium</h1>
          <p className="text-base text-muted-foreground mt-2">
            Đội ngũ CB-SDL chuyên trách hỗ trợ Platinum Seller — phản hồi trong 1 giờ
          </p>
        </div>
        <Button className="text-base h-10">
          <Plus className="w-4 h-4 mr-2" /> Tạo ticket mới
        </Button>
      </div>

      {/* Platinum banner */}
      <div className="rounded-xl bg-navy-gradient text-primary-foreground p-8 flex items-center gap-6">
        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center shrink-0">
          <Headphones className="w-8 h-8 text-gold" />
        </div>
        <div>
          <Badge className="bg-gold/20 text-gold border-gold/30 mb-2">Dịch vụ Platinum</Badge>
          <h2 className="text-2xl font-bold">Priority Support 24/7</h2>
          <p className="text-base opacity-80 mt-1">
            Chuyên gia tư vấn định giá · Hỗ trợ kỹ thuật cấp cao · SLA phản hồi {"<"} 1 giờ
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Ticket đang mở", value: "1", icon: Clock },
          { label: "Đã giải quyết 2026", value: "84", icon: CheckCircle },
          { label: "Thời gian phản hồi TB", value: "38 phút", icon: MessageSquare },
          { label: "Mức hài lòng", value: "4,9 ★", icon: Star },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-3xl font-bold mt-1">{s.value}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <s.icon className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Account Manager */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Account Manager chuyên trách</CardTitle>
            <CardDescription className="text-base">Người phụ trách CTCP Dữ liệu Tài chính Việt</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 p-4 rounded-lg border">
              <Avatar className="w-14 h-14">
                <AvatarFallback className="bg-gold text-navy-dark text-lg font-bold">HN</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-lg font-bold">Hoàng Thị Ngọc</p>
                <p className="text-base text-muted-foreground">Senior Account Manager</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> 0912 345 678</span>
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> ngoc.ht@sdl.gov.vn</span>
                </div>
                <p className="text-sm text-emerald-600 mt-1">● Online · Phản hồi ngay</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button className="text-base h-10">
                <MessageSquare className="w-4 h-4 mr-2" /> Chat ngay
              </Button>
              <Button variant="outline" className="text-base h-10">
                <Phone className="w-4 h-4 mr-2" /> Gọi điện
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Consultation booking */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Đặt lịch tư vấn 1:1</CardTitle>
            <CardDescription className="text-base">Tư vấn định giá, chiến lược, tích hợp kỹ thuật</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {consultations.map((c) => (
              <div key={c.title} className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold">{c.title}</p>
                  <p className="text-sm text-muted-foreground">{c.by}</p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0">Đặt lịch</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Live Chat Widget */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Chat trực tuyến
          </CardTitle>
          <CardDescription className="text-base">Trao đổi trực tiếp với đội hỗ trợ</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg h-[300px] flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {[
                { from: "support", name: "Hoàng Thị Ngọc", time: "10:15", text: "Chào chị Mai, em có thể hỗ trợ gì cho chị ạ?" },
                { from: "user", name: "Trần Thị Mai", time: "10:16", text: "Em ơi, chị muốn hỏi về quy trình thẩm định giá sản phẩm mới." },
                { from: "support", name: "Hoàng Thị Ngọc", time: "10:17", text: "Dạ, chị có thể vào menu Thẩm định giá > Tạo yêu cầu mới. Em sẽ gửi chị tài liệu hướng dẫn chi tiết ạ." },
              ].map((msg, i) => (
                <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] p-3 rounded-lg ${msg.from === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                    <p className={`text-xs mb-1 ${msg.from === "user" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{msg.name} · {msg.time}</p>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t p-3 flex gap-2">
              <Input placeholder="Nhập tin nhắn..." className="flex-1 h-9" />
              <Button size="sm" className="h-9 gap-1"><MessageSquare className="w-3.5 h-3.5" /> Gửi</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* New ticket form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Tạo ticket mới</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Select>
                <SelectTrigger className="h-10 text-base">
                  <SelectValue placeholder="Loại vấn đề..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pricing">Tư vấn định giá</SelectItem>
                  <SelectItem value="api">Lỗi kỹ thuật API</SelectItem>
                  <SelectItem value="complaint">Khiếu nại khách hàng</SelectItem>
                  <SelectItem value="marketing">Hỗ trợ marketing</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="h-10 text-base">
                  <SelectValue placeholder="Mức độ ưu tiên..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Thấp (≤ 24h)</SelectItem>
                  <SelectItem value="medium">Trung bình (≤ 8h)</SelectItem>
                  <SelectItem value="high">Cao (≤ 1h)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Input placeholder="Tiêu đề ngắn gọn..." className="h-10 text-base" />
            <Textarea placeholder="Mô tả chi tiết vấn đề..." className="min-h-[100px] text-base" />
            <div className="flex gap-3">
              <Button variant="outline" className="text-base h-10">
                <Paperclip className="w-4 h-4 mr-2" /> Đính kèm file
              </Button>
              <Button className="text-base h-10 flex-1">Gửi ticket</Button>
            </div>
          </CardContent>
        </Card>

        {/* Seller docs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="w-5 h-5" /> Tài liệu seller
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {docs.map((d) => (
              <a
                key={d}
                href="#"
                className="flex items-center gap-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-base text-primary"
              >
                <FileText className="w-4 h-4 shrink-0" />
                {d}
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SellerSupport;
