import { useEffect, useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePagination, TablePagination } from "@/components/TablePagination";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Users, Search, Eye, TrendingUp, DollarSign,
  ArrowUpRight, Mail, Phone, ShoppingCart, ChevronRight, Filter, X, Trash2,
  Building2, MapPin, IdCard, Briefcase, Globe, Calendar, FileSignature, Database, FileText
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const crmStats = [
  { label: "Tổng khách hàng", value: "142", icon: Users, change: "+12", color: "text-[hsl(var(--info))]" },
  { label: "Doanh thu từ KH", value: "18.5 tỷ", icon: DollarSign, change: "+22%", color: "text-[hsl(var(--success))]" },
  { label: "Tỷ lệ tái mua", value: "67%", icon: TrendingUp, change: "+5%", color: "text-[hsl(var(--primary))]" },
];

const customers = [
  { id: "KH-001", name: "CTCP Phân tích Dữ liệu Việt", short: "DLV", type: "Doanh nghiệp", revenue: "2.8 tỷ", revenueNum: 2800000000, orders: 45, lastOrder: "05/04/2026", email: "data@dlv.vn", phone: "028-3823-xxxx", joined: "01/2024", satisfaction: 95, products: ["Dataset Tín dụng", "API Giao dịch", "BĐS TP.HCM"] },
  { id: "KH-002", name: "Ngân hàng TMCP Á Châu (ACB)", short: "ACB", type: "Doanh nghiệp", revenue: "3.2 tỷ", revenueNum: 3200000000, orders: 38, lastOrder: "04/04/2026", email: "data@acb.com.vn", phone: "028-3829-xxxx", joined: "03/2024", satisfaction: 92, products: ["Dataset Tín dụng", "Dữ liệu Y tế"] },
  { id: "KH-003", name: "FPT Data Services", short: "FPT", type: "Doanh nghiệp", revenue: "1.5 tỷ", revenueNum: 1500000000, orders: 22, lastOrder: "03/04/2026", email: "ds@fpt.vn", phone: "024-7300-xxxx", joined: "06/2024", satisfaction: 88, products: ["IoT Nông nghiệp", "Logistics"] },
  { id: "KH-004", name: "Bộ Tài nguyên và Môi trường", short: "BTNMT", type: "Cơ quan nhà nước", revenue: "2.1 tỷ", revenueNum: 2100000000, orders: 31, lastOrder: "02/04/2026", email: "data@monre.gov.vn", phone: "024-3974-xxxx", joined: "02/2024", satisfaction: 90, products: ["Y tế ẩn danh", "AI Training Data"] },
  { id: "KH-005", name: "Shopee Data Team", short: "SPE", type: "Doanh nghiệp", revenue: "980 triệu", revenueNum: 980000000, orders: 15, lastOrder: "01/04/2026", email: "data@shopee.vn", phone: "028-7108-xxxx", joined: "08/2024", satisfaction: 85, products: ["Dataset TMĐT"] },
  { id: "KH-006", name: "Nguyễn Văn An", short: "NVA", type: "Cá nhân", revenue: "420 triệu", revenueNum: 420000000, orders: 8, lastOrder: "28/03/2026", email: "an.nguyen@gmail.com", phone: "090-xxxx-xxx", joined: "11/2024", satisfaction: 82, products: ["IoT Nông nghiệp"] },
  { id: "KH-007", name: "Viettel Post", short: "VTP", type: "Doanh nghiệp", revenue: "1.1 tỷ", revenueNum: 1100000000, orders: 18, lastOrder: "30/03/2026", email: "data@viettelpost.vn", phone: "024-6255-xxxx", joined: "05/2024", satisfaction: 87, products: ["Logistics", "Khí tượng"] },
  { id: "KH-008", name: "Sở KH&CN TP.HCM", short: "SKHCN", type: "Cơ quan nhà nước", revenue: "650 triệu", revenueNum: 650000000, orders: 12, lastOrder: "25/03/2026", email: "data@dost.hochiminhcity.gov.vn", phone: "028-3622-xxxx", joined: "09/2024", satisfaction: 83, products: ["Dataset Tài chính"] },
];

const customerTypes = ["Cá nhân", "Cơ quan nhà nước", "Doanh nghiệp"];

