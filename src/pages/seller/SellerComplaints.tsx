import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertTriangle, Search, MessageCircle, Clock, CheckCircle,
  XCircle, BarChart3, Building2, Package, Plus, Pencil, Trash2, Send, RotateCcw, Eye, Download
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Complaint {
  id: string;
  title: string;
  product: string;
  buyer: string;
  date: string;
  status: "draft" | "new" | "processing" | "resolved" | "rejected" | "recalled";
  severity: "high" | "medium" | "low";
  category: string;
  description: string;
}

const complaintStats = [
  { label: "Khiếu nại mới", value: "3", icon: AlertTriangle, color: "text-[hsl(var(--destructive))]" },
  { label: "Đang xử lý", value: "5", icon: Clock, color: "text-[hsl(var(--warning))]" },
  { label: "Đã giải quyết", value: "42", icon: CheckCircle, color: "text-[hsl(var(--success))]" },
  { label: "Tỷ lệ giải quyết", value: "89%", icon: BarChart3, color: "text-[hsl(var(--info))]" },
];

const initialComplaints: Complaint[] = [
  { id: "KN-2026-018", title: "Dữ liệu không khớp với mô tả sản phẩm", product: "Dataset Tín dụng Ngân hàng", buyer: "CTCP Phân tích DL Việt", date: "05/04/2026", status: "new", severity: "high", category: "Chất lượng dữ liệu", description: "Dữ liệu dataset tín dụng Q1/2026 thiếu 15% records so với cam kết. Nhiều trường dữ liệu bị null không giải thích." },
  { id: "KN-2026-017", title: "API response time vượt SLA", product: "API Giao dịch Realtime", buyer: "Ngân hàng ACB", date: "04/04/2026", status: "processing", severity: "high", category: "SLA", description: "API response time trung bình 350ms, vượt cam kết SLA 200ms. Ảnh hưởng đến hệ thống trading." },
  { id: "KN-2026-016", title: "Format dữ liệu không đúng schema", product: "Dữ liệu BĐS TP.HCM", buyer: "Vingroup Data Lab", date: "03/04/2026", status: "processing", severity: "medium", category: "Schema", description: "Một số trường dữ liệu không tuân thủ schema DCAT-VN đã công bố. Cần cập nhật mapping." },
  { id: "KN-2026-015", title: "Trùng lặp dữ liệu trong batch giao", product: "Dataset TMĐT", buyer: "Shopee Data Team", date: "01/04/2026", status: "resolved", severity: "medium", category: "Chất lượng dữ liệu", description: "Phát hiện 8% records trùng lặp trong batch giao ngày 01/04. Đã được xử lý và giao lại." },
  { id: "KN-2026-014", title: "Chậm trễ giao dữ liệu 3 ngày", product: "IoT Nông nghiệp", buyer: "TH True Milk", date: "28/03/2026", status: "resolved", severity: "low", category: "Giao hàng", description: "Dữ liệu IoT tháng 3 bị giao chậm 3 ngày so với lịch cam kết." },
  { id: "KN-2026-013", title: "Không hỗ trợ đúng format yêu cầu", product: "Dữ liệu Logistics", buyer: "Viettel Post", date: "25/03/2026", status: "rejected", severity: "low", category: "Hỗ trợ", description: "Yêu cầu export format Avro nhưng chỉ hỗ trợ CSV/Parquet. Đã giải thích và đề xuất giải pháp thay thế." },
];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  draft: { label: "Nháp", className: "bg-muted text-muted-foreground", icon: Pencil },
  new: { label: "Mới", className: "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]", icon: AlertTriangle },
  processing: { label: "Đang xử lý", className: "bg-[hsl(var(--warning))] text-[hsl(var(--warning-foreground))]", icon: Clock },
  resolved: { label: "Đã giải quyết", className: "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]", icon: CheckCircle },
  rejected: { label: "Từ chối", className: "bg-muted text-muted-foreground", icon: XCircle },
  recalled: { label: "Đã thu hồi", className: "bg-muted text-muted-foreground", icon: RotateCcw },
};

const severityConfig: Record<string, { label: string; className: string }> = {
  high: { label: "Cao", className: "border-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" },
  medium: { label: "Trung bình", className: "border-[hsl(var(--warning))] text-[hsl(var(--warning))]" },
  low: { label: "Thấp", className: "border-muted-foreground text-muted-foreground" },
};

