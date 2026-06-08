import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ArrowLeft, Download, Send, History, Pencil, Bookmark, BookmarkCheck,
  CheckCircle2, Zap, Lock, Building2,
} from "lucide-react";
import {
  getNhuCauById, linhVucLabel, linhVucColor, isHetHan,
  formatNgay, ngayConLai,
} from "@/data/nhuCauMua";

// Extra spec data not present in the shared interface — mocked locally per spec.
const extraData: Record<string, {
  hinhThuc: string; tanSuat: string; granularity: string; dungLuong: string;
  phuongThucNhan: string; truongDuLieu: string[]; chatLuong: string;
  loaiHopDong: string; thoiHanGiao: string; thanhToan: string;
  dieuKhoanSuDung: string; baoMat: string; ghiChuBM: string;
  thoiGianDL: string; luotXem: number; soChaoGia: number;
  benMua: { loaiToChuc: string; soGD: number; danhGia: number; tyLeHT: number };
  moTaProse: string;
}> = {
  "NCM-2025-0041": {
    hinhThuc: "Gói dữ liệu (Data Package)",
    tanSuat: "T+1 (cuối mỗi ngày giao dịch)",
    granularity: "Tick-by-tick (từng lệnh khớp)",
    dungLuong: "~50 – 80 GB",
    phuongThucNhan: "Download trực tiếp hoặc SFTP",
    truongDuLieu: ["timestamp", "symbol", "order_type", "price", "volume", "open_interest", "underlying_price", "expiry_date", "strike_price", "option_type"],
    chatLuong: "Dữ liệu bị thiếu < 0.1% · Có file checksum đi kèm",
    loaiHopDong: "Mua một lần (one-time purchase)",
    thoiHanGiao: "Trong 5 ngày làm việc sau khi ký hợp đồng",
    thanhToan: "100% sau khi nhận & kiểm tra xong dữ liệu",
    dieuKhoanSuDung: "Nội bộ, không phân phối lại",
    baoMat: "Bắt buộc ký NDA trước khi nhận dữ liệu",
    ghiChuBM: "Ưu tiên Bên bán có kinh nghiệm cung cấp dữ liệu phái sinh. Sẵn sàng thương thảo giá nếu dữ liệu có thêm chỉ số Greeks (delta, gamma, theta, vega).",
    thoiGianDL: "01/07/2025 – 30/09/2025",
    luotXem: 12,
    soChaoGia: 3,
    benMua: { loaiToChuc: "Tổ chức tài chính — Ẩn danh", soGD: 14, danhGia: 4.8, tyLeHT: 98 },
    moTaProse: "Chúng tôi cần bộ dữ liệu giao dịch tick-by-tick đầy đủ cho các sản phẩm phái sinh — quyền chọn (options) và hợp đồng tương lai (futures) — được niêm yết trên HoSE và HNX. Dữ liệu cần bao gồm toàn bộ lệnh đặt, lệnh khớp, giá OHLC, khối lượng, open interest và các thông tin liên quan tới sản phẩm phái sinh. Mục đích sử dụng cho mô hình định giá nội bộ và backtest chiến lược giao dịch.",
  },
};

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-4">
    <span className="text-xs font-semibold tracking-[0.12em] uppercase text-muted-foreground whitespace-nowrap">
      {children}
    </span>
    <span className="flex-1 h-px bg-border" />
  </div>
);

const SpecRow = ({ k, children }: { k: string; children: React.ReactNode }) => (
  <div className="flex gap-4 py-2 text-base">
    <div className="w-[180px] shrink-0 text-muted-foreground">{k}</div>
    <div className="flex-1 text-foreground flex flex-wrap items-center gap-1.5">{children}</div>
  </div>
);

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-muted border border-border text-sm">
    {children}
  </span>
);

