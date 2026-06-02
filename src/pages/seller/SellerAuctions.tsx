import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Gavel, Search, Plus, Clock, TrendingUp, Users,
  ArrowUpRight, Activity, Zap, Edit, Trash2, Eye,
  History, BookOpen, HelpCircle, Shield, ArrowLeft, FileText
} from "lucide-react";
import { TablePagination, usePagination } from "@/components/TablePagination";

const auctionStats = [
  { label: "Đang diễn ra", value: "3", icon: Zap, color: "text-[hsl(var(--success))]" },
  { label: "Tổng doanh thu đấu giá", value: "8.420.000.000 đ", icon: TrendingUp, color: "text-[hsl(var(--info))]" },
  { label: "Phiên đã hoàn thành", value: "14", icon: Gavel, color: "text-[hsl(var(--gold))]" },
  { label: "Tỷ lệ thành công", value: "92,8%", icon: Users, color: "text-[hsl(var(--primary))]" },
];

const initialAuctions = [
  { id: "AUC-2026-0412", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", status: "live", startPrice: "500.000.000 đ", currentPrice: "1.240.000.000 đ", changePercent: "+148% so với khởi điểm", bidders: 8, bids: 24, timeLeft: "2d 14h 32m", progress: 62, topBidder: "CTCP Chứng khoán SSI", topBidTime: "Đặt lúc 14:32:08 hôm nay", isOwner: true, deposit: "100.000.000 đ", depositNum: 100000000 },
  { id: "AUC-2026-0418", name: "Báo cáo tín dụng SME toàn quốc Q1/2026", status: "live", startPrice: "300.000.000 đ", currentPrice: "680.000.000 đ", changePercent: "+127% so với khởi điểm", bidders: 5, bids: 18, timeLeft: "5d 2h 11m", progress: 38, topBidder: "Ngân hàng TMCP BIDV", topBidTime: "Đặt lúc 14:32:08 hôm nay", isOwner: false, deposit: "Không", depositNum: 0 },
  { id: "AUC-2026-0430", name: "Dữ liệu giao dịch TMĐT Shopee/Lazada Q1/2026", status: "live", startPrice: "200.000.000 đ", currentPrice: "450.000.000 đ", changePercent: "+125% so với khởi điểm", bidders: 6, bids: 12, timeLeft: "0d 0h 15m", progress: 98, topBidder: "Công ty của bạn", topBidTime: "Đặt lúc 15:45:00 hôm nay", isOwner: false, deposit: "50.000.000 đ", depositNum: 50000000 },
  { id: "AUC-2026-0420", name: "Dữ liệu hành vi người tiêu dùng FMCG 2025", status: "upcoming", startPrice: "250.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 3d 8h", progress: 0, topBidder: "—", topBidTime: "", isOwner: true, deposit: "80.000.000 đ", depositNum: 80000000 },
  { id: "AUC-2026-0422", name: "Dataset logistics vận tải Bắc-Nam Q1/2026", status: "upcoming", startPrice: "180.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 5d 12h", progress: 0, topBidder: "—", topBidTime: "", isOwner: true, deposit: "Không", depositNum: 0 },
  { id: "AUC-2026-0425", name: "Dữ liệu thời tiết & nông nghiệp ĐBSCL 2024-2025", status: "upcoming", startPrice: "120.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Bắt đầu sau 7d 4h", progress: 0, topBidder: "—", topBidTime: "", isOwner: false, deposit: "30.000.000 đ", depositNum: 30000000 },
  { id: "AUC-2026-0401", name: "Dữ liệu giao dịch thẻ tín dụng 2024-2025", status: "ended", startPrice: "200.000.000 đ", currentPrice: "3.150.000.000 đ", changePercent: "", bidders: 12, bids: 42, timeLeft: "Kết thúc 28/03/2026", progress: 100, topBidder: "VietinBank", topBidTime: "", isOwner: true, deposit: "200.000.000 đ", depositNum: 200000000 },
  { id: "AUC-2026-0395", name: "Dataset giao dịch BĐS TP.HCM 2023-2025", status: "ended", startPrice: "400.000.000 đ", currentPrice: "1.850.000.000 đ", changePercent: "", bidders: 15, bids: 36, timeLeft: "Kết thúc 25/03/2026", progress: 100, topBidder: "Vingroup Data Lab", topBidTime: "", isOwner: true, deposit: "150.000.000 đ", depositNum: 150000000 },
  { id: "AUC-2026-0380", name: "Dữ liệu khảo sát thị trường lao động 2025", status: "cancelled", startPrice: "150.000.000 đ", currentPrice: "—", changePercent: "", bidders: 0, bids: 0, timeLeft: "Đã hủy 20/03/2026", progress: 0, topBidder: "—", topBidTime: "", isOwner: true, deposit: "Không", depositNum: 0 },
];

const myBidHistory = [
  { id: "AUC-2026-0418", name: "Báo cáo tín dụng SME toàn quốc Q1/2026", status: "live", myBids: 3, myHighest: "680.000.000 đ", sessionHighest: "680.000.000 đ" },
  { id: "AUC-2026-0430", name: "Dữ liệu giao dịch TMĐT Shopee/Lazada Q1/2026", status: "live", myBids: 4, myHighest: "450.000.000 đ", sessionHighest: "450.000.000 đ" },
  { id: "AUC-2026-0401", name: "Dữ liệu giao dịch thẻ tín dụng 2024-2025", status: "ended", myBids: 6, myHighest: "2.800.000.000 đ", sessionHighest: "3.150.000.000 đ" },
  { id: "AUC-2026-0395", name: "Dataset giao dịch BĐS TP.HCM 2023-2025", status: "ended", myBids: 2, myHighest: "1.200.000.000 đ", sessionHighest: "1.850.000.000 đ" },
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
  const [onlyMine, setOnlyMine] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositAuction, setDepositAuction] = useState<typeof initialAuctions[0] | null>(null);
  const [policyTab, setPolicyTab] = useState("rules");
  const navigate = useNavigate();

  let filtered = filter === "all" ? auctions : auctions.filter(a => a.status === filter);
  if (onlyMine) filtered = filtered.filter(a => a.isOwner);
  const pg = usePagination(filtered);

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

  const handleLiveClick = (a: typeof auctions[0]) => {
    if (!a.isOwner && a.depositNum > 0) {
      setDepositAuction(a);
      setDepositOpen(true);
    } else {
      navigate(getDetailUrl(a));
    }
  };

  const handleDepositConfirm = () => {
    if (depositAuction) {
      navigate(getDetailUrl(depositAuction));
    }
    setDepositOpen(false);
    setDepositAuction(null);
  };

  const totalMyBids = myBidHistory.reduce((sum, b) => sum + b.myBids, 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đấu giá dữ liệu</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="default" onClick={() => { setPolicyTab("rules"); setPolicyOpen(true); }}>
            <Shield className="w-4 h-4 mr-2" />Chính sách
          </Button>
          <Button variant="outline" size="default" onClick={() => setGuideOpen(true)}>
            <HelpCircle className="w-4 h-4 mr-2" />Hướng dẫn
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
        <div className="flex items-center gap-2 mr-2">
          <Checkbox id="onlyMine" checked={onlyMine} onCheckedChange={(v) => setOnlyMine(!!v)} />
          <label htmlFor="onlyMine" className="text-sm font-medium text-foreground cursor-pointer whitespace-nowrap">Phiên của tôi</label>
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
        {pg.paged.map(a => {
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
                        {a.isOwner && (
                          <Badge variant="outline" className="border-[hsl(var(--primary))] text-[hsl(var(--primary))]">
                            Phiên của tôi
                          </Badge>
                        )}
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
                    {a.status === "live" && (
                      <Button variant="outline" size="default" onClick={() => handleLiveClick(a)}>
                        Theo dõi trực tiếp <ArrowUpRight className="w-4 h-4 ml-1" />
                      </Button>
                    )}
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
                    {a.status === "ended" && (
                      <Button variant="outline" size="default" onClick={() => navigate(getDetailUrl(a))}>
                        <Eye className="w-4 h-4 mr-1" />Xem chi tiết
                      </Button>
                    )}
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
        {filtered.length > 0 && (
          <Card><TablePagination page={pg.page} pageSize={pg.pageSize} total={pg.total} totalPages={pg.totalPages} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} className="border-t-0" /></Card>
        )}
      </div>


      {/* Note about rules */}
      <div className="text-center text-sm text-muted-foreground">
        Khi tham gia vào phiên đấu giá là đồng ý với{" "}
        <button onClick={() => { setPolicyTab("rules"); setPolicyOpen(true); }} className="text-[hsl(var(--primary))] underline hover:no-underline font-medium">
          Chính sách đấu giá
        </button>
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

      {/* Deposit confirmation dialog */}
      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[hsl(var(--warning))]" />
              Phiên đấu giá yêu cầu đặt cọc
            </DialogTitle>
            <DialogDescription>
              Phiên đấu giá <strong>{depositAuction?.name}</strong> yêu cầu đặt cọc để tham gia.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[hsl(var(--warning))]/10 border border-[hsl(var(--warning))]/20">
              <p className="text-base text-foreground">
                Bạn cần đặt cọc <strong className="text-[hsl(var(--warning))]">{depositAuction?.deposit}</strong> để tham gia vào phiên đấu giá này.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Số tiền đặt cọc sẽ được hoàn trả lại nếu bạn không đặt giá hoặc không phải là người chiến thắng đấu giá.
              </p>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Số tiền đặt cọc</span>
              <span className="font-bold text-foreground">{depositAuction?.deposit}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Nguồn trừ</span>
              <span className="font-medium text-foreground">Ví của bạn</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDepositOpen(false)}>Hủy</Button>
            <Button onClick={handleDepositConfirm}>Xác nhận đặt cọc & tham gia</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Auction history dialog */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Lịch sử đấu giá của tôi
            </DialogTitle>
            <DialogDescription>Danh sách các phiên bạn đã tham gia đấu giá</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-muted text-center">
              <p className="text-sm text-muted-foreground">Số phiên đặt giá</p>
              <p className="text-2xl font-bold text-foreground mt-1">{myBidHistory.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-muted text-center">
              <p className="text-sm text-muted-foreground">Số lần đặt giá</p>
              <p className="text-2xl font-bold text-foreground mt-1">{totalMyBids}</p>
            </div>
          </div>

          <ScrollArea className="max-h-[400px]">
            <div className="space-y-3">
              {myBidHistory.map(b => {
                const sl = statusLabel(b.status);
                return (
                  <Card key={b.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm text-muted-foreground">{b.id}</span>
                            <Badge className={sl.className}>{sl.text}</Badge>
                          </div>
                          <h4 className="font-semibold text-foreground">{b.name}</h4>
                          <div className="grid grid-cols-3 gap-4 mt-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Số lần đặt giá: </span>
                              <span className="font-semibold text-foreground">{b.myBids}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Giá cao nhất của tôi: </span>
                              <span className="font-semibold text-[hsl(var(--success))]">{b.myHighest}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Giá cao nhất phiên: </span>
                              <span className="font-semibold text-foreground">{b.sessionHighest}</span>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          {b.status === "live" ? (
                            <Button variant="outline" size="sm" onClick={() => { setHistoryOpen(false); navigate(`/seller/auctions/${b.id}`); }}>
                              Theo dõi trực tiếp <ArrowUpRight className="w-3 h-3 ml-1" />
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => { setHistoryOpen(false); navigate(`/seller/auctions/${b.id}`); }}>
                              <Eye className="w-3 h-3 mr-1" />Xem chi tiết
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Policy dialog with tabs */}
      <Dialog open={policyOpen} onOpenChange={setPolicyOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[hsl(var(--primary))]" />
              Chính sách đấu giá
            </DialogTitle>
            <DialogDescription>Chính sách, quy định và điều khoản đấu giá dữ liệu trên nền tảng</DialogDescription>
          </DialogHeader>
          <Tabs value={policyTab} onValueChange={setPolicyTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="rules">Quy định</TabsTrigger>
              <TabsTrigger value="terms">Điều khoản</TabsTrigger>
              <TabsTrigger value="privacy">Chính sách bảo mật</TabsTrigger>
              <TabsTrigger value="quality">Cam kết chất lượng</TabsTrigger>
            </TabsList>
            <TabsContent value="rules">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div>
                    <h3 className="font-bold text-base mb-2">1. Quy định chung</h3>
                    <p>Phiên đấu giá dữ liệu được tổ chức trên nền tảng nhằm đảm bảo tính minh bạch, công bằng và hiệu quả cho tất cả các bên tham gia. Mỗi phiên đấu giá có thời gian bắt đầu và kết thúc cố định, được công bố trước khi phiên bắt đầu.</p>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">2. Điều kiện tham gia</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người tham gia phải có tài khoản đã xác minh trên nền tảng.</li>
                      <li>Người tham gia phải đồng ý với các điều khoản sử dụng và quy định đấu giá.</li>
                      <li>Đối với phiên có yêu cầu đặt cọc, người tham gia phải thực hiện đặt cọc trước khi tham gia đấu giá.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">3. Quy định về đặt cọc</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Một số phiên đấu giá yêu cầu người tham gia phải đặt cọc một khoản tiền nhất định trước khi đặt giá.</li>
                      <li>Số tiền đặt cọc sẽ được trừ từ ví của người tham gia khi xác nhận tham gia phiên.</li>
                      <li>Tiền đặt cọc sẽ được hoàn trả nếu người tham gia không đặt giá hoặc không phải là người chiến thắng.</li>
                      <li>Đối với người chiến thắng, tiền đặt cọc sẽ được khấu trừ vào tổng số tiền cần thanh toán.</li>
                      <li>Chủ phiên đấu giá (người bán) không phải thực hiện đặt cọc.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">4. Quy định đặt giá</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Mỗi lần đặt giá phải cao hơn giá hiện tại và tuân theo bước giá quy định.</li>
                      <li>Không thể đặt giá trùng với mức giá đã có người đặt.</li>
                      <li>Mỗi lần đặt giá là cam kết mua, không thể rút lại sau khi đã đặt.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">5. Kết quả đấu giá</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người đặt giá cao nhất khi phiên kết thúc là người chiến thắng.</li>
                      <li>Phiên đấu giá chỉ thành công khi giá cao nhất đạt hoặc vượt giá bán tối thiểu.</li>
                      <li>Người chiến thắng phải thanh toán số tiền còn lại (= Giá đặt - Đặt cọc) trong thời hạn quy định.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">6. Vi phạm & xử lý</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Hành vi thao túng giá, thông đồng hoặc gian lận sẽ bị xử lý theo quy định.</li>
                      <li>Người vi phạm có thể bị khóa tài khoản và tịch thu tiền đặt cọc.</li>
                      <li>Mọi hành vi đáng ngờ có thể được báo cáo thông qua chức năng "Báo cáo gian lận".</li>
                    </ul>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="terms">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div>
                    <h3 className="font-bold text-base mb-2">1. Phạm vi áp dụng</h3>
                    <p>Điều khoản này áp dụng cho tất cả người dùng tham gia các phiên đấu giá dữ liệu trên nền tảng, bao gồm cả người bán (chủ phiên) và người mua (người đấu giá). Bằng việc tham gia đấu giá, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ toàn bộ các điều khoản này.</p>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">2. Quyền và nghĩa vụ của người bán</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người bán chịu trách nhiệm đảm bảo tính chính xác và hợp pháp của sản phẩm dữ liệu đấu giá.</li>
                      <li>Người bán cam kết bàn giao dữ liệu đầy đủ, đúng mô tả sau khi người mua hoàn tất thanh toán.</li>
                      <li>Người bán có quyền sử dụng công cụ can thiệp (gia hạn, điều chỉnh giá tối thiểu) trong khuôn khổ cho phép.</li>
                      <li>Người bán không được tự đặt giá trong phiên đấu giá do mình tạo hoặc nhờ bên thứ ba đặt giá nhằm nâng giá ảo.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">3. Quyền và nghĩa vụ của người mua</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người mua phải thanh toán đầy đủ số tiền trúng đấu giá trong thời hạn 48 giờ kể từ khi phiên kết thúc.</li>
                      <li>Người mua có quyền kiểm tra chất lượng dữ liệu trong vòng 7 ngày sau khi nhận bàn giao.</li>
                      <li>Nếu dữ liệu không đúng mô tả, người mua có quyền khiếu nại và yêu cầu hoàn tiền.</li>
                      <li>Mỗi lần đặt giá là cam kết mua có ràng buộc pháp lý, không được rút lại.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">4. Giải quyết tranh chấp</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Mọi tranh chấp phát sinh sẽ được giải quyết thông qua bộ phận hỗ trợ của nền tảng.</li>
                      <li>Trong trường hợp không thể hòa giải, tranh chấp sẽ được giải quyết tại tòa án có thẩm quyền theo pháp luật Việt Nam.</li>
                      <li>Nền tảng có quyền tạm giữ số tiền giao dịch cho đến khi tranh chấp được giải quyết.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">5. Miễn trừ trách nhiệm</h3>
                    <p>Nền tảng không chịu trách nhiệm đối với các tổn thất phát sinh từ việc sử dụng dữ liệu không đúng mục đích, các sự cố kỹ thuật ngoài tầm kiểm soát, hoặc các hành vi vi phạm của bên thứ ba.</p>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="privacy">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div>
                    <h3 className="font-bold text-base mb-2">1. Thu thập thông tin</h3>
                    <p>Trong quá trình đấu giá, nền tảng thu thập các thông tin cần thiết bao gồm: thông tin tài khoản, lịch sử đặt giá, thông tin giao dịch, địa chỉ IP và dữ liệu thiết bị truy cập. Các thông tin này được sử dụng để đảm bảo tính minh bạch và an toàn của phiên đấu giá.</p>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">2. Bảo vệ thông tin cá nhân</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Thông tin cá nhân của người tham gia được mã hóa và lưu trữ theo tiêu chuẩn bảo mật quốc tế.</li>
                      <li>Danh tính người đấu giá được hiển thị dưới dạng tên tổ chức/doanh nghiệp, không tiết lộ thông tin cá nhân.</li>
                      <li>Nền tảng không chia sẻ thông tin cá nhân với bên thứ ba mà không có sự đồng ý của người dùng.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">3. Bảo mật giao dịch</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Toàn bộ giao dịch đặt cọc và thanh toán được thực hiện qua kênh bảo mật SSL/TLS.</li>
                      <li>Thông tin ví và số dư tài khoản chỉ người dùng mới có quyền truy cập.</li>
                      <li>Mọi thay đổi trạng thái tài khoản đều được ghi nhận trong nhật ký audit.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">4. Quyền của người dùng</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người dùng có quyền yêu cầu xem, chỉnh sửa hoặc xóa thông tin cá nhân.</li>
                      <li>Người dùng có quyền từ chối nhận thông báo marketing nhưng vẫn nhận thông báo giao dịch.</li>
                      <li>Yêu cầu xóa dữ liệu sẽ được xử lý trong vòng 30 ngày làm việc.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">5. Lưu trữ dữ liệu</h3>
                    <p>Dữ liệu giao dịch đấu giá được lưu trữ tối thiểu 5 năm theo quy định pháp luật về lưu trữ hồ sơ giao dịch điện tử. Sau thời hạn này, dữ liệu có thể được ẩn danh hóa hoặc xóa bỏ theo yêu cầu.</p>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="quality">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div>
                    <h3 className="font-bold text-base mb-2">1. Cam kết về sản phẩm dữ liệu</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Tất cả sản phẩm dữ liệu đấu giá đều được thẩm định chất lượng trước khi đưa lên nền tảng.</li>
                      <li>Dữ liệu phải đáp ứng tiêu chuẩn về tính chính xác, đầy đủ và cập nhật.</li>
                      <li>Mô tả sản phẩm phải phản ánh đúng nội dung, định dạng và số lượng bản ghi thực tế.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">2. Quy trình thẩm định</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Mỗi sản phẩm dữ liệu trải qua ít nhất 2 vòng kiểm duyệt: kiểm tra kỹ thuật và kiểm tra nội dung.</li>
                      <li>Kiểm tra kỹ thuật: xác nhận định dạng, cấu trúc, tính toàn vẹn của dữ liệu.</li>
                      <li>Kiểm tra nội dung: đánh giá tính hợp pháp, tuân thủ quy định bảo vệ dữ liệu cá nhân.</li>
                      <li>Sản phẩm không đạt tiêu chuẩn sẽ bị từ chối và yêu cầu chỉnh sửa.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">3. Bảo hành sau mua</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người mua có 7 ngày để kiểm tra và xác nhận chất lượng dữ liệu sau khi nhận bàn giao.</li>
                      <li>Nếu phát hiện dữ liệu không đúng mô tả hoặc bị lỗi, người mua có quyền yêu cầu bồi thường hoặc hoàn tiền.</li>
                      <li>Nền tảng sẽ hỗ trợ giải quyết trong vòng 5 ngày làm việc kể từ khi nhận khiếu nại.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">4. Đánh giá và phản hồi</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Người mua được khuyến khích đánh giá chất lượng sản phẩm sau khi sử dụng.</li>
                      <li>Đánh giá giúp nâng cao uy tín người bán và cải thiện chất lượng dữ liệu trên nền tảng.</li>
                      <li>Sản phẩm có tỷ lệ đánh giá thấp sẽ được rà soát và có thể bị gỡ khỏi nền tảng.</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-2">5. Tuân thủ pháp luật</h3>
                    <p>Toàn bộ dữ liệu trên nền tảng tuân thủ Luật An toàn thông tin mạng, Nghị định về bảo vệ dữ liệu cá nhân và các quy định liên quan của pháp luật Việt Nam. Nền tảng cam kết phối hợp với cơ quan chức năng khi có yêu cầu.</p>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button onClick={() => setPolicyOpen(false)}>Đã hiểu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Guide dialog */}
      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[hsl(var(--info))]" />
              Hướng dẫn tham gia đấu giá
            </DialogTitle>
            <DialogDescription>Hướng dẫn chi tiết quy trình tham gia đấu giá dữ liệu</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[500px] pr-4">
            <div className="space-y-4 text-sm text-foreground">
              <div>
                <h3 className="font-bold text-base mb-2">📋 Bước 1: Chuẩn bị ví</h3>
                <p className="mb-2">Trước khi tham gia đấu giá, bạn cần đảm bảo ví có đủ số dư:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Nạp tiền vào ví:</strong> Vào menu <em>Ví</em> → chọn <em>Nạp tiền</em> → chọn phương thức thanh toán (chuyển khoản ngân hàng, VNPay, MoMo...) → nhập số tiền → xác nhận.</li>
                  <li><strong>Rút tiền từ ví:</strong> Vào menu <em>Ví</em> → chọn <em>Rút tiền</em> → nhập số tài khoản ngân hàng → nhập số tiền → xác nhận. Tiền sẽ được chuyển trong 1-3 ngày làm việc.</li>
                  <li><strong>Đặt cọc:</strong> Đối với phiên yêu cầu đặt cọc, số tiền đặt cọc sẽ tự động trừ từ ví khi bạn xác nhận tham gia. Số dư ví phải đủ để đặt cọc.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">🔨 Bước 2: Đặt giá</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Vào phiên đấu giá đang diễn ra → Click <strong>"Đặt giá"</strong>.</li>
                  <li>Hệ thống sẽ hiển thị giá mặc định = Giá cao nhất hiện tại + Bước giá.</li>
                  <li>Bạn có thể dùng nút <strong>+/-</strong> để tăng/giảm theo bước giá, hoặc nhập trực tiếp số tiền.</li>
                  <li>Số tiền nhập phải lớn hơn giá hiện tại và phải là bội số của bước giá.</li>
                  <li>Click <strong>"Xác nhận đặt giá"</strong> để hoàn tất.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">🏆 Bước 3: Thanh toán khi thắng đấu giá</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Khi phiên kết thúc, nếu bạn là người đặt giá cao nhất, hệ thống sẽ thông báo chiến thắng.</li>
                  <li>Đơn hàng sẽ tự động được tạo trong mục <em>Đơn hàng nhận được</em> với trạng thái <strong>"Chờ thanh toán"</strong>.</li>
                  <li>Số tiền cần thanh toán = Giá đặt thành công - Tiền đặt cọc (nếu có).</li>
                  <li>Thanh toán qua ví hoặc phương thức khác trong thời hạn quy định.</li>
                  <li>Sau khi thanh toán, sản phẩm dữ liệu sẽ được bàn giao cho bạn.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">💰 Hoàn đặt cọc</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Nếu bạn không đặt giá hoặc không phải người chiến thắng, tiền đặt cọc sẽ được hoàn lại vào ví.</li>
                  <li>Hoàn đặt cọc được thực hiện tự động ngay khi phiên đấu giá kết thúc.</li>
                </ul>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button onClick={() => setGuideOpen(false)}>Đã hiểu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctions;
