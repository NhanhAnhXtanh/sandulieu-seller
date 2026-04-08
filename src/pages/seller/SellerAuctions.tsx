import { useState } from "react";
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
  { id: "AUC-2026-001", name: "Dữ liệu tín dụng ngân hàng Q1/2026", status: "live", startPrice: "500 triệu", currentPrice: "1.2 tỷ", bidders: 18, timeLeft: "2h 15m", progress: 72 },
  { id: "AUC-2026-002", name: "Dataset giao dịch BĐS TP.HCM", status: "live", startPrice: "800 triệu", currentPrice: "1.8 tỷ", bidders: 24, timeLeft: "4h 30m", progress: 45 },
  { id: "AUC-2026-003", name: "Dữ liệu y tế ẩn danh 2025", status: "live", startPrice: "300 triệu", currentPrice: "650 triệu", bidders: 12, timeLeft: "1h 05m", progress: 88 },
  { id: "AUC-2026-004", name: "Dữ liệu thương mại điện tử", status: "upcoming", startPrice: "400 triệu", currentPrice: "—", bidders: 0, timeLeft: "Bắt đầu 15/04", progress: 0 },
  { id: "AUC-2026-005", name: "Dataset IoT nông nghiệp 2025", status: "ended", startPrice: "200 triệu", currentPrice: "780 triệu", bidders: 15, timeLeft: "Đã kết thúc", progress: 100 },
  { id: "AUC-2026-006", name: "Dữ liệu logistics vận tải", status: "ended", startPrice: "350 triệu", currentPrice: "920 triệu", bidders: 20, timeLeft: "Đã kết thúc", progress: 100 },
];

const liveBids = [
  { time: "14:32:15", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "1.2 tỷ", auction: "AUC-2026-001" },
  { time: "14:31:48", bidder: "Ngân hàng TMCP Á Châu", amount: "1.18 tỷ", auction: "AUC-2026-001" },
  { time: "14:30:22", bidder: "FPT Data Services", amount: "1.85 tỷ", auction: "AUC-2026-002" },
  { time: "14:29:55", bidder: "VinBigdata", amount: "1.8 tỷ", auction: "AUC-2026-002" },
  { time: "14:28:10", bidder: "Bệnh viện Đại học Y", amount: "650 triệu", auction: "AUC-2026-003" },
  { time: "14:27:33", bidder: "MoMo Data Lab", amount: "1.15 tỷ", auction: "AUC-2026-001" },
];

const [SellerAuctions] = [() => {
  const [activeTab, setActiveTab] = useState("list");
  const [filter, setFilter] = useState("all");

  const statusBadge = (status: string) => {
    switch (status) {
      case "live": return <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]"><Activity className="w-3 h-3 mr-1" />Đang diễn ra</Badge>;
      case "upcoming": return <Badge className="bg-[hsl(var(--info))] text-[hsl(var(--info-foreground))]"><Clock className="w-3 h-3 mr-1" />Sắp diễn ra</Badge>;
      case "ended": return <Badge variant="secondary">Đã kết thúc</Badge>;
      default: return null;
    }
  };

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

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã phiên</TableHead>
                  <TableHead>Tên dataset</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Giá khởi điểm</TableHead>
                  <TableHead>Giá hiện tại</TableHead>
                  <TableHead>Người đấu</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono text-xs text-[hsl(var(--info))]">{a.id}</TableCell>
                    <TableCell className="font-medium text-foreground max-w-[200px] truncate">{a.name}</TableCell>
                    <TableCell>{statusBadge(a.status)}</TableCell>
                    <TableCell className="text-muted-foreground">{a.startPrice}</TableCell>
                    <TableCell className="font-semibold text-foreground">{a.currentPrice}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-muted-foreground" />
                        <span>{a.bidders}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {a.status === "live" ? (
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-[hsl(var(--destructive))]">{a.timeLeft}</span>
                          <Progress value={a.progress} className="h-1" />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">{a.timeLeft}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="live" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {auctions.filter(a => a.status === "live").map(a => (
              <Card key={a.id} className="border-[hsl(var(--success))]/30">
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
}];

export default SellerAuctions;
