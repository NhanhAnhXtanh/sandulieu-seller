export type InvoiceStatus = "Đã xuất" | "Chờ xuất" | "Nháp" | "Hủy" | "Điều chỉnh";

export interface Invoice {
  id: string;
  orderId: string;
  buyer: string;
  buyerTaxCode: string;
  buyerAddress: string;
  buyerEmail?: string;
  buyerRep?: string;
  paymentMethod?: string;
  type: "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu";
  items: { name: string; unit: string; qty: number; price: string; amount: string }[];
  amount: string;
  tax: string;
  taxRate: string;
  total: string;
  totalNumber: number;
  totalInWords?: string;
  date: string;
  status: InvoiceStatus;
  serial: string;
  note: string;
  sent: boolean;
  sentAt?: string;
  issuedBy?: string;
  cqtCode?: string;
}

export const sellerInfo = {
  name: "CTCP Dữ liệu Tài chính Việt",
  taxCode: "0100000000",
  address: "Tầng 12, Tòa nhà Vietnam Data, 23 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
  phone: "024 3936 1234",
  email: "invoice@vndata.vn",
  bank: "Vietcombank - 0011000123456 - CN Sở Giao Dịch",
};

export const invoices: Invoice[] = [
  { id: "HĐ-INV-001", orderId: "ĐH-2026-001", buyer: "CTCP Phân tích DL Việt", buyerTaxCode: "0123456789", buyerAddress: "123 Nguyễn Huệ, Q.1, TP.HCM", buyerEmail: "ketoan@dlviet.vn", buyerRep: "Nguyễn Văn An", paymentMethod: "Chuyển khoản", type: "Gói dữ liệu", items: [{ name: "Dataset tín dụng ngân hàng Q1/2026", unit: "Gói", qty: 1, price: "45.000.000 ₫", amount: "45.000.000 ₫" }], amount: "45.000.000 ₫", tax: "3.600.000 ₫", taxRate: "8%", total: "48.600.000 ₫", totalNumber: 48600000, totalInWords: "Bốn mươi tám triệu sáu trăm nghìn đồng", date: "05/04/2026", status: "Đã xuất", serial: "AA/26E-0001234", note: "", sent: true, sentAt: "05/04/2026 14:32", issuedBy: "Trần Thị Mai", cqtCode: "00C68-26-EE-12345678" },
  { id: "HĐ-INV-002", orderId: "ĐH-2026-003", buyer: "Ngân hàng ACB", buyerTaxCode: "0301234567", buyerAddress: "442 Nguyễn Thị Minh Khai, Q.3, TP.HCM", buyerEmail: "invoice@acb.com.vn", buyerRep: "Lê Thị Hồng", paymentMethod: "Chuyển khoản", type: "Khai thác API", items: [{ name: "API chỉ số thị trường CK realtime (12 tháng)", unit: "Gói", qty: 1, price: "120.000.000 ₫", amount: "120.000.000 ₫" }], amount: "120.000.000 ₫", tax: "9.600.000 ₫", taxRate: "8%", total: "129.600.000 ₫", totalNumber: 129600000, totalInWords: "Một trăm hai mươi chín triệu sáu trăm nghìn đồng", date: "04/04/2026", status: "Đã xuất", serial: "AA/26E-0001235", note: "", sent: true, sentAt: "04/04/2026 10:15", issuedBy: "Trần Thị Mai", cqtCode: "00C68-26-EE-12345679" },
  { id: "HĐ-INV-003", orderId: "ĐH-2026-005", buyer: "FPT Data Services", buyerTaxCode: "0102345678", buyerAddress: "FPT Tower, Cầu Giấy, Hà Nội", buyerEmail: "finance@fpt.com.vn", buyerRep: "Phạm Minh Đức", paymentMethod: "Chuyển khoản", type: "Phân tích dữ liệu", items: [{ name: "Dịch vụ phân tích dữ liệu BĐS TP.HCM", unit: "Dự án", qty: 1, price: "65.000.000 ₫", amount: "65.000.000 ₫" }], amount: "65.000.000 ₫", tax: "5.200.000 ₫", taxRate: "8%", total: "70.200.000 ₫", totalNumber: 70200000, totalInWords: "Bảy mươi triệu hai trăm nghìn đồng", date: "03/04/2026", status: "Chờ xuất", serial: "", note: "", sent: false },
  { id: "HĐ-INV-004", orderId: "ĐG-2026-002", buyer: "Shopee Data Team", buyerTaxCode: "0312345678", buyerAddress: "Tòa nhà Etown, Q.Tân Bình, TP.HCM", buyerEmail: "data@shopee.vn", buyerRep: "Hoàng Văn Bình", paymentMethod: "Chuyển khoản", type: "Gói dữ liệu", items: [{ name: "Dataset giao dịch TMĐT Q4/2025", unit: "Gói", qty: 1, price: "28.000.000 ₫", amount: "28.000.000 ₫" }], amount: "28.000.000 ₫", tax: "2.240.000 ₫", taxRate: "8%", total: "30.240.000 ₫", totalNumber: 30240000, totalInWords: "Ba mươi triệu hai trăm bốn mươi nghìn đồng", date: "01/04/2026", status: "Đã xuất", serial: "AA/26E-0001236", note: "", sent: false, issuedBy: "Trần Thị Mai", cqtCode: "00C68-26-EE-12345680" },
  { id: "HĐ-INV-005", orderId: "ĐH-2026-008", buyer: "Viettel Post", buyerTaxCode: "0104567890", buyerAddress: "Số 1 Giang Văn Minh, Ba Đình, Hà Nội", buyerEmail: "ke.toan@viettelpost.com.vn", buyerRep: "Đỗ Thị Lan", paymentMethod: "Chuyển khoản", type: "Khai thác API", items: [{ name: "API dữ liệu logistics vận tải", unit: "Gói", qty: 1, price: "35.000.000 ₫", amount: "35.000.000 ₫" }], amount: "35.000.000 ₫", tax: "2.800.000 ₫", taxRate: "8%", total: "37.800.000 ₫", totalNumber: 37800000, totalInWords: "Ba mươi bảy triệu tám trăm nghìn đồng", date: "28/03/2026", status: "Hủy", serial: "", note: "Đơn hàng bị hủy do khách hàng yêu cầu", sent: false },
  { id: "HĐ-INV-006", orderId: "ĐH-2026-010", buyer: "VPBank", buyerTaxCode: "0100233583", buyerAddress: "89 Láng Hạ, Đống Đa, Hà Nội", buyerEmail: "invoice@vpbank.com.vn", buyerRep: "Vũ Hoàng Nam", paymentMethod: "Chuyển khoản", type: "Phân tích dữ liệu", items: [{ name: "Báo cáo phân tích rủi ro tín dụng (điều chỉnh)", unit: "Dự án", qty: 1, price: "55.000.000 ₫", amount: "55.000.000 ₫" }], amount: "55.000.000 ₫", tax: "4.400.000 ₫", taxRate: "8%", total: "59.400.000 ₫", totalNumber: 59400000, totalInWords: "Năm mươi chín triệu bốn trăm nghìn đồng", date: "26/03/2026", status: "Điều chỉnh", serial: "AA/26E-0001237", note: "Điều chỉnh giảm 5.000.000 ₫ do giảm phạm vi báo cáo", sent: true, sentAt: "26/03/2026 16:40", issuedBy: "Trần Thị Mai", cqtCode: "00C68-26-EE-12345681" },
];

export const statusConfig: Record<InvoiceStatus, string> = {
  "Đã xuất": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]",
  "Chờ xuất": "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]",
  "Nháp": "bg-muted text-muted-foreground",
  "Hủy": "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]",
  "Điều chỉnh": "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]",
};
