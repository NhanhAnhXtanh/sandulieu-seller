import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Building, Globe, Users, CreditCard, Shield, Bell, Monitor,
  Camera
} from "lucide-react";

const tabs = [
  { id: "profile", label: "Hồ sơ nhà cung cấp", icon: Building },
  { id: "storefront", label: "Storefront & SEO", icon: Globe },
  { id: "team", label: "Thành viên & Phân quyền", icon: Users },
  { id: "billing", label: "Thanh toán & Thuế", icon: CreditCard },
  { id: "security", label: "Bảo mật", icon: Shield },
  { id: "notifications", label: "Thông báo", icon: Bell },
  { id: "display", label: "Hiển thị & Ngôn ngữ", icon: Monitor },
];

const tags = ["Báo cáo tín dụng", "Chỉ số thị trường", "Phân tích rủi ro", "Chứng khoán", "Ngân hàng", "Fintech", "SME Analytics"];

const SellerSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Cài đặt tài khoản nhà cung cấp</h1>
        <p className="text-base text-muted-foreground mt-2">
          Quản lý hồ sơ doanh nghiệp, storefront, team, thanh toán & bảo mật
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-64 shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-base transition-colors text-left",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground font-medium"
                  : "hover:bg-muted text-muted-foreground"
              )}
            >
              <tab.icon className="w-5 h-5 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "profile" && <ProfileTab />}
          {activeTab === "storefront" && <PlaceholderTab title="Storefront & SEO" desc="Cấu hình trang giới thiệu công khai và tối ưu SEO" />}
          {activeTab === "team" && <PlaceholderTab title="Thành viên & Phân quyền" desc="Quản lý thành viên team và phân quyền truy cập" />}
          {activeTab === "billing" && <PlaceholderTab title="Thanh toán & Thuế" desc="Cấu hình phương thức thanh toán và thông tin thuế" />}
          {activeTab === "security" && <PlaceholderTab title="Bảo mật" desc="Cài đặt xác thực 2 lớp, quản lý phiên đăng nhập" />}
          {activeTab === "notifications" && <PlaceholderTab title="Thông báo" desc="Tùy chỉnh cách nhận thông báo qua email, SMS, in-app" />}
          {activeTab === "display" && <PlaceholderTab title="Hiển thị & Ngôn ngữ" desc="Cài đặt ngôn ngữ, múi giờ, đơn vị tiền tệ" />}
        </div>
      </div>
    </div>
  );
};

const ProfileTab = () => (
  <Card>
    <CardHeader>
      <CardTitle className="text-xl flex items-center gap-2">
        <Building className="w-5 h-5" /> Hồ sơ nhà cung cấp dữ liệu
      </CardTitle>
      <CardDescription className="text-base">Hiển thị công khai trên storefront của bạn</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      {/* Logo */}
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
          DTC
        </div>
        <Button variant="outline" className="text-base h-10">
          <Camera className="w-4 h-4 mr-2" /> Đổi logo
        </Button>
      </div>

      {/* Name + MST */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-base font-medium mb-2 block">Tên nhà cung cấp *</label>
          <Input defaultValue="CTCP Dữ liệu Tài chính Việt" className="h-10 text-base" />
        </div>
        <div>
          <label className="text-base font-medium mb-2 block">
            MST
            <Badge className="ml-2 bg-emerald-100 text-emerald-700 text-xs">DMDC ✓</Badge>
          </label>
          <Input defaultValue="0316789012" className="h-10 text-base" readOnly />
        </div>
      </div>

      {/* Website + Sector */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-base font-medium mb-2 block">Website</label>
          <Input defaultValue="https://dltc.vn" className="h-10 text-base" />
        </div>
        <div>
          <label className="text-base font-medium mb-2 block">Lĩnh vực chính</label>
          <Select defaultValue="finance">
            <SelectTrigger className="h-10 text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="finance">Tài chính - Ngân hàng</SelectItem>
              <SelectItem value="health">Y tế</SelectItem>
              <SelectItem value="transport">Giao thông</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className="text-base font-medium mb-2 block">Giới thiệu ngắn</label>
        <Textarea
          defaultValue="CTCP Dữ liệu Tài chính Việt là nhà cung cấp dữ liệu hàng đầu về tài chính - ngân hàng - chứng khoán tại Việt Nam với hơn 18 sản phẩm dữ liệu được chứng nhận Gold bởi Hội đồng thẩm định SDL."
          className="min-h-[100px] text-base"
        />
      </div>

      {/* Tags */}
      <div>
        <label className="text-base font-medium mb-2 block">Phân loại tự đánh giá</label>
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <Badge key={t} variant="outline" className="text-sm px-3 py-1">{t}</Badge>
          ))}
          <Button variant="ghost" size="sm" className="text-sm">+ Thêm tag</Button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button className="text-base h-10 px-8">Lưu thay đổi</Button>
      </div>
    </CardContent>
  </Card>
);

const PlaceholderTab = ({ title, desc }: { title: string; desc: string }) => (
  <Card>
    <CardHeader>
      <CardTitle className="text-xl">{title}</CardTitle>
      <CardDescription className="text-base">{desc}</CardDescription>
    </CardHeader>
    <CardContent>
      <p className="text-base text-muted-foreground">Nội dung đang được phát triển...</p>
    </CardContent>
  </Card>
);

export default SellerSettings;