const SellerCRM = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const customerParam = searchParams.get("customer");
  const selectedCustomer = useMemo(
    () => customers.find(c => c.id === customerParam) ?? null,
    [customerParam]
  );
  const setSelectedCustomer = (c: typeof customers[0] | null) => {
    if (c) {
      searchParams.set("customer", c.id);
    } else {
      searchParams.delete("customer");
    }
    setSearchParams(searchParams, { replace: false });
  };
  const [filterOpen, setFilterOpen] = useState(false);

  // Origin URL passed to detail pages so they can navigate back here with this customer selected
  const originUrl = location.pathname + location.search;
  useEffect(() => {
    const rawContext = sessionStorage.getItem("seller-crm-origin-context");
    if (!rawContext) return;

    try {
      const context = JSON.parse(rawContext) as { url?: string; scrollY?: number };
      if (context.url === originUrl && typeof context.scrollY === "number") {
        requestAnimationFrame(() => window.scrollTo({ top: context.scrollY, behavior: "auto" }));
        sessionStorage.removeItem("seller-crm-origin-context");
      }
    } catch {
      sessionStorage.removeItem("seller-crm-origin-context");
    }
  }, [originUrl]);

  const goToDetail = (url: string) => {
    const originContext = { url: originUrl, scrollY: window.scrollY };
    sessionStorage.setItem("seller-crm-origin-context", JSON.stringify(originContext));
    navigate(url, { state: { from: originUrl, restoreScrollY: originContext.scrollY } });
  };
  // Advanced filter state
  const [advSearch, setAdvSearch] = useState("");
  const [advTypes, setAdvTypes] = useState<string[]>([]);
  const [advSort, setAdvSort] = useState("");

  const [appliedFilters, setAppliedFilters] = useState<{
    search: string; types: string[]; sort: string;
  } | null>(null);

  const toggleArrayItem = (arr: string[], item: string) =>
    arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];

  const filterCount = useMemo(() => {
    if (!appliedFilters) return 0;
    let count = 0;
    if (appliedFilters.search) count++;
    if (appliedFilters.types.length) count++;
    if (appliedFilters.sort) count++;
    return count;
  }, [appliedFilters]);

  const hasAnyAdvFilter = useMemo(() => {
    return !!(advSearch || advTypes.length || advSort);
  }, [advSearch, advTypes, advSort]);

  const handleApplyFilters = () => {
    setAppliedFilters({ search: advSearch, types: [...advTypes], sort: advSort });
    setFilterOpen(false);
  };

  const handleClearFilters = () => {
    setAdvSearch(""); setAdvTypes([]); setAdvSort("");
    setAppliedFilters(null);
  };

  let filtered = [...customers];

  if (appliedFilters) {
    if (appliedFilters.search) {
      const q = appliedFilters.search.toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    }
    if (appliedFilters.types.length) {
      filtered = filtered.filter(c => appliedFilters.types.includes(c.type));
    }
    if (appliedFilters.sort) {
      switch (appliedFilters.sort) {
        case "revenue_asc": filtered.sort((a, b) => a.revenueNum - b.revenueNum); break;
        case "revenue_desc": filtered.sort((a, b) => b.revenueNum - a.revenueNum); break;
        case "orders_asc": filtered.sort((a, b) => a.orders - b.orders); break;
        case "orders_desc": filtered.sort((a, b) => b.orders - a.orders); break;
        case "satisfaction_asc": filtered.sort((a, b) => a.satisfaction - b.satisfaction); break;
        case "satisfaction_desc": filtered.sort((a, b) => b.satisfaction - a.satisfaction); break;
      }
    }
  }
  const { page, setPage, pageSize, setPageSize, totalPages, paged } = usePagination(filtered);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý khách hàng (CRM)</h1>
          <p className="text-base text-muted-foreground mt-2">Theo dõi và chăm sóc khách hàng mua dữ liệu</p>
        </div>
      </div>

      {selectedCustomer ? (
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedCustomer(null)}>← Quay lại danh sách</Button>
          <div className="grid grid-cols-3 gap-4">
            <Card className="col-span-2">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="w-14 h-14">
                    <AvatarFallback className="bg-[hsl(var(--primary))] text-primary-foreground text-lg font-bold">
                      {selectedCustomer.short}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>{selectedCustomer.name}</CardTitle>
                      <Badge variant="outline">{selectedCustomer.type}</Badge>
                    </div>
                    <CardDescription className="mt-1">
                      Khách hàng từ {selectedCustomer.joined}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {(() => {
                  // Build profile fields by customer type
                  const isIndividual = selectedCustomer.type === "Cá nhân";
                  const isGov = selectedCustomer.type === "Cơ quan nhà nước";
                  const profileFields: { icon: typeof Mail; label: string; value: string }[] = [
                    { icon: IdCard, label: isIndividual ? "Số CCCD" : "Mã số thuế", value: isIndividual ? "0790xxxxxxxx" : `${Math.floor(1000000000 + Math.random()*8999999999)}`.slice(0,10) },
                    { icon: Mail, label: "Email", value: selectedCustomer.email },
                    { icon: Phone, label: "Số điện thoại", value: selectedCustomer.phone },
                    { icon: MapPin, label: "Địa chỉ", value: isIndividual ? "12 Nguyễn Huệ, Q.1, TP.HCM" : isGov ? "Số 10 Tôn Thất Đạm, Q.1, TP.HCM" : "Tầng 15, Tòa nhà Bitexco, Q.1, TP.HCM" },
                  ];
                  if (isIndividual) {
                    profileFields.push(
                      { icon: Calendar, label: "Ngày sinh", value: "15/08/1988" },
                      { icon: Users, label: "Giới tính", value: "Nam" },
                    );
                  } else {
                    profileFields.push(
                      { icon: Briefcase, label: "Người đại diện", value: isGov ? "Trần Văn Bình - Phó Giám đốc" : "Lê Minh Quân - Tổng Giám đốc" },
                      { icon: Building2, label: isGov ? "Cơ quan chủ quản" : "Lĩnh vực hoạt động", value: isGov ? "UBND Thành phố" : "Công nghệ thông tin & Dữ liệu" },
                    );
                    if (!isGov) {
                      profileFields.push({ icon: Globe, label: "Website", value: `www.${selectedCustomer.short.toLowerCase()}.vn` });
                    }
                  }
                  return (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                      {profileFields.map((f, i) => (
                        <div key={i} className="flex items-start gap-2 text-base">
                          <f.icon className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">{f.label}</p>
                            <p className="text-base text-foreground truncate">{f.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                <div>
                  <h4 className="text-base font-semibold mb-2">Sản phẩm đã mua</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCustomer.products.map((p, i) => (
                      <Badge key={i} variant="outline" className="text-sm">{p}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-base font-semibold mb-2">Mức độ hài lòng</h4>
                  <div className="flex items-center gap-3">
                    <Progress value={selectedCustomer.satisfaction} className="h-2 flex-1" />
                    <span className="text-sm font-bold text-[hsl(var(--success))]">{selectedCustomer.satisfaction}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Tổng doanh thu</span>
                    <span className="text-xl font-bold text-foreground">{selectedCustomer.revenue}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Số đơn hàng</span>
                    <span className="text-xl font-bold text-foreground">{selectedCustomer.orders}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Đơn gần nhất</span>
                    <span className="text-base font-medium text-foreground">{selectedCustomer.lastOrder}</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <Button className="w-full" variant="outline" size="sm">
                    <Mail className="w-4 h-4 mr-2" />Gửi email
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Customer Exploitation Registrations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5" /> Danh sách yêu cầu khai thác
              </CardTitle>
              <CardDescription>Các yêu cầu khai thác dữ liệu của {selectedCustomer.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đăng ký</TableHead>
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead>Mục đích</TableHead>
                    <TableHead>Ngày gửi</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: "REG-2048", detailId: "REG-2048", product: selectedCustomer.products[0] || "Dataset", purpose: "Phân tích thị trường", date: "06/04/2026", status: "Đã duyệt" },
                    { id: "REG-2031", detailId: "REG-2031", product: selectedCustomer.products[1] || selectedCustomer.products[0] || "Dataset", purpose: "Nghiên cứu nội bộ", date: "20/03/2026", status: "Chờ duyệt" },
                    { id: "REG-1998", detailId: "REG-1998", product: selectedCustomer.products[0] || "Dataset", purpose: "Tích hợp sản phẩm", date: "02/03/2026", status: "Đã duyệt" },
                  ].map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-sm">{r.id}</TableCell>
                      <TableCell className="text-sm">{r.product}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.purpose}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("text-xs",
                          r.status === "Đã duyệt" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--warning))] text-[hsl(var(--warning))]"
                        )}>{r.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2"
                          aria-label="Xem chi tiết yêu cầu khai thác"
                          onClick={() => goToDetail(`/seller/exploit-registrations?detail=${encodeURIComponent(r.detailId)}`)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Customer Sandbox Registrations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="w-5 h-5" /> Danh sách đăng ký sandbox
              </CardTitle>
              <CardDescription>Các đăng ký sử dụng sandbox của {selectedCustomer.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đăng ký</TableHead>
                    <TableHead>Sandbox</TableHead>
                    <TableHead>Thời hạn</TableHead>
                    <TableHead>Ngày đăng ký</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: "SBX-0312", name: "Sandbox Dữ liệu Tín dụng", duration: "30 ngày", date: "01/04/2026", status: "Đang hoạt động" },
                    { id: "SBX-0287", name: "Sandbox API Giao dịch", duration: "60 ngày", date: "15/02/2026", status: "Hết hạn" },
                  ].map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-sm">{s.id}</TableCell>
                      <TableCell className="text-sm">{s.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.duration}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.date}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("text-xs",
                          s.status === "Đang hoạt động" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-muted-foreground text-muted-foreground"
                        )}>{s.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => goToDetail(`/seller/sandbox/${s.id}`)}><Eye className="w-3.5 h-3.5" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Customer Order List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" /> Danh sách đơn hàng
              </CardTitle>
              <CardDescription>Lịch sử đơn hàng của {selectedCustomer.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Sản phẩm</TableHead>
                    <TableHead>Ngày đặt</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(() => {
                    const customerOrders = [
                      { id: "ORD-12847", product: selectedCustomer.products[0] || "Dataset", date: selectedCustomer.lastOrder, value: "48.000.000 ₫", status: "Hoàn thành" },
                      { id: "ORD-12801", product: selectedCustomer.products[1] || selectedCustomer.products[0] || "Dataset", date: "28/03/2026", value: "120.000.000 ₫", status: "Hoàn thành" },
                      { id: "ORD-12756", product: selectedCustomer.products[0] || "Dataset", date: "15/03/2026", value: "65.000.000 ₫", status: "Hoàn thành" },
                      { id: "ORD-12890", product: selectedCustomer.products[selectedCustomer.products.length - 1] || "Dataset", date: "08/04/2026", value: "95.000.000 ₫", status: "Đang xử lý" },
                    ];
                    return customerOrders.map(order => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">{order.id}</TableCell>
                        <TableCell className="text-sm">{order.product}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{order.date}</TableCell>
                        <TableCell className="font-semibold text-sm">{order.value}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs",
                            order.status === "Hoàn thành" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-[hsl(var(--warning))] text-[hsl(var(--warning))]"
                          )}>{order.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => goToDetail(`/seller/orders/${order.id}`)}>
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ));
                  })()}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Customer Contracts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileSignature className="w-5 h-5" /> Danh sách hợp đồng
              </CardTitle>
              <CardDescription>Các hợp đồng đã ký với {selectedCustomer.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã hợp đồng</TableHead>
                    <TableHead>Loại hợp đồng</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>Hiệu lực</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: "HĐ-2026-0148", type: "Hợp đồng khung", value: "850.000.000 ₫", period: "01/2026 - 12/2026", status: "Còn hiệu lực" },
                    { id: "HĐ-2025-0892", type: "Hợp đồng cung cấp dữ liệu", value: "320.000.000 ₫", period: "06/2025 - 06/2026", status: "Còn hiệu lực" },
                    { id: "HĐ-2025-0451", type: "Hợp đồng API", value: "180.000.000 ₫", period: "01/2025 - 12/2025", status: "Hết hiệu lực" },
                  ].map(h => (
                    <TableRow key={h.id}>
                      <TableCell className="font-mono text-sm">{h.id}</TableCell>
                      <TableCell className="text-sm">{h.type}</TableCell>
                      <TableCell className="font-semibold text-sm">{h.value}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{h.period}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("text-xs",
                          h.status === "Còn hiệu lực" ? "border-[hsl(var(--success))] text-[hsl(var(--success))]" : "border-muted-foreground text-muted-foreground"
                        )}>{h.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => goToDetail(`/seller/e-contracts/${h.id}`)}><Eye className="w-3.5 h-3.5" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4">
            {crmStats.map(stat => (
              <Card key={stat.label}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <ArrowUpRight className="w-3 h-3 text-[hsl(var(--success))]" />
                        <span className="text-sm text-[hsl(var(--success))]">{stat.change}</span>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Danh sách khách hàng</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search + Filter bar - matching SellerProducts format */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Tìm theo tên khách hàng, mã khách hàng, email..."
                    className="pl-9 h-10 text-base"
                  />
                </div>
                <Button variant="outline" className="gap-2 shrink-0" onClick={() => setFilterOpen(true)}>
                  <Filter className="w-4 h-4" /> Lọc nâng cao
                  {filterCount > 0 && (
                    <Badge className="bg-info text-info-foreground h-5 w-5 p-0 flex items-center justify-center text-[11px] rounded-full">
                      {filterCount}
                    </Badge>
                  )}
                </Button>
                {filterCount > 0 && (
                  <Button variant="ghost" size="sm" className="gap-1 text-destructive shrink-0" onClick={handleClearFilters}>
                    <Trash2 className="w-4 h-4" /> Xóa bộ lọc
                  </Button>
                )}
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-base">Khách hàng</TableHead>
                    <TableHead className="text-base">Loại</TableHead>
                    <TableHead className="text-base">Doanh thu</TableHead>
                    <TableHead className="text-base">Đơn hàng</TableHead>
                    <TableHead className="text-base">Đơn gần nhất</TableHead>
                    <TableHead className="text-base">Hài lòng</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map(c => (
                    <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelectedCustomer(c)}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-[hsl(var(--primary))] text-primary-foreground text-xs font-bold">{c.short}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-base font-medium text-foreground">{c.name}</p>
                            <p className="text-sm text-muted-foreground">{c.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-sm">{c.type}</Badge></TableCell>
                      <TableCell className="font-semibold text-base text-foreground">{c.revenue}</TableCell>
                      <TableCell className="text-base">{c.orders}</TableCell>
                      <TableCell className="text-base text-muted-foreground">{c.lastOrder}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={c.satisfaction} className="h-1.5 w-16" />
                          <span className="text-xs">{c.satisfaction}%</span>
                        </div>
                      </TableCell>
                      <TableCell><ChevronRight className="w-4 h-4 text-muted-foreground" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination page={page} pageSize={pageSize} total={filtered.length} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} />
            </CardContent>
          </Card>
        </>
      )}

      {/* Advanced Filter Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent className="w-[400px] sm:w-[440px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Bộ lọc nâng cao</SheetTitle>
          </SheetHeader>
          <div className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label>Tìm kiếm</Label>
              <Input placeholder="Tên khách hàng, mã, email..." value={advSearch} onChange={(e) => setAdvSearch(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Loại khách hàng</Label>
              <div className="space-y-2">
                {customerTypes.map(t => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={advTypes.includes(t)} onCheckedChange={() => setAdvTypes(prev => toggleArrayItem(prev, t))} />
                    <span className="text-sm">{t}</span>
                  </label>
                ))}
              </div>
              {advTypes.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {advTypes.map(t => (
                    <Badge key={t} variant="secondary" className="gap-1 text-xs">
                      {t} <X className="w-3 h-3 cursor-pointer" onClick={() => setAdvTypes(prev => prev.filter(x => x !== t))} />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Sắp xếp</Label>
              <Select value={advSort} onValueChange={setAdvSort}>
                <SelectTrigger><SelectValue placeholder="Chọn cách sắp xếp" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue_desc">Doanh thu giảm dần</SelectItem>
                  <SelectItem value="revenue_asc">Doanh thu tăng dần</SelectItem>
                  <SelectItem value="orders_desc">Số đơn giảm dần</SelectItem>
                  <SelectItem value="orders_asc">Số đơn tăng dần</SelectItem>
                  <SelectItem value="satisfaction_desc">Hài lòng giảm dần</SelectItem>
                  <SelectItem value="satisfaction_asc">Hài lòng tăng dần</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <Button className="flex-1" onClick={handleApplyFilters}>Áp dụng</Button>
              <Button variant="outline" className="flex-1" onClick={() => setFilterOpen(false)}>Hủy</Button>
              {hasAnyAdvFilter && (
                <Button variant="ghost" className="gap-1" onClick={handleClearFilters}>
                  <Trash2 className="w-4 h-4" /> Xóa bộ lọc
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SellerCRM;