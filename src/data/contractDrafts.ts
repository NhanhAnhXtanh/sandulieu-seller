// ===== Lazy-create store ánh xạ Đơn hàng <-> Hợp đồng (1-1) =====
// Module Hợp đồng điện tử là nơi duy nhất tạo bản ghi hợp đồng.
// Đơn hàng KHÔNG tự sinh vỏ hợp đồng rỗng; chỉ tạo khi user bấm "Lập hợp đồng".

import {
  eContracts, type EContract, type Party, type ProductSnapshot,
  type PricingSnapshot,
} from "@/data/eContracts";
import { findOrderById } from "@/data/orderStore";

export type EligibleOrder = {
  id: string;
  buyer: string;
  product: string;
  productCode: string;
  value: number;
  approvedAt: string;
  registrationCode: string;
  // Chi tiết Bên mua (Bên B) — hiển thị ngay trong form lập hợp đồng
  buyerDetail: {
    type: "Tổ chức" | "Cá nhân";
    taxCode: string;
    address: string;
    representative: string;
    email: string;
    phone: string;
  };
};

// Bên bán cố định (chủ tài khoản đang đăng nhập)
const SELLER_PARTY: Party = {
  type: "Tổ chức",
  name: "CTCP Dữ liệu Sàn Dữ Liệu Việt Nam",
  taxCode: "0312345678",
  address: "Tầng 12, Toà nhà Innovation, 123 Lê Lợi, Q.1, TP.HCM",
  representative: "Nguyễn Văn A - Giám đốc",
  email: "contracts@sandulieu.vn",
  phone: "028 7300 1234",
};

// Đơn đã được Bên bán duyệt, thuộc Bên mua hiện tại — dùng cho picker.
export const approvedOrders: EligibleOrder[] = [
  {
    id: "ORD-20260401-002",
    buyer: "Ngân hàng TMCP Á Châu",
    product: "Dữ liệu thị trường BĐS TP.HCM 2025",
    productCode: "SP-BDS-2025-003",
    value: 350_000_000,
    approvedAt: "01/04/2026",
    registrationCode: "DK-20260330-018",
    buyerDetail: {
      type: "Tổ chức",
      taxCode: "0301452948",
      address: "442 Nguyễn Thị Minh Khai, Q.3, TP.HCM",
      representative: "Trần Hùng Huy - Chủ tịch HĐQT",
      email: "procurement@acb.com.vn",
      phone: "028 3929 0999",
    },
  },
  {
    id: "ORD-20260402-004",
    buyer: "VinBigdata",
    product: "Dữ liệu y tế ẩn danh",
    productCode: "SP-YT-2025-010",
    value: 200_000_000,
    approvedAt: "02/04/2026",
    registrationCode: "DK-20260331-022",
    buyerDetail: {
      type: "Tổ chức",
      taxCode: "0108922345",
      address: "458 Minh Khai, Q. Hai Bà Trưng, Hà Nội",
      representative: "Lê Quang Minh - Tổng Giám đốc",
      email: "contracts@vinbigdata.com",
      phone: "024 3974 8888",
    },
  },
  {
    id: "ORD-20260405-008",
    buyer: "Bộ TN&MT",
    product: "Dữ liệu khí tượng thủy văn",
    productCode: "SP-KT-2026-003",
    value: 65_000_000,
    approvedAt: "05/04/2026",
    registrationCode: "DK-20260404-031",
    buyerDetail: {
      type: "Tổ chức",
      taxCode: "0100100001",
      address: "10 Tôn Thất Thuyết, Nam Từ Liêm, Hà Nội",
      representative: "Nguyễn Thị Lan - Vụ trưởng Vụ KHCN",
      email: "vpb@monre.gov.vn",
      phone: "024 3795 6868",
    },
  },
  {
    id: "ORD-20260406-011",
    buyer: "CTCP Phân tích Dữ liệu Việt",
    product: "Báo cáo tín dụng doanh nghiệp",
    productCode: "SP-TD-2026-001",
    value: 275_000_000,
    approvedAt: "06/04/2026",
    registrationCode: "DK-20260405-035",
    buyerDetail: {
      type: "Tổ chức",
      taxCode: "0314782233",
      address: "Toà Saigon Centre, 65 Lê Lợi, Q.1, TP.HCM",
      representative: "Phạm Quốc Bảo - Giám đốc Điều hành",
      email: "legal@datavn.vn",
      phone: "028 3823 5678",
    },
  },
];

// orderId -> contractId
const draftMap = new Map<string, string>();

// Seed: đơn "ORD-20260401-002" đã có sẵn hợp đồng HD-20260402-002 (mock hiện tại).
draftMap.set("ORD-20260401-002", "HD-20260402-002");

type Listener = () => void;
const listeners = new Set<Listener>();
export const subscribeContractDrafts = (fn: Listener) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const emit = () => listeners.forEach(l => l());

export const getContractIdForOrder = (orderId: string): string | undefined =>
  draftMap.get(orderId);

export const orderHasContract = (orderId: string): boolean =>
  draftMap.has(orderId);

