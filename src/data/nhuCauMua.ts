export type LinhVuc = "taiChinh" | "batDongSan" | "nongNghiep" | "thuongMai" | "yTe" | "khac";
export type TrangThaiNCM = "chuaChaoGia" | "daChaoGia" | "dangThuongThao" | "hetHan";

export interface NhuCauMua {
  id: string;
  ten: string;
  moTa: string;
  linhVuc: LinhVuc;
  nganSachMin: number; // triệu VNĐ
  nganSachMax: number;
  hanChaoGia: string; // ISO yyyy-mm-dd
  format: string[];
  phamVi?: string;
  trangThai: TrangThaiNCM;
  ngayChaoGia?: string;
  ngayDang: string;
  khan?: boolean;
  ticketId?: string;
  benMua?: string;
}

export interface LichSuChaoGia {
  id: string;
  ncmId: string;
  ngayGui: string;
  giaChao: number; // triệu VNĐ
  hieuLuc: string;
  sanPham: string;
  moTa: string;
  trangThai: "daGui" | "dangThuongLuong" | "daChapNhan" | "tuChoi" | "hetHanChao";
}

export const linhVucLabel: Record<LinhVuc, string> = {
  taiChinh: "Tài chính",
  batDongSan: "Bất động sản",
  nongNghiep: "Nông nghiệp",
  thuongMai: "Thương mại",
  yTe: "Y tế",
  khac: "Khác",
};

export const linhVucColor: Record<LinhVuc, string> = {
  taiChinh: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
  batDongSan: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  nongNghiep: "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30",
  thuongMai: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  yTe: "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
  khac: "bg-muted text-muted-foreground border-border",
};

// Compute today as a movable baseline so demo data shows realistic deadlines.
const TODAY = new Date();
const offsetDays = (n: number) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const mockNhuCauMua: NhuCauMua[] = [
  {
    id: "NCM-2025-0041",
    ten: "Dữ liệu giao dịch chứng khoán phái sinh Q3/2025",
    moTa: "Tick-by-tick phái sinh (options, futures) HoSE & HNX, format CSV/Parquet, cập nhật T+1, phạm vi 01/07–30/09/2025.",
    linhVuc: "taiChinh",
    nganSachMin: 180,
    nganSachMax: 250,
    hanChaoGia: offsetDays(2),
    format: ["CSV", "Parquet"],
    phamVi: "HoSE, HNX",
    trangThai: "chuaChaoGia",
    ngayDang: offsetDays(-7),
    khan: true,
  },
  {
    id: "NCM-2025-0038",
    ten: "Lịch sử tín dụng doanh nghiệp vừa và nhỏ 2022–2024",
    moTa: "Lịch sử cấp tín dụng SME từ TCTD, phân loại VSIC, điểm tín dụng, thời hạn, tài sản bảo đảm.",
    linhVuc: "taiChinh",
    nganSachMin: 400,
    nganSachMax: 600,
    hanChaoGia: offsetDays(12),
    format: ["Excel", "JSON"],
    trangThai: "daChaoGia",
    ngayChaoGia: offsetDays(-5),
    ngayDang: offsetDays(-12),
  },
  {
    id: "NCM-2025-0035",
    ten: "Dữ liệu giá bất động sản theo quận/huyện TP.HCM",
    moTa: "Giá giao dịch BĐS dân dụng theo quận/huyện 2020–2025, phân loại loại hình, diện tích, pháp lý.",
    linhVuc: "batDongSan",
    nganSachMin: 50,
    nganSachMax: 100,
    hanChaoGia: offsetDays(18),
    format: ["CSV"],
    phamVi: "TP.HCM",
    trangThai: "chuaChaoGia",
    ngayDang: offsetDays(-14),
  },
  {
    id: "NCM-2025-0029",
    ten: "Dữ liệu thời tiết lịch sử 10 năm khu vực Tây Nguyên",
    moTa: "Nhiệt độ, lượng mưa, độ ẩm theo ngày 2015–2025, 5 tỉnh Tây Nguyên, độ phân giải trạm khí tượng.",
    linhVuc: "nongNghiep",
    nganSachMin: 20,
    nganSachMax: 40,
    hanChaoGia: offsetDays(25),
    format: ["CSV", "NetCDF"],
    trangThai: "chuaChaoGia",
    ngayDang: offsetDays(-19),
  },
  {
    id: "NCM-2025-0021",
    ten: "Dữ liệu xuất nhập khẩu hàng hóa H1/2024",
    moTa: "XNK theo mã HS 4 số, đối tác, cửa khẩu — 6 tháng đầu năm 2024.",
    linhVuc: "thuongMai",
    nganSachMin: 80,
    nganSachMax: 120,
    hanChaoGia: offsetDays(-5),
    format: ["CSV", "XML"],
    trangThai: "hetHan",
    ngayDang: offsetDays(-29),
  },
  {
    id: "NCM-2025-0052",
    ten: "Dữ liệu hồ sơ bệnh án điện tử (đã ẩn danh) tuyến tỉnh",
    moTa: "EMR đã ẩn danh hoá theo HIPAA, 12 bệnh viện tuyến tỉnh, 2022–2024, kèm ICD-10 và đơn thuốc.",
    linhVuc: "yTe",
    nganSachMin: 800,
    nganSachMax: 1200,
    hanChaoGia: offsetDays(20),
    format: ["JSON", "FHIR"],
    phamVi: "12 tỉnh phía Bắc",
    trangThai: "chuaChaoGia",
    ngayDang: offsetDays(-3),
    benMua: "Viện Nghiên cứu Y học VN",
  },
  {
    id: "NCM-2025-0049",
    ten: "Dữ liệu giao thông camera AI nội đô Hà Nội",
    moTa: "Lưu lượng phương tiện theo phút, 45 nút giao trọng điểm, đếm theo loại xe — phục vụ mô hình dự báo ùn tắc.",
    linhVuc: "khac",
    nganSachMin: 150,
    nganSachMax: 220,
    hanChaoGia: offsetDays(1),
    format: ["CSV", "JSON"],
    phamVi: "Hà Nội",
    trangThai: "chuaChaoGia",
    ngayDang: offsetDays(-9),
    khan: true,
    benMua: "Sở GTVT Hà Nội",
  },
  {
    id: "NCM-2025-0046",
    ten: "Dữ liệu tồn kho & doanh thu chuỗi bán lẻ FMCG 2024",
    moTa: "SKU-level tồn kho và doanh thu theo tuần, ~180 cửa hàng FMCG miền Nam, phục vụ pricing analytics.",
    linhVuc: "thuongMai",
    nganSachMin: 300,
    nganSachMax: 450,
    hanChaoGia: offsetDays(15),
    format: ["Parquet", "CSV"],
    phamVi: "Miền Nam",
    trangThai: "daChaoGia",
    ngayChaoGia: offsetDays(-2),
    ngayDang: offsetDays(-10),
    benMua: "Công ty CP Phân tích Bán lẻ Việt",
  },
  {
    id: "NCM-2025-0043",
    ten: "Dữ liệu chỉ số ESG doanh nghiệp niêm yết HoSE",
    moTa: "Bộ chỉ số ESG cho 350 doanh nghiệp HoSE năm 2023–2024, kèm phương pháp tính & nguồn dữ liệu.",
    linhVuc: "taiChinh",
    nganSachMin: 250,
    nganSachMax: 380,
    hanChaoGia: offsetDays(8),
    format: ["Excel", "JSON"],
    trangThai: "dangThuongThao",
    ngayChaoGia: offsetDays(-6),
    ngayDang: offsetDays(-15),
    ticketId: "TKT-2025-0091",
    benMua: "Quỹ Đầu tư Xanh ASEAN",
  },
  {
    id: "NCM-2025-0040",
    ten: "Dữ liệu sản lượng lúa gạo theo huyện ĐBSCL 2020–2024",
    moTa: "Sản lượng, năng suất, diện tích gieo trồng lúa theo huyện/xã, 13 tỉnh ĐBSCL, phân theo vụ Đông Xuân/Hè Thu/Mùa.",
    linhVuc: "nongNghiep",
    nganSachMin: 60,
    nganSachMax: 90,
    hanChaoGia: offsetDays(10),
    format: ["CSV", "Excel"],
    phamVi: "13 tỉnh ĐBSCL",
    trangThai: "dangThuongThao",
    ngayChaoGia: offsetDays(-4),
    ngayDang: offsetDays(-11),
    ticketId: "TKT-2025-0087",
    benMua: "Bộ Nông nghiệp & PTNT",
  },
];

