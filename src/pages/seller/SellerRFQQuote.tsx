import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, Save, Sparkles, Upload, X, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  getNhuCauById, formatNganSach, ngayConLai, formatNgay,
  linhVucLabel, linhVucColor,
} from "@/data/nhuCauMua";
import { cn } from "@/lib/utils";

type LoaiGia = "coDinh" | "khoangGia" | "thuongThao";
type DonVi = "ngayLamViec" | "ngayDuongLich" | "tuan";
type HieuLuc = "denHetHanNCM" | "7ngay" | "14ngay" | "30ngay";

const phuongThucOptions = ["Download trực tiếp", "SFTP", "API", "Cloud storage"];
const donViLabel: Record<DonVi, string> = {
  ngayLamViec: "ngày làm việc",
  ngayDuongLich: "ngày dương lịch",
  tuan: "tuần",
};
const hieuLucLabel: Record<HieuLuc, string> = {
  denHetHanNCM: "Đến hết hạn NCM",
  "7ngay": "7 ngày",
  "14ngay": "14 ngày",
  "30ngay": "30 ngày",
};

interface AttachedFile {
  name: string;
  size: number;
}

const Chip = ({
  active, onClick, children,
}: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "px-3 py-1.5 rounded-full border text-sm transition-colors",
      active
        ? "bg-primary text-primary-foreground border-primary"
        : "bg-background text-foreground border-border hover:bg-muted"
    )}
  >
    {children}
  </button>
);

const SecLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-3">
    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </span>
    <div className="flex-1 h-px bg-border" />
  </div>
);

const ErrLine = ({ msg }: { msg?: string }) =>
  msg ? <p className="text-[11px] text-red-600 mt-1">{msg}</p> : null;

