import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Activity, ArrowLeft, Timer, Users, DollarSign, TrendingUp,
  Gavel, Eye, Clock, ArrowUpRight, AlertTriangle, Settings,
  Bell, FileText, CheckCircle, XCircle, Upload, Plus, Minus,
  Shield, HelpCircle, Trophy, PartyPopper, UserCheck, UserX, ClipboardList
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";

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
    depositNum: 100000000,
    timeLeft: "2d 14h 32m",
    progress: 62,
    startTime: "08:00 - 01/04/2026",
    endTime: "16:00 - 08/04/2026",
    productCode: "SP-CK-2025-001",
    productName: "Lịch sử giao dịch CK 2020-2025",
    records: "5.200.000",
    nearEnd: false,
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
    depositNum: 0,
    timeLeft: "5d 2h 11m",
    progress: 38,
    startTime: "08:00 - 03/04/2026",
    endTime: "20:00 - 10/04/2026",
    productCode: "SP-TD-2026-005",
    productName: "Báo cáo tín dụng SME Q1/2026",
    records: "1.850.000",
    nearEnd: false,
  },
  "AUC-2026-0430": {
    id: "AUC-2026-0430",
    name: "Dữ liệu giao dịch TMĐT Shopee/Lazada Q1/2026",
    description: "Dataset giao dịch thương mại điện tử trên Shopee, Lazada quý 1/2026.",
    status: "live",
    isOwner: false,
    startPrice: "200.000.000 đ",
    currentPrice: "450.000.000 đ",
    currentPriceNum: 450000000,
    reservePrice: "350.000.000 đ",
    reservePriceNum: 350000000,
    bidders: 6,
    totalBids: 12,
    realtimeViewers: 42,
    bidStep: "25.000.000 đ",
    bidStepNum: 25000000,
    deposit: "50.000.000 đ",
    depositNum: 50000000,
    timeLeft: "0d 0h 15m",
    progress: 98,
    startTime: "08:00 - 05/04/2026",
    endTime: "16:00 - 09/04/2026",
    productCode: "SP-TMDT-2026-008",
    productName: "Giao dịch TMĐT Shopee/Lazada Q1/2026",
    records: "12.500.000",
    nearEnd: true, // Near ending - I am top bidder
    iAmTopBidder: true,
  },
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
    depositNum: 200000000,
    timeLeft: "Kết thúc 28/03/2026",
    progress: 100,
    startTime: "08:00 - 20/03/2026",
    endTime: "16:00 - 28/03/2026",
    productCode: "SP-CARD-2025-002",
    productName: "Giao dịch thẻ tín dụng 2024-2025",
    records: "8.500.000",
    nearEnd: false,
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
    depositNum: 150000000,
    timeLeft: "Kết thúc 25/03/2026",
    progress: 100,
    startTime: "08:00 - 17/03/2026",
    endTime: "16:00 - 25/03/2026",
    productCode: "SP-BDS-2025-003",
    productName: "Giao dịch BĐS TP.HCM 2023-2025",
    records: "3.400.000",
    nearEnd: false,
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

const bidHistory0430 = [
  { rank: 1, time: "15:45:00", bidder: "Công ty của bạn", amount: "450.000.000 đ", amountNum: 450000000, isHighest: true },
  { rank: 2, time: "15:40:12", bidder: "FPT Data Services", amount: "425.000.000 đ", amountNum: 425000000, isHighest: false },
  { rank: 3, time: "15:35:30", bidder: "Công ty của bạn", amount: "400.000.000 đ", amountNum: 400000000, isHighest: false },
  { rank: 4, time: "15:28:45", bidder: "MoMo Data Lab", amount: "375.000.000 đ", amountNum: 375000000, isHighest: false },
  { rank: 5, time: "15:20:10", bidder: "Công ty của bạn", amount: "350.000.000 đ", amountNum: 350000000, isHighest: false },
  { rank: 6, time: "15:12:22", bidder: "VNPay Data", amount: "325.000.000 đ", amountNum: 325000000, isHighest: false },
];

