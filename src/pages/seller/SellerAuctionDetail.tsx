import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Activity, ArrowLeft, Timer, Users, DollarSign, TrendingUp,
  Gavel, Eye, Clock, ArrowUpRight, AlertTriangle, Settings,
  Bell, FileText, CheckCircle, XCircle, Upload, Plus, Minus
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// --- Data ---
const auctionData: Record<string, any> = {
  "AUC-2026-0412": {
    id: "AUC-2026-0412",
    name: "Bộ dữ liệu lịch sử giao dịch CK 2020-2025",
    description: "Dataset chứa lịch sử giao dịch chứng khoán đã ẩn danh hóa từ các sàn HOSE, HNX, UPCOM giai đoạn 2020-2025.",
    status: "live",
    isOwner: true,
    startPrice: "500.000.000 đ",
    currentPrice: "1.240.000.000 đ",
    currentPriceNum: 1240000000,
    reservePrice: "800.000.000 đ",
    reservePriceNum: 800000000,
    bidders: 8,
    totalBids: 24,
    realtimeViewers: 156,
    bidStep: "50.000.000 đ",
    bidStepNum: 50000000,
    deposit: "100.000.000 đ",
    timeLeft: "2d 14h 32m",
    progress: 62,
    startTime: "08:00 - 01/04/2026",
    endTime: "16:00 - 08/04/2026",
    productCode: "SP-CK-2025-001",
    productName: "Lịch sử giao dịch CK 2020-2025",
    records: "5.200.000",
  },
  "AUC-2026-0418": {
    id: "AUC-2026-0418",
    name: "Báo cáo tín dụng SME toàn quốc Q1/2026",
    description: "Dữ liệu báo cáo tín dụng doanh nghiệp vừa và nhỏ toàn quốc quý 1/2026.",
    status: "live",
    isOwner: false,
    startPrice: "300.000.000 đ",
    currentPrice: "680.000.000 đ",
    currentPriceNum: 680000000,
    reservePrice: "500.000.000 đ",
    reservePriceNum: 500000000,
    bidders: 5,
    totalBids: 18,
    realtimeViewers: 89,
    bidStep: "30.000.000 đ",
    bidStepNum: 30000000,
    deposit: "Không",
    timeLeft: "5d 2h 11m",
    progress: 38,
    startTime: "08:00 - 03/04/2026",
    endTime: "20:00 - 10/04/2026",
    productCode: "SP-TD-2026-005",
    productName: "Báo cáo tín dụng SME Q1/2026",
    records: "1.850.000",
  },
  // Ended auctions
  "AUC-2026-0401": {
    id: "AUC-2026-0401",
    name: "Dữ liệu giao dịch thẻ tín dụng 2024-2025",
    description: "Dataset giao dịch thẻ tín dụng ẩn danh hóa giai đoạn 2024-2025 từ các ngân hàng lớn.",
    status: "ended",
    isOwner: true,
    startPrice: "200.000.000 đ",
    currentPrice: "3.150.000.000 đ",
    currentPriceNum: 3150000000,
    reservePrice: "500.000.000 đ",
    reservePriceNum: 500000000,
    bidders: 12,
    totalBids: 42,
    realtimeViewers: 0,
    bidStep: "50.000.000 đ",
    bidStepNum: 50000000,
    deposit: "200.000.000 đ",
    timeLeft: "Kết thúc 28/03/2026",
    progress: 100,
    startTime: "08:00 - 20/03/2026",
    endTime: "16:00 - 28/03/2026",
    productCode: "SP-CARD-2025-002",
    productName: "Giao dịch thẻ tín dụng 2024-2025",
    records: "8.500.000",
  },
  "AUC-2026-0395": {
    id: "AUC-2026-0395",
    name: "Dataset giao dịch BĐS TP.HCM 2023-2025",
    description: "Dữ liệu giao dịch bất động sản khu vực TP.HCM giai đoạn 2023-2025.",
    status: "ended",
    isOwner: true,
    startPrice: "400.000.000 đ",
    currentPrice: "1.850.000.000 đ",
    currentPriceNum: 1850000000,
    reservePrice: "600.000.000 đ",
    reservePriceNum: 600000000,
    bidders: 15,
    totalBids: 36,
    realtimeViewers: 0,
    bidStep: "50.000.000 đ",
    bidStepNum: 50000000,
    deposit: "150.000.000 đ",
    timeLeft: "Kết thúc 25/03/2026",
    progress: 100,
    startTime: "08:00 - 17/03/2026",
    endTime: "16:00 - 25/03/2026",
    productCode: "SP-BDS-2025-003",
    productName: "Giao dịch BĐS TP.HCM 2023-2025",
    records: "3.400.000",
  },
};

