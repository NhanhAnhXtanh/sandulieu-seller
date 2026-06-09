import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ClipboardList, CheckCircle2, AlarmClock, Ban, RefreshCcw, Download,
  Search, Wallet, Calendar, FileType, MapPin, Eye, Send, History, Zap, Clock,
  MessagesSquare, ArrowRight, Building2,
} from "lucide-react";
import { toast } from "sonner";
import {
  mockNhuCauMua, linhVucLabel, linhVucColor, isHetHan, ngayConLai,
  formatNgay, formatNganSach,
} from "@/data/nhuCauMua";

type FilterKey = "all" | "chuaChaoGia" | "daChaoGia" | "dangThuongThao" | "hetHan";
type SortKey = "deadline" | "budget" | "newest";

const SellerRFQ = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("deadline");

  const stats = useMemo(() => {
    const open = mockNhuCauMua.filter(n => n.trangThai === "chuaChaoGia" && !isHetHan(n.hanChaoGia)).length;
    const quoted = mockNhuCauMua.filter(n => n.trangThai === "daChaoGia").length;
    const negotiating = mockNhuCauMua.filter(n => n.trangThai === "dangThuongThao").length;
    const soon = mockNhuCauMua.filter(n => {
      if (isHetHan(n.hanChaoGia)) return false;
      const d = ngayConLai(n.hanChaoGia);
      return d >= 0 && d <= 3;
    }).length;
    const expired = mockNhuCauMua.filter(n => n.trangThai === "hetHan" || isHetHan(n.hanChaoGia)).length;
    return { open, quoted, negotiating, soon, expired };
  }, []);

  const list = useMemo(() => {
    let arr = [...mockNhuCauMua];
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(n =>
        n.ten.toLowerCase().includes(q) ||
        n.id.toLowerCase().includes(q) ||
        linhVucLabel[n.linhVuc].toLowerCase().includes(q)
      );
    }
    if (filter !== "all") {
      arr = arr.filter(n => {
        const expired = n.trangThai === "hetHan" || isHetHan(n.hanChaoGia);
        if (filter === "hetHan") return expired;
        if (filter === "chuaChaoGia") return n.trangThai === "chuaChaoGia" && !expired;
        if (filter === "daChaoGia") return n.trangThai === "daChaoGia" && !expired;
        if (filter === "dangThuongThao") return n.trangThai === "dangThuongThao";
        return true;
      });
    }
    arr.sort((a, b) => {
      const ae = isHetHan(a.hanChaoGia) || a.trangThai === "hetHan";
      const be = isHetHan(b.hanChaoGia) || b.trangThai === "hetHan";
      if (ae !== be) return ae ? 1 : -1;
      if (sort === "deadline") return new Date(a.hanChaoGia).getTime() - new Date(b.hanChaoGia).getTime();
      if (sort === "budget") return b.nganSachMax - a.nganSachMax;
      return new Date(b.ngayDang).getTime() - new Date(a.ngayDang).getTime();
    });
    return arr;
  }, [search, filter, sort]);

  const filterChips: { key: FilterKey; label: string }[] = [
    { key: "all", label: "Tất cả" },
    { key: "chuaChaoGia", label: "Chưa chào giá" },
    { key: "daChaoGia", label: "Đã chào giá" },
    { key: "dangThuongThao", label: "Đang thương thảo" },
    { key: "hetHan", label: "Hết hạn" },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb + header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Nhu cầu mua</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-3xl font-bold text-foreground">Nhu cầu mua từ Bên mua</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" className="gap-2 text-base">
            <RefreshCcw className="w-4 h-4" /> Làm mới
          </Button>
          <Button variant="ghost" className="gap-2 text-base">
            <Download className="w-4 h-4" /> Xuất danh sách
          </Button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard icon={ClipboardList} value={stats.open} label="Đang mở"
          tone="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-300" />
        <KpiCard icon={CheckCircle2} value={stats.quoted} label="Đã chào giá"
          tone="text-teal-600 bg-teal-50 dark:bg-teal-500/10 dark:text-teal-300" />
        <KpiCard icon={MessagesSquare} value={stats.negotiating} label="Đang thương thảo"
          tone="text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-300" />
        <KpiCard icon={AlarmClock} value={stats.soon} label="Sắp hết hạn"
          tone="text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-300" />
        <KpiCard icon={Ban} value={stats.expired} label="Hết hạn"
          tone="text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-300" />
      </div>

      {/* Toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Tìm tên, mã, lĩnh vực..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-11 text-base"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {filterChips.map(c => (
              <button
                key={c.key}
                onClick={() => setFilter(c.key)}
                className={`px-3.5 py-2 rounded-full text-base border transition ${
                  filter === c.key
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:bg-muted"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-[240px] h-11 text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="deadline">Hạn chào giá gần nhất</SelectItem>
              <SelectItem value="budget">Ngân sách cao nhất</SelectItem>
              <SelectItem value="newest">Mới nhất</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Cards */}
      <div className="space-y-4">
        {list.length === 0 && (
          <Card><CardContent className="p-10 text-center text-base text-muted-foreground">
            Không tìm thấy nhu cầu phù hợp.
          </CardContent></Card>
        )}
        {list.map(n => {
          const expired = n.trangThai === "hetHan" || isHetHan(n.hanChaoGia);
          const days = ngayConLai(n.hanChaoGia);
          const soon = !expired && days >= 0 && days <= 3;
          const quoted = n.trangThai === "daChaoGia" && !expired;
          const negotiating = n.trangThai === "dangThuongThao";

          const borderClass = expired
            ? "border-l-[3px] border-l-border"
            : negotiating
              ? "border-l-[3px] border-l-indigo-500"
              : quoted
                ? "border-l-[3px] border-l-teal-500"
                : "border-l-[3px] border-l-blue-500";

          const deadlineTone = expired
            ? "text-red-600 dark:text-red-400"
            : soon
              ? "text-amber-600 dark:text-amber-400"
              : "text-foreground";

          const handleDetail = () => {
            if (negotiating) {
              toast.info("Yêu cầu đang trong giai đoạn thương thảo", {
                description: `Chào giá của bạn đã được Bên mua chấp nhận. Trao đổi tiếp theo diễn ra tại Ticket ${n.ticketId ?? ""}.`,
                action: n.ticketId
                  ? {
                      label: "Vào ticket",
                      onClick: () => navigate(`/seller/tickets/${n.ticketId}`),
                    }
                  : undefined,
                duration: 6000,
              });
              return;
            }
            navigate(`/seller/rfq/${n.id}`);
          };

          return (
            <Card key={n.id} className={`${borderClass} ${expired ? "opacity-60" : "hover:shadow-md"} transition`}>
              <CardContent className="p-5 flex flex-col lg:flex-row gap-5 lg:items-stretch">
                {/* Left: info */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-foreground mr-1 truncate">{n.ten}</h3>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">{n.id}</span>
                    <Badge variant="outline" className={`text-sm ${linhVucColor[n.linhVuc]}`}>
                      {linhVucLabel[n.linhVuc]}
                    </Badge>
                    {expired ? (
                      <Badge className="bg-red-600 text-white border-transparent text-sm gap-1">
                        <Ban className="w-3.5 h-3.5" /> Hết hạn
                      </Badge>
                    ) : negotiating ? (
                      <Badge className="bg-indigo-600 text-white border-transparent text-sm gap-1">
                        <MessagesSquare className="w-3.5 h-3.5" /> Đang thương thảo
                      </Badge>
                    ) : quoted ? (
                      <Badge className="bg-teal-600 text-white border-transparent text-sm gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đã chào giá
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-sm">Chưa chào giá</Badge>
                    )}
                    {!expired && !negotiating && soon && (
                      <Badge className="bg-amber-500 text-white border-transparent text-sm gap-1">
                        <Zap className="w-3.5 h-3.5" /> Sắp hết hạn
                      </Badge>
                    )}
                    {n.khan && !expired && (
                      <Badge variant="outline" className="text-sm border-red-300 text-red-600 bg-red-50 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/40">
                        ⚡ Khẩn cấp
                      </Badge>
                    )}
                  </div>

                  <p className="text-base text-muted-foreground line-clamp-1">{n.moTa}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-muted-foreground">
                    {n.benMua && (
                      <>
                        <span className="flex items-center gap-1.5">
                          <Building2 className="w-4 h-4" />
                          <span className="text-foreground font-medium">{n.benMua}</span>
                        </span>
                        <span className="h-4 w-px bg-border" />
                      </>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Wallet className="w-4 h-4" />
                      <span className="text-foreground font-medium">{formatNganSach(n.nganSachMin, n.nganSachMax)}</span>
                    </span>
                    <span className="h-4 w-px bg-border" />
                    <span className={`flex items-center gap-1.5 ${deadlineTone}`}>
                      <Calendar className="w-4 h-4" />
                      {expired
                        ? `Hết hạn ${formatNgay(n.hanChaoGia)}`
                        : soon
                          ? `Còn ${days} ngày`
                          : `Hạn ${formatNgay(n.hanChaoGia)}`}
                    </span>
                    <span className="h-4 w-px bg-border" />
                    <span className="flex items-center gap-1.5">
                      <FileType className="w-4 h-4" /> {n.format.join(" / ")}
                    </span>
                    {n.phamVi && (
                      <>
                        <span className="h-4 w-px bg-border" />
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" /> {n.phamVi}
                        </span>
                      </>
                    )}
                    {(quoted || negotiating) && n.ngayChaoGia && (
                      <>
                        <span className="h-4 w-px bg-border" />
                        <span className={`flex items-center gap-1.5 ${negotiating ? "text-indigo-700 dark:text-indigo-300" : "text-teal-700 dark:text-teal-300"}`}>
                          <Clock className="w-4 h-4" /> Chào giá: {formatNgay(n.ngayChaoGia)}
                        </span>
                      </>
                    )}
                    {negotiating && n.ticketId && (
                      <>
                        <span className="h-4 w-px bg-border" />
                        <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-mono text-sm">
                          <MessagesSquare className="w-4 h-4" /> {n.ticketId}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Right: actions */}
                <div className="flex lg:flex-col gap-2 lg:w-[160px] shrink-0 lg:justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-base lg:w-full justify-center"
                    onClick={handleDetail}
                  >
                    <Eye className="w-4 h-4 mr-1.5" /> Chi tiết yêu cầu
                  </Button>
                  {expired ? (
                    <Button disabled className="lg:w-full text-base">Đã hết hạn</Button>
                  ) : negotiating ? (
                    <Button
                      className="lg:w-full text-base bg-indigo-600 hover:bg-indigo-700 text-white"
                      onClick={() => navigate(n.ticketId ? `/seller/tickets/${n.ticketId}` : "/seller/tickets")}
                    >
                      <ArrowRight className="w-4 h-4 mr-1.5" /> Vào ticket
                    </Button>
                  ) : quoted ? (
                    <Button
                      variant="outline"
                      className="lg:w-full text-base border-teal-500 text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-500/10"
                      onClick={() => navigate(`/seller/rfq/${n.id}/lich-su`)}
                    >
                      <History className="w-4 h-4 mr-1.5" /> Xem lịch sử
                    </Button>
                  ) : (
                    <Button
                      className="lg:w-full text-base bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => navigate(`/seller/rfq/${n.id}/chao-gia`)}
                    >
                      <Send className="w-4 h-4 mr-1.5" /> Gửi chào giá
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const KpiCard = ({ icon: Icon, value, label, tone }: { icon: any; value: number; label: string; tone: string }) => (
  <Card>
    <CardContent className="p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tone}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground">{value}</p>
        <p className="text-base text-muted-foreground">{label}</p>
      </div>
    </CardContent>
  </Card>
);

export default SellerRFQ;