const SellerRFQQuote = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const n = getNhuCauById(id);

  // Form state
  const [loaiGia, setLoaiGia] = useState<LoaiGia>("coDinh");
  const [giaMin, setGiaMin] = useState("");
  const [giaMax, setGiaMax] = useState("");
  const [thoiGianGiao, setThoiGianGiao] = useState("");
  const [donVi, setDonVi] = useState<DonVi>("ngayLamViec");
  const [phuongThuc, setPhuongThuc] = useState<string[]>([]);
  const [moTa, setMoTa] = useState("");
  const [dieuKien, setDieuKien] = useState("");
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [hieuLuc, setHieuLuc] = useState<HieuLuc>("denHetHanNCM");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [openConfirm, setOpenConfirm] = useState(false);

  const togglePhuongThuc = (p: string) =>
    setPhuongThuc(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    const remaining = 5 - files.length;
    const accepted: AttachedFile[] = [];
    for (const f of list.slice(0, remaining)) {
      if (f.size > 50 * 1024 * 1024) {
        toast.error(`${f.name} vượt quá 50 MB`);
        continue;
      }
      accepted.push({ name: f.name, size: f.size });
    }
    setFiles(prev => [...prev, ...accepted]);
    e.target.value = "";
  };

  const removeFile = (i: number) => setFiles(prev => prev.filter((_, idx) => idx !== i));

  const validate = () => {
    const e: Record<string, string> = {};
    if (loaiGia !== "thuongThao") {
      const min = Number(giaMin);
      if (!giaMin || isNaN(min) || min <= 0) e.giaMin = "Vui lòng nhập mức giá hợp lệ";
      if (loaiGia === "khoangGia") {
        const max = Number(giaMax);
        if (!giaMax || isNaN(max) || max <= 0) e.giaMax = "Vui lòng nhập giá tối đa";
        else if (Number(giaMin) > 0 && max < Number(giaMin)) e.giaMax = "Giá max phải ≥ giá min";
      }
    }
    if (!thoiGianGiao || Number(thoiGianGiao) <= 0 || !Number.isInteger(Number(thoiGianGiao)))
      e.thoiGianGiao = "Nhập số nguyên dương";
    if (phuongThuc.length === 0) e.phuongThuc = "Chọn ít nhất 1 phương thức";
    if (moTa.trim().length < 50) e.moTa = "Mô tả tối thiểu 50 ký tự";
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const onSubmitClick = () => {
    if (!validate()) {
      toast.error("Vui lòng kiểm tra lại các trường bắt buộc");
      return;
    }
    setOpenConfirm(true);
  };

  const onConfirm = () => {
    setOpenConfirm(false);
    toast.success("Đã gửi chào giá thành công");
    navigate(`/seller/rfq/${id}/lich-su`);
  };

  const saveDraft = () => toast.success("Đã lưu nháp");

  const giaomatString = useMemo(() => {
    if (loaiGia === "thuongThao") return "Thương thảo";
    if (loaiGia === "coDinh") return `${giaMin || "—"} triệu VNĐ`;
    return `${giaMin || "—"} – ${giaMax || "—"} triệu VNĐ`;
  }, [loaiGia, giaMin, giaMax]);

  if (!n) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate("/seller/rfq")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại
        </Button>
        <div className="p-10 text-center text-base border rounded-lg">Không tìm thấy nhu cầu.</div>
      </div>
    );
  }

  const conLai = ngayConLai(n.hanChaoGia);
  const deadlineAmber = conLai <= 3 && conLai >= 0;
  const deadlineRed = conLai < 0;

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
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
              <BreadcrumbItem><BreadcrumbPage>Gửi chào giá</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        {/* FORM */}
        <div className="space-y-7 bg-card border rounded-lg p-6">
          {/* Section 1: Giá đề xuất */}
          <section>
            <SecLabel>Giá đề xuất</SecLabel>
            <div className="space-y-4">
              <div>
                <Label className="text-base">Loại giá <span className="text-red-600">*</span></Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Chip active={loaiGia === "coDinh"} onClick={() => setLoaiGia("coDinh")}>Giá cố định</Chip>
                  <Chip active={loaiGia === "khoangGia"} onClick={() => setLoaiGia("khoangGia")}>Khoảng giá (min – max)</Chip>
                  <Chip active={loaiGia === "thuongThao"} onClick={() => setLoaiGia("thuongThao")}>Thương thảo</Chip>
                </div>
              </div>
              <div>
                <Label className="text-base">Mức giá {loaiGia !== "thuongThao" && <span className="text-red-600">*</span>}</Label>
                {loaiGia === "thuongThao" ? (
                  <p className="text-sm text-muted-foreground italic mt-2">
                    Mức giá sẽ được thống nhất sau khi trao đổi với Bên mua.
                  </p>
                ) : loaiGia === "coDinh" ? (
                  <div className="flex items-center gap-2 mt-2">
                    <Input
                      type="number"
                      value={giaMin}
                      onChange={e => setGiaMin(e.target.value)}
                      placeholder="VD: 200"
                      className="h-11 text-base max-w-[200px]"
                    />
                    <span className="text-sm text-muted-foreground">triệu VNĐ</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mt-2">
                    <Input
                      type="number"
                      value={giaMin}
                      onChange={e => setGiaMin(e.target.value)}
                      placeholder="Min"
                      className="h-11 text-base max-w-[140px]"
                    />
                    <span className="text-muted-foreground">–</span>
                    <Input
                      type="number"
                      value={giaMax}
                      onChange={e => setGiaMax(e.target.value)}
                      placeholder="Max"
                      className="h-11 text-base max-w-[140px]"
                    />
                    <span className="text-sm text-muted-foreground">triệu VNĐ</span>
                  </div>
                )}
                <ErrLine msg={errs.giaMin || errs.giaMax} />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Ngân sách Bên mua: {formatNganSach(n.nganSachMin, n.nganSachMax)} VNĐ
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Cam kết giao dữ liệu */}
          <section>
            <SecLabel>Cam kết giao dữ liệu</SecLabel>
            <div className="space-y-4">
              <div>
                <Label className="text-base">Thời gian giao <span className="text-red-600">*</span></Label>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Input
                    type="number"
                    value={thoiGianGiao}
                    onChange={e => setThoiGianGiao(e.target.value)}
                    placeholder="VD: 3"
                    className="h-11 text-base max-w-[110px]"
                  />
                  <Select value={donVi} onValueChange={v => setDonVi(v as DonVi)}>
                    <SelectTrigger className="h-11 text-base w-[180px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ngayLamViec">ngày làm việc</SelectItem>
                      <SelectItem value="ngayDuongLich">ngày dương lịch</SelectItem>
                      <SelectItem value="tuan">tuần</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">kể từ ngày ký hợp đồng</span>
                </div>
                <ErrLine msg={errs.thoiGianGiao} />
                <p className="text-xs text-muted-foreground mt-1.5">Bên mua yêu cầu trong vòng 5 ngày làm việc</p>
              </div>

              <div>
                <Label className="text-base">Phương thức bàn giao <span className="text-red-600">*</span></Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {phuongThucOptions.map(p => (
                    <Chip key={p} active={phuongThuc.includes(p)} onClick={() => togglePhuongThuc(p)}>
                      {p}
                    </Chip>
                  ))}
                </div>
                <ErrLine msg={errs.phuongThuc} />
              </div>
            </div>
          </section>

          {/* Section 3: Mô tả sản phẩm & năng lực */}
          <section>
            <SecLabel>Mô tả sản phẩm & năng lực</SecLabel>
            <div className="space-y-4">
              <div>
                <Label className="text-base">Mô tả dữ liệu sẽ cung cấp <span className="text-red-600">*</span></Label>
                <Textarea
                  value={moTa}
                  onChange={e => setMoTa(e.target.value.slice(0, 1000))}
                  placeholder="Mô tả nguồn dữ liệu, độ bao phủ, chất lượng, lịch sử cung cấp... Bên mua sẽ dựa vào đây để so sánh với các chào giá khác."
                  className="mt-2 text-base"
                  style={{ minHeight: 120 }}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Tối thiểu 50 ký tự</span>
                  <span>{moTa.length} / 1000</span>
                </div>
                <ErrLine msg={errs.moTa} />
              </div>

              <div>
                <Label className="text-base">Điều kiện bổ sung / Câu hỏi làm rõ</Label>
                <div
                  className="mt-2 p-3 bg-muted text-sm"
                  style={{ borderLeft: "3px solid #f59e0b", borderRadius: "0 7px 7px 0" }}
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
                    Ghi chú từ Bên mua
                  </p>
                  <p className="italic text-foreground">
                    "Ưu tiên Bên bán có kinh nghiệm cung cấp dữ liệu phái sinh, có khả năng cập nhật T+1 ổn định, và cam kết hỗ trợ kỹ thuật trong 30 ngày đầu."
                  </p>
                </div>
                <Textarea
                  value={dieuKien}
                  onChange={e => setDieuKien(e.target.value)}
                  rows={3}
                  placeholder="Trao đổi, đặt câu hỏi hoặc đề xuất điều kiện bổ sung..."
                  className="mt-2 text-base"
                />
                <p className="text-xs text-muted-foreground mt-1 font-medium">
                  Đây là nơi duy nhất để trao đổi trước khi Bên mua chọn chào giá. Bên mua sẽ thấy nội dung này.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Tài liệu đính kèm */}
          <section>
            <SecLabel>Tài liệu đính kèm</SecLabel>
            <div>
              <Label className="text-base">File đính kèm</Label>
              <label
                htmlFor="file-upload"
                className="mt-2 flex flex-col items-center justify-center gap-1 p-6 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary hover:bg-muted/30 transition-colors"
              >
                <Upload className="w-6 h-6 text-muted-foreground" />
                <p className="text-sm font-medium">Kéo thả file hoặc click để chọn</p>
                <p className="text-xs text-muted-foreground">
                  PDF, CSV, XLSX, ZIP · Tối đa 50 MB / file · Tối đa 5 file
                </p>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                  accept=".pdf,.csv,.xlsx,.zip,.parquet"
                />
              </label>
              {files.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-2 px-3 bg-muted/50 rounded text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="truncate">{f.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {(f.size / (1024 * 1024)).toFixed(1)} MB
                        </span>
                      </div>
                      <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Mẫu dữ liệu giúp Bên mua đánh giá chất lượng trước khi quyết định
              </p>
            </div>
          </section>

          {/* Section 5: Điều khoản chào giá */}
          <section>
            <SecLabel>Điều khoản chào giá</SecLabel>
            <div>
              <Label className="text-base">Hiệu lực chào giá <span className="text-red-600">*</span></Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {(Object.keys(hieuLucLabel) as HieuLuc[]).map(k => (
                  <Chip key={k} active={hieuLuc === k} onClick={() => setHieuLuc(k)}>
                    {hieuLucLabel[k]}
                  </Chip>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Sau thời gian này, chào giá tự động hết hiệu lực nếu Bên mua chưa chọn
              </p>
            </div>
          </section>

          {/* Action bar */}
          <div className="flex items-center gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => navigate(`/seller/rfq/${id}`)}>Huỷ</Button>
            <Button variant="outline" onClick={saveDraft}>
              <Save className="w-4 h-4 mr-2" /> Lưu nháp
            </Button>
            <div className="flex-1" />
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={onSubmitClick}>
              <Sparkles className="w-4 h-4 mr-2" /> Gửi chào giá
            </Button>
          </div>
        </div>

        {/* REFERENCE PANEL */}
        <aside className="lg:sticky lg:top-4 bg-card border rounded-lg p-4 space-y-4">
          <section className="pb-3 border-b">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Yêu cầu đang phản hồi</p>
            <p className="font-semibold text-sm leading-snug">{n.ten}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Badge variant="outline" className={linhVucColor[n.linhVuc]}>{linhVucLabel[n.linhVuc]}</Badge>
              {n.khan && <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">Khẩn</Badge>}
            </div>
            <p className="text-xs font-mono text-muted-foreground mt-2">{n.id}</p>
          </section>

          <section className="pb-3 border-b">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Ngân sách Bên mua</p>
            <p className="font-mono text-xl font-semibold">{n.nganSachMin}–{n.nganSachMax} tr</p>
            <p className="text-xs text-muted-foreground mt-0.5">VNĐ · Thương thảo được</p>
          </section>

          <section className="pb-3 border-b">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">Hạn chào giá</p>
            <div
              className={cn(
                "p-2.5 rounded-md text-sm",
                deadlineRed && "bg-red-100 text-red-700 border border-red-200",
                deadlineAmber && "bg-amber-100 text-amber-700 border border-amber-200",
                !deadlineRed && !deadlineAmber && "bg-muted text-foreground"
              )}
            >
              <p className="font-semibold">{formatNgay(n.hanChaoGia)}</p>
              <p className="text-xs mt-0.5">
                {deadlineRed ? "Đã hết hạn" : `Còn ${conLai} ngày`}
              </p>
            </div>
          </section>

          <section className="pb-3 border-b">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Thông số chính</p>
            <div className="space-y-1.5 text-[11.5px]">
              {[
                ["Format", n.format.join(", ")],
                ["Thời gian DL", "Q3/2025"],
                ["Granularity", "Tick-by-tick"],
                ["Dung lượng", "~50–80 GB"],
                ["Giao hàng YC", "≤ 5 ngày LV"],
                ["Thanh toán", "100% sau nhận"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="text-foreground text-right">{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Cạnh tranh</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">3</span>
              <span className="text-xs text-muted-foreground">BB đã chào giá</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Bên mua chưa chọn chào giá nào</p>
          </section>
        </aside>
      </div>

      {/* Confirmation modal */}
      <Dialog open={openConfirm} onOpenChange={setOpenConfirm}>
        <DialogContent className="sm:max-w-md bg-card border rounded-[10px] backdrop-blur">
          <DialogHeader>
            <DialogTitle>Xác nhận gửi chào giá</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p className="font-mono text-base font-semibold">{n.id}</p>
            <div className="space-y-1 pt-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Giá đề xuất</span>
                <span className="font-medium">{giaomatString}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Giao hàng</span>
                <span className="font-medium">{thoiGianGiao || "—"} {donViLabel[donVi]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hiệu lực</span>
                <span className="font-medium">{hieuLucLabel[hieuLuc]}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground pt-3 border-t mt-3">
              Sau khi gửi, bạn không thể chỉnh sửa chào giá này.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setOpenConfirm(false)}>Quay lại kiểm tra</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={onConfirm}>
              <Send className="w-4 h-4 mr-2" /> Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerRFQQuote;