export const mockLichSuChaoGia: LichSuChaoGia[] = [
  {
    id: "QH-2025-0091",
    ncmId: "NCM-2025-0038",
    ngayGui: offsetDays(-5),
    giaChao: 520,
    hieuLuc: "14 ngày",
    sanPham: "SP-TC-001 · Dataset Tín dụng SME",
    moTa: "Cung cấp dataset SME 2022–2024 đã ẩn danh hoá, format Excel/JSON, kèm dictionary VSIC.",
    trangThai: "daGui",
  },
  {
    id: "QH-2025-0078",
    ncmId: "NCM-2025-0038",
    ngayGui: offsetDays(-9),
    giaChao: 580,
    hieuLuc: "7 ngày",
    sanPham: "SP-TC-001 · Dataset Tín dụng SME",
    moTa: "Báo giá đầu — bao gồm trọn gói dữ liệu, chưa giảm scope.",
    trangThai: "tuChoi",
  },
];

export const isHetHan = (hanChaoGia: string) => new Date(hanChaoGia) < new Date(new Date().toDateString());
export const ngayConLai = (hanChaoGia: string) => {
  const d = Math.ceil((new Date(hanChaoGia).getTime() - new Date(new Date().toDateString()).getTime()) / 86400000);
  return d;
};

export const formatNgay = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

export const formatNganSach = (min: number, max: number) =>
  `${min.toLocaleString("vi-VN")}–${max.toLocaleString("vi-VN")} triệu`;

export const getNhuCauById = (id: string) => mockNhuCauMua.find(n => n.id === id);
export const getLichSuByNcm = (ncmId: string) => mockLichSuChaoGia.filter(q => q.ncmId === ncmId);
