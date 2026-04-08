import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft, Upload, Plus, DollarSign, ShoppingCart, Eye, TrendingUp,
  Star, CheckCircle, Calendar, Clock, Database, FileText
} from "lucide-react";
import { Link } from "react-router-dom";

const SellerProductNew = () => {
  const [activeTab, setActiveTab] = useState<"detail" | "form">("detail");

  // Demo product detail view (like SP-TC-001)
  if (activeTab === "detail") {
    return (
      <div className="space-y-6">
        {/* Back link */}
        <Link to="/seller/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Quay lại Sản phẩm của tôi
        </Link>

        {/* Hero */}
        <div className="bg-navy-gradient rounded-xl p-8 text-primary-foreground relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 flex items-start justify-between">
            <div className="flex gap-5">
              <div className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <Database className="w-8 h-8 text-gold" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="text-sm opacity-80">SP-TC-001</span>
                  <Badge className="bg-success text-success-foreground">Đang bán</Badge>
                  <Badge className="bg-warning text-warning-foreground">Best Seller</Badge>
                  <Badge variant="outline" className="border-gold text-gold">Gold Certified</Badge>
                </div>
                <h1 className="text-2xl font-bold mb-2">Báo cáo tín dụng doanh nghiệp toàn diện</h1>
                <p className="text-sm opacity-80 max-w-2xl">
                  Phân tích tín dụng 360° cho doanh nghiệp · 842.000 DN trong cơ sở dữ liệu · Cập nhật hàng tuần · Phù hợp cho ngân hàng, tổ chức tài chính, quỹ đầu tư.
                </p>
                <div className="flex items-center gap-6 mt-4">
                  <div>
                    <p className="text-xs opacity-60">Giá</p>
                    <p className="text-lg font-bold text-gold">48.000.000 ₫/bộ/quý</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-60">Đã bán</p>
                    <p className="font-bold">142 lượt</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-60">Doanh thu 2026</p>
                    <p className="font-bold">2.840.000.000 ₫</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-60">Đánh giá</p>
                    <p className="font-bold flex items-center gap-1">
                      <Star className="w-4 h-4 text-warning fill-warning" /> 4,9/5 (48 reviews)
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2"
                onClick={() => setActiveTab("form")}>
                <FileText className="w-4 h-4" /> Chỉnh sửa
              </Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2">
                <Eye className="w-4 h-4" /> Xem như khách hàng
              </Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2">
                Tạm ngừng bán
              </Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { title: "Doanh thu tháng", value: "420.000.000 ₫", icon: DollarSign, change: "+18,5%", color: "bg-gold" },
            { title: "Đơn hàng tháng", value: "24", icon: ShoppingCart, change: "+12,2%", color: "bg-info" },
            { title: "Lượt xem", value: "12.480", icon: Eye, change: "+32,1%", color: "bg-success" },
            { title: "Conversion rate", value: "8,4%", icon: TrendingUp, change: "+2,4%", color: "bg-warning" },
          ].map((s) => (
            <Card key={s.title}>
              <CardContent className="p-5 flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.title}</p>
                  <p className="text-2xl font-bold mt-1">{s.value}</p>
                  <p className="text-sm text-success mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {s.change}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-5 h-5 text-primary-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Revenue chart + Product status */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Card className="xl:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Doanh thu 12 tháng</CardTitle>
                  <p className="text-sm text-muted-foreground">Tổng: 2.840.000.000 ₫ · Trung bình: 236.666.666 ₫/tháng</p>
                </div>
                <Badge variant="outline" className="text-success border-success gap-1">
                  <TrendingUp className="w-3 h-3" /> +32% YoY
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-32 flex items-end gap-1 mb-4">
                {[40, 45, 50, 42, 55, 60, 52, 65, 70, 75, 80, 95].map((h, i) => (
                  <div key={i} className="flex-1 bg-info/20 rounded-t" style={{ height: `${h}%` }}>
                    <div className="w-full bg-info rounded-t" style={{ height: `${h * 0.7}%` }} />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-4 pt-4 border-t">
                {[
                  { label: "Khách mới", value: "18", sub: "+6 tháng này", color: "text-success" },
                  { label: "Khách quay lại", value: "72%", sub: "+8% YoY", color: "text-success" },
                  { label: "Giá trị TB/đơn", value: "20.000.000 ₫", sub: "", color: "" },
                  { label: "Lifetime value", value: "142.000.000 ₫", sub: "", color: "" },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <p className="text-xs text-muted-foreground">{m.label}</p>
                    <p className="text-lg font-bold">{m.value}</p>
                    {m.sub && <p className={`text-xs ${m.color}`}>{m.sub}</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Trạng thái sản phẩm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Trạng thái", value: "Đang bán", dot: true },
                { label: "Chứng nhận", value: "Gold", badge: true },
                { label: "Ngày đăng", value: "12/01/2025" },
                { label: "Cập nhật lần cuối", value: "02/04/2026" },
                { label: "Tần suất cập nhật", value: "Hàng tuần" },
                { label: "Số bản ghi", value: "842.000" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  {item.dot ? (
                    <span className="flex items-center gap-1.5 font-medium text-success">
                      <span className="w-2 h-2 rounded-full bg-success" /> {item.value}
                    </span>
                  ) : item.badge ? (
                    <Badge className="bg-gold text-primary-foreground">{item.value}</Badge>
                  ) : (
                    <span className="font-medium">{item.value}</span>
                  )}
                </div>
              ))}
            </CardContent>

            <Separator />

            <CardContent className="pt-4 space-y-2">
              <p className="font-semibold text-sm">Cài đặt nhanh</p>
              {[
                { icon: DollarSign, label: "Chỉnh sửa giá" },
                { icon: Calendar, label: "Cấu hình lịch cập nhật" },
                { icon: TrendingUp, label: "Xem analytics chi tiết" },
              ].map((a) => (
                <Button key={a.label} variant="ghost" className="w-full justify-start gap-2 h-9">
                  <a.icon className="w-4 h-4" /> {a.label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Product info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Thông tin sản phẩm</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground">
              <strong>Báo cáo tín dụng doanh nghiệp toàn diện</strong> cung cấp phân tích 360° về sức khỏe tín dụng của hơn 842.000 doanh nghiệp đang hoạt động tại Việt Nam. Bao gồm điểm tín dụng (0-1000), xếp hạng AAA→CCC theo chuẩn S&P, lịch sử thanh toán, nợ xấu, và các chỉ số tài chính trọng yếu.
            </p>
            <div>
              <p className="font-semibold text-sm mb-2">Nội dung bộ dữ liệu</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "842.000 doanh nghiệp đang hoạt động",
                  "Điểm tín dụng 0-1000 (cập nhật hàng tuần)",
                  "Xếp hạng AAA → CCC theo chuẩn S&P",
                  "Lịch sử thanh toán 5 năm gần nhất",
                  "Nợ xấu nhóm 1-5 (nếu có)",
                  "Doanh thu & lợi nhuận 3 năm",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-success shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Form view (Tạo sản phẩm mới)
  return (
    <div className="space-y-6">
      <Link to="/seller/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Quay lại Sản phẩm của tôi
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Tạo sản phẩm mới</h1>
        <p className="text-muted-foreground mt-1">
          Điền thông tin sản phẩm dữ liệu bạn muốn chào bán trên Sàn Dữ liệu Quốc gia
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* Basic info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Tên sản phẩm *</Label>
                <Input placeholder="vd: Báo cáo tín dụng doanh nghiệp toàn diện" />
              </div>
              <div className="space-y-2">
                <Label>Mô tả sản phẩm *</Label>
                <Textarea placeholder="Mô tả chi tiết nội dung, phạm vi và giá trị của sản phẩm dữ liệu..." rows={4} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Danh mục *</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tai-chinh">Tài chính</SelectItem>
                      <SelectItem value="kinh-te">Kinh tế</SelectItem>
                      <SelectItem value="bat-dong-san">Bất động sản</SelectItem>
                      <SelectItem value="nhan-khau">Nhân khẩu học</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Định dạng dữ liệu *</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="api">API</SelectItem>
                      <SelectItem value="csv">CSV/Excel</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="database">Database dump</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tần suất cập nhật</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn tần suất" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Realtime</SelectItem>
                      <SelectItem value="daily">Hàng ngày</SelectItem>
                      <SelectItem value="weekly">Hàng tuần</SelectItem>
                      <SelectItem value="monthly">Hàng tháng</SelectItem>
                      <SelectItem value="quarterly">Hàng quý</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Số bản ghi</Label>
                  <Input placeholder="vd: 842.000" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Thông tin giá</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Giá cơ bản *</Label>
                  <Input placeholder="vd: 48.000.000" />
                </div>
                <div className="space-y-2">
                  <Label>Đơn vị *</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bo">/bộ</SelectItem>
                      <SelectItem value="thang">/tháng</SelectItem>
                      <SelectItem value="quy">/quý</SelectItem>
                      <SelectItem value="nam">/năm</SelectItem>
                      <SelectItem value="luot">/lượt truy vấn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Cho phép đấu giá</Label>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Có</SelectItem>
                    <SelectItem value="no">Không</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Sample data */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dữ liệu mẫu & Tài liệu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium">Tải lên dữ liệu mẫu</p>
                <p className="text-xs text-muted-foreground mt-1">CSV, JSON, Excel · Tối đa 50MB</p>
                <Button variant="outline" className="mt-3 gap-2">
                  <Plus className="w-4 h-4" /> Chọn file
                </Button>
              </div>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium">Tải lên tài liệu mô tả (Data Dictionary)</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, DOCX · Tối đa 20MB</p>
                <Button variant="outline" className="mt-3 gap-2">
                  <Plus className="w-4 h-4" /> Chọn file
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4">
              <p className="font-semibold">Hành động</p>
              <Button className="w-full gap-2 bg-info hover:bg-info/90 text-info-foreground">
                Gửi thẩm định
              </Button>
              <Button variant="outline" className="w-full gap-2">
                Lưu bản nháp
              </Button>
              <Button variant="ghost" className="w-full gap-2" onClick={() => setActiveTab("detail")}>
                <Eye className="w-4 h-4" /> Xem trước
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <p className="font-semibold">Lưu ý</p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span>Sản phẩm sẽ được Hội đồng thẩm định đánh giá trong 3-5 ngày</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span>Cung cấp dữ liệu mẫu giúp tăng tỷ lệ phê duyệt</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span>Phí nền tảng: 5% trên mỗi giao dịch</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SellerProductNew;
