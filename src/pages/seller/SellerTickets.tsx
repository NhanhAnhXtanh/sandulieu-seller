import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Search, List, LayoutGrid, Ticket as TicketIcon, CalendarIcon } from "lucide-react";

export type TicketStatus = "Mới" | "Đang xử lý" | "Đóng" | "Chờ xác nhận GD" | "Tạo giao dịch" | "Từ chối" | "Hết hạn";
export type TicketPriority = "Thấp" | "Trung bình" | "Cao" | "Khẩn cấp";
export interface Ticket {
  id: string; product: string; productId: string;
  requester: string; requestDate: string; status: TicketStatus;
  updatedAt: string; assignee: string;
  priority: TicketPriority;
  category: string;
}

export const ticketsSeed: Ticket[] = [
  { id: "TK-001", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Nguyễn Văn Hùng (VietinBank)", requestDate: "05/05/2026", status: "Mới", updatedAt: "05/05/2026 09:30", assignee: "Chưa phân công", priority: "Cao", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-004", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Phạm Thanh Tâm (BIDV)", requestDate: "06/05/2026", status: "Mới", updatedAt: "06/05/2026 08:00", assignee: "Chưa phân công", priority: "Khẩn cấp", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-002", product: "Dữ liệu giao dịch chứng khoán", productId: "2", requester: "Trần Thị Lan (SSI)", requestDate: "04/05/2026", status: "Đang xử lý", updatedAt: "06/05/2026 14:10", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Lỗi dữ liệu" },
  { id: "TK-005", product: "Dữ liệu tỷ giá hối đoái", productId: "4", requester: "Hoàng Mai Anh (Vietcombank)", requestDate: "01/05/2026", status: "Đang xử lý", updatedAt: "05/05/2026 11:20", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Tư vấn sử dụng" },
  { id: "TK-006", product: "API xếp hạng tín nhiệm", productId: "3", requester: "Đặng Quốc Tuấn (MBBank)", requestDate: "03/05/2026", status: "Chờ xác nhận GD", updatedAt: "06/05/2026 10:00", assignee: "Phạm Văn B", priority: "Cao", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-007", product: "Dữ liệu tỷ giá hối đoái", productId: "4", requester: "Vũ Thị Hà (ACB)", requestDate: "02/05/2026", status: "Chờ xác nhận GD", updatedAt: "05/05/2026 16:30", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Tư vấn sử dụng" },
  { id: "TK-008", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Bùi Minh Khoa (Sacombank)", requestDate: "28/04/2026", status: "Tạo giao dịch", updatedAt: "30/04/2026 09:00", assignee: "Phạm Văn B", priority: "Cao", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-009", product: "API xếp hạng tín nhiệm", productId: "3", requester: "Lê Văn Sơn (HDBank)", requestDate: "27/04/2026", status: "Tạo giao dịch", updatedAt: "29/04/2026 11:20", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Tư vấn sử dụng" },
  { id: "TK-010", product: "Dữ liệu giao dịch chứng khoán", productId: "2", requester: "Trịnh Hoàng Long (TPBank)", requestDate: "20/04/2026", status: "Từ chối", updatedAt: "22/04/2026 10:00", assignee: "Trần Thị Mai", priority: "Thấp", category: "Yêu cầu tính năng" },
  { id: "TK-011", product: "Dữ liệu tỷ giá hối đoái", productId: "4", requester: "Phan Mỹ Linh (VPBank)", requestDate: "18/04/2026", status: "Từ chối", updatedAt: "19/04/2026 14:00", assignee: "Phạm Văn B", priority: "Trung bình", category: "Lỗi dữ liệu" },
  { id: "TK-012", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Ngô Anh Tú (SeABank)", requestDate: "10/04/2026", status: "Hết hạn", updatedAt: "20/04/2026 09:00", assignee: "Chưa phân công", priority: "Thấp", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-013", product: "API xếp hạng tín nhiệm", productId: "3", requester: "Hồ Thị Nga (OCB)", requestDate: "08/04/2026", status: "Hết hạn", updatedAt: "18/04/2026 09:00", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Tư vấn sử dụng" },
  { id: "TK-003", product: "API xếp hạng tín nhiệm", productId: "3", requester: "Lê Minh Đức (Techcombank)", requestDate: "02/05/2026", status: "Đóng", updatedAt: "03/05/2026 16:45", assignee: "Phạm Văn B", priority: "Thấp", category: "Yêu cầu tính năng" },
  { id: "TK-014", product: "Dữ liệu giao dịch chứng khoán", productId: "2", requester: "Đỗ Thanh Phong (Eximbank)", requestDate: "25/04/2026", status: "Đóng", updatedAt: "28/04/2026 15:00", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Lỗi dữ liệu" },
];

const statusBadge: Record<TicketStatus, string> = {
  "Mới": "bg-info text-info-foreground",
  "Đang xử lý": "bg-warning text-warning-foreground",
  "Đóng": "bg-muted text-muted-foreground",
  "Chờ xác nhận GD": "bg-info text-info-foreground",
  "Tạo giao dịch": "bg-success text-success-foreground",
  "Từ chối": "bg-destructive text-destructive-foreground",
  "Hết hạn": "bg-muted text-muted-foreground",
};

const priorityBadge: Record<TicketPriority, string> = {
  "Thấp": "bg-muted text-muted-foreground",
  "Trung bình": "bg-info text-info-foreground",
  "Cao": "bg-warning text-warning-foreground",
  "Khẩn cấp": "bg-destructive text-destructive-foreground",
};

const parseDMY = (s: string): Date | null => {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return null;
  return new Date(+m[3], +m[2] - 1, +m[1]);
};

const DateField = ({ value, onChange, placeholder }: { value?: Date; onChange: (d?: Date) => void; placeholder: string }) => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !value && "text-muted-foreground")}>
        <CalendarIcon className="mr-2 h-4 w-4" />
        {value ? format(value, "dd/MM/yyyy") : <span>{placeholder}</span>}
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-auto p-0" align="start">
      <Calendar mode="single" selected={value} onSelect={onChange} initialFocus className="p-3 pointer-events-auto" />
    </PopoverContent>
  </Popover>
);

const SellerTickets = () => {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [assignee, setAssignee] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

  const assignees = useMemo(() => Array.from(new Set(ticketsSeed.map(t => t.assignee))), []);

  const filtered = ticketsSeed.filter(t => {
    if (search) {
      const q = search.toLowerCase();
      if (!t.id.toLowerCase().includes(q) && !t.product.toLowerCase().includes(q) && !t.requester.toLowerCase().includes(q)) return false;
    }
    if (status !== "all" && t.status !== status) return false;
    if (priority !== "all" && t.priority !== priority) return false;
    if (assignee !== "all" && t.assignee !== assignee) return false;
    const d = parseDMY(t.requestDate);
    if (dateFrom && d && d < dateFrom) return false;
    if (dateTo && d && d > dateTo) return false;
    return true;
  });

  const columns: TicketStatus[] = ["Mới", "Đang xử lý", "Chờ xác nhận GD", "Tạo giao dịch", "Từ chối", "Hết hạn", "Đóng"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><TicketIcon className="w-7 h-7 text-info" /> Quản lý ticket</h1>
          <p className="text-base text-muted-foreground mt-1">Tổng {ticketsSeed.length} ticket · {ticketsSeed.filter(t => t.status === "Mới").length} mới</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={view === "list" ? "default" : "outline"} size="sm" className="gap-2" onClick={() => setView("list")}>
            <List className="w-4 h-4" /> Danh sách
          </Button>
          <Button variant={view === "kanban" ? "default" : "outline"} size="sm" className="gap-2" onClick={() => setView("kanban")}>
            <LayoutGrid className="w-4 h-4" /> Kanban
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-7 gap-3 items-end">
          <div className="md:col-span-2">
            <Label className="text-xs invisible">Tìm kiếm</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm theo mã, sản phẩm, người yêu cầu..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Từ ngày</Label>
            <DateField value={dateFrom} onChange={setDateFrom} placeholder="dd/mm/yyyy" />
          </div>
          <div>
            <Label className="text-xs">Đến ngày</Label>
            <DateField value={dateTo} onChange={setDateTo} placeholder="dd/mm/yyyy" />
          </div>
          <div>
            <Label className="text-xs">Trạng thái</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {columns.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Độ ưu tiên</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {(["Thấp","Trung bình","Cao","Khẩn cấp"] as TicketPriority[]).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Người xử lý</Label>
            <Select value={assignee} onValueChange={setAssignee}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {assignees.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {view === "list" ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã ticket</TableHead>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Người yêu cầu</TableHead>
                  <TableHead>Ngày yêu cầu</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Độ ưu tiên</TableHead>
                  <TableHead>Người xử lý</TableHead>
                  <TableHead>Cập nhật</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(t => (
                  <TableRow key={t.id} className="cursor-pointer hover:bg-muted/40" onClick={() => window.location.href = `/seller/tickets/${t.id}`}>
                    <TableCell className="font-mono font-semibold text-info">{t.id}</TableCell>
                    <TableCell>
                      <Link to={`/seller/products/${t.productId}`} className="text-info hover:underline" onClick={e => e.stopPropagation()}>
                        {t.product}
                      </Link>
                    </TableCell>
                    <TableCell>{t.requester}</TableCell>
                    <TableCell>{t.requestDate}</TableCell>
                    <TableCell><Badge className={statusBadge[t.status]}>{t.status}</Badge></TableCell>
                    <TableCell><Badge className={priorityBadge[t.priority]}>{t.priority}</Badge></TableCell>
                    <TableCell>{t.assignee}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.updatedAt}</TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">Không có ticket phù hợp</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-3 min-w-max">
            {columns.map(col => (
              <Card key={col} className="w-64 shrink-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span><Badge className={statusBadge[col]}>{col}</Badge></span>
                    <span className="text-xs text-muted-foreground">{filtered.filter(t => t.status === col).length}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {filtered.filter(t => t.status === col).map(t => (
                    <Link key={t.id} to={`/seller/tickets/${t.id}`} className="block p-3 border rounded-lg hover:bg-muted/40 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-semibold text-info">{t.id}</span>
                        <Badge className={`text-[10px] ${priorityBadge[t.priority]}`}>{t.priority}</Badge>
                      </div>
                      <p className="text-sm font-medium line-clamp-2">{t.product}</p>
                      <p className="text-xs text-muted-foreground mt-1">{t.requester}</p>
                      <p className="text-xs text-muted-foreground mt-1">📅 {t.requestDate} · 👤 {t.assignee}</p>
                    </Link>
                  ))}
                  {filtered.filter(t => t.status === col).length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">Không có ticket</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerTickets;
