import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Gavel, Search, Plus, Clock, TrendingUp, Users,
  ArrowUpRight, Activity, Zap, Edit, Trash2, Eye
} from "lucide-react";

const auctionStats = [
  { label: "Đang diễn ra", value: "2", icon: Zap, color: "text-[hsl(var(--success))]" },
  { label: "Tổng doanh thu đấu giá", value: "8.420.000.000 đ", icon: TrendingUp, color: "text-[hsl(var(--info))]" },
  { label: "Phiên đã hoàn thành", value: "14", icon: Gavel, color: "text-[hsl(var(--gold))]" },
  { label: "Tỷ lệ thành công", value: "92,8%", icon: Users, color: "text-[hsl(var(--primary))]" },
];

const initialAuctions = [
  { id: "AUC-2026-0412", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", status: "live", startPrice: "500.000.000 đ", currentPrice: "1.240.000.000 đ", changePercent: "+148% so với khởi điểm", bidders: 8, bids: 24, timeLeft: "2d 14h 32m", progress: 62, topBidder: "CTCP Chứng khoán SSI", topBidTime: "Đặt lúc 14:32:08 hôm nay", isOwner: true },
  { id: "AUC-2026-0418", name: "Báo cáo tín dụng SME toàn quốc Q1/2026", status: "live", startPrice: "300.000.000 đ", currentPrice: "680.000.000 đ", changePercent: "+127% so với khởi điểm", bidders: 5, bids: 18, timeLeft: "5d 2h 11m", progress: 38, topBidder: "Ngân hàng TMCP BIDV", topBidTime: "Đặt lúc 14:32:08 hôm nay", isOwner: false },
  { id: "AUC-2026-0420", name: "Dữ liệu hành vi người tiêu dùng FMCG 2025", status: "upcoming", startPrice: "250.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 3d 8h", progress: 0, topBidder: "—", topBidTime: "", isOwner: true },
  { id: "AUC-2026-0422", name: "Dataset logistics vận tải Bắc-Nam Q1/2026", status: "upcoming", startPrice: "180.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 5d 12h", progress: 0, topBidder: "—", topBidTime: "", isOwner: true },
  { id: "AUC-2026-0425", name: "Dữ liệu thời tiết & nông nghiệp ĐBSCL 2024-2025", status: "upcoming", startPrice: "120.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 7d 4h", progress: 0, topBidder: "—", topBidTime: "", isOwner: true },
  { id: "AUC-2026-0401", name: "Dữ liệu giao dịch thẻ tín dụng 2024-2025", status: "ended", startPrice: "200.000.000 đ", currentPrice: "3.150.000.000 đ", changePercent: "", bidders: 12, bids: 42, timeLeft: "Kết thúc 28/03/2026", progress: 100, topBidder: "VietinBank", topBidTime: "", isOwner: true },
  { id: "AUC-2026-0395", name: "Dataset giao dịch BĐS TP.HCM 2023-2025", status: "ended", startPrice: "400.000.000 đ", currentPrice: "1.850.000.000 đ", changePercent: "", bidders: 15, bids: 36, timeLeft: "Kết thúc 25/03/2026", progress: 100, topBidder: "Vingroup Data Lab", topBidTime: "", isOwner: true },
  { id: "AUC-2026-0380", name: "Dữ liệu khảo sát thị trường lao động 2025", status: "cancelled", startPrice: "150.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Đã hủy 20/03/2026", progress: 0, topBidder: "—", topBidTime: "", isOwner: true },
];

const statusLabel = (status: string) => {
  switch (status) {
    case "live": return { text: "Đang diễn ra", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" };
    case "upcoming": return { text: "Sắp diễn ra", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" };
    case "ended": return { text: "Đã kết thúc", className: "bg-muted text-muted-foreground" };
    case "cancelled": return { text: "Đã hủy", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]" };
    default: return { text: "", className: "" };
  }
};

const SellerAuctions = () => {
  const [filter, setFilter] = useState("all");
  const [auctions, setAuctions] = useState(initialAuctions);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const navigate = useNavigate();

  const filtered = filter === "all" ? auctions : auctions.filter(a => a.status === filter);

  const counts: Record<string, number> = {
    all: auctions.length,
    live: auctions.filter(a => a.status === "live").length,
    upcoming: auctions.filter(a => a.status === "upcoming").length,
    ended: auctions.filter(a => a.status === "ended").length,
    cancelled: auctions.filter(a => a.status === "cancelled").length,
  };

  const filterTabs = [
    { key: "all", label: "Tất cả" },
    { key: "live", label: "Đang diễn ra" },
    { key: "upcoming", label: "Sắp diễn ra" },
    { key: "ended", label: "Đã kết thúc" },
    { key: "cancelled", label: "Đã hủy" },
  ];

  const handleDelete = () => {
    if (deleteTarget) {
      setAuctions(prev => prev.filter(a => a.id !== deleteTarget));
    }
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  const getDetailUrl = (a: typeof auctions[0]) => {
    if (a.status === "live" || a.status === "ended") return `/seller/auctions/${a.id}`;
    return `/seller/auctions/${a.id}/view`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đấu giá dữ liệu</h1>
          <p className="text-base text-muted-foreground mt-2">Tổ chức phiên đấu giá minh bạch với nhiều vòng và cấu hình bước giá</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="default">
            <Clock className="w-4 h-4 mr-2" />Lịch sử đấu giá
          </Button>
          <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]" onClick={() => navigate("/seller/auctions/new")}>
            <Plus className="w-4 h-4 mr-2" />Tạo phiên đấu giá
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {auctionStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Tìm phiên đấu giá..." className="pl-9 h-10 text-base" />
        </div>
        <div className="flex gap-2">
          {filterTabs.map(f => (
            <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="default" onClick={() => setFilter(f.key)}>
              {f.label}
              <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0 min-w-[20px]">{counts[f.key]}</Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Auction cards */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.map(a => {
          const sl = statusLabel(a.status);
          return (
            <Card key={a.id} className={`hover:shadow-md transition-shadow ${a.status === "live" ? "border-[hsl(var(--success))]/30" : ""}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-mono text-sm text-muted-foreground">{a.id}</span>
                        {a.status === "live" && (
                          <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] animate-pulse">
                            <Activity className="w-3 h-3 mr-1" />LIVE
                          </Badge>
                        )}
                        <Badge className={sl.className}>{sl.text}</Badge>
                      </div>
                      <h3 className="text-lg font-bold text-foreground">{a.name}</h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{a.bidders} người đấu giá</span>
                        <span className="flex items-center gap-1"><Gavel className="w-3.5 h-3.5" />{a.bids} lượt đặt</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{a.timeLeft}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {/* Live: Theo dõi trực tiếp */}
                    {a.status === "live" && (
                      <Button variant="outline" size="default" onClick={() => navigate(getDetailUrl(a))}>
                        Theo dõi trực tiếp <ArrowUpRight className="w-4 h-4 ml-1" />
                      </Button>
                    )}
                    {/* Upcoming: Xem chi tiết, Chỉnh sửa, Xóa */}
                    {a.status === "upcoming" && (
                      <>
                        <Button variant="outline" size="default" onClick={() => navigate(getDetailUrl(a))}>
                          <Eye className="w-4 h-4 mr-1" />Xem chi tiết
                        </Button>
                        <Button variant="outline" size="default" onClick={() => navigate(`/seller/auctions/${a.id}/edit`)}>
                          <Edit className="w-4 h-4 mr-1" />Chỉnh sửa
                        </Button>
                        <Button variant="outline" size="default" className="text-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive))]" onClick={() => { setDeleteTarget(a.id); setDeleteOpen(true); }}>
                          <Trash2 className="w-4 h-4 mr-1" />Xóa
                        </Button>
                      </>
                    )}
                    {/* Ended: Xem chi tiết */}
                    {a.status === "ended" && (
                      <Button variant="outline" size="default" onClick={() => navigate(getDetailUrl(a))}>
                        <Eye className="w-4 h-4 mr-1" />Xem chi tiết
                      </Button>
                    )}
                    {/* Cancelled: Xem chi tiết */}
                    {a.status === "cancelled" && (
                      <Button variant="outline" size="default" onClick={() => navigate(getDetailUrl(a))}>
                        <Eye className="w-4 h-4 mr-1" />Xem chi tiết
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Giá khởi điểm</p>
                    <p className="text-lg font-bold text-foreground mt-1">{a.startPrice}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Giá hiện tại / thắng cuộc</p>
                    <p className={`text-lg font-bold mt-1 ${a.status === "live" ? "text-[hsl(var(--success))]" : "text-foreground"}`}>{a.currentPrice}</p>
                    {a.changePercent && <p className="text-xs text-[hsl(var(--success))] mt-0.5">{a.changePercent}</p>}
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Người trả giá cao nhất</p>
                    <p className="text-lg font-bold text-foreground mt-1">{a.topBidder}</p>
                    {a.topBidTime && <p className="text-xs text-muted-foreground mt-0.5">{a.topBidTime}</p>}
                  </div>
                </div>

                {a.status === "live" && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Tiến trình phiên đấu giá</span>
                    <Progress value={a.progress} className="h-2 flex-1" />
                    <span className="text-sm font-semibold text-foreground">{a.progress}%</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">Không có phiên đấu giá nào</div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa phiên đấu giá</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa phiên đấu giá <strong>{deleteTarget}</strong>? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete}>Xác nhận xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctions;
