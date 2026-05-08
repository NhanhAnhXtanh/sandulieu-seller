// ===== Shared store cho module Hợp đồng điện tử =====
// Tách riêng để KHÔNG ảnh hưởng module hợp đồng cũ.

export type Party = {
  type: "Tổ chức" | "Cá nhân";
  name: string;
  taxCode: string;
  address: string;
  email: string;
  phone: string;
  representative: string;
};

export type ProductSnapshot = {
  productId: string;
  name: string;
  format: "API" | "File" | "DB";
  version: string;
  description: string;
  dataDictionary?: string;
  openApi?: string;
  quality: string;
  updateFrequency: string;
  exploitPolicy: string;
  versionPolicy: string;
  usageRights: string;
};

export type PricingSnapshot = {
  type: "Cố định" | "Theo mức sử dụng" | "Thương lượng";
  unit: string;
  value: number;
  vat: number; // %
  total: number;
};

export type LegalTerms = {
  confidentiality: string;
  ai: string;
  personalData: string;
  dispute: string;
  // Bên bán được phép sửa các điều khoản dưới đây
  payment: string;
  handover: string;
  termination: string;
  sla: string;
  exportPolicy: string;
  redistribution: string;
  purpose: string;
};

export type TxnStatus =
  | "Chờ bên mua xác nhận"
  | "Bên mua đã xác nhận"
  | "Bị từ chối"
  | "Yêu cầu chỉnh sửa"
  | "Đã sinh hợp đồng";

export type Transaction = {
  id: string;
  ticketId: string;
  createdAt: string;
  createdBy: string;
  status: TxnStatus;
  seller: Party;
  buyer: Party;
  product: ProductSnapshot;
  pricing: PricingSnapshot;
  legal: LegalTerms;
  contractId?: string;
  frozenAt?: string;
};

// ====== TRẠNG THÁI HỢP ĐỒNG (theo flow mới) ======
export type ContractStatus =
  | "Nháp"
  | "Đang thương thảo"
  | "Chờ ký"
  | "Chờ thanh toán"
  | "Chờ bàn giao"
  | "Có hiệu lực"
  | "Hết hiệu lực";

// Trạng thái phụ — tracking nghiệp vụ
export type ContractSubStatus =
  | "Buyer yêu cầu chỉnh sửa"
  | "Seller đã gửi lại"
  | "Buyer từ chối hợp đồng"
  | "Buyer đã ký"
  | "Seller đã ký"
  | "Chờ buyer xác nhận bàn giao"
  | "Sắp hết hiệu lực"
  | "Đang điều chỉnh"
  | "Đang đề nghị chấm dứt"
  | "Đã chấm dứt"
  | "Đang đề nghị thanh lý"
  | "Đã thanh lý";

export type SignatureRecord = {
  party: "Bên mua" | "Bên bán";
  signer: string;
  signedAt: string;
  ip: string;
  device: string;
  otpRef: string;
};

export type AuditEntry = {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  ip: string;
  device: string;
  note?: string;
};

export type AmendmentKind =
  | "Hợp đồng điều chỉnh"
  | "Phụ lục"
  | "Văn bản sửa đổi";

export type AmendmentAttachment = { name: string; size: number; type: string };

export type Amendment = {
  id: string;
  kind: AmendmentKind;
  title: string;
  reason: string;
  changes: string;
  createdAt: string;
  createdBy: string;
  status: "Nháp" | "Chờ bên mua ký" | "Chờ bên bán ký" | "Có hiệu lực";
  signatures: SignatureRecord[];
  hash?: string;
  timestamp?: string;
  attachments?: AmendmentAttachment[];
};

export type TerminationRequest = {
  id: string;
  initiator: "Bên bán" | "Bên mua";
  reason: string;
  detail: string;
  createdAt: string;
  status: "Đang đề nghị" | "Chờ bên mua ký" | "Chờ bên bán ký" | "Đã chấm dứt" | "Bị từ chối";
  signatures: SignatureRecord[];
  hash?: string;
  timestamp?: string;
};

export type Settlement = {
  id: string;
  contractId: string;
  effectiveFrom: string;
  effectiveTo: string;
  paymentStatus: string;
  handoverStatus: string;
  remainingObligations: string;
  completed: boolean;
  status: "Nháp" | "Chờ bên mua ký" | "Chờ bên bán ký" | "Đã thanh lý";
  signatures: SignatureRecord[];
  hash?: string;
  timestamp?: string;
};

