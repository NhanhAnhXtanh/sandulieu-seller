import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  Gavel, Search, Plus, Eye, Clock, TrendingUp, Users, DollarSign,
  ArrowUpRight, Timer, Activity, Zap
} from "lucide-react";

const auctionStats = [
  { label: "Đang diễn ra", value: "2", icon: Zap, color: "text-[hsl(var(--success))]" },
  { label: "Tổng doanh thu đấu giá", value: "8.420.000.000 đ", icon: TrendingUp, color: "text-[hsl(var(--info))]" },
  { label: "Phiên đã hoàn thành", value: "14", icon: Gavel, color: "text-[hsl(var(--gold))]" },
  { label: "Tỷ lệ thành công", value: "92,8%", icon: Users, color: "text-[hsl(var(--primary))]" },
];

const auctions = [
  { id: "AUC-2026-0412", name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025", status: "live", startPrice: "500.000.000 đ", currentPrice: "1.240.000.000 đ", changePercent: "+148% so với khởi điểm", bidders: 8, bids: 24, timeLeft: "2d 14h 32m", progress: 62, topBidder: "CTCP Chứng khoán SSI", topBidTime: "Đặt lúc 14:32:08 hôm nay" },
  { id: "AUC-2026-0418", name: "Báo cáo tín dụng SME toàn quốc Q1/2026", status: "live", startPrice: "300.000.000 đ", currentPrice: "680.000.000 đ", changePercent: "+127% so với khởi điểm", bidders: 5, bids: 18, timeLeft: "5d 2h 11m", progress: 38, topBidder: "Ngân hàng TMCP BIDV", topBidTime: "Đặt lúc 14:32:08 hôm nay" },
  { id: "AUC-2026-0401", name: "Dữ liệu giao dịch thẻ tín dụng 2024-2025", status: "ended", startPrice: "200.000.000 đ", currentPrice: "3.150.000.000 đ", changePercent: "", bidders: 12, bids: 42, timeLeft: "Kết thúc 28/03/2026", progress: 100, topBidder: "VietinBank", topBidTime: "" },
  { id: "AUC-2026-0395", name: "Dataset giao dịch BĐS TP.HCM 2023-2025", status: "ended", startPrice: "400.000.000 đ", currentPrice: "1.850.000.000 đ", changePercent: "", bidders: 15, bids: 36, timeLeft: "Kết thúc 25/03/2026", progress: 100, topBidder: "Vingroup Data Lab", topBidTime: "" },
];

const liveBids = [
  { time: "14:32:15", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "1.240.000.000 đ", auction: "AUC-2026-0412" },
  { time: "14:31:48", bidder: "Ngân hàng TMCP Á Châu", amount: "1.180.000.000 đ", auction: "AUC-2026-0412" },
  { time: "14:30:22", bidder: "FPT Data Services", amount: "690.000.000 đ", auction: "AUC-2026-0418" },
  { time: "14:29:55", bidder: "VinBigdata", amount: "680.000.000 đ", auction: "AUC-2026-0418" },
  { time: "14:28:10", bidder: "CTCP Chứng khoán SSI", amount: "1.150.000.000 đ", auction: "AUC-2026-0412" },
  { time: "14:27:33", bidder: "MoMo Data Lab", amount: "650.000.000 đ", auction: "AUC-2026-0418" },
];

const statusLabel = (status: string) => {
  switch (status) {
    case "live": return { text: "Bán — đang diễn ra", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" };
    case "upcoming": return { text: "Sắp diễn ra", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" };
    case "ended": return { text: "Bán — đã kết thúc", className: "bg-muted text-muted-foreground" };
    default: return { text: "", className: "" };
  }
};

const SellerAuctions = () => {
  const [activeTab, setActiveTab] = useState("list");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  const filtered = filter === "all" ? auctions : auctions.filter(a => a.status === filter);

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
          <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]">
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

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list" className="text-base">Danh sách phiên</TabsTrigger>
          <TabsTrigger value="live" className="text-base">Theo dõi trực tiếp</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm phiên đấu giá..." className="pl-9 h-10 text-base" />
            </div>
            <div className="flex gap-2">
              {[
                { key: "all", label: "Tất cả" },
                { key: "live", label: "Đang diễn ra" },
                { key: "upcoming", label: "Sắp diễn ra" },
                { key: "ended", label: "Đã kết thúc" },
              ].map(f => (
                <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="default" onClick={() => setFilter(f.key)}>
                  {f.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 1 card per row */}
          <div className="grid grid-cols-1 gap-4">
            {filtered.map(a => {
              const sl = statusLabel(a.status);
              return (
                <Card key={a.id} className={`hover:shadow-md transition-shadow ${a.status === "live" ? "border-[hsl(var(--success))]/30" : ""}`}>
                  <CardContent className="p-6">
                    {/* Header */}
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
                            {a.status === "ended" && (
                              <Badge variant="outline" className="text-sm">Đã kết thúc</Badge>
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
                      {a.status === "live" && (
                        <Button variant="outline" size="default" onClick={() => navigate(`/seller/auctions/${a.id}`)}>
                          Theo dõi trực tiếp <ArrowUpRight className="w-4 h-4 ml-1" />
                        </Button>
                      )}
                    </div>

                    {/* 3-column info */}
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

                    {/* Progress bar for live */}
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
          </div>
        </TabsContent>

        <TabsContent value="live" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {auctions.filter(a => a.status === "live").map(a => (
              <Card key={a.id} className="border-[hsl(var(--success))]/30 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/seller/auctions/${a.id}`)}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] animate-pulse">
                          <Activity className="w-3 h-3 mr-1" />LIVE
                        </Badge>
                        <span className="text-sm font-mono text-muted-foreground">{a.id}</span>
                      </div>
                      <h3 className="text-lg font-bold text-foreground">{a.name}</h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span>{a.bidders} người đấu giá</span>
                        <span>{a.bids} lượt đặt</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Timer className="w-5 h-5 text-[hsl(var(--destructive))]" />
                      <span className="text-base font-semibold text-[hsl(var(--destructive))]">Còn {a.timeLeft}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Giá khởi điểm</p>
                      <p className="text-lg font-bold text-foreground mt-1">{a.startPrice}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Giá hiện tại</p>
                      <p className="text-lg font-bold text-[hsl(var(--success))] mt-1">{a.currentPrice}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Người trả giá cao nhất</p>
                      <p className="text-lg font-bold text-foreground mt-1">{a.topBidder}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Tiến trình</span>
                    <Progress value={a.progress} className="h-2 flex-1" />
                    <span className="text-sm font-semibold">{a.progress}%</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-[hsl(var(--success))]" />
                Lịch sử đấu giá trực tiếp
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-base">Thời gian</TableHead>
                    <TableHead className="text-base">Phiên</TableHead>
                    <TableHead className="text-base">Người đấu</TableHead>
                    <TableHead className="text-base">Mức giá</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {liveBids.map((bid, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-mono text-sm text-muted-foreground">{bid.time}</TableCell>
                      <TableCell className="font-mono text-sm text-[hsl(var(--info))]">{bid.auction}</TableCell>
                      <TableCell className="font-medium text-base text-foreground">{bid.bidder}</TableCell>
                      <TableCell className="font-semibold text-base text-[hsl(var(--success))]">{bid.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SellerAuctions;