const SellerComplaints = () => {
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [replyDialog, setReplyDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState<Complaint | null>(null);
  const [form, setForm] = useState({ title: "", product: "", category: "Chất lượng dữ liệu", severity: "medium" as "high" | "medium" | "low", description: "" });
  const [exportFormat, setExportFormat] = useState<string | null>(null);

  const filtered = complaints.filter(c => {
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    const matchSearch = !searchQuery || c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.product.toLowerCase().includes(searchQuery.toLowerCase()) || c.buyer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleSave = (asDraft: boolean) => {
    const status = asDraft ? "draft" : "new";
    if (editItem) {
      setComplaints(prev => prev.map(c => c.id === editItem.id ? { ...c, ...form, status: asDraft ? "draft" : c.status === "draft" ? "new" : c.status } : c));
      setEditItem(null);
      toast.success(asDraft ? "Đã lưu nháp" : "Đã cập nhật khiếu nại");
    } else {
      const newId = `KN-2026-${String(complaints.length + 1).padStart(3, "0")}`;
      setComplaints(prev => [{ id: newId, ...form, buyer: "CTCP Dữ liệu Tài chính Việt", date: new Date().toLocaleDateString("vi-VN"), status }, ...prev]);
      setShowCreate(false);
      toast.success(asDraft ? "Đã lưu nháp khiếu nại" : "Đã gửi yêu cầu khiếu nại");
    }
    setForm({ title: "", product: "", category: "Chất lượng dữ liệu", severity: "medium", description: "" });
  };

  const handleSendRequest = (id: string) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: "new" } : c));
    toast.success("Đã gửi yêu cầu khiếu nại");
  };

  const handleRecall = (id: string) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: "recalled" as const } : c));
    toast.success("Đã thu hồi phản ánh kiến nghị");
  };

  const handleDelete = (id: string) => {
    setComplaints(prev => prev.filter(c => c.id !== id));
    setSelectedComplaint(null);
    toast.success("Đã xóa khiếu nại");
  };

  const openEdit = (c: Complaint) => {
    setEditItem(c);
    setForm({ title: c.title, product: c.product, category: c.category, severity: c.severity, description: c.description });
  };

  const handleExport = (format: string) => {
    const data = filtered;
    if (format === "csv") {
      const header = "Mã,Tiêu đề,Sản phẩm,Khách hàng,Ngày,Trạng thái,Mức độ,Danh mục,Mô tả";
      const rows = data.map(c => `"${c.id}","${c.title}","${c.product}","${c.buyer}","${c.date}","${statusConfig[c.status].label}","${severityConfig[c.severity].label}","${c.category}","${c.description}"`);
      const csv = [header, ...rows].join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `khieu-nai-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast.success("Đã xuất file CSV");
    } else if (format === "json") {
      const json = JSON.stringify(data.map(c => ({ ...c, statusLabel: statusConfig[c.status].label, severityLabel: severityConfig[c.severity].label })), null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `khieu-nai-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      URL.revokeObjectURL(url);
      toast.success("Đã xuất file JSON");
    } else if (format === "excel") {
      const header = "Mã\tTiêu đề\tSản phẩm\tKhách hàng\tNgày\tTrạng thái\tMức độ\tDanh mục\tMô tả";
      const rows = data.map(c => `${c.id}\t${c.title}\t${c.product}\t${c.buyer}\t${c.date}\t${statusConfig[c.status].label}\t${severityConfig[c.severity].label}\t${c.category}\t${c.description}`);
      const tsv = [header, ...rows].join("\n");
      const blob = new Blob(["\uFEFF" + tsv], { type: "application/vnd.ms-excel" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `khieu-nai-${new Date().toISOString().slice(0, 10)}.xls`; a.click();
      URL.revokeObjectURL(url);
      toast.success("Đã xuất file Excel");
    }
    setExportFormat(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Khiếu nại</h1>
          <p className="text-base text-muted-foreground mt-2">Quản lý và xử lý khiếu nại dịch vụ dữ liệu</p>
        </div>
        <div className="flex gap-2">
          <Select value={exportFormat || ""} onValueChange={v => handleExport(v)}>
            <SelectTrigger className="w-auto gap-2">
              <Download className="w-4 h-4" />
              <SelectValue placeholder="Kết xuất" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">Xuất CSV</SelectItem>
              <SelectItem value="json">Xuất JSON</SelectItem>
              <SelectItem value="excel">Xuất Excel</SelectItem>
            </SelectContent>
          </Select>
          <Button className="gap-2" onClick={() => { setShowCreate(true); setForm({ title: "", product: "", category: "Chất lượng dữ liệu", severity: "medium", description: "" }); }}>
            <Plus className="w-4 h-4" /> Tạo khiếu nại
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {complaintStats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedComplaint ? (
        <div className="space-y-4">
          <Button variant="ghost" size="default" onClick={() => setSelectedComplaint(null)}>← Quay lại danh sách</Button>
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-mono text-sm text-muted-foreground">{selectedComplaint.id}</span>
                    <Badge className={statusConfig[selectedComplaint.status].className}>
                      {statusConfig[selectedComplaint.status].label}
                    </Badge>
                    <Badge variant="outline" className={severityConfig[selectedComplaint.severity].className}>
                      Mức độ: {severityConfig[selectedComplaint.severity].label}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{selectedComplaint.title}</h2>
                </div>
                <div className="flex gap-2">
                  {selectedComplaint.status === "draft" && (
                    <Button className="gap-2" onClick={() => handleSendRequest(selectedComplaint.id)}><Send className="w-4 h-4" /> Gửi yêu cầu</Button>
                  )}
                  {(selectedComplaint.status === "new" || selectedComplaint.status === "processing") && (
                    <Button variant="outline" className="gap-2" onClick={() => { handleRecall(selectedComplaint.id); setSelectedComplaint(prev => prev ? { ...prev, status: "recalled" } : null); }}><RotateCcw className="w-4 h-4" /> Thu hồi</Button>
                  )}
                  {(selectedComplaint.status === "draft" || selectedComplaint.status === "recalled") && (
                    <>
                      <Button variant="outline" className="gap-2" onClick={() => { openEdit(selectedComplaint); setSelectedComplaint(null); }}><Pencil className="w-4 h-4" /> Sửa</Button>
                      <Button variant="outline" className="gap-2 text-[hsl(var(--destructive))]" onClick={() => handleDelete(selectedComplaint.id)}><Trash2 className="w-4 h-4" /> Xóa</Button>
                    </>
                  )}
                  {(selectedComplaint.status === "new" || selectedComplaint.status === "processing") && (
                    <>
                      <Button variant="outline" className="gap-2" onClick={() => { openEdit(selectedComplaint); setSelectedComplaint(null); }}><Pencil className="w-4 h-4" /> Sửa</Button>
                    </>
                  )}
                  {selectedComplaint.status !== "resolved" && selectedComplaint.status !== "rejected" && selectedComplaint.status !== "recalled" && selectedComplaint.status !== "draft" && (
                    <Button onClick={() => setReplyDialog(true)}>
                      <MessageCircle className="w-4 h-4 mr-2" />Phản hồi
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Sản phẩm</p>
                    <p className="text-base font-semibold text-foreground mt-1">{selectedComplaint.product}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Khách hàng</p>
                    <p className="text-base font-semibold text-foreground mt-1">{selectedComplaint.buyer}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <p className="text-sm text-muted-foreground">Danh mục</p>
                    <p className="text-base font-semibold text-foreground mt-1">{selectedComplaint.category}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-2">Chi tiết khiếu nại</h3>
                  <p className="text-base text-muted-foreground leading-relaxed">{selectedComplaint.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm khiếu nại..." className="pl-9 h-10 text-base" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-10 text-base"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="draft">Nháp</SelectItem>
                <SelectItem value="new">Mới</SelectItem>
                <SelectItem value="processing">Đang xử lý</SelectItem>
                <SelectItem value="resolved">Đã giải quyết</SelectItem>
                <SelectItem value="rejected">Từ chối</SelectItem>
                <SelectItem value="recalled">Đã thu hồi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã</TableHead>
                    <TableHead>Tiêu đề</TableHead>
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead>Mức độ</TableHead>
                    <TableHead>Ngày</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(c => {
                    const sc = statusConfig[c.status];
                    return (
                      <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelectedComplaint(c)}>
                        <TableCell className="font-mono text-sm text-muted-foreground">{c.id}</TableCell>
                        <TableCell className="font-medium text-foreground max-w-[250px] truncate">{c.title}</TableCell>
                        <TableCell className="text-sm">{c.product}</TableCell>
                        <TableCell><Badge variant="outline" className={cn("text-xs", severityConfig[c.severity].className)}>{severityConfig[c.severity].label}</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{c.date}</TableCell>
                        <TableCell><Badge className={cn("text-xs", sc.className)}>{sc.label}</Badge></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1" onClick={e => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedComplaint(c)}><Eye className="w-3.5 h-3.5" /></Button>
                            {(c.status === "draft" || c.status === "recalled") && (
                              <>
                                <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></Button>
                                <Button variant="ghost" size="sm" onClick={() => handleSendRequest(c.id)}><Send className="w-3.5 h-3.5" /></Button>
                                <Button variant="ghost" size="sm" className="text-[hsl(var(--destructive))]" onClick={() => handleDelete(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                              </>
                            )}
                            {(c.status === "new" || c.status === "processing") && (
                              <>
                                <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></Button>
                                <Button variant="ghost" size="sm" onClick={() => handleRecall(c.id)}><RotateCcw className="w-3.5 h-3.5" /></Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create / Edit Complaint Dialog */}
      <Dialog open={showCreate || !!editItem} onOpenChange={open => { if (!open) { setShowCreate(false); setEditItem(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">{editItem ? "Chỉnh sửa khiếu nại" : "Tạo khiếu nại dịch vụ dữ liệu"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Tiêu đề khiếu nại *</Label>
              <Input className="mt-1 h-10 text-base" placeholder="Nhập tiêu đề khiếu nại" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <Label className="text-base">Sản phẩm / Dịch vụ dữ liệu *</Label>
              <Select value={form.product} onValueChange={v => setForm({ ...form, product: v })}>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn sản phẩm" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dataset Tín dụng Ngân hàng">Dataset Tín dụng Ngân hàng</SelectItem>
                  <SelectItem value="API Giao dịch Realtime">API Giao dịch Realtime</SelectItem>
                  <SelectItem value="Dữ liệu BĐS TP.HCM">Dữ liệu BĐS TP.HCM</SelectItem>
                  <SelectItem value="Dataset TMĐT">Dataset TMĐT</SelectItem>
                  <SelectItem value="IoT Nông nghiệp">IoT Nông nghiệp</SelectItem>
                  <SelectItem value="Dữ liệu Logistics">Dữ liệu Logistics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-base">Danh mục</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger className="mt-1 h-10 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Chất lượng dữ liệu">Chất lượng dữ liệu</SelectItem>
                    <SelectItem value="SLA">SLA</SelectItem>
                    <SelectItem value="Schema">Schema</SelectItem>
                    <SelectItem value="Giao hàng">Giao hàng</SelectItem>
                    <SelectItem value="Hỗ trợ">Hỗ trợ</SelectItem>
                    <SelectItem value="Khác">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-base">Mức độ</Label>
                <Select value={form.severity} onValueChange={(v: "high" | "medium" | "low") => setForm({ ...form, severity: v })}>
                  <SelectTrigger className="mt-1 h-10 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Cao</SelectItem>
                    <SelectItem value="medium">Trung bình</SelectItem>
                    <SelectItem value="low">Thấp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-base">Mô tả chi tiết *</Label>
              <Textarea className="mt-1 text-base" rows={4} placeholder="Mô tả chi tiết nội dung khiếu nại..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); setEditItem(null); }}>Hủy</Button>
            <Button variant="outline" onClick={() => handleSave(true)}>Lưu nháp</Button>
            <Button onClick={() => handleSave(false)}>
              <Send className="w-4 h-4 mr-2" /> Gửi yêu cầu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reply Dialog */}
      <Dialog open={replyDialog} onOpenChange={setReplyDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Phản hồi khiếu nại</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-base">Khiếu nại</Label>
              <p className="text-base text-muted-foreground mt-1">{selectedComplaint?.title}</p>
            </div>
            <div>
              <Label className="text-base">Trạng thái xử lý</Label>
              <Select>
                <SelectTrigger className="mt-1 h-10 text-base"><SelectValue placeholder="Chọn trạng thái" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="processing">Đang xử lý</SelectItem>
                  <SelectItem value="resolved">Đã giải quyết</SelectItem>
                  <SelectItem value="rejected">Từ chối</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base">Nội dung phản hồi</Label>
              <Textarea placeholder="Chi tiết phản hồi và giải pháp khắc phục..." className="mt-1 text-base" rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialog(false)}>Hủy</Button>
            <Button onClick={() => { setReplyDialog(false); toast.success("Đã gửi phản hồi"); }}>
              <MessageCircle className="w-4 h-4 mr-2" />Gửi phản hồi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerComplaints;