const bidHistory = [
  { rank: 1, time: "14:32:15", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "1.240.000.000 đ", amountNum: 1240000000, isHighest: true },
  { rank: 2, time: "14:31:48", bidder: "Ngân hàng TMCP Á Châu", amount: "1.180.000.000 đ", amountNum: 1180000000, isHighest: false },
  { rank: 3, time: "14:28:10", bidder: "MoMo Data Lab", amount: "1.150.000.000 đ", amountNum: 1150000000, isHighest: false },
  { rank: 4, time: "14:25:33", bidder: "FPT Data Services", amount: "1.100.000.000 đ", amountNum: 1100000000, isHighest: false },
  { rank: 5, time: "14:22:07", bidder: "VinBigdata", amount: "1.050.000.000 đ", amountNum: 1050000000, isHighest: false },
  { rank: 6, time: "14:18:45", bidder: "Techcombank Analytics", amount: "1.000.000.000 đ", amountNum: 1000000000, isHighest: false },
  { rank: 7, time: "14:15:20", bidder: "CTCP Phân tích Dữ liệu Việt", amount: "950.000.000 đ", amountNum: 950000000, isHighest: false },
  { rank: 8, time: "14:10:55", bidder: "Ngân hàng BIDV", amount: "900.000.000 đ", amountNum: 900000000, isHighest: false },
  { rank: 9, time: "14:05:12", bidder: "Ngân hàng TMCP Á Châu", amount: "850.000.000 đ", amountNum: 850000000, isHighest: false },
  { rank: 10, time: "13:58:30", bidder: "VNPay Data", amount: "800.000.000 đ", amountNum: 800000000, isHighest: false },
];

const topBidders = [
  { name: "CTCP Phân tích Dữ liệu Việt", bids: 5, highest: "1.240.000.000 đ", avatar: "PV" },
  { name: "Ngân hàng TMCP Á Châu", bids: 4, highest: "1.180.000.000 đ", avatar: "AC" },
  { name: "MoMo Data Lab", bids: 3, highest: "1.150.000.000 đ", avatar: "MM" },
  { name: "FPT Data Services", bids: 3, highest: "1.100.000.000 đ", avatar: "FP" },
  { name: "VinBigdata", bids: 2, highest: "1.050.000.000 đ", avatar: "VB" },
];

const priceChartData = [
  { time: "13:00", price: 500 },
  { time: "13:15", price: 620 },
  { time: "13:30", price: 720 },
  { time: "13:45", price: 800 },
  { time: "14:00", price: 900 },
  { time: "14:10", price: 950 },
  { time: "14:15", price: 1000 },
  { time: "14:22", price: 1050 },
  { time: "14:25", price: 1100 },
  { time: "14:28", price: 1150 },
  { time: "14:31", price: 1180 },
  { time: "14:32", price: 1240 },
];

const formatNum = (n: number) => n.toLocaleString("vi-VN") + " đ";

const SellerAuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auction = auctionData[id || "AUC-2026-0412"] || auctionData["AUC-2026-0412"];

  const isEnded = auction.status === "ended";

  // Intervention dialogs
  const [extendOpen, setExtendOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [fraudOpen, setFraudOpen] = useState(false);

  const [reservePrice, setReservePrice] = useState(auction.reservePrice);
  const [notifyContent, setNotifyContent] = useState("");

  // Bid dialog (for non-owner live auctions)
  const [bidOpen, setBidOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState(auction.currentPriceNum + auction.bidStepNum);
  const [bidError, setBidError] = useState("");
  const [bidSuccess, setBidSuccess] = useState(false);

  // Current auction state (mutable for bid updates)
  const [currentPrice, setCurrentPrice] = useState(auction.currentPriceNum);
  const [localBidHistory, setLocalBidHistory] = useState(bidHistory);

  const reserveMet = currentPrice >= auction.reservePriceNum;

  // Fraud report state
  const [fraudReports, setFraudReports] = useState<Array<{ bidder: string; reason: string }>>([
    { bidder: "", reason: "" }
  ]);
  const addFraudReport = () => setFraudReports(prev => [...prev, { bidder: "", reason: "" }]);
  const updateFraudReport = (i: number, field: string, val: string) => {
    setFraudReports(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
  };
  const removeFraudReport = (i: number) => setFraudReports(prev => prev.filter((_, idx) => idx !== i));

  // Bid logic
  const handleBidStep = (dir: 1 | -1) => {
    const next = bidAmount + dir * auction.bidStepNum;
    if (next > currentPrice) {
      setBidAmount(next);
      setBidError("");
    }
  };

  const handleBidAmountChange = (val: string) => {
    const num = parseInt(val.replace(/\D/g, ""), 10);
    if (!isNaN(num)) {
      setBidAmount(num);
      // Validate step multiple
      const diff = num - currentPrice;
      if (diff <= 0) {
        setBidError("Số tiền phải lớn hơn giá hiện tại");
      } else if (diff % auction.bidStepNum !== 0) {
        setBidError(`Số tiền phải tăng theo bội số của bước giá (${auction.bidStep})`);
      } else {
        setBidError("");
      }
    }
  };

  const handleBidConfirm = () => {
    // Check if someone already bid this amount
    const exists = localBidHistory.some(b => b.amountNum === bidAmount);
    if (exists) {
      setBidError("Đã có người đặt mức giá này. Vui lòng chọn mức giá khác.");
      return;
    }
    const diff = bidAmount - currentPrice;
    if (diff <= 0 || diff % auction.bidStepNum !== 0) {
      setBidError(`Số tiền phải tăng theo bội số của bước giá (${auction.bidStep})`);
      return;
    }
    // Success - update state
    const newBid = {
      rank: 1,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      bidder: "Công ty của bạn",
      amount: formatNum(bidAmount),
      amountNum: bidAmount,
      isHighest: true,
    };
    setLocalBidHistory(prev => [newBid, ...prev.map(b => ({ ...b, isHighest: false, rank: b.rank + 1 }))]);
    setCurrentPrice(bidAmount);
    setBidSuccess(true);
    setTimeout(() => {
      setBidOpen(false);
      setBidSuccess(false);
      setBidAmount(bidAmount + auction.bidStepNum);
    }, 1500);
  };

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
            {isEnded ? (
              <Badge className="bg-muted text-muted-foreground">Đã kết thúc</Badge>
            ) : (
              <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))] animate-pulse">
                <Activity className="w-3 h-3 mr-1" />LIVE
              </Badge>
            )}
            {auction.isOwner && (
              <Badge variant="outline" className="border-[hsl(var(--primary))] text-[hsl(var(--primary))]">
                Phiên của bạn
              </Badge>
            )}
            <span className="font-mono text-xs text-muted-foreground">{auction.id}</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">{auction.name}</h1>
          <p className="text-base text-muted-foreground mt-2">{auction.description}</p>
        </div>
        {/* Bid button for non-owner live auctions */}
        {!auction.isOwner && !isEnded && (
          <Button
            size="lg"
            className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))] text-lg px-8 py-6 shadow-lg"
            onClick={() => { setBidAmount(currentPrice + auction.bidStepNum); setBidError(""); setBidSuccess(false); setBidOpen(true); }}
          >
            <Gavel className="w-5 h-5 mr-2" />Đặt giá
          </Button>
        )}
      </div>

      {/* 8 Stat Cards - 2 rows x 4 */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-[hsl(var(--success))]/30">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Giá hiện tại</p>
            <p className="text-2xl font-bold text-[hsl(var(--success))] mt-1">{formatNum(currentPrice)}</p>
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
            <p className="text-2xl font-bold text-foreground mt-1">{localBidHistory.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Người tham gia</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.bidders}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <div className="flex items-center justify-center gap-1">
              <Eye className="w-4 h-4 text-[hsl(var(--info))]" />
              <p className="text-sm text-muted-foreground">Đang xem realtime</p>
            </div>
            <p className="text-2xl font-bold text-[hsl(var(--info))] mt-1">{auction.realtimeViewers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Mức tăng giá</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.bidStep}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">Giá bán tối thiểu</p>
            <p className="text-2xl font-bold text-foreground mt-1">{auction.reservePrice}</p>
            {reserveMet ? (
              <span className="text-xs text-[hsl(var(--success))] flex items-center justify-center gap-1 mt-1">
                <CheckCircle className="w-3 h-3" />Đã vượt giá tối thiểu
              </span>
            ) : (
              <span className="text-xs text-[hsl(var(--destructive))] flex items-center justify-center gap-1 mt-1">
                <XCircle className="w-3 h-3" />Chưa đạt giá tối thiểu
              </span>
            )}
          </CardContent>
        </Card>
        <Card className="border-[hsl(var(--destructive))]/30">
          <CardContent className="p-5 text-center">
            <div className="flex items-center justify-center gap-1">
              <Timer className="w-4 h-4 text-[hsl(var(--destructive))]" />
              <p className="text-sm text-muted-foreground">{isEnded ? "Trạng thái" : "Còn lại"}</p>
            </div>
            <p className={`text-2xl font-bold mt-1 ${isEnded ? "text-muted-foreground" : "text-[hsl(var(--destructive))]"}`}>{auction.timeLeft}</p>
            {!isEnded && <Progress value={auction.progress} className="h-1.5 mt-2" />}
          </CardContent>
        </Card>
      </div>

      {/* Chart: Diễn biến đấu giá */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[hsl(var(--success))]" />
            Diễn biến đấu giá {isEnded ? "" : "(realtime)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={priceChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="time" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tickFormatter={(v) => `${v}M`} className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                formatter={(value: number) => [`${value.toLocaleString()} triệu đ`, "Giá"]}
                contentStyle={{ borderRadius: 8, border: '1px solid hsl(var(--border))' }}
              />
              <Line type="monotone" dataKey="price" stroke="hsl(var(--success))" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Bid History */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-[hsl(var(--success))]" />
                Lịch sử đấu giá trực tiếp
                <Badge variant="outline" className="ml-auto text-xs">{localBidHistory.length} lượt</Badge>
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
                  {localBidHistory.map((bid, idx) => (
                    <TableRow key={idx} className={bid.isHighest ? "bg-[hsl(var(--destructive))]/5" : ""}>
                      <TableCell>
                        {bid.isHighest ? (
                          <Badge className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] text-xs w-6 h-6 p-0 flex items-center justify-center">1</Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">{bid.rank}</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{bid.time}</TableCell>
                      <TableCell className="font-medium text-base text-foreground">{bid.bidder}</TableCell>
                      <TableCell className={`text-right font-semibold ${bid.isHighest ? "text-[hsl(var(--destructive))] text-xl" : "text-foreground"}`}>
                        {bid.amount}
                        {bid.isHighest && <ArrowUpRight className="w-3 h-3 inline ml-1" />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Công cụ can thiệp - only for owner & live */}
          {auction.isOwner && !isEnded && (
            <Card className="border-[hsl(var(--info))]/20 bg-[hsl(var(--info))]/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[hsl(var(--gold))]" />
                  Công cụ can thiệp
                </CardTitle>
                <p className="text-sm text-muted-foreground">Chỉ sử dụng khi có vấn đề kỹ thuật hoặc pháp lý · Mọi can thiệp đều ghi audit</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setExtendOpen(true)}
                    className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left"
                  >
                    <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Gia hạn thời gian</p>
                      <p className="text-sm text-muted-foreground">Thêm 24h vào phiên đấu giá</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setReserveOpen(true)}
                    className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left"
                  >
                    <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Điều chỉnh giá tối thiểu</p>
                      <p className="text-sm text-muted-foreground">Thay đổi giá bán tối thiểu</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setNotifyOpen(true)}
                    className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left"
                  >
                    <Bell className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Gửi thông báo đẩy</p>
                      <p className="text-sm text-muted-foreground">Tới tất cả bidders đang theo dõi</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setFraudOpen(true)}
                    className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left"
                  >
                    <AlertTriangle className="w-5 h-5 text-[hsl(var(--destructive))] mt-0.5" />
                    <div>
                      <p className="font-semibold text-[hsl(var(--destructive))]">Báo cáo gian lận</p>
                      <p className="text-sm text-muted-foreground">Có bidder đáng ngờ tới CB-SDL</p>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Thông tin phiên */}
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
                <span className="text-muted-foreground">Ký quỹ</span>
                <span className="font-medium text-foreground">{auction.deposit}</span>
              </div>
            </CardContent>
          </Card>

          {/* Sản phẩm đấu giá */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Sản phẩm đấu giá</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Mã sản phẩm</span>
                <span className="font-mono font-medium text-foreground">{auction.productCode}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Tên sản phẩm</span>
                <span className="font-medium text-foreground text-right max-w-[200px] truncate">{auction.productName}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Số bản ghi</span>
                <span className="font-medium text-foreground">{auction.records}</span>
              </div>
              <Separator />
              <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => navigate(`/seller/products/${auction.productCode}`)}>
                <Eye className="w-4 h-4 mr-2" />Xem chi tiết sản phẩm
              </Button>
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

      {/* === Dialogs === */}

      {/* Bid dialog */}
      <Dialog open={bidOpen} onOpenChange={setBidOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gavel className="w-5 h-5" />Đặt giá
            </DialogTitle>
            <DialogDescription>
              Giá hiện tại: <strong className="text-[hsl(var(--success))]">{formatNum(currentPrice)}</strong> · Bước giá: <strong>{auction.bidStep}</strong>
            </DialogDescription>
          </DialogHeader>
          {bidSuccess ? (
            <div className="text-center py-6">
              <CheckCircle className="w-12 h-12 text-[hsl(var(--success))] mx-auto mb-3" />
              <p className="text-lg font-bold text-foreground">Đặt giá thành công!</p>
              <p className="text-base text-muted-foreground mt-1">Bạn đang là người đặt giá cao nhất</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <Label>Số tiền đặt giá (đ)</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleBidStep(-1)}
                      disabled={bidAmount - auction.bidStepNum <= currentPrice}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      value={bidAmount.toLocaleString("vi-VN")}
                      onChange={e => handleBidAmountChange(e.target.value)}
                      className="text-center text-lg font-bold flex-1"
                    />
                    <Button variant="outline" size="icon" onClick={() => handleBidStep(1)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {bidError && <p className="text-sm text-[hsl(var(--destructive))] mt-2">{bidError}</p>}
                </div>
                <div className="p-3 rounded-lg bg-muted text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Giá hiện tại</span>
                    <span className="font-medium text-foreground">{formatNum(currentPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Giá đặt của bạn</span>
                    <span className="font-bold text-[hsl(var(--success))]">{formatNum(bidAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Chênh lệch</span>
                    <span className="font-medium text-foreground">+{formatNum(bidAmount - currentPrice)}</span>
                  </div>
                  {currentPrice >= auction.reservePriceNum ? (
                    <div className="flex items-center gap-1 text-[hsl(var(--success))] pt-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Đã vượt giá bán tối thiểu</span>
                    </div>
                  ) : bidAmount >= auction.reservePriceNum ? (
                    <div className="flex items-center gap-1 text-[hsl(var(--success))] pt-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Giá đặt đạt giá bán tối thiểu</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-[hsl(var(--destructive))] pt-1">
                      <XCircle className="w-3 h-3" />
                      <span>Chưa đạt giá bán tối thiểu ({auction.reservePrice})</span>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setBidOpen(false)}>Hủy</Button>
                <Button
                  className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]"
                  onClick={handleBidConfirm}
                  disabled={!!bidError || bidAmount <= currentPrice}
                >
                  <Gavel className="w-4 h-4 mr-2" />Xác nhận đặt giá
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Gia hạn thời gian */}
      <Dialog open={extendOpen} onOpenChange={setExtendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gia hạn thời gian phiên đấu giá</DialogTitle>
            <DialogDescription>
              Thời gian kết thúc hiện tại: <strong>{auction.endTime}</strong>
            </DialogDescription>
          </DialogHeader>
          <p className="text-base text-foreground">
            Xác nhận gia hạn thêm <strong>24 giờ</strong> cho phiên đấu giá này? Hành động sẽ được ghi vào nhật ký audit.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExtendOpen(false)}>Hủy</Button>
            <Button onClick={() => setExtendOpen(false)}>Xác nhận gia hạn</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Điều chỉnh giá tối thiểu */}
      <Dialog open={reserveOpen} onOpenChange={setReserveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Điều chỉnh giá bán tối thiểu</DialogTitle>
            <DialogDescription>Thay đổi giá reserve cho phiên đấu giá này</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Giá bán tối thiểu hiện tại</Label>
              <Input value={reservePrice} onChange={e => setReservePrice(e.target.value)} className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReserveOpen(false)}>Hủy</Button>
            <Button onClick={() => setReserveOpen(false)}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Gửi thông báo đẩy */}
      <Dialog open={notifyOpen} onOpenChange={setNotifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi thông báo đẩy</DialogTitle>
            <DialogDescription>Thông báo sẽ được gửi tới tất cả {auction.bidders} người đã đặt giá trong phiên này</DialogDescription>
          </DialogHeader>
          <div>
            <Label>Nội dung thông báo</Label>
            <Textarea
              value={notifyContent}
              onChange={e => setNotifyContent(e.target.value)}
              placeholder="Nhập nội dung thông báo..."
              className="mt-1 min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNotifyOpen(false)}>Hủy</Button>
            <Button onClick={() => { setNotifyOpen(false); setNotifyContent(""); }}>Gửi thông báo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Báo cáo gian lận */}
      <Dialog open={fraudOpen} onOpenChange={setFraudOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Báo cáo gian lận</DialogTitle>
            <DialogDescription>Báo cáo nghi ngờ gian lận tới CB-SDL. Có thể báo cáo nhiều người trong phiên.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {fraudReports.map((report, i) => (
              <div key={i} className="p-4 rounded-lg border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-foreground text-sm">Người nghi ngờ #{i + 1}</p>
                  {fraudReports.length > 1 && (
                    <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => removeFraudReport(i)}>Xóa</Button>
                  )}
                </div>
                <div>
                  <Label>Người đấu giá nghi ngờ</Label>
                  <Select value={report.bidder} onValueChange={v => updateFraudReport(i, "bidder", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Chọn người đấu giá" />
                    </SelectTrigger>
                    <SelectContent>
                      {topBidders.map(b => (
                        <SelectItem key={b.name} value={b.name}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Lý do nghi ngờ</Label>
                  <Textarea
                    value={report.reason}
                    onChange={e => updateFraudReport(i, "reason", e.target.value)}
                    placeholder="Mô tả lý do nghi ngờ gian lận..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Ảnh minh chứng (nếu có)</Label>
                  <div className="mt-1 border-2 border-dashed border-border rounded-lg p-4 text-center">
                    <Upload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Kéo thả hoặc click để tải ảnh lên</p>
                  </div>
                </div>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addFraudReport} className="w-full">
              + Thêm người nghi ngờ
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFraudOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={() => setFraudOpen(false)}>Gửi báo cáo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionDetail;