export type NegotiationRound = {
  id: string;
  by: "Bên mua" | "Bên bán";
  type: "Yêu cầu chỉnh sửa" | "Gửi thương thảo" | "Gửi lại";
  sections?: string[]; // ví dụ ['SLA', 'Thanh toán']
  comment: string;
  createdAt: string;
};

export type PaymentInfo = {
  paid: boolean;
  paidAt?: string;
  method?: string;
  txnRef?: string;
};

export type HandoverInfo = {
  delivered: boolean;
  deliveredAt?: string;
  tokens?: string[]; // download token / api key / sandbox entitlement
  buyerConfirmed: boolean;
  buyerConfirmedAt?: string;
};

export type EContract = {
  id: string;
  txnId: string;
  createdAt: string;
  status: ContractStatus;
  subStatus?: ContractSubStatus;
  effectiveType: "Có thời hạn" | "Không thời hạn";
  effectiveFrom: string; // dd/MM/yyyy
  effectiveTo?: string;
  // snapshot frozen
  seller: Party;
  buyer: Party;
  product: ProductSnapshot;
  pricing: PricingSnapshot;
  legal: LegalTerms;
  // ký
  signatures: SignatureRecord[];
  hash?: string;
  timestamp?: string;
  pdfUrl?: string;
  // flows
  negotiation: NegotiationRound[];
  payment?: PaymentInfo;
  handover?: HandoverInfo;
  amendments: Amendment[];
  termination?: TerminationRequest;
  settlement?: Settlement;
  revoked?: { at: string; tokens: string[] };
  audit: AuditEntry[];
};

// ====== Mock data ======
const sellerParty: Party = {
  type: "Tổ chức",
  name: "CTCP Dữ liệu Tài chính Việt",
  taxCode: "0312345678",
  address: "Tầng 12, Tòa Sunwah, 115 Nguyễn Huệ, Q.1, TP.HCM",
  email: "contract@datafin.vn",
  phone: "028.3822.1234",
  representative: "Trần Thị Mai - Tổng Giám đốc",
};

const buyerParty1: Party = {
  type: "Tổ chức",
  name: "Ngân hàng TMCP Công Thương Việt Nam (VietinBank)",
  taxCode: "0100111948",
  address: "108 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
  email: "procurement@vietinbank.vn",
  phone: "024.3942.1030",
  representative: "Nguyễn Văn Hùng - Phó TGĐ",
};

const productAPI: ProductSnapshot = {
  productId: "1",
  name: "Báo cáo tín dụng doanh nghiệp",
  format: "API",
  version: "v1.2.0",
  description: "API tra cứu báo cáo tín dụng doanh nghiệp theo MST.",
  openApi: "https://api.datafin.vn/credit/openapi.json",
  quality: "Đã kiểm định bởi Hội đồng thẩm định (4.7/5)",
  updateFrequency: "Realtime",
  exploitPolicy: "Phiên bản hiện tại và các phiên bản cập nhật",
  versionPolicy: "Bao gồm bản vá và bản nâng cấp tương thích ngược",
  usageRights: "Sử dụng nội bộ, không được chia sẻ ra bên thứ ba",
};

const pricingAPI: PricingSnapshot = {
  type: "Theo mức sử dụng",
  unit: "VND/1000 lượt gọi",
  value: 250_000,
  vat: 10,
  total: 275_000_000,
};

const legalDefault: LegalTerms = {
  confidentiality:
    "Hai bên có nghĩa vụ bảo mật toàn bộ thông tin trao đổi trong quá trình thực hiện hợp đồng theo Luật Dữ liệu và Luật Bảo vệ dữ liệu cá nhân.",
  ai: "Bên mua không được sử dụng dữ liệu để huấn luyện mô hình AI sinh nội dung công khai trừ khi có thỏa thuận riêng bằng phụ lục.",
  personalData:
    "Việc xử lý dữ liệu cá nhân phải tuân thủ Nghị định 13/2023/NĐ-CP và các quy định liên quan.",
  dispute:
    "Mọi tranh chấp phát sinh sẽ được giải quyết thông qua thương lượng. Nếu không thành sẽ đưa ra Trung tâm Trọng tài Quốc tế Việt Nam (VIAC) tại TP.HCM.",
  payment: "Thanh toán 100% trong vòng 7 ngày kể từ ngày hợp đồng có hiệu lực qua chuyển khoản.",
  handover: "Bên bán bàn giao API key/dữ liệu trong vòng 02 ngày làm việc sau khi xác nhận thanh toán.",
  termination:
    "Hai bên có quyền đề nghị chấm dứt khi vi phạm điều khoản, vi phạm bảo mật hoặc theo thỏa thuận.",
  sla: "Uptime tối thiểu 99.5%/tháng. Thời gian phản hồi sự cố ≤ 4 giờ làm việc.",
  exportPolicy: "Cho phép xuất báo cáo nội bộ, không xuất bản công khai.",
  redistribution: "Không được phân phối lại cho bên thứ ba.",
  purpose: "Phục vụ hoạt động nghiệp vụ nội bộ của bên mua.",
};