export type CreateContractOptions = {
  termType: "fixed" | "perpetual";
  effectiveFrom?: string; // yyyy-mm-dd
  effectiveTo?: string;
  attachments?: { name: string; size: number; type: string }[];
};

const toDDMMYYYY = (iso?: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

const nowVN = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/**
 * LAZY-CREATE: tạo bản ghi hợp đồng có hiệu lực ngay khi seller bấm "Lập hợp đồng".
 * Loại hợp đồng (Có thời hạn / Không thời hạn) khớp với lựa chọn trong form.
 */
export const createContractForOrder = (
  orderId: string,
  opts?: CreateContractOptions,
): string => {
  const existing = draftMap.get(orderId);
  if (existing) return existing;
  const suffix = orderId.replace(/^ORD-/, "");
  const newId = `HD-${suffix}`;
  draftMap.set(orderId, newId);

  // Đẩy bản ghi EContract thực tế vào store để trang chi tiết hiển thị đúng.
  let order = approvedOrders.find(o => o.id === orderId);
  if (!order) {
    const o = findOrderById(orderId);
    if (o) {
      order = {
        id: o.id,
        buyer: o.buyer,
        product: o.product,
        productCode: o.productCode,
        value: o.amountNum,
        approvedAt: o.date,
        registrationCode: o.registrationCode || "—",
        buyerDetail: {
          type: "Tổ chức",
          taxCode: "—",
          address: "—",
          representative: "—",
          email: "—",
          phone: "—",
        },
      };
    }
  }
  if (order) {
    const buyer: Party = {
      type: order.buyerDetail.type,
      name: order.buyer,
      taxCode: order.buyerDetail.taxCode,
      address: order.buyerDetail.address,
      email: order.buyerDetail.email,
      phone: order.buyerDetail.phone,
      representative: order.buyerDetail.representative,
    };
    const product: ProductSnapshot = {
      productId: order.productCode,
      name: order.product,
      format: "API",
      version: "v1.0.0",
      description: order.product,
      quality: "Đã kiểm định",
      updateFrequency: "Định kỳ",
      exploitPolicy: "Theo gói khai thác đã đăng ký",
      versionPolicy: "Bao gồm bản vá tương thích ngược",
      usageRights: "Theo điều khoản hợp đồng",
    };
    const pricing: PricingSnapshot = {
      type: "Cố định",
      unit: "Trọn gói",
      value: order.value,
      vat: 0,
      total: order.value,
    };
    const createdAt = nowVN();
    const isFixed = opts?.termType === "fixed";
    const contract: EContract = {
      id: newId,
      txnId: orderId,
      createdAt,
      status: "Có hiệu lực",
      effectiveType: isFixed ? "Có thời hạn" : "Không thời hạn",
      effectiveFrom: isFixed ? toDDMMYYYY(opts?.effectiveFrom) : createdAt.split(" ")[0],
      effectiveTo: isFixed ? toDDMMYYYY(opts?.effectiveTo) : undefined,
      seller: SELLER_PARTY,
      buyer,
      product,
      pricing,
      legal: {
        confidentiality: "Hai bên có nghĩa vụ bảo mật toàn bộ thông tin trao đổi.",
        ai: "Không sử dụng dữ liệu để huấn luyện mô hình AI công khai trừ khi có thỏa thuận riêng.",
        personalData: "Tuân thủ Nghị định 13/2023/NĐ-CP.",
        dispute: "Giải quyết qua thương lượng; nếu không thành đưa ra VIAC.",
        payment: "Thanh toán theo điều khoản đã thỏa thuận trên đơn hàng.",
        handover: "Bàn giao theo điều khoản đã thỏa thuận trên đơn hàng.",
        termination: "Theo quy định pháp luật và thỏa thuận hai bên.",
        sla: "Uptime 99.5%/tháng.",
        exportPolicy: "Cho phép xuất báo cáo nội bộ.",
        redistribution: "Không phân phối lại cho bên thứ ba.",
        purpose: "Phục vụ hoạt động nghiệp vụ nội bộ của bên mua.",
      },
      signatures: [
        { party: "Bên mua", signer: order.buyerDetail.representative || "Đại diện bên mua", signedAt: createdAt, ip: "203.113.152.10", device: "Ký ngoài hệ thống", otpRef: "EXT-SIGN" },
        { party: "Bên bán", signer: SELLER_PARTY.representative, signedAt: createdAt, ip: "118.69.42.18", device: "Ký ngoài hệ thống", otpRef: "EXT-SIGN" },
      ],
      negotiation: [],
      amendments: [],
      audit: [
        { id: "x1", user: "system", action: `Tạo hợp đồng từ đơn ${orderId} - Đã ký (ký ngoài hệ thống)`, timestamp: createdAt, ip: "-", device: "-" },
      ],
    };
    eContracts.unshift(contract);
  }

  emit();
  return newId;
};

export const getOrdersWithoutContract = (): EligibleOrder[] =>
  approvedOrders.filter(o => !draftMap.has(o.id));
