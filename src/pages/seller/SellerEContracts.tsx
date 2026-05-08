import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { FileSignature, Search, Eye, AlertTriangle, ShieldCheck, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { eContracts, computeLifecycle, formatVND, type ContractStatus } from "@/data/eContracts";

const statusBadge: Record<ContractStatus, string> = {
  "Nháp": "bg-muted text-muted-foreground",
  "Chờ bên mua ký": "bg-info text-info-foreground",
  "Chờ bên bán ký": "bg-info text-info-foreground",
  "Sắp có hiệu lực": "bg-warning text-warning-foreground",
  "Đang hiệu lực": "bg-success text-success-foreground",
  "Sắp hết hiệu lực": "bg-warning text-warning-foreground",
  "Hết hiệu lực": "bg-muted text-muted-foreground",
  "Đã chấm dứt": "bg-destructive text-destructive-foreground",
  "Đã thanh lý": "bg-muted text-muted-foreground",
};

const SellerEContracts = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const rows = useMemo(() => eContracts.map(c => ({ ...c, status: computeLifecycle(c) })), []);
  const filtered = rows.filter(c => {
    if (status !== "all" && c.status !== status) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!c.id.toLowerCase().includes(q) && !c.buyer.name.toLowerCase().includes(q) && !c.product.name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const total = rows.length;
  const active = rows.filter(c => c.status === "Đang hiệu lực").length;
  const expiringSoon = rows.filter(c => c.status === "Sắp hết hiệu lực").length;
  const terminated = rows.filter(c => c.status === "Đã chấm dứt").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileSignature className="w-7 h-7 text-info" /> Hợp đồng điện tử
        </h1>
        <p className="text-base text-muted-foreground mt-1">
          Hợp đồng điện tử ký bằng OTP, có integrity hash & trusted timestamp, tuân thủ Luật Giao dịch điện tử.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng hợp đồng", value: total, color: "text-info" },
          { label: "Đang hiệu lực", value: active, color: "text-success" },
          { label: "Sắp hết hiệu lực", value: expiringSoon, color: "text-warning" },
          { label: "Đã chấm dứt", value: terminated, color: "text-destructive" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className={cn("text-3xl font-bold mt-1", s.color)}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {expiringSoon > 0 && (
        <Card className="border-warning bg-warning/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <p className="text-sm">Có <strong>{expiringSoon}</strong> hợp đồng sắp hết hiệu lực trong vòng 30 ngày tới.</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2">
            <Label className="text-xs invisible">Tìm</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Tìm theo mã, bên mua, sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Trạng thái</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {Object.keys(statusBadge).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã hợp đồng</TableHead>
                <TableHead>Bên mua</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Hiệu lực</TableHead>
                <TableHead>Giá trị</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Hash</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono font-semibold text-info">{c.id}</TableCell>
                  <TableCell>{c.buyer.name}</TableCell>
                  <TableCell>{c.product.name} <Badge variant="outline" className="ml-1">{c.product.format}</Badge></TableCell>
                  <TableCell className="text-sm">
                    {c.effectiveType === "Không thời hạn" ? "Không thời hạn" : `${c.effectiveFrom} → ${c.effectiveTo}`}
                  </TableCell>
                  <TableCell className="font-medium">{formatVND(c.pricing.total)}</TableCell>
                  <TableCell><Badge className={statusBadge[c.status]}>{c.status}</Badge></TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">
                    {c.hash ? <span className="inline-flex items-center gap-1"><Hash className="w-3 h-3" />{c.hash.slice(0, 12)}…</span> : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/seller/e-contracts/${c.id}`}><Eye className="w-4 h-4" /></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">Không có hợp đồng</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-info" /> Tuân thủ pháp luật</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Hệ thống ký điện tử tuân thủ Luật Giao dịch điện tử 2023, Luật Dữ liệu, Luật Bảo vệ dữ liệu cá nhân và Dự thảo Nghị định
          hoạt động sàn dữ liệu. Hợp đồng sau khi đủ hai chữ ký OTP sẽ được sàn gắn trusted timestamp và integrity hash, bất biến.
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerEContracts;
