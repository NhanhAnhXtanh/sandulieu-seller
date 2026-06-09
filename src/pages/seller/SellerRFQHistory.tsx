import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ArrowLeft, Download, FileText, Eye, ArrowRight,
  CheckCircle2, XCircle, Clock, Send,
} from "lucide-react";
import {
  getNhuCauById, getLichSuByNcm, formatNgay, formatNganSach,
  linhVucLabel, linhVucColor,
} from "@/data/nhuCauMua";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TrangThaiChaoGia = "dangCho" | "duocChon" | "khongDuocChon";

// Map data status -> spec status
const mapTrangThai = (t: string): TrangThaiChaoGia => {
  if (t === "daChapNhan") return "duocChon";
  if (t === "tuChoi" || t === "hetHanChao") return "khongDuocChon";
  return "dangCho";
};

const SecLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-3">
    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </span>
    <div className="flex-1 h-px bg-border" />
  </div>
);

const SpecRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[160px_1fr] gap-3 py-2 border-b border-border last:border-b-0">
    <div className="text-sm text-muted-foreground">{label}</div>
    <div className="text-base text-foreground">{children}</div>
  </div>
);

const SellerRFQHistory = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);
  const allQuotes = getLichSuByNcm(id);
  // Pick the latest quote sent for this NCM (sorted desc by date)
  const quote = useMemo(
    () => [...allQuotes].sort((a, b) => b.ngayGui.localeCompare(a.ngayGui))[0],
    [allQuotes],
  );

  if (!n || !quote) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate(`/seller/rfq/${id}`)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Chi tiết yêu cầu
        </Button>
        <Card><CardContent className="p-10 text-center text-base text-muted-foreground">
          Chưa có chào giá nào cho nhu cầu này.
        </CardContent></Card>
      </div>
    );
  }

  const trangThai = mapTrangThai(quote.trangThai);
  const ticketId = "TKT-2025-0087";

  // Mock-derived display values (the existing data model is minimal)
  const loaiGiaLabel = "Giá cố định";
  const giaDisplay = `${quote.giaChao.toLocaleString("vi-VN")} triệu VNĐ`;
  const thoiGianGiao = "3 ngày làm việc sau ký hợp đồng";
  const phuongThuc = ["Download trực tiếp", "SFTP"];
  const hieuLucDisplay = `${quote.hieuLuc} · đến ${formatNgay(n.hanChaoGia)}`;
  const moTaNangLuc = quote.moTa;
  const dieuKienBoSung =
    "Có thể cung cấp thêm dữ liệu UpCOM nếu Bên mua quan tâm, phụ phí 15 triệu VNĐ.";
  const files = [
    { name: "sample_derivatives_data.parquet", size: "12.4 MB" },
    { name: "nang_luc_cung_cap.pdf", size: "2.1 MB" },
  ];
  const ngayGuiFull = `${formatNgay(quote.ngayGui)} 14:32`;
  const ngayQuyetDinh = formatNgay(n.ngayChaoGia ?? quote.ngayGui);

  // ============ STATUS PANEL ============
  const statusBadge = (() => {
    if (trangThai === "duocChon") {
      return (
        <div className="rounded-lg border border-green-500/30 bg-green-50 dark:bg-green-500/10 p-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <p className="text-base font-semibold text-green-700 dark:text-green-300">
              Được chọn <CheckCircle2 className="inline w-4 h-4 ml-1" />
            </p>
          </div>
          <p className="text-sm text-green-700/80 dark:text-green-300/80 mt-1">
            Bên mua đã chấp nhận chào giá của bạn
          </p>
        </div>
      );
    }
    if (trangThai === "khongDuocChon") {
      return (
        <div className="rounded-lg border border-red-500/30 bg-red-50 dark:bg-red-500/10 p-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <p className="text-base font-semibold text-red-700 dark:text-red-300">
              Không được chọn
            </p>
          </div>
          <p className="text-sm text-red-700/80 dark:text-red-300/80 mt-1">
            Bên mua đã chọn chào giá của đơn vị khác
          </p>
        </div>
      );
    }
    const conLai = Math.max(
      0,
      Math.ceil((new Date(n.hanChaoGia).getTime() - Date.now()) / 86400000),
    );
    return (
      <div className="rounded-lg border border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4">
        <div className="flex items-center gap-2">
          <span className="relative flex w-2.5 h-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-ping" />
            <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-amber-500" />
          </span>
          <p className="text-base font-semibold text-amber-700 dark:text-amber-300">
            Đang chờ quyết định
          </p>
        </div>
        <p className="text-sm text-amber-700/80 dark:text-amber-300/80 mt-1">
          Bên mua chưa chọn chào giá nào · Còn {conLai} ngày
        </p>
      </div>
    );
  })();

  const ctaButtons = (() => {
    if (trangThai === "duocChon") {
      return (
        <div className="space-y-2">
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white text-sm"
            onClick={() => {
              toast.success(`Vào ticket ${ticketId} để thương thảo & trao đổi với Bên mua`);
              navigate(`/seller/tickets/${ticketId}`);
            }}
          >
            <ArrowRight className="w-4 h-4 mr-2" /> Vào Ticket giao dịch
          </Button>
          <Button variant="ghost" className="w-full" onClick={() => navigate("/seller/rfq")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Về danh sách
          </Button>
        </div>
      );
    }
    return (
      <Button variant="ghost" className="w-full" onClick={() => navigate("/seller/rfq")}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Về danh sách
      </Button>
    );
  })();

  // ============ TIMELINE ============
  type TLItem = {
    color: "teal" | "amber" | "red" | "muted";
    pulse?: boolean;
    icon: React.ElementType;
    title: string;
    sub: string;
    note?: string;
  };
  const dotColor = {
    teal: "bg-teal-500 border-teal-500 text-white",
    amber: "bg-amber-500 border-amber-500 text-white",
    red: "bg-red-500 border-red-500 text-white",
    muted: "bg-muted border-border text-muted-foreground",
  };

  const items: TLItem[] = (() => {
    if (trangThai === "duocChon") {
      return [
        { color: "teal", icon: Send, title: "Chào giá đã gửi", sub: ngayGuiFull },
        { color: "teal", icon: CheckCircle2, title: "Bên mua chấp nhận chào giá", sub: `${ngayQuyetDinh} 10:15` },
        {
          color: "teal", icon: ArrowRight, title: "Ticket giao dịch được tạo",
          sub: `${ngayQuyetDinh} 10:16`,
          note: `${ticketId} · Hợp đồng cung cấp dữ liệu phái sinh`,
        },
      ];
    }
    if (trangThai === "khongDuocChon") {
      return [
        { color: "teal", icon: Send, title: "Chào giá đã gửi", sub: ngayGuiFull },
        { color: "teal", icon: CheckCircle2, title: "Bên mua đã chọn chào giá khác", sub: `${ngayQuyetDinh} 11:40` },
        {
          color: "red", icon: XCircle, title: "Chào giá không được chọn",
          sub: `${ngayQuyetDinh} 11:40`,
          note: "Bên mua đã chọn đơn vị khác cho yêu cầu này",
        },
      ];
    }
    return [
      { color: "teal", icon: Send, title: "Chào giá đã gửi", sub: ngayGuiFull },
      { color: "amber", pulse: true, icon: Clock, title: "Chờ Bên mua quyết định", sub: `Đang chờ — hạn ${formatNgay(n.hanChaoGia)}` },
      { color: "muted", icon: CheckCircle2, title: "Kết quả", sub: "Chưa có" },
    ];
  })();

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/seller/rfq/${id}`)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Chi tiết yêu cầu
          </Button>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="/seller/rfq">Nhu cầu mua</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href={`/seller/rfq/${id}`}>{id}</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Lịch sử chào giá</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Button variant="ghost" size="sm" onClick={() => toast.success("Đang tải PDF...")}>
          <Download className="w-4 h-4 mr-2" /> Tải PDF
        </Button>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        {/* ARTICLE */}
        <div className="space-y-7 bg-card border rounded-lg p-6">
          {/* 3.1 Chào giá đã gửi */}
          <section>
            <SecLabel>Chào giá đã gửi</SecLabel>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="font-mono text-sm px-2 py-0.5 rounded bg-muted text-muted-foreground">
                {n.id}
              </span>
              <Badge variant="outline" className={cn("text-sm", linhVucColor[n.linhVuc])}>
                {linhVucLabel[n.linhVuc]}
              </Badge>
              <span className="text-sm text-muted-foreground">📅 Gửi lúc {ngayGuiFull}</span>
            </div>
            <div className="divide-y divide-border">
              <SpecRow label="Loại giá">{loaiGiaLabel}</SpecRow>
              <SpecRow label="Giá đề xuất">
                <span className="font-mono font-bold text-base">{giaDisplay}</span>
              </SpecRow>
              <SpecRow label="Thời gian giao">{thoiGianGiao}</SpecRow>
              <SpecRow label="Phương thức">
                <div className="flex flex-wrap gap-1.5">
                  {phuongThuc.map(p => (
                    <Badge key={p} variant="secondary" className="text-sm">{p}</Badge>
                  ))}
                </div>
              </SpecRow>
              <SpecRow label="Hiệu lực">{hieuLucDisplay}</SpecRow>
            </div>
          </section>

          {/* 3.2 Mô tả năng lực */}
          <section>
            <SecLabel>Mô tả năng lực</SecLabel>
            <div className="bg-muted border border-border rounded-lg p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Nội dung đã gửi
              </p>
              <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">
                {moTaNangLuc}
              </p>
            </div>
          </section>

          {/* 3.3 Điều kiện bổ sung */}
          {dieuKienBoSung && (
            <section>
              <SecLabel>Điều kiện bổ sung</SecLabel>
              <div
                className="bg-muted/40 p-3 text-base italic text-foreground"
                style={{ borderLeft: "3px solid hsl(var(--border))", borderRadius: "0 6px 6px 0" }}
              >
                "{dieuKienBoSung}"
              </div>
            </section>
          )}

          {/* 3.4 Tài liệu đính kèm */}
          <section>
            <SecLabel>Tài liệu đính kèm</SecLabel>
            <div className="space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-sm truncate">{f.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{f.size}</span>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => toast.success(`Tải lại ${f.name}`)}>
                    <Download className="w-4 h-4 mr-1" /> Tải lại
                  </Button>
                </div>
              ))}
            </div>
          </section>

          {/* 3.5 Timeline */}
          <section>
            <SecLabel>Lịch sử trạng thái</SecLabel>
            <ol className="relative space-y-5 pl-1">
              {items.map((it, i) => {
                const Icon = it.icon;
                const isLast = i === items.length - 1;
                return (
                  <li key={i} className="relative pl-10">
                    {!isLast && (
                      <span
                        className={cn(
                          "absolute left-[14px] top-7 bottom-[-20px] w-0.5",
                          it.color === "muted" ? "bg-border" :
                          it.color === "teal" ? "bg-teal-500/40" :
                          it.color === "amber" ? "bg-amber-500/40" :
                          "bg-red-500/40",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute left-0 top-0 w-7 h-7 rounded-full border-2 flex items-center justify-center",
                        dotColor[it.color],
                        it.pulse && "animate-pulse",
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <p className="text-base font-semibold text-foreground">{it.title}</p>
                      <p className="text-sm text-muted-foreground">{it.sub}</p>
                      {it.note && (
                        <p className="text-sm text-foreground mt-1 px-3 py-1.5 bg-muted/50 border border-border rounded inline-block">
                          {it.note}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* STATUS PANEL */}
        <aside className="space-y-4 lg:sticky lg:top-4">
          <div className="bg-card border rounded-lg p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Trạng thái chào giá
            </p>
            {statusBadge}
            {ctaButtons}
          </div>

          <div className="bg-card border rounded-lg p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Tóm tắt chào giá
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Giá đề xuất</span>
              <span className="font-semibold">{quote.giaChao.toLocaleString("vi-VN")} tr VNĐ</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Giao hàng</span>
              <span className="font-medium">3 ngày LV</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Bàn giao</span>
              <span className="font-medium">Download/SFTP</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Gửi lúc</span>
              <span className="font-medium">{ngayGuiFull.slice(0, 5)} 14:32</span>
            </div>
          </div>

          <div className="bg-card border rounded-lg p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Yêu cầu gốc
            </p>
            <div>
              <p className="text-sm font-semibold text-foreground line-clamp-2">{n.ten}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {n.id} · Ngân sách {formatNganSach(n.nganSachMin, n.nganSachMax)}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => navigate(`/seller/rfq/${id}`)}
            >
              <Eye className="w-4 h-4 mr-2" /> Xem yêu cầu gốc
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SellerRFQHistory;
