import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  Users, Search, Eye, Star, TrendingUp, DollarSign,
  ArrowUpRight, Building2, Mail, Phone, Calendar, ShoppingCart, ChevronRight
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

const crmStats = [
  { label: "Tổng khách hàng", value: "142", icon: Users, change: "+12", color: "text-[hsl(var(--info))]" },
  { label: "Khách VIP", value: "28", icon: Star, change: "+3", color: "text-[hsl(var(--gold))]" },
  { label: "Doanh thu từ KH", value: "18.5 tỷ", icon: DollarSign, change: "+22%", color: "text-[hsl(var(--success))]" },
  { label: "Tỷ lệ tái mua", value: "67%", icon: TrendingUp, change: "+5%", color: "text-[hsl(var(--primary))]" },
];

const customers = [
  { id: "KH-001", name: "CTCP Phân tích Dữ liệu Việt", short: "DLV", type: "Enterprise", tier: "VIP", revenue: "2.8 tỷ", orders: 45, lastOrder: "05/04/2026", email: "data@dlv.vn", phone: "028-3823-xxxx", joined: "01/2024", satisfaction: 95, products: ["Dataset Tín dụng", "API Giao dịch", "BĐS TP.HCM"] },
  { id: "KH-002", name: "Ngân hàng TMCP Á Châu (ACB)", short: "ACB", type: "Enterprise", tier: "VIP", revenue: "3.2 tỷ", orders: 38, lastOrder: "04/04/2026", email: "data@acb.com.vn", phone: "028-3829-xxxx", joined: "03/2024", satisfaction: 92, products: ["Dataset Tín dụng", "Dữ liệu Y tế"] },
  { id: "KH-003", name: "FPT Data Services", short: "FPT", type: "Enterprise", tier: "Gold", revenue: "1.5 tỷ", orders: 22, lastOrder: "03/04/2026", email: "ds@fpt.vn", phone: "024-7300-xxxx", joined: "06/2024", satisfaction: 88, products: ["IoT Nông nghiệp", "Logistics"] },
  { id: "KH-004", name: "VinBigdata", short: "VBD", type: "Enterprise", tier: "VIP", revenue: "2.1 tỷ", orders: 31, lastOrder: "02/04/2026", email: "contact@vinbigdata.com", phone: "024-3974-xxxx", joined: "02/2024", satisfaction: 90, products: ["Y tế ẩn danh", "AI Training Data"] },
  { id: "KH-005", name: "Shopee Data Team", short: "SPE", type: "Enterprise", tier: "Gold", revenue: "980 triệu", orders: 15, lastOrder: "01/04/2026", email: "data@shopee.vn", phone: "028-7108-xxxx", joined: "08/2024", satisfaction: 85, products: ["Dataset TMĐT"] },
  { id: "KH-006", name: "TH True Milk", short: "TH", type: "SME", tier: "Silver", revenue: "420 triệu", orders: 8, lastOrder: "28/03/2026", email: "data@thtruemilk.vn", phone: "024-6268-xxxx", joined: "11/2024", satisfaction: 82, products: ["IoT Nông nghiệp"] },
  { id: "KH-007", name: "Viettel Post", short: "VTP", type: "Enterprise", tier: "Gold", revenue: "1.1 tỷ", orders: 18, lastOrder: "30/03/2026", email: "data@viettelpost.vn", phone: "024-6255-xxxx", joined: "05/2024", satisfaction: 87, products: ["Logistics", "Khí tượng"] },
  { id: "KH-008", name: "MoMo Data Lab", short: "MM", type: "Enterprise", tier: "Silver", revenue: "650 triệu", orders: 12, lastOrder: "25/03/2026", email: "lab@momo.vn", phone: "028-3622-xxxx", joined: "09/2024", satisfaction: 83, products: ["Dataset Tài chính"] },
];

const tierConfig: Record<string, { className: string }> = {
  VIP: { className: "bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))] border-[hsl(var(--gold))]" },
  Gold: { className: "bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))] border-[hsl(var(--warning))]" },
  Silver: { className: "bg-muted text-muted-foreground" },
};

const SellerCRM = () => {
  const [selectedCustomer, setSelectedCustomer] = useState<typeof customers[0] | null>(null);
  const [tierFilter, setTierFilter] = useState("all");

  const filtered = tierFilter === "all" ? customers : customers.filter(c => c.tier === tierFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Quản lý khách hàng (CRM)</h1>
          <p className="text-sm text-muted-foreground mt-1">Theo dõi và chăm sóc khách hàng mua dữ liệu</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {crmStats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3 text-[hsl(var(--success))]" />
                    <span className="text-xs text-[hsl(var(--success))]">{stat.change}</span>
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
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
                      <Badge variant="outline" className={tierConfig[selectedCustomer.tier].className}>
                        {selectedCustomer.tier === "VIP" && <Star className="w-3 h-3 mr-1" />}
                        {selectedCustomer.tier}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      {selectedCustomer.type} • Khách hàng từ {selectedCustomer.joined}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedCustomer.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedCustomer.phone}</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Sản phẩm đã mua</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCustomer.products.map((p, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{p}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2">Mức độ hài lòng</h4>
                  <div className="flex items-center gap-3">
                    <Progress value={selectedCustomer.satisfaction} className="h-2 flex-1" />
                    <span className="text-sm font-bold text-[hsl(var(--success))]">{selectedCustomer.satisfaction}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Tổng doanh thu</span>
                    <span className="text-lg font-bold text-foreground">{selectedCustomer.revenue}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Số đơn hàng</span>
                    <span className="text-lg font-bold text-foreground">{selectedCustomer.orders}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Đơn gần nhất</span>
                    <span className="text-sm font-medium text-foreground">{selectedCustomer.lastOrder}</span>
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
        </div>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Danh sách khách hàng</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Tìm khách hàng..." className="pl-9 h-9" />
                </div>
                <Select value={tierFilter} onValueChange={setTierFilter}>
                  <SelectTrigger className="w-[130px] h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Silver">Silver</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Hạng</TableHead>
                  <TableHead>Doanh thu</TableHead>
                  <TableHead>Đơn hàng</TableHead>
                  <TableHead>Đơn gần nhất</TableHead>
                  <TableHead>Hài lòng</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(c => (
                  <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelectedCustomer(c)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-[hsl(var(--primary))] text-primary-foreground text-xs font-bold">{c.short}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-foreground">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{c.type}</Badge></TableCell>
                    <TableCell>
                      <Badge variant="outline" className={tierConfig[c.tier].className}>
                        {c.tier === "VIP" && <Star className="w-3 h-3 mr-1" />}{c.tier}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">{c.revenue}</TableCell>
                    <TableCell>{c.orders}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.lastOrder}</TableCell>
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
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SellerCRM;
