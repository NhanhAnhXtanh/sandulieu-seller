import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import {
  Activity, ArrowLeft, Timer, Users, DollarSign, TrendingUp,
  Gavel, Eye, Clock, ArrowUpRight, ChevronUp, ChevronDown, AlertCircle
} from "lucide-react";

const auctionData: Record<string, any> = {
  "AUC-2026-001": {
    id: "AUC-2026-001",
    name: "Dữ liệu tín dụng ngân hàng Q1/2026",
    description: "Dataset chứa thông tin tín dụng đã ẩn danh hóa từ hệ thống ngân hàng thương mại, bao gồm lịch sử vay, điểm tín dụng, và hành vi trả nợ. Phù hợp cho xây dựng mô hình credit scoring.",
    status: "live",
    startPrice: "500 triệu",
    currentPrice: "1.2 tỷ",
    nextMinBid: "1.25 tỷ",
    bidders: 18,
    viewers: 156,
    timeLeft: "2h 15m",
    progress: 72,
    startTime: "08:00 - 05/04/2026",
    endTime: "16:00 - 05/04/2026",
    totalBids: 34,
    bidStep: "50 triệu",
    category: "Tài chính",
    format: "CSV / Parquet",
    records: "2.5 triệu",
    compliance: "PDPA, DCAT-VN",
  },
  "AUC-2026-002": {
    id: "AUC-2026-002",
    name: "Dataset giao dịch BĐS TP.HCM",
    description: "Dữ liệu giao dịch bất động sản thực tế tại TP.HCM bao gồm giá giao dịch, vị trí, loại hình, diện tích. Cập nhật đến Q1/2026.",
    status: "live",
    startPrice: "800 triệu",
    currentPrice: "1.8 tỷ",
    nextMinBid: "1.85 tỷ",
    bidders: 24,
    viewers: 203,
    timeLeft: "4h 30m",
    progress: 45,
    startTime: "08:00 - 05/04/2026",
    endTime: "20:00 - 05/04/2026",
    totalBids: 28,
    bidStep: "50 triệu",
    category: "Bất động sản",
    format: "Parquet / API",
    records: "850,000",
    compliance: "DCAT-VN",
  },
  "AUC-2026-003": {
    id: "AUC-2026-003",
    name: "Dữ liệu y tế ẩn danh 2025",
    description: "Dataset y tế cộng đồng đã ẩn danh hóa hoàn toàn, bao gồm dữ liệu khám chữa bệnh, chẩn đoán, và kết quả điều trị từ các bệnh viện tuyến trung ương.",
    status: "live",
    startPrice: "300 triệu",
    currentPrice: "650 triệu",
    nextMinBid: "700 triệu",
    bidders: 12,
    viewers: 89,
    timeLeft: "1h 05m",
    progress: 88,
    startTime: "10:00 - 05/04/2026",
    endTime: "15:00 - 05/04/2026",
    totalBids: 19,
    bidStep: "50 triệu",
    category: "Y tế",
    format: "CSV / JSON",
    records: "1.2 triệu",
    compliance: "Luật ATTP, PDPA",
  },
};

const bidHistory = [
  { rank: 1, time: "14:32:15", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "1.2 tỷ", isHighest: true },
  { rank: 2, time: "14:31:48", bidder: "Ngân hàng TMCP Á Châu", amount: "1.18 tỷ", isHighest: false },
  { rank: 3, time: "14:28:10", bidder: "MoMo Data Lab", amount: "1.15 tỷ", isHighest: false },
  { rank: 4, time: "14:25:33", bidder: "FPT Data Services", amount: "1.1 tỷ", isHighest: false },
  { rank: 5, time: "14:22:07", bidder: "VinBigdata", amount: "1.05 tỷ", isHighest: false },
  { rank: 6, time: "14:18:45", bidder: "Techcombank Analytics", amount: "1.0 tỷ", isHighest: false },
  { rank: 7, time: "14:15:20", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "950 triệu", isHighest: false },
  { rank: 8, time: "14:10:55", bidder: "Ngân hàng BIDV", amount: "900 triệu", isHighest: false },
  { rank: 9, time: "14:05:12", bidder: "Ngân hàng TMCP Á Châu", amount: "850 triệu", isHighest: false },
  { rank: 10, time: "13:58:30", bidder: "VNPay Data", amount: "800 triệu", isHighest: false },
];

