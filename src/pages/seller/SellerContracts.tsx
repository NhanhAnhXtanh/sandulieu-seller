import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText, Search, Eye, Plus, PenTool, CheckCircle, Clock, XCircle, Send, MessageSquare,
  Download, Upload, File, Trash2, Copy
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { TablePagination, usePagination } from "@/components/TablePagination";

type ContractStatus = "Nháp" | "Đang thương thảo" | "Chờ ký" | "Đã ký" | "Hết hạn" | "Hủy";

interface Contract {
  id: string;
  name: string;
  buyer: string;
  type: "Gói dữ liệu" | "Khai thác API" | "Phân tích dữ liệu";
  status: ContractStatus;
  value: string;
  startDate: string;
  endDate: string;
  created: string;
  template: string;
  orderId?: string;
  files: { name: string; size: string; date: string }[];
  negotiations: { sender: string; message: string; date: string }[];
}

const statusConfig: Record<ContractStatus, { color: string; icon: React.ElementType }> = {
  "Nháp": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Đang thương thảo": { color: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]", icon: MessageSquare },
  "Chờ ký": { color: "bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]", icon: PenTool },
  "Đã ký": { color: "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]", icon: CheckCircle },
  "Hết hạn": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Hủy": { color: "bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]", icon: XCircle },
};

const initialContracts: Contract[] = [
  {
    id: "HĐ-2026-001", name: "HĐ cung cấp gói dữ liệu tín dụng DN", buyer: "CTCP Phân tích Dữ liệu Việt",
    type: "Gói dữ liệu", status: "Đã ký", value: "850.000.000 ₫", startDate: "01/01/2026", endDate: "31/12/2026",
    created: "15/12/2025", template: "Hợp đồng khung cung cấp dữ liệu", orderId: "ORD-20260401-001",
    files: [
      { name: "HD-2026-001_BanChinhThuc.pdf", size: "2.4 MB", date: "20/12/2025" },
      { name: "PhuLuc_DanhMucDuLieu.xlsx", size: "156 KB", date: "20/12/2025" },
    ],
    negotiations: [
      { sender: "Bên mua", message: "Đề nghị giảm giá 10% cho gói 12 tháng", date: "18/12/2025 10:30" },
      { sender: "Bên bán", message: "Đồng ý giảm 5% và tặng thêm 2 tháng sử dụng", date: "18/12/2025 14:15" },
      { sender: "Bên mua", message: "Chấp nhận điều khoản. Tiến hành ký kết.", date: "19/12/2025 09:00" },
    ],
  },
  {
    id: "HĐ-2026-002", name: "HĐ khai thác API chỉ số thị trường CK", buyer: "Ngân hàng ACB",
    type: "Khai thác API", status: "Đang thương thảo", value: "1.200.000.000 ₫", startDate: "", endDate: "",
    created: "01/04/2026", template: "Hợp đồng API dữ liệu realtime",
    files: [
      { name: "HD-2026-002_DuThao_v2.docx", size: "1.8 MB", date: "02/04/2026" },
    ],
    negotiations: [
      { sender: "Bên bán", message: "Gửi bản dự thảo hợp đồng khai thác API CK realtime", date: "01/04/2026 08:00" },
      { sender: "Bên mua", message: "Yêu cầu bổ sung điều khoản SLA uptime 99.9%", date: "02/04/2026 10:00" },
    ],
  },
  {
    id: "HĐ-2026-003", name: "HĐ phân tích dữ liệu BĐS TP.HCM", buyer: "FPT Data Services",
    type: "Phân tích dữ liệu", status: "Chờ ký", value: "650.000.000 ₫", startDate: "01/05/2026", endDate: "30/04/2027",
    created: "20/03/2026", template: "Hợp đồng phân tích dữ liệu",
    files: [
      { name: "HD-2026-003_BanCuoi.pdf", size: "3.1 MB", date: "05/04/2026" },
    ],
    negotiations: [
      { sender: "Bên mua", message: "Đã review xong, đồng ý các điều khoản", date: "05/04/2026 16:00" },
    ],
  },
  {
    id: "HĐ-2026-004", name: "HĐ cung cấp dữ liệu y tế ẩn danh", buyer: "Bộ Tài nguyên và Môi trường",
    type: "Gói dữ liệu", status: "Nháp", value: "2.100.000.000 ₫", startDate: "", endDate: "",
    created: "08/04/2026", template: "Hợp đồng khung cung cấp dữ liệu",
    files: [],
    negotiations: [],
  },
];

