// ===== Shared store cho Đơn hàng =====
// Đơn hàng được tự động sinh khi Yêu cầu khai thác được duyệt.
// Vòng đời:
//   created (Tạo mới)
//     → awaiting_payment (Chờ thanh toán — auto khi có hợp đồng lập từ đơn)
//     → delivering        (Đang bàn giao — auto khi đơn được thanh toán)
//     → completed         (Hoàn thành — khi seller xác nhận)
//   Trạng thái phụ: cancelled (Đã hủy), refunded (Hoàn tiền)

export type OrderLifecycleStatus =
  | "created"
  | "awaiting_payment"
  | "delivering"
  | "completed"
  | "cancelled"
  | "refunded";

export interface OrderRecord {
  id: string;
  product: string;
  productCode: string;
  buyer: string;
  date: string;
  amount: string;
  amountNum: number;
  status: OrderLifecycleStatus;
  orderType: string;
  paymentMethod: string;
  deliveryMethod: string;
  deliveryDate: string;
  note?: string;
  registrationCode?: string;
}

const initialOrders: OrderRecord[] = [
  { id: "ORD-20260401-001", product: "Dataset tín dụng ngân hàng Q1/2026", productCode: "SP-TD-2026-001", buyer: "CTCP Phân tích Dữ liệu Việt", date: "01/04/2026", amount: "120 triệu", amountNum: 120000000, status: "completed",        orderType: "Đặt mua", paymentMethod: "Ví",          deliveryMethod: "API trực tiếp",       deliveryDate: "02/04/2026", registrationCode: "REG-20260401-001" },
  { id: "ORD-20260401-002", product: "Dữ liệu BĐS TP.HCM 2025",            productCode: "SP-BDS-2025-003", buyer: "Ngân hàng TMCP Á Châu",            date: "01/04/2026", amount: "350 triệu", amountNum: 350000000, status: "awaiting_payment", orderType: "Đặt mua", paymentMethod: "Chuyển khoản", deliveryMethod: "Link download",       deliveryDate: "",            registrationCode: "REG-20260402-002" },
  { id: "ORD-20260402-003", product: "Dataset giao dịch TMĐT",             productCode: "SP-TMDT-2026-008", buyer: "Shopee Data Team",                date: "02/04/2026", amount: "85 triệu",  amountNum: 85000000,  status: "completed",        orderType: "Đấu giá", paymentMethod: "Ví",          deliveryMethod: "API trực tiếp",       deliveryDate: "03/04/2026", registrationCode: "REG-20260402-003" },
  { id: "ORD-20260402-004", product: "Dữ liệu y tế ẩn danh",               productCode: "SP-YT-2025-010",   buyer: "VinBigdata",                       date: "02/04/2026", amount: "200 triệu", amountNum: 200000000, status: "delivering",       orderType: "Đặt mua", paymentMethod: "Chuyển khoản", deliveryMethod: "Bàn giao trực tiếp",  deliveryDate: "",            registrationCode: "REG-20260403-004" },
  { id: "ORD-20260403-005", product: "Dữ liệu logistics vận tải",          productCode: "SP-LOG-2026-002",  buyer: "Viettel Post",                     date: "03/04/2026", amount: "150 triệu", amountNum: 150000000, status: "cancelled",        orderType: "Đặt mua", paymentMethod: "—",           deliveryMethod: "—",                   deliveryDate: "",            note: "Khách hàng yêu cầu hủy", registrationCode: "REG-20260403-005" },
  { id: "ORD-20260404-007", product: "Dataset tài chính doanh nghiệp",     productCode: "SP-TC-2025-008",   buyer: "FPT Data Services",                date: "04/04/2026", amount: "280 triệu", amountNum: 280000000, status: "completed",        orderType: "Đấu giá", paymentMethod: "Chuyển khoản", deliveryMethod: "Link download",       deliveryDate: "05/04/2026", registrationCode: "REG-20260404-006" },
  { id: "ORD-20260405-008", product: "Dữ liệu khí tượng thủy văn",         productCode: "SP-KT-2026-003",   buyer: "Bộ TN&MT",                         date: "05/04/2026", amount: "65 triệu",  amountNum: 65000000,  status: "created",          orderType: "Đấu giá", paymentMethod: "Ví",          deliveryMethod: "API trực tiếp",       deliveryDate: "",            registrationCode: "REG-20260405-007" },
];

const store: OrderRecord[] = [...initialOrders];
type Listener = () => void;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach(l => l());

export const subscribeOrders = (fn: Listener) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const getOrders = (): OrderRecord[] => [...store];
export const findOrderByRegistration = (regId: string) =>
  store.find(o => o.registrationCode === regId);
export const findOrderById = (id: string) => store.find(o => o.id === id);

export const updateOrderStatus = (id: string, status: OrderLifecycleStatus, note?: string) => {
  const idx = store.findIndex(o => o.id === id);
  if (idx >= 0) {
    store[idx] = { ...store[idx], status, ...(note ? { note } : {}) };
    emit();
  }
};

const fmtAmount = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} tỷ`;
  if (n >= 1_000_000) return `${Math.round(n / 1_000_000)} triệu`;
  return n.toLocaleString("vi-VN");
};
const todayVN = () => new Date().toLocaleDateString("vi-VN");
const newOrderId = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const seq = String(store.length + 1).padStart(3, "0");
  return `ORD-${y}${m}${day}-${seq}`;
};

/**
 * Tự động sinh đơn hàng khi yêu cầu khai thác được duyệt.
 * Đảm bảo idempotent: 1 yêu cầu khai thác → tối đa 1 đơn.
 */
export const createOrderFromRegistration = (reg: {
  id: string;
  product: string;
  productCode: string;
  partner: string;
  pkg: string;
  amount?: number;
}): OrderRecord => {
  const existing = findOrderByRegistration(reg.id);
  if (existing) return existing;

  const amountNum = reg.amount ?? 50_000_000;
  const order: OrderRecord = {
    id: newOrderId(),
    product: reg.product,
    productCode: reg.productCode,
    buyer: reg.partner,
    date: todayVN(),
    amount: fmtAmount(amountNum),
    amountNum,
    status: "created",
    orderType: "Đặt mua qua yêu cầu khai thác",
    paymentMethod: "—",
    deliveryMethod: reg.pkg,
    deliveryDate: "",
    registrationCode: reg.id,
  };
  store.unshift(order);
  emit();
  return order;
};
