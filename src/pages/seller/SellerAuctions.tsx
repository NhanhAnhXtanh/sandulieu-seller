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
  ArrowUpRight, ArrowDownRight, Timer, Activity, ChevronRight
} from "lucide-react";

const auctionStats = [
  { label: "Phiên đang diễn ra", value: "3", icon: Activity, change: "+1", up: true, color: "text-[hsl(var(--success))]" },
  { label: "Tổng phiên trong tháng", value: "12", icon: Gavel, change: "+4", up: true, color: "text-[hsl(var(--info))]" },
  { label: "Doanh thu đấu giá", value: "2.8 tỷ", icon: DollarSign, change: "+18%", up: true, color: "text-[hsl(var(--gold))]" },
  { label: "Người tham gia TB", value: "24", icon: Users, change: "+6", up: true, color: "text-[hsl(var(--primary))]" },
];

const auctions = [
  { id: "AUC-2026-001", name: "Dữ liệu tín dụng ngân hàng Q1/2026", status: "live", startPrice: "500 triệu", currentPrice: "1.2 tỷ", bidders: 18, timeLeft: "2h 15m", progress: 72, category: "Tài chính" },
  { id: "AUC-2026-002", name: "Dataset giao dịch BĐS TP.HCM", status: "live", startPrice: "800 triệu", currentPrice: "1.8 tỷ", bidders: 24, timeLeft: "4h 30m", progress: 45, category: "BĐS" },
  { id: "AUC-2026-003", name: "Dữ liệu y tế ẩn danh 2025", status: "live", startPrice: "300 triệu", currentPrice: "650 triệu", bidders: 12, timeLeft: "1h 05m", progress: 88, category: "Y tế" },
  { id: "AUC-2026-004", name: "Dữ liệu thương mại điện tử", status: "upcoming", startPrice: "400 triệu", currentPrice: "—", bidders: 0, timeLeft: "Bắt đầu 15/04", progress: 0, category: "TMĐT" },
  { id: "AUC-2026-005", name: "Dataset IoT nông nghiệp 2025", status: "ended", startPrice: "200 triệu", currentPrice: "780 triệu", bidders: 15, timeLeft: "Đã kết thúc", progress: 100, category: "Nông nghiệp" },
  { id: "AUC-2026-006", name: "Dữ liệu logistics vận tải", status: "ended", startPrice: "350 triệu", currentPrice: "920 triệu", bidders: 20, timeLeft: "Đã kết thúc", progress: 100, category: "Logistics" },
];

const liveBids = [
  { time: "14:32:15", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "1.2 tỷ", auction: "AUC-2026-001" },
  { time: "14:31:48", bidder: "Ngân hàng TMCP Á Châu", amount: "1.18 tỷ", auction: "AUC-2026-001" },
  { time: "14:30:22", bidder: "FPT Data Services", amount: "1.85 tỷ", auction: "AUC-2026-002" },
  { time: "14:29:55", bidder: "VinBigdata", amount: "1.8 tỷ", auction: "AUC-2026-002" },
  { time: "14:28:10", bidder: "Bệnh viện Đại học Y", amount: "650 triệu", auction: "AUC-2026-003" },
  { time: "14:27:33", bidder: "MoMo Data Lab", amount: "1.15 tỷ", auction: "AUC-2026-001" },
];