export const transactions: Transaction[] = [
  {
    id: "GD-240501",
    ticketId: "TK-006",
    createdAt: "06/05/2026 10:00",
    createdBy: "Trần Thị Mai",
    status: "Chờ bên mua xác nhận",
    seller: sellerParty,
    buyer: buyerParty1,
    product: productAPI,
    pricing: pricingAPI,
    legal: legalDefault,
  },
  {
    id: "GD-240428",
    ticketId: "TK-008",
    createdAt: "30/04/2026 09:00",
    createdBy: "Phạm Văn B",
    status: "Đã sinh hợp đồng",
    seller: sellerParty,
    buyer: { ...buyerParty1, name: "Ngân hàng Sacombank", taxCode: "0301103908", representative: "Bùi Minh Khoa" },
    product: { ...productAPI, name: "API xếp hạng tín nhiệm", productId: "3" },
    pricing: { ...pricingAPI, value: 300_000, total: 330_000_000 },
    legal: legalDefault,
    contractId: "HĐĐT-2026-0001",
    frozenAt: "30/04/2026 10:15",
  },
];

// Helper tạo nhanh bản ghi mock với các trạng thái khác nhau
const buyer = (name: string, taxCode: string, rep: string): Party => ({
  ...buyerParty1, name, taxCode, representative: rep,
});

const mkBase = (id: string, txnId: string, b: Party, status: ContractStatus, opts: Partial<EContract> = {}): EContract => ({
  id, txnId,
  createdAt: opts.createdAt || "01/05/2026 09:00",
  status,
  effectiveType: opts.effectiveType || "Có thời hạn",
  effectiveFrom: opts.effectiveFrom || "01/05/2026",
  effectiveTo: opts.effectiveTo || "30/04/2027",
  seller: sellerParty,
  buyer: b,
  product: opts.product || productAPI,
  pricing: opts.pricing || pricingAPI,
  legal: legalDefault,
  signatures: opts.signatures || [],
  negotiation: opts.negotiation || [],
  amendments: opts.amendments || [],
  payment: opts.payment,
  handover: opts.handover,
  termination: opts.termination,
  settlement: opts.settlement,
  revoked: opts.revoked,
  hash: opts.hash,
  timestamp: opts.timestamp,
  pdfUrl: opts.pdfUrl,
  subStatus: opts.subStatus,
  audit: opts.audit || [
    { id: "x1", user: "system", action: `Khởi tạo bản ghi (${status})`, timestamp: opts.createdAt || "01/05/2026 09:00", ip: "-", device: "-" },
  ],
});

const sigBuyer = (rep: string, t: string): SignatureRecord => ({ party: "Bên mua", signer: rep, signedAt: t, ip: "203.113.152.10", device: "Chrome / Windows", otpRef: `OTP-${Math.floor(Math.random()*900000+100000)}` });
const sigSeller = (t: string): SignatureRecord => ({ party: "Bên bán", signer: sellerParty.representative, signedAt: t, ip: "118.69.42.18", device: "Safari / macOS", otpRef: `OTP-${Math.floor(Math.random()*900000+100000)}` });

