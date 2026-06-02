import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Building, Users, CreditCard, Shield, Bell, Monitor,
  Camera, Plus, Pencil, Trash2, Key, Smartphone, History,
  Mail, Eye, EyeOff, Lock, Check, FileText, PenTool, Upload, Download, RefreshCw, Search, Star as StarIcon
} from "lucide-react";

const tabs = [
  { id: "profile", label: "Hồ sơ nhà cung cấp", icon: Building },
  { id: "team", label: "Thành viên & Phân quyền", icon: Users },
  { id: "billing", label: "Thanh toán & Thuế", icon: CreditCard },
  { id: "invoice", label: "Hóa đơn", icon: FileText },
  { id: "signature", label: "Ký số", icon: PenTool },
  { id: "security", label: "Bảo mật", icon: Shield },
  { id: "notifications", label: "Thông báo", icon: Bell },
  { id: "display", label: "Hiển thị & Ngôn ngữ", icon: Monitor },
];

const tags = ["Báo cáo tín dụng", "Chỉ số thị trường", "Phân tích rủi ro", "Chứng khoán", "Ngân hàng", "Fintech", "SME Analytics"];

const teamMembers = [
  { id: 1, name: "Trần Thị Mai", email: "mai.tran@dltc.vn", role: "Admin", status: "Hoạt động", lastLogin: "09/04/2026 10:30" },
  { id: 2, name: "Nguyễn Văn Hùng", email: "hung.nguyen@dltc.vn", role: "Editor", status: "Hoạt động", lastLogin: "09/04/2026 09:15" },
  { id: 3, name: "Lê Hoàng Anh", email: "anh.le@dltc.vn", role: "Viewer", status: "Hoạt động", lastLogin: "08/04/2026 16:45" },
  { id: 4, name: "Phạm Minh Tuấn", email: "tuan.pham@dltc.vn", role: "Editor", status: "Đã mời", lastLogin: "—" },
];

const roles = [
  { value: "Admin", desc: "Toàn quyền quản lý" },
  { value: "Editor", desc: "Quản lý sản phẩm, đơn hàng" },
  { value: "Viewer", desc: "Chỉ xem" },
];

const permissionModules = [
  { id: "dashboard", name: "Trang chủ / Dashboard", group: "Tổng quan" },
  { id: "revenue", name: "Doanh thu & Báo cáo", group: "Tổng quan" },
  { id: "notifications", name: "Thông báo", group: "Tổng quan" },
  { id: "products", name: "Sản phẩm của tôi", group: "Sản phẩm dữ liệu" },
  { id: "product_create", name: "Tạo sản phẩm mới", group: "Sản phẩm dữ liệu" },
  { id: "pricing", name: "Giá sản phẩm", group: "Sản phẩm dữ liệu" },
  { id: "data_verification", name: "Xác thực nguồn gốc", group: "Sản phẩm dữ liệu" },
  { id: "valuation", name: "Thẩm định giá", group: "Sản phẩm dữ liệu" },
  { id: "sandbox", name: "Sandbox", group: "Sản phẩm dữ liệu" },
  { id: "auctions", name: "Đấu giá", group: "Giao dịch & Khách hàng" },
  { id: "orders", name: "Đơn hàng nhận được", group: "Giao dịch & Khách hàng" },
  { id: "contracts", name: "Hợp đồng", group: "Giao dịch & Khách hàng" },
  { id: "rfq", name: "Nhu cầu mua (RFQ)", group: "Giao dịch & Khách hàng" },
  { id: "crm", name: "Khách hàng (CRM)", group: "Giao dịch & Khách hàng" },
  { id: "reviews", name: "Đánh giá & Bình luận", group: "Giao dịch & Khách hàng" },
  { id: "complaints", name: "Khiếu nại", group: "Giao dịch & Khách hàng" },
  { id: "wallet", name: "Ví & Thanh toán", group: "Tài chính & Hệ thống" },
  { id: "invoices", name: "Hóa đơn", group: "Tài chính & Hệ thống" },
  { id: "categories", name: "Danh mục", group: "Tài chính & Hệ thống" },
  { id: "violations", name: "Tra cứu vi phạm", group: "Tài chính & Hệ thống" },
  { id: "audit", name: "Audit log", group: "Tài chính & Hệ thống" },
  { id: "settings", name: "Cài đặt tài khoản", group: "Tài chính & Hệ thống" },
];

const permissionActions = ["Xem", "Thêm", "Sửa", "Xóa"];

const defaultPermissions: Record<string, Record<string, boolean>> = {
  Admin: Object.fromEntries(permissionModules.flatMap(m => permissionActions.map(a => [`${m.id}_${a}`, true]))),
  Editor: Object.fromEntries(permissionModules.flatMap(m => permissionActions.map(a => [`${m.id}_${a}`, ["Xem", "Thêm", "Sửa"].includes(a) && !["settings", "audit", "wallet"].includes(m.id)]))),
  Viewer: Object.fromEntries(permissionModules.flatMap(m => permissionActions.map(a => [`${m.id}_${a}`, a === "Xem"]))),
};

const loginHistory = [
  { date: "09/04/2026 10:30", ip: "113.190.xxx.xxx", device: "Chrome / Windows", status: "Thành công" },
  { date: "08/04/2026 08:15", ip: "113.190.xxx.xxx", device: "Chrome / Windows", status: "Thành công" },
  { date: "07/04/2026 14:22", ip: "42.112.xxx.xxx", device: "Safari / macOS", status: "Thành công" },
  { date: "06/04/2026 09:00", ip: "113.190.xxx.xxx", device: "Chrome / Windows", status: "Thành công" },
];