const SellerRFQDetail = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);
  const [saved, setSaved] = useState(false);

  if (!n) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate("/seller/rfq")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại
        </Button>
        <div className="p-10 text-center text-base border border-border rounded-lg">Không tìm thấy nhu cầu.</div>
      </div>
    );
  }

  const ex = extraData[n.id] ?? extraData["NCM-2025-0041"];
  const expired = n.trangThai === "hetHan" || isHetHan(n.hanChaoGia);
  const quoted = n.trangThai === "daChaoGia" && !expired;
  const days = ngayConLai(n.hanChaoGia);
  const urgent = !expired && days >= 0 && days <= 3;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/seller/rfq")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Nhu cầu mua
          </Button>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="/seller">Bên bán</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="/seller/rfq">Nhu cầu mua</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>{n.id}</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Button variant="ghost" size="sm">
          <Download className="w-4 h-4 mr-2" /> Tải PDF
        </Button>
      </div>

      {/* 2-column layout */}
      <div className="flex gap-6 items-start">
        {/* Article */}
        <article className="flex-1 min-w-0 space-y-8">
          {/* Title block */}
          <div className="space-y-3">
            <h1 className="text-xl font-semibold text-foreground leading-snug">{n.ten}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">{n.id}</span>
              <span className={`text-sm px-2 py-0.5 rounded border ${linhVucColor[n.linhVuc]}`}>{linhVucLabel[n.linhVuc]}</span>
              {expired ? (
                <span className="text-sm px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30">Hết hạn</span>
              ) : quoted ? (
                <span className="text-sm px-2 py-0.5 rounded bg-teal-100 text-teal-700 border border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30">Đã chào giá</span>
              ) : (
                <span className="text-sm px-2 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30">Chưa chào giá</span>
              )}
              {n.khan && (
                <span className="text-sm px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30 inline-flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Khẩn cấp
                </span>
              )}
            </div>
            <div className="text-sm text-muted-foreground">
              Đăng {formatNgay(n.ngayDang)} · {ex.luotXem} lượt xem · {ex.soChaoGia} chào giá đã nhận
            </div>
          </div>

          {/* Mô tả */}
          <section>
            <SectionHeading>Mô tả yêu cầu</SectionHeading>
            <p className="text-base text-muted-foreground leading-[1.75]">
              Chúng tôi cần bộ dữ liệu giao dịch <strong className="text-foreground font-semibold">tick-by-tick</strong> đầy đủ cho các sản phẩm phái sinh — <strong className="text-foreground font-semibold">quyền chọn (options)</strong> và <strong className="text-foreground font-semibold">hợp đồng tương lai (futures)</strong> — được niêm yết trên <strong className="text-foreground font-semibold">HoSE</strong> và <strong className="text-foreground font-semibold">HNX</strong>. Dữ liệu cần bao gồm toàn bộ lệnh đặt, lệnh khớp, giá OHLC, khối lượng, open interest và các thông tin liên quan tới sản phẩm phái sinh. Mục đích sử dụng cho mô hình định giá nội bộ và backtest chiến lược giao dịch.
            </p>
          </section>

          {/* Yêu cầu kỹ thuật */}
          <section>
            <SectionHeading>Yêu cầu kỹ thuật</SectionHeading>
            <div className="divide-y divide-border/60">
              <SpecRow k="Hình thức">{ex.hinhThuc}</SpecRow>
              <SpecRow k="Format file">{n.format.map(f => <Chip key={f}>{f}</Chip>)}</SpecRow>
              <SpecRow k="Tần suất cập nhật">{ex.tanSuat}</SpecRow>
              {n.phamVi && <SpecRow k="Sàn giao dịch">{n.phamVi.split(",").map(s => <Chip key={s}>{s.trim()}</Chip>)}</SpecRow>}
              <SpecRow k="Thời gian dữ liệu"><span className="font-mono">{ex.thoiGianDL}</span></SpecRow>
              <SpecRow k="Granularity">{ex.granularity}</SpecRow>
              <SpecRow k="Dung lượng ước tính"><span className="font-mono">{ex.dungLuong}</span></SpecRow>
              <SpecRow k="Phương thức nhận">{ex.phuongThucNhan}</SpecRow>
              <SpecRow k="Trường dữ liệu">{ex.truongDuLieu.map(t => <Chip key={t}><span className="font-mono">{t}</span></Chip>)}</SpecRow>
              <SpecRow k="Chất lượng tối thiểu">{ex.chatLuong}</SpecRow>
            </div>
          </section>

          {/* Điều kiện thương thảo */}
          <section>
            <SectionHeading>Điều kiện thương thảo</SectionHeading>
            <div className="divide-y divide-border/60">
              <SpecRow k="Loại hợp đồng">{ex.loaiHopDong}</SpecRow>
              <SpecRow k="Thời hạn giao">{ex.thoiHanGiao}</SpecRow>
              <SpecRow k="Thanh toán">{ex.thanhToan}</SpecRow>
              <SpecRow k="Điều khoản sử dụng">{ex.dieuKhoanSuDung}</SpecRow>
              <SpecRow k="Bảo mật">{ex.baoMat}</SpecRow>
            </div>
            <div className="mt-4 bg-muted border-l-[3px] border-border rounded-r-md px-4 py-3 italic text-sm text-muted-foreground">
              "{ex.ghiChuBM}"
            </div>
          </section>

          {/* Bên mua */}
          <section>
            <SectionHeading>Bên mua</SectionHeading>
            <div className="bg-muted border border-border rounded-lg p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-base font-semibold text-foreground truncate">{ex.benMua.loaiToChuc}</div>
                <div className="text-sm text-muted-foreground">Danh tính tiết lộ sau khi được chấp nhận</div>
              </div>
              <div className="flex gap-6 text-center shrink-0">
                <div>
                  <div className="text-lg font-semibold text-foreground">{ex.benMua.soGD}</div>
                  <div className="text-xs text-muted-foreground">GD</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-foreground">{ex.benMua.danhGia.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground">⭐</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-foreground">{ex.benMua.tyLeHT}%</div>
                  <div className="text-xs text-muted-foreground">HT</div>
                </div>
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-sm text-muted-foreground border border-border">
              <Lock className="w-3.5 h-3.5" /> Tên, địa chỉ, MST sẽ hiển thị sau khi giao dịch được khởi tạo
            </div>
          </section>
        </article>

        {/* Action Panel */}
        <aside className="w-[280px] shrink-0 sticky top-4 border border-border rounded-lg bg-card divide-y divide-border">
          {/* Ngân sách */}
          <div className="p-4">
            <div className="text-xs font-semibold tracking-[0.12em] uppercase text-muted-foreground mb-2">Ngân sách</div>
            <div className="font-mono text-[22px] font-semibold text-foreground leading-tight">
              {n.nganSachMin}–{n.nganSachMax} tr
            </div>
            <div className="text-xs text-muted-foreground mt-1">VNĐ · Thương thảo được</div>
          </div>

          {/* Hạn chào giá */}
          <div className="p-4">
            <div className="text-xs font-semibold tracking-[0.12em] uppercase text-muted-foreground mb-2">Hạn chào giá</div>
            <div className={`rounded-md px-3 py-2.5 border ${
              expired
                ? "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-300"
                : urgent
                ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
                : "bg-muted border-border text-foreground"
            }`}>
              <div className="font-mono text-base font-semibold">{formatNgay(n.hanChaoGia)}</div>
              <div className="text-xs mt-1 flex items-center gap-1">
                {expired ? (
                  <>Đã hết hạn</>
                ) : urgent ? (
                  <><Zap className="w-3 h-3" /> Còn {days} ngày — 23:59 ICT</>
                ) : (
                  <>Còn {days} ngày — 23:59 ICT</>
                )}
              </div>
            </div>
          </div>

          {/* Tóm tắt */}
          <div className="p-4">
            <div className="text-xs font-semibold tracking-[0.12em] uppercase text-muted-foreground mb-2">Tóm tắt</div>
            <div className="space-y-1.5 text-sm">
              {[
                ["Hình thức", ex.hinhThuc.split(" (")[0]],
                ["Format", n.format.join(", ")],
                ["Thời gian DL", "Q3/2025"],
                ["Granularity", "Tick-by-tick"],
                ["Dung lượng", ex.dungLuong],
                ["Chào giá có", `${ex.soChaoGia} BB khác`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="text-foreground text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="p-4 space-y-2">
            {quoted && (
              <div className="text-sm px-3 py-2 rounded-md bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/30 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Bạn đã gửi chào giá {n.ngayChaoGia ? `ngày ${formatNgay(n.ngayChaoGia)}` : ""}
              </div>
            )}

            {expired ? (
              <Button disabled className="w-full">Đã hết hạn</Button>
            ) : quoted ? (
              <>
                <Button
                  variant="outline"
                  className="w-full border-teal-500 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10"
                  onClick={() => navigate(`/seller/rfq/${n.id}/lich-su`)}
                >
                  <History className="w-4 h-4 mr-2" /> Xem lịch sử chào giá
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => navigate(`/seller/rfq/${n.id}/chao-gia`)}
                >
                  <Pencil className="w-4 h-4 mr-2" /> Cập nhật chào giá
                </Button>
              </>
            ) : (
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => navigate(`/seller/rfq/${n.id}/chao-gia`)}
              >
                <Send className="w-4 h-4 mr-2" /> Gửi chào giá
              </Button>
            )}

            <Button variant="ghost" className="w-full" onClick={() => setSaved(s => !s)}>
              {saved ? (
                <><BookmarkCheck className="w-4 h-4 mr-2" /> Đã lưu</>
              ) : (
                <><Bookmark className="w-4 h-4 mr-2" /> Lưu xem lại sau</>
              )}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SellerRFQDetail;