const statusLabel = (status: string) => {
  switch (status) {
    case "live": return { text: "Đang diễn ra", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" };
    case "upcoming": return { text: "Sắp diễn ra", className: "bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]" };
    case "ended": return { text: "Đã kết thúc", className: "bg-muted text-muted-foreground" };
    default: return { text: "", className: "" };
  }
};

const SellerAuctions = () => {
  const [activeTab, setActiveTab] = useState("list");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  const filtered = filter === "all" ? auctions : auctions.filter(a => a.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Đấu giá dữ liệu</h1>
          <p className="text-sm text-muted-foreground mt-1">Quản lý phiên đấu giá và theo dõi trực tiếp</p>
        </div>
        <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]">
          <Plus className="w-4 h-4 mr-2" />Tạo phiên đấu giá
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {auctionStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3 text-[hsl(var(--success))]" />
                    <span className="text-xs text-[hsl(var(--success))]">{stat.change}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">Danh sách phiên</TabsTrigger>
          <TabsTrigger value="live">Theo dõi trực tiếp</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm phiên đấu giá..." className="pl-9" />
            </div>
            <div className="flex gap-2">
              {[
                { key: "all", label: "Tất cả" },
                { key: "live", label: "Đang diễn ra" },
                { key: "upcoming", label: "Sắp diễn ra" },
                { key: "ended", label: "Đã kết thúc" },
              ].map(f => (
                <Button key={f.key} variant={filter === f.key ? "default" : "outline"} size="sm" onClick={() => setFilter(f.key)}>
                  {f.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Card grid instead of table */}
          <div className="grid grid-cols-2 gap-4">
            {filtered.map(a => {
              const sl = statusLabel(a.status);
              return (
                <Card key={a.id} className={`cursor-pointer hover:shadow-md transition-shadow ${a.status === "live" ? "border-[hsl(var(--success))]/30" : ""}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge className={sl.className}>
                          {a.status === "live" && <Activity className="w-3 h-3 mr-1" />}
                          {a.status === "upcoming" && <Clock className="w-3 h-3 mr-1" />}
                          {sl.text}
                        </Badge>
                        <Badge variant="outline" className="text-xs">{a.category}</Badge>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{a.id}</span>
                    </div>

                    <h3 className="font-semibold text-foreground mb-3 line-clamp-2">{a.name}</h3>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Giá khởi điểm</p>
                        <p className="text-sm font-semibold text-foreground">{a.startPrice}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground">Giá hiện tại</p>
                        <p className={`text-sm font-bold ${a.status === "live" ? "text-[hsl(var(--success))]" : "text-foreground"}`}>{a.currentPrice}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="w-3.5 h-3.5" />
                        <span>{a.bidders} người đấu</span>
                      </div>
                      {a.status === "live" ? (
                        <div className="flex items-center gap-1">
                          <Timer className="w-3.5 h-3.5 text-[hsl(var(--destructive))]" />
                          <span className="text-sm font-semibold text-[hsl(var(--destructive))]">Còn {a.timeLeft}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">{a.timeLeft}</span>
                      )}
                    </div>

                    {a.status === "live" && <Progress value={a.progress} className="h-1.5 mb-3" />}

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => navigate(`/seller/auctions/${a.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {a.status === "live" ? "Theo dõi trực tiếp" : "Xem chi tiết"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="live" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {auctions.filter(a => a.status === "live").map(a => (
              <Card key={a.id} className="border-[hsl(var(--success))]/30 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/seller/auctions/${a.id}`)}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] animate-pulse">
                      <Activity className="w-3 h-3 mr-1" />LIVE
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">{a.id}</span>
                  </div>
                  <CardTitle className="text-sm mt-2">{a.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Giá hiện tại</span>
                    <span className="font-bold text-[hsl(var(--success))]">{a.currentPrice}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Người tham gia</span>
                    <span className="font-medium">{a.bidders}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-[hsl(var(--destructive))]" />
                    <span className="text-sm font-semibold text-[hsl(var(--destructive))]">Còn {a.timeLeft}</span>
                  </div>
                  <Progress value={a.progress} className="h-2" />
                  <Button variant="outline" size="sm" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />Xem chi tiết
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-[hsl(var(--success))]" />
                Lịch sử đấu giá trực tiếp
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Phiên</TableHead>
                    <TableHead>Người đấu</TableHead>
                    <TableHead>Mức giá</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {liveBids.map((bid, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{bid.time}</TableCell>
                      <TableCell className="font-mono text-xs text-[hsl(var(--info))]">{bid.auction}</TableCell>
                      <TableCell className="font-medium text-foreground">{bid.bidder}</TableCell>
                      <TableCell className="font-semibold text-[hsl(var(--success))]">{bid.amount}</TableCell>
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