interface ContractTemplate {
  id: string;
  name: string;
  description: string;
  version: string;
  lastUpdated: string;
  fileSize: string;
}

const contractTemplates: ContractTemplate[] = [
  { id: "TPL-001", name: "Hợp đồng khung cung cấp dữ liệu", description: "Mẫu HĐ mua bán gói dữ liệu tiêu chuẩn (Dataset, file tĩnh)", version: "v3.2", lastUpdated: "01/03/2026", fileSize: "245 KB" },
  { id: "TPL-002", name: "Hợp đồng API dữ liệu realtime", description: "Mẫu HĐ khai thác dữ liệu qua API, bao gồm SLA và rate limiting", version: "v2.1", lastUpdated: "15/02/2026", fileSize: "312 KB" },
  { id: "TPL-003", name: "Hợp đồng phân tích dữ liệu", description: "Mẫu HĐ dịch vụ phân tích và trực quan hóa dữ liệu theo yêu cầu", version: "v1.5", lastUpdated: "10/01/2026", fileSize: "198 KB" },
  { id: "TPL-004", name: "Hợp đồng thử nghiệm Sandbox", description: "Mẫu HĐ cho phép bên mua truy cập dữ liệu trong môi trường sandbox", version: "v1.2", lastUpdated: "20/12/2025", fileSize: "176 KB" },
  { id: "TPL-005", name: "Hợp đồng đấu giá dữ liệu", description: "Mẫu HĐ áp dụng cho giao dịch qua hình thức đấu giá", version: "v1.0", lastUpdated: "05/04/2026", fileSize: "220 KB" },
];

const stats = [
  { label: "Tổng hợp đồng", value: "24", color: "text-[hsl(var(--info))]" },
  { label: "Đang thương thảo", value: "5", color: "text-[hsl(var(--warning))]" },
  { label: "Chờ ký", value: "3", color: "text-[hsl(var(--primary))]" },
  { label: "Đã ký", value: "16", color: "text-[hsl(var(--success))]" },
];

