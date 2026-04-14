import { useState } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Home, TrendingUp, Bell, Package, Plus, Tag, Box, Gavel, FileText,
  MessageSquare, Users, AlertTriangle, Wallet, FileSearch, Settings, Search,
  HelpCircle, LogOut, Shield, ChevronDown, List, ClipboardCheck,
  FileSignature, ShieldAlert, Star, ShieldCheck, DollarSign, HardDrive, Receipt,
  Newspaper, Globe, MessageCircle
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  path: string;
  badge: string | null;
  children?: { icon: React.ElementType; label: string; path: string }[];
}

interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

const sidebarGroups: SidebarGroup[] = [
  {
    label: "TỔNG QUAN",
    items: [
      { icon: Home, label: "Trang chủ", path: "/seller", badge: null },
      { icon: TrendingUp, label: "Doanh thu & Báo cáo", path: "/seller/revenue", badge: null },
      { icon: Bell, label: "Thông báo", path: "/seller/notifications", badge: "6" },
    ],
  },
  {
    label: "SẢN PHẨM DỮ LIỆU",
    items: [
      { icon: Package, label: "Sản phẩm của tôi", path: "/seller/products", badge: "18" },
      
      { icon: Tag, label: "Giá sản phẩm", path: "/seller/pricing", badge: null },
      { icon: ShieldCheck, label: "Xác thực nguồn gốc", path: "/seller/data-verification", badge: null },
      { icon: DollarSign, label: "Thẩm định giá", path: "/seller/valuation", badge: null },
      {
        icon: Box, label: "Sandbox", path: "/seller/sandbox", badge: null,
        children: [
          { icon: List, label: "Danh sách sandbox", path: "/seller/sandbox" },
          { icon: ClipboardCheck, label: "Đăng ký sử dụng", path: "/seller/sandbox/registrations" },
          { icon: HardDrive, label: "Phân vùng lưu trữ", path: "/seller/sandbox/storage" },
        ],
      },
    ],
  },
  {
    label: "GIAO DỊCH & KHÁCH HÀNG",
    items: [
      {
        icon: Gavel, label: "Đấu giá", path: "/seller/auctions", badge: "2",
        children: [
          { icon: List, label: "Phiên đấu giá", path: "/seller/auctions" },
          { icon: ClipboardCheck, label: "Đăng ký SP đấu giá", path: "/seller/auctions/submissions" },
        ],
      },
      { icon: FileText, label: "Đơn hàng nhận được", path: "/seller/orders", badge: null },
      { icon: FileSignature, label: "Hợp đồng", path: "/seller/contracts", badge: "3" },
      { icon: MessageSquare, label: "Nhu cầu mua (RFQ)", path: "/seller/rfq", badge: null },
      { icon: Users, label: "Khách hàng (CRM)", path: "/seller/crm", badge: "142" },
      {
        icon: Star, label: "Đánh giá & Bình luận", path: "/seller/reviews", badge: null,
        children: [
          { icon: Star, label: "Đánh giá", path: "/seller/ratings" },
          { icon: MessageCircle, label: "Bình luận", path: "/seller/comments" },
        ],
      },
      { icon: AlertTriangle, label: "Khiếu nại", path: "/seller/complaints", badge: "3" },
    ],
  },
  {
    label: "THÔNG TIN & HỖ TRỢ",
    items: [
      { icon: Newspaper, label: "Tin tức & Thông tin", path: "/seller/news", badge: null },
      { icon: Globe, label: "Hình thức mua bán", path: "/seller/trade-formats", badge: null },
      { icon: HelpCircle, label: "Câu hỏi thường gặp", path: "/seller/faq", badge: null },
      { icon: MessageCircle, label: "Phản ánh & Kiến nghị", path: "/seller/feedback", badge: null },
      
    ],
  },
  {
    label: "TÀI CHÍNH & HỆ THỐNG",
    items: [
      { icon: Wallet, label: "Ví & Thanh toán", path: "/seller/wallet", badge: null },
      { icon: Receipt, label: "Hóa đơn", path: "/seller/invoices", badge: null },
      { icon: List, label: "Danh mục", path: "/seller/categories", badge: null },
      { icon: ShieldAlert, label: "Tra cứu vi phạm", path: "/seller/violations", badge: null },
      { icon: FileSearch, label: "Audit log", path: "/seller/audit", badge: null },
      { icon: Settings, label: "Cài đặt tài khoản", path: "/seller/settings", badge: null },
    ],
  },
];
const SellerLayout = () => {
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === "/seller") return location.pathname === "/seller";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[240px] bg-navy-gradient text-primary-foreground flex flex-col shrink-0 overflow-hidden">
        {/* Logo */}
        <div className="px-4 py-4 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-full border-2 border-gold flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-gold" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium opacity-70 uppercase tracking-wider truncate">Trung tâm Dữ liệu Quốc gia</p>
            <p className="text-sm font-bold truncate">Sàn Dữ liệu Quốc gia</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-4 scrollbar-thin">
          {sidebarGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-50 px-3 mb-1">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const hasChildren = item.children && item.children.length > 0;
                  const isExpanded = expandedMenu === item.path || (hasChildren && location.pathname.startsWith(item.path));

                  if (hasChildren) {
                    return (
                      <div key={item.path}>
                        <button
                          onClick={() => setExpandedMenu(isExpanded ? null : item.path)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors group w-full",
                            isActive(item.path)
                              ? "bg-white/15 text-white font-medium"
                              : "text-white/70 hover:bg-white/10 hover:text-white"
                          )}
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          <ChevronDown className={cn("w-3 h-3 transition-transform", isExpanded && "rotate-180")} />
                        </button>
                        {isExpanded && (
                          <div className="ml-4 mt-0.5 space-y-0.5">
                            {item.children!.map(child => (
                              <Link
                                key={child.path}
                                to={child.path}
                                className={cn(
                                  "flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors",
                                  location.pathname === child.path
                                    ? "bg-white/15 text-white font-medium"
                                    : "text-white/60 hover:bg-white/10 hover:text-white"
                                )}
                              >
                                <child.icon className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{child.label}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors group",
                        isActive(item.path)
                          ? "bg-white/15 text-white font-medium"
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span className="truncate flex-1">{item.label}</span>
                      {item.badge && (
                        <Badge
                          variant={item.badge === "Mới" ? "default" : "secondary"}
                          className={cn(
                            "text-[10px] px-1.5 py-0 h-5 shrink-0",
                            item.badge === "Mới"
                              ? "bg-info text-info-foreground"
                              : "bg-white/20 text-white"
                          )}
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User at bottom */}
        <div className="px-3 py-3 border-t border-white/10 flex items-center gap-3">
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarFallback className="bg-gold text-navy-dark text-xs font-bold">TM</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">Trần Thị Mai</p>
            <p className="text-[11px] opacity-60 truncate">CTCP Dữ liệu Tài chính...</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-white/60 hover:text-white hover:bg-white/10 h-7 w-7"
            onClick={() => navigate("/login")}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b flex items-center justify-between px-6 bg-card shrink-0">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-xs font-semibold border-navy text-foreground">
              BÊN BÁN
            </Badge>
            <span className="text-sm text-muted-foreground">Sàn Dữ liệu Quốc gia</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm dịch vụ, bộ dữ liệu, giao dịch..."
                className="pl-9 h-9 text-sm"
              />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <HelpCircle className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Settings className="w-4 h-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-info text-info-foreground text-xs font-bold">TM</AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden lg:block">
                    <p className="text-sm font-medium leading-none">Trần Thị Mai</p>
                    <p className="text-[11px] text-muted-foreground">CTCP Dữ liệu Tài chính Việt</p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/seller/settings")}>
                  <Settings className="w-4 h-4 mr-2" /> Cài đặt
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/login")}>
                  <LogOut className="w-4 h-4 mr-2" /> Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-muted/30">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