const topBidders = [
  { name: "CTCP Phân tích Dữ liệu Việt", bids: 5, highest: "1.2 tỷ", avatar: "PV" },
  { name: "Ngân hàng TMCP Á Châu", bids: 4, highest: "1.18 tỷ", avatar: "AC" },
  { name: "MoMo Data Lab", bids: 3, highest: "1.15 tỷ", avatar: "MM" },
  { name: "FPT Data Services", bids: 3, highest: "1.1 tỷ", avatar: "FP" },
  { name: "VinBigdata", bids: 2, highest: "1.05 tỷ", avatar: "VB" },
];

const SellerAuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auction = auctionData[id || "AUC-2026-001"] || auctionData["AUC-2026-001"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/seller/auctions")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Quay lại
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] animate-pulse">
              <Activity className="w-3 h-3 mr-1" />LIVE
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">{auction.id}</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">{auction.name}</h1>
          <p className="text-base text-muted-foreground mt-2">{auction.description}</p>
        </div>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="border-[hsl(var(--success))]/30">
           <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Giá hiện tại</p>
            <p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{auction.currentPrice}</p>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Giá khởi điểm</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.startPrice}</p>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Tổng lượt đấu</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.totalBids}</p>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Người tham gia</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.bidders}</p>
          </CardContent>
        </Card>
        <Card className="border-[hsl(var(--destructive))]/30">
           <CardContent className="p-5 text-center">
            <div className="flex items-center justify-center gap-1">
              <Timer className="w-4 h-4 text-[hsl(var(--destructive))]" />
              <p className="text-sm text-muted-foreground">Còn lại</p>
            </div>
            <p className="text-2xl font-bold text-[hsl(var(--destructive))] mt-1">{auction.timeLeft}</p>
            <Progress value={auction.progress} className="h-1.5 mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Bid History */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-[hsl(var(--success))]" />
                Lịch sử đấu giá trực tiếp
                <Badge variant="outline" className="ml-auto text-xs">{auction.totalBids} lượt</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Người đấu giá</TableHead>
                    <TableHead className="text-right">Mức giá</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bidHistory.map((bid) => (
                    <TableRow key={bid.rank} className={bid.isHighest ? "bg-[hsl(var(--success))]/5" : ""}>
                      <TableCell>
                        {bid.isHighest ? (
                          <Badge className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] text-xs w-6 h-6 p-0 flex items-center justify-center">1</Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">{bid.rank}</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{bid.time}</TableCell>
                      <TableCell className="font-medium text-base text-foreground">{bid.bidder}</TableCell>
                      <TableCell className={`text-right font-semibold ${bid.isHighest ? "text-[hsl(var(--success))]" : "text-foreground"}`}>
                        {bid.amount}
                        {bid.isHighest && <ArrowUpRight className="w-3 h-3 inline ml-1" />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Auction Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Thông tin phiên</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
               <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Bắt đầu</span>
                <span className="font-medium text-foreground">{auction.startTime}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Kết thúc</span>
                <span className="font-medium text-foreground">{auction.endTime}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Bước giá</span>
                <span className="font-medium text-foreground">{auction.bidStep}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Giá tối thiểu tiếp</span>
                <span className="font-semibold text-[hsl(var(--info))]">{auction.nextMinBid}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Người xem</span>
                <span className="font-medium text-foreground flex items-center gap-1">
                  <Eye className="w-3 h-3" />{auction.viewers}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Dataset Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Thông tin Dataset</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
               <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Danh mục</span>
                <Badge variant="outline">{auction.category}</Badge>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Định dạng</span>
                <span className="font-medium text-foreground">{auction.format}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Số records</span>
                <span className="font-medium text-foreground">{auction.records}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Tuân thủ</span>
                <span className="font-medium text-foreground">{auction.compliance}</span>
              </div>
            </CardContent>
          </Card>

          {/* Top Bidders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-4 h-4" />Top người đấu giá
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topBidders.map((bidder, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] flex items-center justify-center text-xs font-bold">
                    {bidder.avatar}
                  </div>
                   <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-foreground truncate">{bidder.name}</p>
                    <p className="text-sm text-muted-foreground">{bidder.bids} lượt đấu</p>
                  </div>
                  <span className="text-xs font-semibold text-[hsl(var(--success))]">{bidder.highest}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SellerAuctionDetail;