const SellerContracts = () => {
  const location = useLocation();
  const fromOrder = location.state?.fromOrder;

  const [contracts] = useState<Contract[]>(initialContracts);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [showCreate, setShowCreate] = useState(!!fromOrder);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [newMessage, setNewMessage] = useState("");
  const [activeTab, setActiveTab] = useState("contracts");

  const filtered = contracts.filter(c => {
    const matchSearch = !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.buyer.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });
  const pg = usePagination(filtered);
  const tplPg = usePagination(contractTemplates);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý hợp đồng</h1>
          <p className="text-base text-muted-foreground mt-2">Thương thảo, ký kết và theo dõi hợp đồng dịch vụ dữ liệu</p>
        </div>
        <Button className="gap-2" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Tạo hợp đồng</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className={cn("text-2xl font-bold mt-1", s.color)}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Tabs: Contracts list & Templates */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="contracts">Danh sách hợp đồng</TabsTrigger>
          <TabsTrigger value="templates">Mẫu hợp đồng ({contractTemplates.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-4 mt-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Tìm hợp đồng..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="Nháp">Nháp</SelectItem>
                <SelectItem value="Đang thương thảo">Đang thương thảo</SelectItem>
                <SelectItem value="Chờ ký">Chờ ký</SelectItem>
                <SelectItem value="Đã ký">Đã ký</SelectItem>
                <SelectItem value="Hết hạn">Hết hạn</SelectItem>
                <SelectItem value="Hủy">Hủy</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã HĐ</TableHead>
                    <TableHead>Tên hợp đồng</TableHead>
                    <TableHead>Bên mua</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>File</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pg.paged.map(c => {
                    const cfg = statusConfig[c.status];
                    return (
                      <TableRow key={c.id}>
                        <TableCell className="font-mono text-sm">{c.id}</TableCell>
                        <TableCell className="font-medium text-foreground max-w-[200px] truncate">{c.name}</TableCell>
                        <TableCell className="text-sm">{c.buyer}</TableCell>
                        <TableCell><Badge variant="outline" className="text-xs">{c.type}</Badge></TableCell>
                        <TableCell className="text-sm font-medium">{c.value}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{c.files.length} file</Badge>
                        </TableCell>
                        <TableCell><Badge className={cn("text-xs", cfg.color)}>{c.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedContract(c)}><Eye className="w-4 h-4" /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <TablePagination page={pg.page} pageSize={pg.pageSize} total={pg.total} totalPages={pg.totalPages} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
            </CardContent>
          </Card>
        </TabsContent>


        <TabsContent value="templates" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã mẫu</TableHead>
                    <TableHead>Tên mẫu hợp đồng</TableHead>
                    <TableHead>Mô tả</TableHead>
                    <TableHead>Phiên bản</TableHead>
                    <TableHead>Dung lượng</TableHead>
                    <TableHead>Cập nhật</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tplPg.paged.map(tpl => (
                    <TableRow key={tpl.id}>
                      <TableCell className="font-mono text-sm">{tpl.id}</TableCell>
                      <TableCell className="font-medium text-foreground">{tpl.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[250px] truncate">{tpl.description}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{tpl.version}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{tpl.fileSize}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{tpl.lastUpdated}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => toast.success(`Đang tải mẫu "${tpl.name}"`)}>
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setShowCreate(true); toast.info(`Đã chọn mẫu: ${tpl.name}`); }}>
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination page={tplPg.page} pageSize={tplPg.pageSize} total={tplPg.total} totalPages={tplPg.totalPages} onPageChange={tplPg.setPage} onPageSizeChange={tplPg.setPageSize} />
            </CardContent>
          </Card>

        </TabsContent>
      </Tabs>

      {/* Contract Detail Dialog */}
      <Dialog open={!!selectedContract} onOpenChange={open => !open && setSelectedContract(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedContract && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" /> {selectedContract.id} - {selectedContract.name}
                </DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="info">
                <TabsList>
                  <TabsTrigger value="info">Thông tin</TabsTrigger>
                  <TabsTrigger value="files">File đính kèm ({selectedContract.files.length})</TabsTrigger>
                  <TabsTrigger value="negotiate">Thương thảo ({selectedContract.negotiations.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-muted-foreground">Bên mua</p><p className="font-medium text-foreground">{selectedContract.buyer}</p></div>
                    <div><p className="text-muted-foreground">Loại hợp đồng</p><p className="font-medium text-foreground">{selectedContract.type}</p></div>
                    <div><p className="text-muted-foreground">Giá trị</p><p className="font-medium text-foreground">{selectedContract.value}</p></div>
                    <div><p className="text-muted-foreground">Trạng thái</p><Badge className={cn("text-xs", statusConfig[selectedContract.status].color)}>{selectedContract.status}</Badge></div>
                    <div><p className="text-muted-foreground">Mẫu hợp đồng</p><p className="font-medium text-foreground">{selectedContract.template}</p></div>
                    <div><p className="text-muted-foreground">Ngày tạo</p><p className="font-medium text-foreground">{selectedContract.created}</p></div>
                    {selectedContract.startDate && <div><p className="text-muted-foreground">Hiệu lực từ</p><p className="font-medium text-foreground">{selectedContract.startDate}</p></div>}
                    {selectedContract.endDate && <div><p className="text-muted-foreground">Đến ngày</p><p className="font-medium text-foreground">{selectedContract.endDate}</p></div>}
                    {selectedContract.orderId && <div><p className="text-muted-foreground">Từ đơn hàng</p><p className="font-mono font-medium text-[hsl(var(--info))]">{selectedContract.orderId}</p></div>}
                  </div>
                  <div className="flex gap-2 pt-2">
                    {selectedContract.status === "Chờ ký" && <Button className="gap-2"><PenTool className="w-4 h-4" /> Ký hợp đồng</Button>}
                    {selectedContract.status === "Nháp" && <Button className="gap-2"><Send className="w-4 h-4" /> Gửi thương thảo</Button>}
                  </div>
                </TabsContent>
                <TabsContent value="files" className="space-y-4 mt-4">
                  {selectedContract.files.length > 0 ? (
                    <div className="space-y-2">
                      {selectedContract.files.map((f, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                          <div className="flex items-center gap-3">
                            <File className="w-5 h-5 text-primary shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-foreground">{f.name}</p>
                              <p className="text-xs text-muted-foreground">{f.size} • {f.date}</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => toast.success(`Đang tải ${f.name}`)}><Download className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" className="text-destructive" onClick={() => toast.success("Đã xóa file")}><Trash2 className="w-4 h-4" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">Chưa có file đính kèm</p>
                  )}
                  <Button variant="outline" className="w-full gap-2" onClick={() => toast.success("Mở trình tải file")}>
                    <Upload className="w-4 h-4" /> Tải lên file hợp đồng
                  </Button>
                </TabsContent>
                <TabsContent value="negotiate" className="space-y-4 mt-4">
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {selectedContract.negotiations.map((n, i) => (
                      <div key={i} className={cn("p-3 rounded-lg", n.sender === "Bên bán" ? "bg-primary/5 ml-8" : "bg-muted mr-8")}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-foreground">{n.sender}</p>
                          <p className="text-xs text-muted-foreground">{n.date}</p>
                        </div>
                        <p className="text-sm text-foreground">{n.message}</p>
                      </div>
                    ))}
                    {selectedContract.negotiations.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">Chưa có nội dung thương thảo</p>
                    )}
                  </div>
                  {(selectedContract.status === "Đang thương thảo" || selectedContract.status === "Nháp") && (
                    <div className="flex gap-2">
                      <Textarea placeholder="Nhập nội dung thương thảo..." className="flex-1" value={newMessage} onChange={e => setNewMessage(e.target.value)} rows={2} />
                      <Button className="self-end" onClick={() => { toast.success("Đã gửi nội dung thương thảo"); setNewMessage(""); }}>
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Contract Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{fromOrder ? "Tạo hợp đồng từ đơn hàng" : "Tạo hợp đồng mới"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {fromOrder && (
              <div className="p-3 rounded-lg bg-info/10 border border-info/20 text-sm">
                <p className="font-medium text-foreground">Liên kết từ đơn hàng: <span className="font-mono text-[hsl(var(--info))]">{fromOrder.id}</span></p>
                <p className="text-muted-foreground mt-1">Sản phẩm: {fromOrder.product} • Khách: {fromOrder.buyer}</p>
              </div>
            )}
            <div>
              <Label>Tên hợp đồng *</Label>
              <Input className="mt-1" placeholder="VD: HĐ cung cấp gói dữ liệu..." defaultValue={fromOrder ? `HĐ cung cấp ${fromOrder.product}` : ""} />
            </div>
            <div>
              <Label>Bên mua *</Label>
              <Input className="mt-1" placeholder="Tên tổ chức / cá nhân" defaultValue={fromOrder?.buyer || ""} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Loại hợp đồng</Label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn loại" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="goi">Gói dữ liệu</SelectItem>
                    <SelectItem value="api">Khai thác API</SelectItem>
                    <SelectItem value="phantich">Phân tích dữ liệu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mẫu hợp đồng</Label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Chọn mẫu" /></SelectTrigger>
                  <SelectContent>
                    {contractTemplates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Giá trị hợp đồng</Label>
              <Input className="mt-1" placeholder="VD: 500.000.000 ₫" defaultValue={fromOrder?.amount ? `${fromOrder.amount}` : ""} />
            </div>
            <div>
              <Label>File hợp đồng</Label>
              <div className="mt-1 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                <Upload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Kéo thả hoặc nhấn để tải file hợp đồng</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, XLSX (tối đa 20MB)</p>
              </div>
            </div>
            <div>
              <Label>Ghi chú</Label>
              <Textarea className="mt-1" placeholder="Ghi chú thêm..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Hủy</Button>
            <Button variant="secondary" onClick={() => { setShowCreate(false); toast.success("Đã lưu nháp hợp đồng"); }}>Lưu nháp</Button>
            <Button onClick={() => { setShowCreate(false); toast.success("Đã tạo và gửi hợp đồng"); }}>Tạo & Gửi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerContracts;