// ===================== BILLING TAB =====================
interface PaymentInfo {
  id: string; bank: string; accountNumber: string; accountName: string; branch: string; isDefault: boolean;
}
const initialPayments: PaymentInfo[] = [
  { id: "1", bank: "Vietcombank", accountNumber: "•••• 3847", accountName: "CTCP Dữ liệu Tài chính Việt", branch: "CN Hồ Chí Minh", isDefault: true },
  { id: "2", bank: "Techcombank", accountNumber: "•••• 9821", accountName: "CTCP Dữ liệu Tài chính Việt", branch: "CN Hà Nội", isDefault: false },
];

const BillingTab = () => {
  const [payments, setPayments] = useState<PaymentInfo[]>(initialPayments);
  const [searchQuery, setSearchQuery] = useState("");
  const [editItem, setEditItem] = useState<PaymentInfo | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ bank: "", accountNumber: "", accountName: "", branch: "" });

  const filtered = payments.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.bank.toLowerCase().includes(q) || p.accountName.toLowerCase().includes(q) || p.accountNumber.includes(q);
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const handleSave = () => {
    if (editItem) {
      setPayments(prev => prev.map(p => p.id === editItem.id ? { ...p, ...form } : p));
      setEditItem(null);
      toast.success("Đã cập nhật thông tin thanh toán");
    } else {
      setPayments(prev => [...prev, { id: Date.now().toString(), ...form, isDefault: false }]);
      setShowAdd(false);
      toast.success("Đã thêm thông tin thanh toán");
    }
    setForm({ bank: "", accountNumber: "", accountName: "", branch: "" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2"><CreditCard className="w-5 h-5" /> Thanh toán & Thuế</CardTitle>
        <CardDescription className="text-base">Quản lý thông tin thanh toán và thuế cho cá nhân / tổ chức</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold">Danh sách tài khoản thanh toán</h3>
            <Button className="gap-2" onClick={() => { setShowAdd(true); setForm({ bank: "", accountNumber: "", accountName: "", branch: "" }); }}><Plus className="w-4 h-4" /> Thêm tài khoản</Button>
          </div>
          <div className="relative max-w-sm mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Tìm tài khoản..." className="pl-9 h-10" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ngân hàng</TableHead>
                <TableHead>Số tài khoản</TableHead>
                <TableHead>Chủ tài khoản</TableHead>
                <TableHead>Chi nhánh</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-foreground">{p.bank}</TableCell>
                  <TableCell className="font-mono text-sm">{p.accountNumber}</TableCell>
                  <TableCell className="text-sm">{p.accountName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.branch}</TableCell>
                  <TableCell>{p.isDefault ? <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]">Mặc định</Badge> : <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => { setPayments(prev => prev.map(x => ({ ...x, isDefault: x.id === p.id }))); toast.success("Đã đặt làm mặc định"); }}>Đặt mặc định</Button>}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditItem(p); setForm({ bank: p.bank, accountNumber: p.accountNumber, accountName: p.accountName, branch: p.branch }); }}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => { setPayments(prev => prev.filter(x => x.id !== p.id)); toast.success("Đã xóa"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>

        <Separator />
        <div>
          <h3 className="text-base font-semibold mb-3">Thông tin thuế</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Mã số thuế</Label><Input defaultValue="0316789012" className="mt-1 h-10" readOnly /></div>
            <div><Label>Loại hình</Label><Select defaultValue="ctcp"><SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ctcp">Công ty cổ phần</SelectItem><SelectItem value="tnhh">Công ty TNHH</SelectItem><SelectItem value="canhan">Cá nhân</SelectItem></SelectContent></Select></div>
            <div><Label>Tên đơn vị (trên hóa đơn)</Label><Input defaultValue="CTCP Dữ liệu Tài chính Việt" className="mt-1 h-10" /></div>
            <div><Label>Địa chỉ ĐKKD</Label><Input defaultValue="Tầng 15, Tòa A, 123 Nguyễn Huệ, Q.1, TP.HCM" className="mt-1 h-10" /></div>
          </div>
        </div>

        <Separator />
        <div>
          <h3 className="text-base font-semibold mb-3">Phí nền tảng</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-muted"><p className="text-sm text-muted-foreground">Phí hoa hồng</p><p className="text-xl font-bold text-foreground mt-1">5%</p></div>
            <div className="p-4 rounded-lg bg-muted"><p className="text-sm text-muted-foreground">Thuế VAT giữ lại</p><p className="text-xl font-bold text-foreground mt-1">8%</p></div>
            <div className="p-4 rounded-lg bg-muted"><p className="text-sm text-muted-foreground">Thuế TNDN</p><p className="text-xl font-bold text-foreground mt-1">20%</p></div>
          </div>
        </div>
        <div className="flex justify-end"><Button className="text-base h-10 px-8">Lưu thay đổi</Button></div>
      </CardContent>

      <Dialog open={showAdd || !!editItem} onOpenChange={open => { if (!open) { setShowAdd(false); setEditItem(null); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? "Chỉnh sửa thông tin thanh toán" : "Thêm tài khoản thanh toán"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Ngân hàng *</Label><Input className="mt-1 h-10" placeholder="VD: Vietcombank" value={form.bank} onChange={e => setForm({ ...form, bank: e.target.value })} /></div>
            <div><Label>Số tài khoản *</Label><Input className="mt-1 h-10" placeholder="Nhập số tài khoản" value={form.accountNumber} onChange={e => setForm({ ...form, accountNumber: e.target.value })} /></div>
            <div><Label>Chủ tài khoản *</Label><Input className="mt-1 h-10" placeholder="Tên chủ tài khoản" value={form.accountName} onChange={e => setForm({ ...form, accountName: e.target.value })} /></div>
            <div><Label>Chi nhánh</Label><Input className="mt-1 h-10" placeholder="Chi nhánh" value={form.branch} onChange={e => setForm({ ...form, branch: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAdd(false); setEditItem(null); }}>Hủy</Button>
            <Button onClick={handleSave}>{editItem ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// ===================== INVOICE TAB =====================
interface InvoiceInfo {
  id: string; type: "org" | "individual"; name: string; taxCode: string; address: string; email: string; phone: string; representative?: string; position?: string; cccd?: string; isDefault: boolean;
}
const initialInvoices: InvoiceInfo[] = [
  { id: "1", type: "org", name: "CTCP Dữ liệu Tài chính Việt", taxCode: "0316789012", address: "Tầng 15, Tòa A, 123 Nguyễn Huệ, Q.1, TP.HCM", email: "invoice@dltc.vn", phone: "028-3823-4567", representative: "Trần Thị Mai", position: "Giám đốc", isDefault: true },
  { id: "2", type: "individual", name: "Trần Thị Mai", taxCode: "", address: "456 Lê Lợi, Q.1, TP.HCM", email: "mai.tran@gmail.com", phone: "0912345678", cccd: "079012345678", isDefault: false },
];

const InvoiceTab = () => {
  const [invoices, setInvoices] = useState<InvoiceInfo[]>(initialInvoices);
  const [searchQuery, setSearchQuery] = useState("");
  const [editItem, setEditItem] = useState<InvoiceInfo | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [viewItem, setViewItem] = useState<InvoiceInfo | null>(null);
  const [formType, setFormType] = useState<"org" | "individual">("org");
  const [form, setForm] = useState({ name: "", taxCode: "", address: "", email: "", phone: "", representative: "", position: "", cccd: "" });

  const filtered = invoices.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.taxCode.includes(q) || p.email.toLowerCase().includes(q);
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const handleSave = () => {
    if (editItem) {
      setInvoices(prev => prev.map(p => p.id === editItem.id ? { ...p, ...form, type: formType } : p));
      setEditItem(null);
      toast.success("Đã cập nhật thông tin hóa đơn");
    } else {
      setInvoices(prev => [...prev, { id: Date.now().toString(), ...form, type: formType, isDefault: false }]);
      setShowAdd(false);
      toast.success("Đã thêm thông tin hóa đơn");
    }
  };

  const openEdit = (item: InvoiceInfo) => {
    setEditItem(item);
    setFormType(item.type);
    setForm({ name: item.name, taxCode: item.taxCode, address: item.address, email: item.email, phone: item.phone, representative: item.representative || "", position: item.position || "", cccd: item.cccd || "" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2"><FileText className="w-5 h-5" /> Thiết lập hóa đơn</CardTitle>
        <CardDescription className="text-base">Quản lý thông tin xuất hóa đơn cho cá nhân và tổ chức</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Tìm thông tin hóa đơn..." className="pl-9 h-10" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Button className="gap-2" onClick={() => { setShowAdd(true); setFormType("org"); setForm({ name: "", taxCode: "", address: "", email: "", phone: "", representative: "", position: "", cccd: "" }); }}><Plus className="w-4 h-4" /> Thêm mới</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Loại</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>MST / CCCD</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map(inv => (
              <TableRow key={inv.id}>
                <TableCell><Badge variant="outline" className="text-xs">{inv.type === "org" ? "Tổ chức" : "Cá nhân"}</Badge></TableCell>
                <TableCell className="font-medium text-foreground">{inv.name}</TableCell>
                <TableCell className="text-sm font-mono">{inv.type === "org" ? inv.taxCode : inv.cccd}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{inv.email}</TableCell>
                <TableCell>{inv.isDefault ? <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]">Mặc định</Badge> : <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => { setInvoices(prev => prev.map(x => ({ ...x, isDefault: x.id === inv.id }))); toast.success("Đã đặt làm mặc định"); }}>Đặt mặc định</Button>}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setViewItem(inv)}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(inv)}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => { setInvoices(prev => prev.filter(x => x.id !== inv.id)); toast.success("Đã xóa"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />

        <Separator />
        <div>
          <h3 className="text-base font-semibold mb-3">Tùy chọn hóa đơn</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div><p className="font-medium text-foreground">Tự động xuất hóa đơn sau khi thanh toán</p><p className="text-sm text-muted-foreground">Hóa đơn sẽ được tạo tự động khi giao dịch hoàn tất</p></div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div><p className="font-medium text-foreground">Gửi hóa đơn qua email</p><p className="text-sm text-muted-foreground">Tự động gửi bản sao hóa đơn tới email đăng ký</p></div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>
      </CardContent>

      {/* View Detail Dialog */}
      <Dialog open={!!viewItem} onOpenChange={open => !open && setViewItem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Chi tiết thông tin hóa đơn</DialogTitle></DialogHeader>
          {viewItem && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-sm text-muted-foreground">Loại</p><p className="font-medium text-foreground">{viewItem.type === "org" ? "Tổ chức" : "Cá nhân"}</p></div>
                <div><p className="text-sm text-muted-foreground">{viewItem.type === "org" ? "MST" : "CCCD"}</p><p className="font-medium text-foreground">{viewItem.type === "org" ? viewItem.taxCode : viewItem.cccd}</p></div>
                <div className="col-span-2"><p className="text-sm text-muted-foreground">Tên</p><p className="font-medium text-foreground">{viewItem.name}</p></div>
                <div className="col-span-2"><p className="text-sm text-muted-foreground">Địa chỉ</p><p className="font-medium text-foreground">{viewItem.address}</p></div>
                <div><p className="text-sm text-muted-foreground">Email</p><p className="font-medium text-foreground">{viewItem.email}</p></div>
                <div><p className="text-sm text-muted-foreground">SĐT</p><p className="font-medium text-foreground">{viewItem.phone}</p></div>
                {viewItem.representative && <div><p className="text-sm text-muted-foreground">Người đại diện</p><p className="font-medium text-foreground">{viewItem.representative}</p></div>}
                {viewItem.position && <div><p className="text-sm text-muted-foreground">Chức vụ</p><p className="font-medium text-foreground">{viewItem.position}</p></div>}
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setViewItem(null)}>Đóng</Button><Button onClick={() => { if (viewItem) openEdit(viewItem); setViewItem(null); }}>Chỉnh sửa</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={showAdd || !!editItem} onOpenChange={open => { if (!open) { setShowAdd(false); setEditItem(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editItem ? "Chỉnh sửa thông tin hóa đơn" : "Thêm thông tin hóa đơn"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Phân loại</Label>
              <Select value={formType} onValueChange={(v: "org" | "individual") => setFormType(v)}>
                <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="org">Tổ chức</SelectItem><SelectItem value="individual">Cá nhân</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>{formType === "org" ? "Tên đơn vị *" : "Họ và tên *"}</Label><Input className="mt-1 h-10" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            {formType === "org" ? (
              <div><Label>Mã số thuế *</Label><Input className="mt-1 h-10" value={form.taxCode} onChange={e => setForm({ ...form, taxCode: e.target.value })} /></div>
            ) : (
              <div><Label>CCCD/CMND *</Label><Input className="mt-1 h-10" value={form.cccd} onChange={e => setForm({ ...form, cccd: e.target.value })} /></div>
            )}
            <div><Label>Địa chỉ *</Label><Input className="mt-1 h-10" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Email</Label><Input className="mt-1 h-10" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              <div><Label>SĐT</Label><Input className="mt-1 h-10" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
            </div>
            {formType === "org" && (
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Người đại diện</Label><Input className="mt-1 h-10" value={form.representative} onChange={e => setForm({ ...form, representative: e.target.value })} /></div>
                <div><Label>Chức vụ</Label><Input className="mt-1 h-10" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} /></div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAdd(false); setEditItem(null); }}>Hủy</Button>
            <Button onClick={handleSave}>{editItem ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// ===================== SIGNATURE TAB =====================
interface SignatureInfo {
  id: string; type: "org" | "individual"; name: string; provider: string; serial: string; issuedDate: string; expiryDate: string; algorithm: string; status: "Còn hiệu lực" | "Hết hạn"; isDefault: boolean;
}
const initialSignatures: SignatureInfo[] = [
  { id: "1", type: "org", name: "CTCP Dữ liệu Tài chính Việt", provider: "VNPT-CA", serial: "7A8B9C...", issuedDate: "15/01/2025", expiryDate: "15/01/2027", algorithm: "RSA-2048 / SHA-256", status: "Còn hiệu lực", isDefault: true },
  { id: "2", type: "individual", name: "Trần Thị Mai", provider: "Viettel-CA", serial: "3D4E5F...", issuedDate: "20/03/2025", expiryDate: "20/03/2027", algorithm: "RSA-2048 / SHA-256", status: "Còn hiệu lực", isDefault: false },
];

const SignatureTab = () => {
  const [sigs, setSigs] = useState<SignatureInfo[]>(initialSignatures);
  const [searchQuery, setSearchQuery] = useState("");
  const [editItem, setEditItem] = useState<SignatureInfo | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [viewItem, setViewItem] = useState<SignatureInfo | null>(null);
  const [formType, setFormType] = useState<"org" | "individual">("org");
  const [form, setForm] = useState({ name: "", provider: "", serial: "", issuedDate: "", expiryDate: "", algorithm: "RSA-2048 / SHA-256" });

  const filtered = sigs.filter(s => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.provider.toLowerCase().includes(q) || s.serial.toLowerCase().includes(q);
  });
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  const handleSave = () => {
    if (editItem) {
      setSigs(prev => prev.map(s => s.id === editItem.id ? { ...s, ...form, type: formType } : s));
      setEditItem(null);
      toast.success("Đã cập nhật chứng thư số");
    } else {
      setSigs(prev => [...prev, { id: Date.now().toString(), ...form, type: formType, status: "Còn hiệu lực" as const, isDefault: false }]);
      setShowAdd(false);
      toast.success("Đã thêm chứng thư số");
    }
  };

  const openEdit = (item: SignatureInfo) => {
    setEditItem(item);
    setFormType(item.type);
    setForm({ name: item.name, provider: item.provider, serial: item.serial, issuedDate: item.issuedDate, expiryDate: item.expiryDate, algorithm: item.algorithm });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2"><PenTool className="w-5 h-5" /> Thiết lập ký số</CardTitle>
        <CardDescription className="text-base">Quản lý chứng thư số và chữ ký điện tử cho cá nhân / tổ chức</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Tìm chứng thư số..." className="pl-9 h-10" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <Button className="gap-2" onClick={() => { setShowAdd(true); setFormType("org"); setForm({ name: "", provider: "", serial: "", issuedDate: "", expiryDate: "", algorithm: "RSA-2048 / SHA-256" }); }}><Plus className="w-4 h-4" /> Thêm mới</Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Loại</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>Nhà cung cấp</TableHead>
              <TableHead>Serial</TableHead>
              <TableHead>Hạn</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.map(s => (
              <TableRow key={s.id}>
                <TableCell><Badge variant="outline" className="text-xs">{s.type === "org" ? "Tổ chức" : "Cá nhân"}</Badge></TableCell>
                <TableCell className="font-medium text-foreground">{s.name}</TableCell>
                <TableCell className="text-sm">{s.provider}</TableCell>
                <TableCell className="text-sm font-mono text-muted-foreground">{s.serial}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{s.expiryDate}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={cn("text-xs", s.status === "Còn hiệu lực" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]")}>{s.status}</Badge>
                    {s.isDefault && <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] text-xs">Mặc định</Badge>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setViewItem(s)}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                    {!s.isDefault && <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => { setSigs(prev => prev.map(x => ({ ...x, isDefault: x.id === s.id }))); toast.success("Đã đặt làm mặc định"); }}>Mặc định</Button>}
                    <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => { setSigs(prev => prev.filter(x => x.id !== s.id)); toast.success("Đã xóa"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />

        <Separator />
        <div>
          <h3 className="text-base font-semibold mb-3">Cài đặt ký số</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div><p className="font-medium text-foreground">Yêu cầu ký số khi duyệt hợp đồng</p><p className="text-sm text-muted-foreground">Bắt buộc ký số điện tử cho mọi hợp đồng trước khi có hiệu lực</p></div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div><p className="font-medium text-foreground">Ký số tự động cho hóa đơn</p><p className="text-sm text-muted-foreground">Tự động ký số khi xuất hóa đơn điện tử</p></div>
              <Switch />
            </div>
          </div>
        </div>
        <div className="flex justify-end"><Button className="text-base h-10 px-8">Lưu cài đặt</Button></div>
      </CardContent>

      {/* View Detail */}
      <Dialog open={!!viewItem} onOpenChange={open => !open && setViewItem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Chi tiết chứng thư số</DialogTitle></DialogHeader>
          {viewItem && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-sm text-muted-foreground">Loại</p><p className="font-medium text-foreground">{viewItem.type === "org" ? "Tổ chức" : "Cá nhân"}</p></div>
                <div><p className="text-sm text-muted-foreground">Trạng thái</p><Badge variant="outline" className={cn(viewItem.status === "Còn hiệu lực" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]")}>{viewItem.status}</Badge></div>
                <div className="col-span-2"><p className="text-sm text-muted-foreground">Tên</p><p className="font-medium text-foreground">{viewItem.name}</p></div>
                <div><p className="text-sm text-muted-foreground">Nhà cung cấp</p><p className="font-medium text-foreground">{viewItem.provider}</p></div>
                <div><p className="text-sm text-muted-foreground">Serial</p><p className="font-medium text-foreground font-mono">{viewItem.serial}</p></div>
                <div><p className="text-sm text-muted-foreground">Ngày cấp</p><p className="font-medium text-foreground">{viewItem.issuedDate}</p></div>
                <div><p className="text-sm text-muted-foreground">Ngày hết hạn</p><p className="font-medium text-foreground">{viewItem.expiryDate}</p></div>
                <div className="col-span-2"><p className="text-sm text-muted-foreground">Thuật toán</p><p className="font-medium text-foreground">{viewItem.algorithm}</p></div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-1"><Download className="w-3.5 h-3.5" /> Tải chứng thư</Button>
                <Button variant="outline" size="sm" className="gap-1"><RefreshCw className="w-3.5 h-3.5" /> Gia hạn</Button>
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setViewItem(null)}>Đóng</Button><Button onClick={() => { if (viewItem) openEdit(viewItem); setViewItem(null); }}>Chỉnh sửa</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={showAdd || !!editItem} onOpenChange={open => { if (!open) { setShowAdd(false); setEditItem(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editItem ? "Chỉnh sửa chứng thư số" : "Thêm chứng thư số"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Phân loại</Label>
              <Select value={formType} onValueChange={(v: "org" | "individual") => setFormType(v)}>
                <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="org">Tổ chức</SelectItem><SelectItem value="individual">Cá nhân</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>{formType === "org" ? "Tên tổ chức *" : "Họ và tên *"}</Label><Input className="mt-1 h-10" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Nhà cung cấp CA *</Label><Input className="mt-1 h-10" placeholder="VD: VNPT-CA" value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })} /></div>
              <div><Label>Serial *</Label><Input className="mt-1 h-10" value={form.serial} onChange={e => setForm({ ...form, serial: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Ngày cấp</Label><Input className="mt-1 h-10" placeholder="DD/MM/YYYY" value={form.issuedDate} onChange={e => setForm({ ...form, issuedDate: e.target.value })} /></div>
              <div><Label>Ngày hết hạn</Label><Input className="mt-1 h-10" placeholder="DD/MM/YYYY" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} /></div>
            </div>
            <div><Label>Thuật toán</Label><Input className="mt-1 h-10" value={form.algorithm} onChange={e => setForm({ ...form, algorithm: e.target.value })} /></div>
            <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/50">
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Hoặc tải lên file chứng thư số (.cer, .pem, .p12)</span>
              <Button variant="outline" size="sm" className="ml-auto">Chọn file</Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAdd(false); setEditItem(null); }}>Hủy</Button>
            <Button onClick={handleSave}>{editItem ? "Cập nhật" : "Thêm mới"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

const SellerSettings = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("profile");
  const [showAddTag, setShowAddTag] = useState(false);

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);
  const [newTagNames, setNewTagNames] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);
  const [teamSubTab, setTeamSubTab] = useState("members");
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [rolePermissions, setRolePermissions] = useState(defaultPermissions);
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Cài đặt tài khoản nhà cung cấp</h1>
        <p className="text-base text-muted-foreground mt-2">
          Quản lý hồ sơ doanh nghiệp, team, thanh toán & bảo mật
        </p>
      </div>

      <div className="flex gap-6">
        <div className="w-64 shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-base transition-colors text-left",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground font-medium"
                  : "hover:bg-muted text-muted-foreground"
              )}
            >
              <tab.icon className="w-5 h-5 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1">
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Building className="w-5 h-5" /> Hồ sơ nhà cung cấp dữ liệu
                </CardTitle>
                <CardDescription className="text-base">Thông tin hiển thị công khai trên sàn</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">DTC</div>
                  <Button variant="outline" className="text-base h-10"><Camera className="w-4 h-4 mr-2" /> Đổi logo</Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-base font-medium mb-2 block">Tên nhà cung cấp *</label>
                    <Input defaultValue="CTCP Dữ liệu Tài chính Việt" className="h-10 text-base" />
                  </div>
                  <div>
                    <label className="text-base font-medium mb-2 block">
                      MST <Badge className="ml-2 bg-emerald-100 text-emerald-700 text-xs">DMDC ✓</Badge>
                    </label>
                    <Input defaultValue="0316789012" className="h-10 text-base" readOnly />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-base font-medium mb-2 block">Website</label>
                    <Input defaultValue="https://dltc.vn" className="h-10 text-base" />
                  </div>
                  <div>
                    <label className="text-base font-medium mb-2 block">Lĩnh vực chính</label>
                    <Select defaultValue="finance">
                      <SelectTrigger className="h-10 text-base"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="finance">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="health">Y tế</SelectItem>
                        <SelectItem value="transport">Giao thông</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="text-base font-medium mb-2 block">Giới thiệu ngắn</label>
                  <Textarea defaultValue="CTCP Dữ liệu Tài chính Việt là nhà cung cấp dữ liệu hàng đầu về tài chính - ngân hàng - chứng khoán tại Việt Nam với hơn 18 sản phẩm dữ liệu được chứng nhận Gold bởi Hội đồng thẩm định SDL." className="min-h-[100px] text-base" />
                </div>
                <div>
                  <label className="text-base font-medium mb-2 block">Phân loại tự đánh giá</label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((t) => (
                      <Badge key={t} variant="outline" className="text-sm px-3 py-1">{t}</Badge>
                    ))}
                    <Button variant="ghost" size="sm" className="text-sm" onClick={() => setShowAddTag(true)}>+ Thêm tag</Button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button className="text-base h-10 px-8">Lưu thay đổi</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "team" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2"><Users className="w-5 h-5" /> Thành viên & Phân quyền</CardTitle>
                <CardDescription className="text-base">Quản lý tài khoản thuộc đơn vị và phân quyền truy cập</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={teamSubTab} onValueChange={setTeamSubTab}>
                  <TabsList>
                    <TabsTrigger value="members">Thành viên</TabsTrigger>
                    <TabsTrigger value="permissions">Phân quyền</TabsTrigger>
                  </TabsList>

                  <TabsContent value="members" className="space-y-4">
                    <div className="flex justify-end">
                      <Button className="gap-2" onClick={() => setShowAddMember(true)}><Plus className="w-4 h-4" /> Thêm thành viên</Button>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Thành viên</TableHead>
                          <TableHead>Vai trò</TableHead>
                          <TableHead>Trạng thái</TableHead>
                          <TableHead>Lần đăng nhập cuối</TableHead>
                          <TableHead className="text-right">Thao tác</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {teamMembers.map(m => (
                          <TableRow key={m.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-foreground">{m.name}</p>
                                <p className="text-sm text-muted-foreground">{m.email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn("text-xs",
                                m.role === "Admin" && "border-[hsl(var(--primary))] text-[hsl(var(--primary))]",
                                m.role === "Editor" && "border-[hsl(var(--info))] text-[hsl(var(--info))]"
                              )}>{m.role}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn("text-xs",
                                m.status === "Hoạt động" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--warning))] text-[hsl(var(--warning))]"
                              )}>{m.status}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{m.lastLogin}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button variant="ghost" size="sm" className="h-7 px-2"><Pencil className="w-3.5 h-3.5" /></Button>
                                {m.role !== "Admin" && (
                                  <Button variant="ghost" size="sm" className="h-7 px-2 text-[hsl(var(--destructive))]"><Trash2 className="w-3.5 h-3.5" /></Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="permissions" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Label className="text-base font-medium">Vai trò:</Label>
                        <div className="flex gap-2">
                          {roles.map(r => (
                            <Button
                              key={r.value}
                              variant={selectedRole === r.value ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedRole(r.value)}
                            >
                              {r.value}
                            </Button>
                          ))}
                        </div>
                      </div>
                      <Button variant="outline" className="gap-2" onClick={() => { setShowAddRole(true); setNewRoleName(""); setNewRoleDesc(""); }}>
                        <Plus className="w-4 h-4" /> Thêm vai trò
                      </Button>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {roles.find(r => r.value === selectedRole)?.desc}
                    </p>

                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[200px]">Module / Đối tượng</TableHead>
                            {permissionActions.map(a => (
                              <TableHead key={a} className="text-center w-[100px]">{a}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(() => {
                            const groups = [...new Set(permissionModules.map(m => m.group))];
                            return groups.map(group => (
                              <>
                                <TableRow key={group} className="bg-muted/50">
                                  <TableCell colSpan={5} className="font-semibold text-sm text-foreground py-2">{group}</TableCell>
                                </TableRow>
                                {permissionModules.filter(m => m.group === group).map(mod => (
                                  <TableRow key={mod.id}>
                                    <TableCell className="text-sm pl-6">{mod.name}</TableCell>
                                    {permissionActions.map(action => {
                                      const key = `${mod.id}_${action}`;
                                      const checked = rolePermissions[selectedRole]?.[key] ?? false;
                                      return (
                                        <TableCell key={action} className="text-center">
                                          <Checkbox
                                            checked={checked}
                                            disabled={selectedRole === "Admin"}
                                            onCheckedChange={(val) => {
                                              setRolePermissions(prev => ({
                                                ...prev,
                                                [selectedRole]: {
                                                  ...prev[selectedRole],
                                                  [key]: !!val,
                                                }
                                              }));
                                            }}
                                          />
                                        </TableCell>
                                      );
                                    })}
                                  </TableRow>
                                ))}
                              </>
                            ));
                          })()}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="flex justify-end">
                      <Button className="text-base h-10 px-8">Lưu phân quyền</Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {activeTab === "billing" && <BillingTab />}

          {activeTab === "invoice" && <InvoiceTab />}

          {activeTab === "signature" && <SignatureTab />}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2"><Shield className="w-5 h-5" /> Bảo mật</CardTitle>
                <CardDescription className="text-base">Quản lý mật khẩu, xác thực 2 lớp và phiên đăng nhập</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><Lock className="w-4 h-4" /> Đổi mật khẩu</h3>
                  <div className="space-y-3 max-w-md">
                    <div>
                      <Label>Mật khẩu hiện tại</Label>
                      <Input type="password" className="mt-1 h-10" placeholder="••••••••" />
                    </div>
                    <div>
                      <Label>Mật khẩu mới</Label>
                      <Input type="password" className="mt-1 h-10" placeholder="••••••••" />
                    </div>
                    <div>
                      <Label>Xác nhận mật khẩu mới</Label>
                      <Input type="password" className="mt-1 h-10" placeholder="••••••••" />
                    </div>
                    <Button>Cập nhật mật khẩu</Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><Smartphone className="w-4 h-4" /> Xác thực hai lớp (2FA)</h3>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-foreground">Xác thực qua ứng dụng (TOTP)</p>
                      <p className="text-sm text-muted-foreground">Sử dụng Google Authenticator hoặc tương tự</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="border-[hsl(var(--success))] text-[hsl(var(--success))]">Đã bật</Badge>
                      <Switch defaultChecked />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border mt-2">
                    <div>
                      <p className="font-medium text-foreground">Xác thực qua SMS</p>
                      <p className="text-sm text-muted-foreground">Gửi OTP qua số điện thoại đăng ký</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-muted-foreground">Chưa bật</Badge>
                      <Switch />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><History className="w-4 h-4" /> Lịch sử đăng nhập</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Thời gian</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead>Thiết bị</TableHead>
                        <TableHead>Trạng thái</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loginHistory.map((h, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-sm">{h.date}</TableCell>
                          <TableCell className="text-sm font-mono text-muted-foreground">{h.ip}</TableCell>
                          <TableCell className="text-sm">{h.device}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs border-[hsl(var(--success))] text-[hsl(var(--success))]">{h.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Khôi phục tài khoản</h3>
                  <div className="space-y-3 max-w-md">
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div>
                        <p className="font-medium text-foreground">Email khôi phục</p>
                        <p className="text-sm text-muted-foreground">mai.tran@dltc.vn</p>
                      </div>
                      <Button variant="outline" size="sm">Thay đổi</Button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div>
                        <p className="font-medium text-foreground">SĐT khôi phục</p>
                        <p className="text-sm text-muted-foreground">0912 *** 678</p>
                      </div>
                      <Button variant="outline" size="sm">Thay đổi</Button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div>
                        <p className="font-medium text-foreground">Câu hỏi bảo mật</p>
                        <p className="text-sm text-muted-foreground">Đã thiết lập 3 câu hỏi</p>
                      </div>
                      <Button variant="outline" size="sm">Cập nhật</Button>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><Smartphone className="w-4 h-4" /> Quản lý phiên đăng nhập</h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Thiết bị</TableHead>
                        <TableHead>IP</TableHead>
                        <TableHead>Đăng nhập</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="w-20">Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { device: "Chrome / Windows 11", ip: "42.116.12.xxx", time: "Đang hoạt động", status: "Hiện tại", current: true },
                        { device: "Safari / iPhone 15", ip: "171.252.xx.xxx", time: "08/04/2026 18:30", status: "Hoạt động", current: false },
                        { device: "Firefox / macOS", ip: "113.190.xx.xxx", time: "07/04/2026 09:15", status: "Hết hạn", current: false },
                      ].map((s, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-sm">{s.device}</TableCell>
                          <TableCell className="text-sm font-mono text-muted-foreground">{s.ip}</TableCell>
                          <TableCell className="text-sm">{s.time}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={s.current ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : s.status === "Hoạt động" ? "border-blue-500 text-blue-500" : "text-muted-foreground"}>
                              {s.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {!s.current && s.status !== "Hết hạn" && (
                              <Button variant="ghost" size="sm" className="text-destructive h-7 text-xs">Thu hồi</Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Button variant="outline" className="mt-3 text-destructive" size="sm">Đăng xuất tất cả phiên khác</Button>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2"><Key className="w-4 h-4" /> API Keys</h3>
                  <div className="p-4 rounded-lg border space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">Production API Key</p>
                        <p className="text-sm text-muted-foreground font-mono">sk-prod-••••••••••••••••</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm"><Eye className="w-3.5 h-3.5 mr-1" /> Hiện</Button>
                        <Button variant="outline" size="sm" className="text-[hsl(var(--destructive))]">Tạo lại</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2"><Bell className="w-5 h-5" /> Cài đặt thông báo</CardTitle>
                <CardDescription className="text-base">Tùy chỉnh cách nhận thông báo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {[
                  { label: "Đơn hàng mới", desc: "Thông báo khi có đơn hàng mới cần xử lý", email: true, sms: false, inApp: true },
                  { label: "Nhu cầu mua phù hợp", desc: "RFQ mới phù hợp với sản phẩm của bạn", email: true, sms: false, inApp: true },
                  { label: "Đấu giá", desc: "Cập nhật về phiên đấu giá bạn tham gia", email: false, sms: false, inApp: true },
                  { label: "Khiếu nại", desc: "Thông báo khi có khiếu nại từ khách hàng", email: true, sms: true, inApp: true },
                  { label: "Thanh toán", desc: "Cập nhật về giao dịch nạp/rút tiền", email: true, sms: true, inApp: true },
                  { label: "Hệ thống", desc: "Thông báo bảo trì, cập nhật nền tảng", email: true, sms: false, inApp: true },
                  { label: "Đánh giá từ khách", desc: "Khi khách hàng đánh giá đơn hàng", email: true, sms: false, inApp: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <Switch defaultChecked={item.email} />
                      </div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-muted-foreground" />
                        <Switch defaultChecked={item.sms} />
                      </div>
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-muted-foreground" />
                        <Switch defaultChecked={item.inApp} />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-8 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> Email</span>
                  <span className="flex items-center gap-1"><Smartphone className="w-4 h-4" /> SMS</span>
                  <span className="flex items-center gap-1"><Bell className="w-4 h-4" /> Trong app</span>
                </div>
                <div className="flex justify-end">
                  <Button className="text-base h-10 px-8">Lưu cài đặt</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "display" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2"><Monitor className="w-5 h-5" /> Hiển thị & Ngôn ngữ</CardTitle>
                <CardDescription className="text-base">Cài đặt ngôn ngữ, múi giờ, đơn vị tiền tệ và giao diện</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Ngôn ngữ</Label>
                    <Select defaultValue="vi">
                      <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vi">Tiếng Việt</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Múi giờ</Label>
                    <Select defaultValue="gmt7">
                      <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gmt7">GMT+7 (Hà Nội)</SelectItem>
                        <SelectItem value="gmt8">GMT+8 (Singapore)</SelectItem>
                        <SelectItem value="gmt0">GMT+0 (London)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Đơn vị tiền tệ</Label>
                    <Select defaultValue="vnd">
                      <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vnd">VNĐ (₫)</SelectItem>
                        <SelectItem value="usd">USD ($)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Định dạng ngày</Label>
                    <Select defaultValue="dmy">
                      <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                        <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                        <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3">Giao diện</h3>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-foreground">Chế độ tối (Dark mode)</p>
                      <p className="text-sm text-muted-foreground">Chuyển giao diện sang chế độ tối</p>
                    </div>
                    <Switch />
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-base font-semibold mb-3">Số bản ghi mỗi trang</h3>
                  <Select defaultValue="20">
                    <SelectTrigger className="w-[200px] h-10"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end">
                  <Button className="text-base h-10 px-8">Lưu cài đặt</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Tag Dialog */}
      <Dialog open={showAddTag} onOpenChange={setShowAddTag}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm tag mới</DialogTitle>
          </DialogHeader>
          <div>
            <Label>Tên tag (mỗi dòng 1 tag để tạo nhiều tag cùng lúc)</Label>
            <textarea
              className="mt-1 w-full min-h-[100px] rounded-md border bg-background px-3 py-2 text-sm"
              placeholder={"VD:\nTag 1\nTag 2\nTag 3"}
              value={newTagNames}
              onChange={e => setNewTagNames(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddTag(false); setNewTagNames(""); }}>Hủy</Button>
            <Button onClick={() => { setShowAddTag(false); setNewTagNames(""); }}>Tạo tag</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm thành viên</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input className="mt-1 h-10" placeholder="email@company.vn" />
            </div>
            <div>
              <Label>Họ tên</Label>
              <Input className="mt-1 h-10" placeholder="Nhập họ tên" />
            </div>
            <div>
              <Label>Vai trò</Label>
              <Select>
                <SelectTrigger className="mt-1 h-10"><SelectValue placeholder="Chọn vai trò" /></SelectTrigger>
                <SelectContent>
                  {roles.map(r => (
                    <SelectItem key={r.value} value={r.value}>{r.value} - {r.desc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddMember(false)}>Hủy</Button>
            <Button onClick={() => setShowAddMember(false)}>Gửi lời mời</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Role Dialog */}
      <Dialog open={showAddRole} onOpenChange={setShowAddRole}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm vai trò mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tên vai trò</Label>
              <Input className="mt-1 h-10" placeholder="VD: Manager" value={newRoleName} onChange={e => setNewRoleName(e.target.value)} />
            </div>
            <div>
              <Label>Mô tả</Label>
              <Input className="mt-1 h-10" placeholder="VD: Quản lý sản phẩm và đơn hàng" value={newRoleDesc} onChange={e => setNewRoleDesc(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddRole(false)}>Hủy</Button>
            <Button onClick={() => setShowAddRole(false)}>Tạo vai trò</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerSettings;
