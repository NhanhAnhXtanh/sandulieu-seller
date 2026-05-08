// ===== Shared store cho module Hợp đồng điện tử =====
// Tách riêng để KHÔNG ảnh hưởng module hợp đồng cũ (SellerContracts.tsx).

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
  // snapshot frozen tại thời điểm buyer xác nhận
  frozenAt?: string;
};

export type ContractStatus =
  | "Nháp"
  | "Chờ bên mua ký"
  | "Chờ bên bán ký"
  | "Sắp có hiệu lực"
  | "Đang hiệu lực"
  | "Sắp hết hiệu lực"
  | "Hết hiệu lực"
  | "Đã chấm dứt"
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

export type AmendmentKind = "Hợp đồng điều chỉnh" | "Phụ lục";

export type AmendmentAttachment = { name: string; size: number; type: string };

export type Amendment = {
  id: string;
  kind: AmendmentKind;
  title: string;
  reason: string;
  changes: string; // mô tả thay đổi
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
  status: "Đang đề nghị" | "Bên còn lại đã xem" | "Chờ bên mua ký" | "Chờ bên bán ký" | "Đã chấm dứt" | "Bị từ chối";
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

export type EContract = {
  id: string;
  txnId: string;
  createdAt: string;
  status: ContractStatus;
  effectiveType: "Có thời hạn" | "Không thời hạn";
  effectiveFrom: string; // dd/MM/yyyy
  effectiveTo?: string;
  // snapshot từ transaction
  seller: Party;
  buyer: Party;
  product: ProductSnapshot;
  pricing: PricingSnapshot;
  legal: LegalTerms;
  // ký
  signatures: SignatureRecord[];
  hash?: string;
  timestamp?: string;
  // điều chỉnh / phụ lục / chấm dứt / thanh lý
  amendments: Amendment[];
  termination?: TerminationRequest;
  settlement?: Settlement;
  // thu hồi quyền khai thác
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

const today = "08/05/2026";

export const eContracts: EContract[] = [
  {
    id: "HĐĐT-2026-0001",
    txnId: "GD-240428",
    createdAt: "30/04/2026 10:15",
    status: "Đang hiệu lực",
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
    hash: "0xA31F9B7E…F4D2",
    timestamp: "30/04/2026 11:18:42 UTC+7",
    amendments: [],
    audit: [
      { id: "1", user: "Bùi Minh Khoa", action: "Bên mua xác nhận giao dịch", timestamp: "30/04/2026 10:10", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "2", user: "system", action: "Freeze snapshot giao dịch", timestamp: "30/04/2026 10:10", ip: "-", device: "-" },
      { id: "3", user: "Trần Thị Mai", action: "Tạo hợp đồng điện tử", timestamp: "30/04/2026 10:15", ip: "118.69.42.18", device: "Safari / macOS" },
      { id: "4", user: "Bùi Minh Khoa", action: "Ký OTP bên mua", timestamp: "30/04/2026 11:02", ip: "203.113.152.10", device: "Chrome / Windows" },
      { id: "5", user: "Trần Thị Mai", action: "Ký OTP bên bán", timestamp: "30/04/2026 11:18", ip: "118.69.42.18", device: "Safari / macOS" },
      { id: "6", user: "system", action: "Sinh trusted timestamp + integrity hash", timestamp: "30/04/2026 11:18", ip: "-", device: "-" },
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

export const computeLifecycle = (c: EContract): ContractStatus => {
  if (c.status === "Đã thanh lý" || c.status === "Đã chấm dứt") return c.status;
  if (c.signatures.length < 2) return c.status;
  if (c.effectiveType === "Không thời hạn") return "Đang hiệu lực";
  // parse dd/MM/yyyy
  const parse = (s: string) => {
    const [d, m, y] = s.split("/").map(Number);
    return new Date(y, m - 1, d);
  };
  const now = new Date();
  const from = parse(c.effectiveFrom);
  const to = c.effectiveTo ? parse(c.effectiveTo) : null;
  if (now < from) return "Sắp có hiệu lực";
  if (to && now > to) return "Hết hiệu lực";
  if (to) {
    const days = (to.getTime() - now.getTime()) / 86_400_000;
    if (days <= 30) return "Sắp hết hiệu lực";
  }
  return "Đang hiệu lực";
};

export const findTransaction = (id: string) => transactions.find(t => t.id === id);
export const findContract = (id: string) => eContracts.find(c => c.id === id);

export const formatVND = (n: number) =>
  n.toLocaleString("vi-VN") + " ₫";
