// ===== Lazy-create store ánh xạ Đơn hàng <-> Hợp đồng (1-1) =====
// Module Hợp đồng điện tử là nơi duy nhất tạo bản ghi hợp đồng.
// Đơn hàng KHÔNG tự sinh vỏ hợp đồng rỗng; chỉ tạo khi user bấm "Lập hợp đồng".

export type EligibleOrder = {
  id: string;
  buyer: string;
  product: string;
  productCode: string;
  value: number;
  approvedAt: string;
  registrationCode: string;
};

// Đơn đã được Bên bán duyệt, thuộc Bên mua hiện tại — dùng cho picker.
// Trạng thái "đã có HĐ" được lưu trong draftMap; picker sẽ loại trừ.
export const approvedOrders: EligibleOrder[] = [
  {
    id: "ORD-20260401-002",
    buyer: "Ngân hàng TMCP Á Châu",
    product: "Dữ liệu thị trường BĐS TP.HCM 2025",
    productCode: "SP-BDS-2025-003",
    value: 350_000_000,
    approvedAt: "01/04/2026",
    registrationCode: "DK-20260330-018",
  },
  {
    id: "ORD-20260402-004",
    buyer: "VinBigdata",
    product: "Dữ liệu y tế ẩn danh",
    productCode: "SP-YT-2025-010",
    value: 200_000_000,
    approvedAt: "02/04/2026",
    registrationCode: "DK-20260331-022",
  },
  {
    id: "ORD-20260405-008",
    buyer: "Bộ TN&MT",
    product: "Dữ liệu khí tượng thủy văn",
    productCode: "SP-KT-2026-003",
    value: 65_000_000,
    approvedAt: "05/04/2026",
    registrationCode: "DK-20260404-031",
  },
  {
    id: "ORD-20260406-011",
    buyer: "CTCP Phân tích Dữ liệu Việt",
    product: "Báo cáo tín dụng doanh nghiệp",
    productCode: "SP-TD-2026-001",
    value: 275_000_000,
    approvedAt: "06/04/2026",
    registrationCode: "DK-20260405-035",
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

/**
 * LAZY-CREATE: chỉ tạo bản ghi hợp đồng (trạng thái "Nháp", đã prefill)
 * khi user bấm "Lập hợp đồng" lần đầu. Guard 1-1.
 */
export const createContractForOrder = (orderId: string): string => {
  const existing = draftMap.get(orderId);
  if (existing) return existing;
  const suffix = orderId.replace(/^ORD-/, "");
  const newId = `HD-${suffix}`;
  draftMap.set(orderId, newId);
  emit();
  return newId;
};

export const getOrdersWithoutContract = (): EligibleOrder[] =>
  approvedOrders.filter(o => !draftMap.has(o.id));
