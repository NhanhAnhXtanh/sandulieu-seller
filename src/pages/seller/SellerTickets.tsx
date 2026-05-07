import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Search, List, LayoutGrid, Ticket as TicketIcon } from "lucide-react";

export type TicketStatus = "Mới" | "Đang xử lý" | "Đóng" | "Chờ xác nhận GD" | "Tạo giao dịch" | "Từ chối" | "Hết hạn";
export interface Ticket {
  id: string; product: string; productId: string;
  requester: string; requestDate: string; status: TicketStatus;
  updatedAt: string; assignee: string;
  priority: "Thấp" | "Trung bình" | "Cao" | "Khẩn cấp";
  category: string;
}

export const ticketsSeed: Ticket[] = [
  { id: "TK-001", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Nguyễn Văn Hùng (VietinBank)", requestDate: "05/05/2026", status: "Mới", updatedAt: "05/05/2026 09:30", assignee: "Chưa phân công", priority: "Cao", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-002", product: "Dữ liệu giao dịch chứng khoán", productId: "2", requester: "Trần Thị Lan (SSI)", requestDate: "04/05/2026", status: "Đang xử lý", updatedAt: "06/05/2026 14:10", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Lỗi dữ liệu" },
  { id: "TK-003", product: "API xếp hạng tín nhiệm", productId: "3", requester: "Lê Minh Đức (Techcombank)", requestDate: "02/05/2026", status: "Đóng", updatedAt: "03/05/2026 16:45", assignee: "Phạm Văn B", priority: "Thấp", category: "Yêu cầu tính năng" },
  { id: "TK-004", product: "Báo cáo tín dụng doanh nghiệp", productId: "1", requester: "Phạm Thanh Tâm (BIDV)", requestDate: "06/05/2026", status: "Mới", updatedAt: "06/05/2026 08:00", assignee: "Chưa phân công", priority: "Khẩn cấp", category: "Hỗ trợ kỹ thuật" },
  { id: "TK-005", product: "Dữ liệu tỷ giá hối đoái", productId: "4", requester: "Hoàng Mai Anh (Vietcombank)", requestDate: "01/05/2026", status: "Đang xử lý", updatedAt: "05/05/2026 11:20", assignee: "Trần Thị Mai", priority: "Trung bình", category: "Tư vấn sử dụng" },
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

const priorityBadge: Record<Ticket["priority"], string> = {
  "Thấp": "bg-muted text-muted-foreground",
  "Trung bình": "bg-info text-info-foreground",
  "Cao": "bg-warning text-warning-foreground",
  "Khẩn cấp": "bg-destructive text-destructive-foreground",
};

const SellerTickets = () => {
  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [assignee, setAssignee] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const assignees = useMemo(() => Array.from(new Set(ticketsSeed.map(t => t.assignee))), []);

  const filtered = ticketsSeed.filter(t => {
    if (search) {
      const q = search.toLowerCase();
      if (!t.id.toLowerCase().includes(q) && !t.product.toLowerCase().includes(q) && !t.requester.toLowerCase().includes(q)) return false;
    }
    if (status !== "all" && t.status !== status) return false;
    if (assignee !== "all" && t.assignee !== assignee) return false;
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
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <Label className="text-xs invisible">Tìm kiếm</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm theo mã, sản phẩm, người yêu cầu..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Từ ngày</Label>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">Đến ngày</Label>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">Trạng thái</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {(["Mới","Đang xử lý","Chờ xác nhận GD","Tạo giao dịch","Từ chối","Hết hạn","Đóng"] as TicketStatus[]).map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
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
                    <TableCell>{t.assignee}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{t.updatedAt}</TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Không có ticket phù hợp</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map(col => (
            <Card key={col}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2"><Badge className={statusBadge[col]}>{col}</Badge></span>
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
      )}
    </div>
  );
};

export default SellerTickets;