export const eContracts: EContract[] = [
  {
    id: "HĐĐT-2026-0001",
    txnId: "GD-240428",
    createdAt: "30/04/2026 10:15",
    status: "Có hiệu lực",
    effectiveType: "Có thời hạn",
    effectiveFrom: "01/05/2026",
    effectiveTo: "30/04/2027",
    seller: sellerParty,
    buyer: { ...buyerParty1, name: "Ngân hàng Sacombank", taxCode: "0301103908", representative: "Bùi Minh Khoa" },
    product: { ...productAPI, name: "API xếp hạng tín nhiệm", productId: "3" },
    pricing: { ...pricingAPI, value: 300_000, total: 330_000_000 },
    legal: legalDefault,
    signatures: [
      { party: "Bên mua", signer: "Bùi Minh Khoa", signedAt: "30/04/2026 11:02", ip: "203.113.152.10", device: "Chrome 124 / Windows", otpRef: "OTP-481209" },
      { party: "Bên bán", signer: "Trần Thị Mai", signedAt: "30/04/2026 11:18", ip: "118.69.42.18", device: "Safari 17 / macOS", otpRef: "OTP-481215" },
    ],
    negotiation: [
      { id: "n1", by: "Bên bán", type: "Gửi thương thảo", comment: "Đã hoàn thiện điều khoản, mời bên mua xem xét.", createdAt: "30/04/2026 10:25" },
    ],
    payment: { paid: true, paidAt: "30/04/2026 14:30", method: "Chuyển khoản", txnRef: "FT26041122" },
    handover: { delivered: true, deliveredAt: "01/05/2026 09:00", tokens: ["API key #ak_42c1", "Quota 2,000,000/tháng"], buyerConfirmed: true, buyerConfirmedAt: "01/05/2026 10:30" },
    amendments: [],
    audit: [
      { id: "1", user: "Bùi Minh Khoa", action: "Bên mua xác nhận giao dịch", timestamp: "30/04/2026 10:10", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "2", user: "system", action: "Freeze snapshot giao dịch", timestamp: "30/04/2026 10:10", ip: "-", device: "-" },
      { id: "3", user: "system", action: "Tạo nháp hợp đồng điện tử", timestamp: "30/04/2026 10:15", ip: "-", device: "-" },
      { id: "4", user: "Trần Thị Mai", action: "Gửi thương thảo hợp đồng", timestamp: "30/04/2026 10:25", ip: "118.69.42.18", device: "Safari / macOS" },
      { id: "5", user: "Bùi Minh Khoa", action: "Bên mua xác nhận hợp đồng", timestamp: "30/04/2026 10:55", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "6", user: "Bùi Minh Khoa", action: "Ký OTP bên mua", timestamp: "30/04/2026 11:02", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "7", user: "Trần Thị Mai", action: "Ký OTP bên bán", timestamp: "30/04/2026 11:18", ip: "118.69.42.18", device: "Safari / macOS" },
      { id: "8", user: "system", action: "Sinh trusted timestamp + integrity hash + PDF bất biến", timestamp: "30/04/2026 11:18", ip: "-", device: "-" },
      { id: "9", user: "Bùi Minh Khoa", action: "Thanh toán hợp đồng (FT26041122)", timestamp: "30/04/2026 14:30", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "10", user: "Trần Thị Mai", action: "Bàn giao API key + quota", timestamp: "01/05/2026 09:00", ip: "118.69.42.18", device: "Safari / macOS" },
      { id: "11", user: "Bùi Minh Khoa", action: "Xác nhận đã nhận bàn giao — hợp đồng có hiệu lực", timestamp: "01/05/2026 10:30", ip: "203.113.152.10", device: "Chrome / Windows" },
    ],
  },
];

// ====== Helpers ======
export const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const generateHash = () => {
  const hex = "0123456789ABCDEF";
  let s = "0x";
  for (let i = 0; i < 40; i++) s += hex[Math.floor(Math.random() * 16)];
  return s;
};

export const trustedTimestamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} UTC+7`;
};

const parseDate = (s: string) => {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, m - 1, d);
};

// Tự động tracking lifecycle hiệu lực hợp đồng
export const computeLifecycle = (c: EContract): { status: ContractStatus; subStatus?: ContractSubStatus } => {
  // Các giai đoạn pre-effective giữ nguyên
  if (c.status !== "Có hiệu lực" && c.status !== "Hết hiệu lực") {
    return { status: c.status, subStatus: c.subStatus };
  }
  if (c.subStatus === "Đã chấm dứt" || c.subStatus === "Đã thanh lý") {
    return { status: "Hết hiệu lực", subStatus: c.subStatus };
  }
  if (c.effectiveType === "Không thời hạn") return { status: "Có hiệu lực", subStatus: c.subStatus };
  const now = new Date();
  const to = c.effectiveTo ? parseDate(c.effectiveTo) : null;
  if (to && now > to) return { status: "Hết hiệu lực", subStatus: c.subStatus };
  if (to) {
    const days = (to.getTime() - now.getTime()) / 86_400_000;
    if (days <= 30) return { status: "Có hiệu lực", subStatus: "Sắp hết hiệu lực" };
  }
  return { status: "Có hiệu lực", subStatus: c.subStatus };
};

export const findTransaction = (id: string) => transactions.find(t => t.id === id);
export const findContract = (id: string) => eContracts.find(c => c.id === id);

export const formatVND = (n: number) =>
  n.toLocaleString("vi-VN") + " ₫";