const topBidders = [
  { name: "CTCP Phân tích Dữ liệu Việt", bids: 5, highest: "1.240.000.000 đ", avatar: "PV" },
  { name: "Ngân hàng TMCP Á Châu", bids: 4, highest: "1.180.000.000 đ", avatar: "AC" },
  { name: "MoMo Data Lab", bids: 3, highest: "1.150.000.000 đ", avatar: "MM" },
  { name: "FPT Data Services", bids: 3, highest: "1.100.000.000 đ", avatar: "FP" },
  { name: "VinBigdata", bids: 2, highest: "1.050.000.000 đ", avatar: "VB" },
];

const topBidders0430 = [
  { name: "Công ty của bạn", bids: 3, highest: "450.000.000 đ", avatar: "BN" },
  { name: "FPT Data Services", bids: 2, highest: "425.000.000 đ", avatar: "FP" },
  { name: "MoMo Data Lab", bids: 1, highest: "375.000.000 đ", avatar: "MM" },
  { name: "VNPay Data", bids: 1, highest: "325.000.000 đ", avatar: "VN" },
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

const priceChartData0430 = [
  { time: "14:00", price: 200 },
  { time: "14:30", price: 250 },
  { time: "14:50", price: 300 },
  { time: "15:12", price: 325 },
  { time: "15:20", price: 350 },
  { time: "15:28", price: 375 },
  { time: "15:35", price: 400 },
  { time: "15:40", price: 425 },
  { time: "15:45", price: 450 },
];

const formatNum = (n: number) => n.toLocaleString("vi-VN") + " đ";

// Registration data
const initialRegistrations = [
  { id: "REG-001", bidder: "CTCP Phân tích Dữ liệu Việt", email: "contact@phanviet.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "28/03/2026 09:15", status: "approved" as const },
  { id: "REG-002", bidder: "Ngân hàng TMCP Á Châu", email: "data@acb.com.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "28/03/2026 10:42", status: "approved" as const },
  { id: "REG-003", bidder: "MoMo Data Lab", email: "lab@momo.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "29/03/2026 08:30", status: "approved" as const },
  { id: "REG-004", bidder: "FPT Data Services", email: "ds@fpt.com.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "29/03/2026 14:20", status: "pending" as const },
  { id: "REG-005", bidder: "VinBigdata", email: "info@vinbigdata.com", org: "Doanh nghiệp", depositPaid: false, registeredAt: "30/03/2026 09:00", status: "pending" as const },
  { id: "REG-006", bidder: "Techcombank Analytics", email: "analytics@tcb.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "30/03/2026 11:45", status: "pending" as const },
  { id: "REG-007", bidder: "Nguyễn Văn An", email: "an.nguyen@gmail.com", org: "Cá nhân", depositPaid: false, registeredAt: "31/03/2026 08:10", status: "rejected" as const },
  { id: "REG-008", bidder: "Ngân hàng BIDV", email: "data@bidv.com.vn", org: "Doanh nghiệp", depositPaid: true, registeredAt: "31/03/2026 10:30", status: "pending" as const },
];

const SellerAuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auction = auctionData[id || "AUC-2026-0412"] || auctionData["AUC-2026-0412"];

  const isEnded = auction.status === "ended";
  const is0430 = id === "AUC-2026-0430";

  // Intervention dialogs
  const [extendOpen, setExtendOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [fraudOpen, setFraudOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [policyTab, setPolicyTab] = useState("rules");

  // Stop participation
  const [stopParticipationOpen, setStopParticipationOpen] = useState(false);
  const [stopReason, setStopReason] = useState("");
  const [hasStoppedParticipation, setHasStoppedParticipation] = useState(false);

  const handleStopParticipation = () => {
    setHasStoppedParticipation(true);
    setStopParticipationOpen(false);
    setStopReason("");
    toast.success("Đã ngừng tham gia phiên đấu giá. Tiền đặt cọc sẽ được hoàn trả vào ví.");
  };

  const [reservePrice, setReservePrice] = useState(auction.reservePrice);
  const [notifyContent, setNotifyContent] = useState("");

  // Bid dialog (for non-owner live auctions)
  const [bidOpen, setBidOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState(auction.currentPriceNum + auction.bidStepNum);
  const [bidError, setBidError] = useState("");
  const [bidSuccess, setBidSuccess] = useState(false);

  // Current auction state (mutable for bid updates)
  const [currentPrice, setCurrentPrice] = useState(auction.currentPriceNum);
  const [localBidHistory, setLocalBidHistory] = useState(is0430 ? bidHistory0430 : bidHistory);
  const currentTopBidders = is0430 ? topBidders0430 : topBidders;
  const currentChartData = is0430 ? priceChartData0430 : priceChartData;

  // Winner popup for near-end auction
  const [winnerOpen, setWinnerOpen] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);

  const reserveMet = currentPrice >= auction.reservePriceNum;

  // Simulate session ending for AUC-2026-0430
  useEffect(() => {
    if (is0430 && auction.nearEnd && !sessionEnded) {
      const timer = setTimeout(() => {
        setSessionEnded(true);
        if (auction.iAmTopBidder) {
          setWinnerOpen(true);
        }
      }, 10000); // 10 seconds after page load
      return () => clearTimeout(timer);
    }
  }, [is0430, auction.nearEnd, sessionEnded, auction.iAmTopBidder]);

  // Registration management state
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [regFilter, setRegFilter] = useState("all");
  const [rejectReasonOpen, setRejectReasonOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleApproveReg = (regId: string) => {
    setRegistrations(prev => prev.map(r => r.id === regId ? { ...r, status: "approved" as const } : r));
  };
  const handleRejectReg = () => {
    if (rejectTarget) {
      setRegistrations(prev => prev.map(r => r.id === rejectTarget ? { ...r, status: "rejected" as const } : r));
    }
    setRejectReasonOpen(false);
    setRejectTarget(null);
    setRejectReason("");
  };
  const filteredRegs = regFilter === "all" ? registrations : registrations.filter(r => r.status === regFilter);
  const regCounts = {
    all: registrations.length,
    pending: registrations.filter(r => r.status === "pending").length,
    approved: registrations.filter(r => r.status === "approved").length,
    rejected: registrations.filter(r => r.status === "rejected").length,
  };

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

  const handleWinnerConfirm = () => {
    setWinnerOpen(false);
    // Navigate to orders - the order is created
    navigate("/seller/orders");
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
            {isEnded || sessionEnded ? (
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
        <div className="flex gap-2">
          <Button variant="outline" size="default" onClick={() => { setPolicyTab("rules"); setPolicyOpen(true); }}>
            <Shield className="w-4 h-4 mr-2" />Chính sách
          </Button>
          <Button variant="outline" size="default" onClick={() => setGuideOpen(true)}>
            <HelpCircle className="w-4 h-4 mr-2" />Hướng dẫn
          </Button>
          {/* Bid button for non-owner live auctions */}
          {!auction.isOwner && !isEnded && !sessionEnded && !hasStoppedParticipation && (
            <Button
              size="lg"
              className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))] text-lg px-8 py-6 shadow-lg"
              onClick={() => { setBidAmount(currentPrice + auction.bidStepNum); setBidError(""); setBidSuccess(false); setBidOpen(true); }}
            >
              <Gavel className="w-5 h-5 mr-2" />Đặt giá
            </Button>
          )}
          {/* Stop participation button */}
          {!isEnded && !sessionEnded && !hasStoppedParticipation && (
            <Button variant="destructive" onClick={() => setStopParticipationOpen(true)}>
              <XCircle className="w-4 h-4 mr-2" />Ngừng tham gia
            </Button>
          )}
          {hasStoppedParticipation && (
            <Badge className="bg-muted text-muted-foreground px-4 py-2 text-sm">Đã ngừng tham gia</Badge>
          )}
        </div>
      </div>

      {/* Note about rules */}
      <div className="text-sm text-muted-foreground">
        Khi tham gia vào phiên đấu giá là đồng ý với{" "}
        <button onClick={() => { setPolicyTab("rules"); setPolicyOpen(true); }} className="text-[hsl(var(--primary))] underline hover:no-underline font-medium">
          Chính sách đấu giá
        </button>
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
              <p className="text-sm text-muted-foreground">{isEnded || sessionEnded ? "Trạng thái" : "Còn lại"}</p>
            </div>
            <p className={`text-2xl font-bold mt-1 ${isEnded || sessionEnded ? "text-muted-foreground" : "text-[hsl(var(--destructive))]"}`}>
              {sessionEnded ? "Đã kết thúc" : auction.timeLeft}
            </p>
            {!isEnded && !sessionEnded && <Progress value={auction.progress} className="h-1.5 mt-2" />}
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[hsl(var(--success))]" />
            Diễn biến đấu giá {isEnded || sessionEnded ? "" : "(realtime)"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={currentChartData}>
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

          {/* Intervention tools - only for owner & live */}
          {auction.isOwner && !isEnded && !sessionEnded && (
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
                  <button onClick={() => setExtendOpen(true)} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left">
                    <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Gia hạn thời gian</p>
                      <p className="text-sm text-muted-foreground">Thêm 24h vào phiên đấu giá</p>
                    </div>
                  </button>
                  <button onClick={() => setReserveOpen(true)} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left">
                    <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Điều chỉnh giá tối thiểu</p>
                      <p className="text-sm text-muted-foreground">Thay đổi giá bán tối thiểu</p>
                    </div>
                  </button>
                  <button onClick={() => setNotifyOpen(true)} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left">
                    <Bell className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Gửi thông báo đẩy</p>
                      <p className="text-sm text-muted-foreground">Tới tất cả bidders đang theo dõi</p>
                    </div>
                  </button>
                  <button onClick={() => setFraudOpen(true)} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-background hover:bg-muted transition-colors text-left">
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

          {/* Registration management - only for owner */}
          {auction.isOwner && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[hsl(var(--primary))]" />
                  Danh sách đăng ký tham gia
                  <Badge variant="secondary" className="ml-auto">{regCounts.pending} chờ duyệt</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 mb-4">
                  {[
                    { key: "all", label: "Tất cả" },
                    { key: "pending", label: "Chờ duyệt" },
                    { key: "approved", label: "Đã duyệt" },
                    { key: "rejected", label: "Từ chối" },
                  ].map(f => (
                    <Button key={f.key} variant={regFilter === f.key ? "default" : "outline"} size="sm" onClick={() => setRegFilter(f.key)}>
                      {f.label}
                      <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">{regCounts[f.key as keyof typeof regCounts]}</Badge>
                    </Button>
                  ))}
                </div>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Người đăng ký</TableHead>
                        <TableHead>Loại hình</TableHead>
                        <TableHead>Đặt cọc</TableHead>
                        <TableHead>Ngày đăng ký</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegs.map(reg => (
                        <TableRow key={reg.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-foreground">{reg.bidder}</p>
                              <p className="text-xs text-muted-foreground">{reg.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{reg.org}</Badge>
                          </TableCell>
                          <TableCell>
                            {reg.depositPaid ? (
                              <span className="flex items-center gap-1 text-[hsl(var(--success))] text-sm"><CheckCircle className="w-3.5 h-3.5" />Đã nộp</span>
                            ) : (
                              <span className="flex items-center gap-1 text-[hsl(var(--destructive))] text-sm"><XCircle className="w-3.5 h-3.5" />Chưa nộp</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{reg.registeredAt}</TableCell>
                          <TableCell>
                            {reg.status === "approved" && <Badge className="bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]">Đã duyệt</Badge>}
                            {reg.status === "pending" && <Badge className="bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]">Chờ duyệt</Badge>}
                            {reg.status === "rejected" && <Badge className="bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]">Từ chối</Badge>}
                          </TableCell>
                          <TableCell className="text-right">
                            {reg.status === "pending" && (
                              <div className="flex gap-1 justify-end">
                                <Button size="sm" variant="outline" className="text-[hsl(var(--success))] border-[hsl(var(--success))]/30 hover:bg-[hsl(var(--success))]/10" onClick={() => handleApproveReg(reg.id)}>
                                  <UserCheck className="w-3.5 h-3.5 mr-1" />Duyệt
                                </Button>
                                <Button size="sm" variant="outline" className="text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/30 hover:bg-[hsl(var(--destructive))]/10" onClick={() => { setRejectTarget(reg.id); setRejectReason(""); setRejectReasonOpen(true); }}>
                                  <UserX className="w-3.5 h-3.5 mr-1" />Từ chối
                                </Button>
                              </div>
                            )}
                            {reg.status !== "pending" && <span className="text-xs text-muted-foreground">—</span>}
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredRegs.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Không có đăng ký nào</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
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
                <span className="text-muted-foreground">Đặt cọc</span>
                <span className="font-medium text-foreground">{auction.deposit}</span>
              </div>
            </CardContent>
          </Card>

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

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-4 h-4" />Top người đấu giá
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {currentTopBidders.map((bidder, i) => (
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
                    <Button variant="outline" size="icon" onClick={() => handleBidStep(-1)} disabled={bidAmount - auction.bidStepNum <= currentPrice}>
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

      {/* Winner celebration dialog */}
      <Dialog open={winnerOpen} onOpenChange={setWinnerOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[hsl(var(--gold))]">
              <Trophy className="w-6 h-6" />
              🎉 Chúc mừng bạn chiến thắng!
            </DialogTitle>
            <DialogDescription>
              Bạn là người đặt giá cao nhất trong phiên đấu giá này
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center py-4">
              <PartyPopper className="w-16 h-16 text-[hsl(var(--gold))] mx-auto mb-3" />
              <p className="text-xl font-bold text-foreground">Bạn đã chiến thắng phiên đấu giá!</p>
            </div>
            <div className="p-4 rounded-lg bg-muted space-y-3">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Sản phẩm</span>
                <span className="font-semibold text-foreground text-right max-w-[250px]">{auction.productName}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Mã sản phẩm</span>
                <span className="font-mono font-medium text-foreground">{auction.productCode}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Giá đặt thành công</span>
                <span className="font-bold text-[hsl(var(--success))] text-lg">{formatNum(currentPrice)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Tiền đặt cọc đã đặt</span>
                <span className="font-medium text-foreground">{auction.depositNum > 0 ? formatNum(auction.depositNum) : "0 đ"}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground font-semibold">Số tiền cần thanh toán</span>
                <span className="font-bold text-[hsl(var(--destructive))] text-lg">{formatNum(currentPrice - (auction.depositNum || 0))}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Đơn hàng đã được tạo trong mục <strong>Đơn hàng nhận được</strong> với trạng thái <strong>Chờ thanh toán</strong>. Vui lòng thanh toán trong thời hạn quy định.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWinnerOpen(false)}>Đóng</Button>
            <Button className="bg-[hsl(var(--gold))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--gold-light))]" onClick={handleWinnerConfirm}>
              Xem đơn hàng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extend time */}
      <Dialog open={extendOpen} onOpenChange={setExtendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gia hạn thời gian phiên đấu giá</DialogTitle>
            <DialogDescription>Thời gian kết thúc hiện tại: <strong>{auction.endTime}</strong></DialogDescription>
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

      {/* Reserve price */}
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

      {/* Notify */}
      <Dialog open={notifyOpen} onOpenChange={setNotifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi thông báo đẩy</DialogTitle>
            <DialogDescription>Thông báo sẽ được gửi tới tất cả {auction.bidders} người đã đặt giá trong phiên này</DialogDescription>
          </DialogHeader>
          <div>
            <Label>Nội dung thông báo</Label>
            <Textarea value={notifyContent} onChange={e => setNotifyContent(e.target.value)} placeholder="Nhập nội dung thông báo..." className="mt-1 min-h-[100px]" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNotifyOpen(false)}>Hủy</Button>
            <Button onClick={() => { setNotifyOpen(false); setNotifyContent(""); }}>Gửi thông báo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fraud report */}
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
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn người đấu giá" /></SelectTrigger>
                    <SelectContent>
                      {currentTopBidders.map(b => (
                        <SelectItem key={b.name} value={b.name}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Lý do nghi ngờ</Label>
                  <Textarea value={report.reason} onChange={e => updateFraudReport(i, "reason", e.target.value)} placeholder="Mô tả lý do nghi ngờ gian lận..." className="mt-1" />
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
            <Button variant="outline" size="sm" onClick={addFraudReport} className="w-full">+ Thêm người nghi ngờ</Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFraudOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={() => setFraudOpen(false)}>Gửi báo cáo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Policy dialog with tabs */}
      <Dialog open={policyOpen} onOpenChange={setPolicyOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[hsl(var(--primary))]" />Chính sách đấu giá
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
                  <div><h3 className="font-bold text-base mb-2">1. Quy định chung</h3><p>Phiên đấu giá dữ liệu được tổ chức trên nền tảng nhằm đảm bảo tính minh bạch, công bằng và hiệu quả cho tất cả các bên tham gia.</p></div>
                  <div><h3 className="font-bold text-base mb-2">2. Điều kiện tham gia</h3><ul className="list-disc pl-5 space-y-1"><li>Người tham gia phải có tài khoản đã xác minh trên nền tảng.</li><li>Đối với phiên có yêu cầu đặt cọc, phải thực hiện đặt cọc trước khi tham gia.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">3. Quy định về đặt cọc</h3><ul className="list-disc pl-5 space-y-1"><li>Số tiền đặt cọc sẽ được trừ từ ví khi xác nhận tham gia.</li><li>Hoàn trả nếu không đặt giá hoặc không phải người chiến thắng.</li><li>Khấu trừ vào tổng thanh toán nếu chiến thắng.</li><li>Chủ phiên không phải đặt cọc.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">4. Quy định đặt giá</h3><ul className="list-disc pl-5 space-y-1"><li>Mỗi lần đặt giá phải cao hơn giá hiện tại và tuân theo bước giá.</li><li>Không thể rút lại sau khi đã đặt.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">5. Kết quả đấu giá</h3><ul className="list-disc pl-5 space-y-1"><li>Người đặt giá cao nhất khi phiên kết thúc là người chiến thắng.</li><li>Phải thanh toán = Giá đặt - Đặt cọc trong thời hạn quy định.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">6. Vi phạm & xử lý</h3><ul className="list-disc pl-5 space-y-1"><li>Hành vi gian lận sẽ bị khóa tài khoản và tịch thu đặt cọc.</li></ul></div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="terms">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div><h3 className="font-bold text-base mb-2">1. Phạm vi áp dụng</h3><p>Điều khoản này áp dụng cho tất cả người dùng tham gia các phiên đấu giá dữ liệu, bao gồm cả người bán và người mua.</p></div>
                  <div><h3 className="font-bold text-base mb-2">2. Quyền và nghĩa vụ của người bán</h3><ul className="list-disc pl-5 space-y-1"><li>Đảm bảo tính chính xác và hợp pháp của sản phẩm dữ liệu.</li><li>Bàn giao dữ liệu đầy đủ sau khi người mua thanh toán.</li><li>Không tự đặt giá hoặc nhờ bên thứ ba nâng giá ảo.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">3. Quyền và nghĩa vụ của người mua</h3><ul className="list-disc pl-5 space-y-1"><li>Thanh toán đầy đủ trong 48 giờ kể từ khi phiên kết thúc.</li><li>Có 7 ngày kiểm tra chất lượng dữ liệu.</li><li>Mỗi lần đặt giá là cam kết mua có ràng buộc pháp lý.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">4. Giải quyết tranh chấp</h3><p>Mọi tranh chấp được giải quyết qua bộ phận hỗ trợ. Nếu không hòa giải được, giải quyết tại tòa án theo pháp luật Việt Nam.</p></div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="privacy">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div><h3 className="font-bold text-base mb-2">1. Thu thập thông tin</h3><p>Nền tảng thu thập thông tin tài khoản, lịch sử đặt giá, thông tin giao dịch, IP và dữ liệu thiết bị để đảm bảo an toàn phiên đấu giá.</p></div>
                  <div><h3 className="font-bold text-base mb-2">2. Bảo vệ thông tin cá nhân</h3><ul className="list-disc pl-5 space-y-1"><li>Thông tin được mã hóa theo tiêu chuẩn bảo mật quốc tế.</li><li>Danh tính hiển thị dưới dạng tên tổ chức/doanh nghiệp.</li><li>Không chia sẻ với bên thứ ba mà không có đồng ý.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">3. Bảo mật giao dịch</h3><ul className="list-disc pl-5 space-y-1"><li>Giao dịch qua kênh SSL/TLS bảo mật.</li><li>Mọi thay đổi được ghi nhận trong nhật ký audit.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">4. Lưu trữ dữ liệu</h3><p>Dữ liệu giao dịch được lưu trữ tối thiểu 5 năm theo quy định pháp luật.</p></div>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="quality">
              <ScrollArea className="max-h-[400px] pr-4">
                <div className="space-y-4 text-sm text-foreground">
                  <div><h3 className="font-bold text-base mb-2">1. Cam kết về sản phẩm</h3><ul className="list-disc pl-5 space-y-1"><li>Tất cả sản phẩm được thẩm định chất lượng trước khi đấu giá.</li><li>Dữ liệu phải đáp ứng tiêu chuẩn về tính chính xác và đầy đủ.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">2. Quy trình thẩm định</h3><ul className="list-disc pl-5 space-y-1"><li>Ít nhất 2 vòng kiểm duyệt: kỹ thuật và nội dung.</li><li>Sản phẩm không đạt sẽ bị từ chối.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">3. Bảo hành sau mua</h3><ul className="list-disc pl-5 space-y-1"><li>7 ngày kiểm tra chất lượng sau bàn giao.</li><li>Hỗ trợ giải quyết khiếu nại trong 5 ngày làm việc.</li></ul></div>
                  <div><h3 className="font-bold text-base mb-2">4. Tuân thủ pháp luật</h3><p>Tuân thủ Luật An toàn thông tin mạng và Nghị định bảo vệ dữ liệu cá nhân Việt Nam.</p></div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
          <DialogFooter><Button onClick={() => setPolicyOpen(false)}>Đã hiểu</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Guide dialog */}
      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[hsl(var(--info))]" />Hướng dẫn tham gia
            </DialogTitle>
            <DialogDescription>Hướng dẫn chi tiết quy trình tham gia đấu giá</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[500px] pr-4">
            <div className="space-y-4 text-sm text-foreground">
              <div>
                <h3 className="font-bold text-base mb-2">📋 Bước 1: Chuẩn bị ví & đặt cọc</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Nạp tiền:</strong> Ví → Nạp tiền → chọn phương thức → xác nhận.</li>
                  <li><strong>Rút tiền:</strong> Ví → Rút tiền → nhập tài khoản → xác nhận.</li>
                  <li><strong>Đặt cọc:</strong> Tự động trừ từ ví khi xác nhận tham gia phiên có yêu cầu.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">🔨 Bước 2: Đặt giá</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Click "Đặt giá" → dùng +/- hoặc nhập trực tiếp → Xác nhận.</li>
                  <li>Số tiền phải là bội số bước giá và lớn hơn giá hiện tại.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">🏆 Bước 3: Thanh toán</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Chiến thắng → đơn hàng tự động tạo trạng thái "Chờ thanh toán".</li>
                  <li>Thanh toán = Giá đặt - Đặt cọc.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base mb-2">💰 Hoàn đặt cọc</h3>
                <p>Tự động hoàn vào ví khi phiên kết thúc nếu bạn không chiến thắng.</p>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter><Button onClick={() => setGuideOpen(false)}>Đã hiểu</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Reject registration dialog */}
      <Dialog open={rejectReasonOpen} onOpenChange={setRejectReasonOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserX className="w-5 h-5 text-[hsl(var(--destructive))]" />
              Từ chối đăng ký tham gia
            </DialogTitle>
            <DialogDescription>
              Vui lòng nhập lý do từ chối. Thông tin này sẽ được gửi đến người đăng ký.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Lý do từ chối</Label>
            <Textarea placeholder="Nhập lý do từ chối..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectReasonOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleRejectReg} disabled={!rejectReason.trim()}>Xác nhận từ chối</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Stop participation dialog */}
      <Dialog open={stopParticipationOpen} onOpenChange={setStopParticipationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-[hsl(var(--destructive))]" />
              Ngừng tham gia phiên đấu giá
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn ngừng tham gia phiên đấu giá này? Tiền đặt cọc (nếu có) sẽ được hoàn trả vào ví của bạn.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Lý do ngừng tham gia</Label>
            <Textarea placeholder="Nhập lý do ngừng tham gia (không bắt buộc)..." value={stopReason} onChange={e => setStopReason(e.target.value)} rows={3} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStopParticipationOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleStopParticipation}>Xác nhận ngừng tham gia</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAuctionDetail;
