import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger
} from "@/components/ui/tooltip";
import {
  Zap, Code, CheckCircle, AlertCircle, FlaskConical,
  Plus, Eye, Pencil, Trash2, StopCircle, Search
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type SandboxStatus = "Hoạt động" | "Đã kết thúc" | "Nháp";

interface SandboxSession {
  code: string;
  status: SandboxStatus;
  name: string;
  description: string;
  datasets: string[];
  cleanRoomType: string;
  epsilon: string;
  kAnonymity: string;
  budget: string;
  duration: string;
  queries: number;
  created: string;
}

const sandboxStatusStyles: Record<SandboxStatus, string> = {
  "Hoạt động": "bg-success text-success-foreground",
  "Đã kết thúc": "bg-muted text-muted-foreground",
  "Nháp": "bg-[hsl(210,80%,92%)] text-[hsl(210,80%,35%)]",
};

const stats = [
  { title: "Phiên đang hoạt động", value: 2, icon: Zap, color: "bg-gold" },
  { title: "Queries test hôm nay", value: "2.656", icon: Code, color: "bg-info" },
  { title: "Schema validations pass", value: "142/148", icon: CheckCircle, color: "bg-success" },
  { title: "Breaking changes phát hiện", value: 3, icon: AlertCircle, color: "bg-warning" },
];

const availableDatasets = [
  { code: "DV-TCKT-001", name: "Báo cáo tín dụng DN toàn diện" },
  { code: "DV-DN-042", name: "Dữ liệu doanh nghiệp toàn quốc" },
  { code: "SP-TC-002", name: "Chỉ số thị trường CK realtime" },
  { code: "SP-TC-003", name: "Dữ liệu tỷ giá 28 cặp" },
  { code: "SP-TC-006", name: "Bộ DL lịch sử CK 2020-2025" },
];

const initialSessions: SandboxSession[] = [
  {
    code: "SBX-S-001", status: "Hoạt động", name: "Phân tích rủi ro tín dụng SME",
    description: "Phân tích phân bố điểm tín dụng SME theo ngành nghề",
    datasets: ["DV-TCKT-001", "DV-DN-042"], cleanRoomType: "SMPC + DP",
    epsilon: "0.12", kAnonymity: "100", budget: "68%", duration: "4 giờ",
    queries: 42, created: "03/04/2026",
  },
  {
    code: "SBX-S-002", status: "Hoạt động", name: "Load test API credit report",
    description: "Test hiệu năng API với 10K concurrent users",
    datasets: ["DV-TCKT-001"], cleanRoomType: "DP",
    epsilon: "0.5", kAnonymity: "50", budget: "45%", duration: "12 giờ",
    queries: 2480, created: "02/04/2026",
  },
  {
    code: "SBX-S-003", status: "Đã kết thúc", name: "Validate breaking changes v2.4",
    description: "So sánh schema v2.3 và v2.4 để phát hiện breaking changes",
    datasets: ["SP-TC-006"], cleanRoomType: "SMPC",
    epsilon: "1.0", kAnonymity: "200", budget: "100%", duration: "2 giờ",
    queries: 128, created: "01/04/2026",
  },
  {
    code: "SBX-S-004", status: "Nháp", name: "Test schema mới SP-TC-007",
    description: "Kiểm tra schema sản phẩm mới trước khi publish",
    datasets: ["SP-TC-002"], cleanRoomType: "DP",
    epsilon: "0.3", kAnonymity: "100", budget: "0%", duration: "—",
    queries: 0, created: "04/04/2026",
  },
];

const cleanRoomOptions = [
  { value: "SMPC + DP", label: "SMPC + DP (Đa bên + Differential Privacy)" },
  { value: "SMPC", label: "SMPC (Secure Multi-Party Computation)" },
  { value: "DP", label: "DP (Differential Privacy)" },
  { value: "TEE", label: "TEE (Trusted Execution Environment)" },
];

const SellerSandboxList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SandboxSession[]>(initialSessions);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; code: string; name: string }>({
    open: false, code: "", name: ""
  });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    code: string;
    name: string;
    description: string;
    datasets: string[];
    cleanRoomType: string;
    epsilon: string;
    kAnonymity: string;
    duration: string;
    editingCode: string | null;
  }>({
    open: false, mode: "create", code: "", name: "", description: "",
    datasets: [], cleanRoomType: "SMPC + DP", epsilon: "0.12",
    kAnonymity: "100", duration: "4", editingCode: null,
  });

  const openCreateDialog = () => {
    setFormDialog({
      open: true, mode: "create", code: "", name: "", description: "",
      datasets: [], cleanRoomType: "SMPC + DP", epsilon: "0.12",
      kAnonymity: "100", duration: "4", editingCode: null,
    });
  };

  const openEditDialog = (s: SandboxSession) => {
    setFormDialog({
      open: true, mode: "edit", code: s.code, name: s.name, description: s.description,
      datasets: s.datasets, cleanRoomType: s.cleanRoomType, epsilon: s.epsilon,
      kAnonymity: s.kAnonymity, duration: s.duration.replace(" giờ", ""),
      editingCode: s.code,
    });
  };

  const handleSave = (asDraft: boolean) => {
    if (!formDialog.code.trim() || !formDialog.name.trim()) {
      toast.error("Vui lòng nhập đầy đủ mã và tên phiên sandbox");
      return;
    }
    if (formDialog.datasets.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 dataset");
      return;
    }
    const codeExists = sessions.some(s => s.code === formDialog.code && s.code !== formDialog.editingCode);
    if (codeExists) { toast.error("Mã phiên đã tồn tại"); return; }

    if (formDialog.mode === "create") {
      const newSession: SandboxSession = {
        code: formDialog.code, status: asDraft ? "Nháp" : "Hoạt động",
        name: formDialog.name, description: formDialog.description,
        datasets: formDialog.datasets, cleanRoomType: formDialog.cleanRoomType,
        epsilon: formDialog.epsilon, kAnonymity: formDialog.kAnonymity,
        budget: asDraft ? "0%" : "0%", duration: formDialog.duration + " giờ",
        queries: 0, created: new Date().toLocaleDateString("vi-VN"),
      };
      setSessions(prev => [...prev, newSession]);
      toast.success(asDraft ? "Đã lưu nháp phiên sandbox" : "Đã tạo phiên sandbox");
    } else {
      setSessions(prev => prev.map(s => {
        if (s.code !== formDialog.editingCode) return s;
        return {
          ...s, name: formDialog.name, description: formDialog.description,
          datasets: formDialog.datasets, cleanRoomType: formDialog.cleanRoomType,
          epsilon: formDialog.epsilon, kAnonymity: formDialog.kAnonymity,
          duration: formDialog.duration + " giờ",
        };
      }));
      toast.success("Đã cập nhật phiên sandbox");
    }
    setFormDialog(prev => ({ ...prev, open: false }));
  };

  const handleStop = (code: string) => {
    setSessions(prev => prev.map(s =>
      s.code === code ? { ...s, status: "Đã kết thúc" as SandboxStatus } : s
    ));
    toast.success("Đã ngừng phiên sandbox");
  };

  const handleDelete = () => {
    setSessions(prev => prev.filter(s => s.code !== deleteDialog.code));
    setDeleteDialog({ open: false, code: "", name: "" });
    toast.success("Đã xóa phiên sandbox");
  };

  const toggleDataset = (code: string) => {
    setFormDialog(prev => ({
      ...prev,
      datasets: prev.datasets.includes(code)
        ? prev.datasets.filter(c => c !== code)
        : [...prev.datasets, code],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Danh sách Sandbox</h1>
          <p className="text-base text-muted-foreground mt-2">
            Môi trường isolated để test API, schema, rate limit trước khi publish sản phẩm tới production
          </p>
        </div>
        <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={openCreateDialog}>
          <Plus className="w-4 h-4" /> Tạo phiên sandbox
        </Button>
      </div>

      {/* Info alert */}
      <Alert className="border-info/30 bg-info/5">
        <FlaskConical className="w-4 h-4 text-info" />
        <AlertDescription className="text-sm">
          <strong className="text-info">Tại sao cần sandbox?</strong>
          <span className="ml-1 text-foreground">
            Kiểm tra API endpoint của sản phẩm BẠN với test data trước khi publish · Load test để đảm bảo SLA · Validate schema thay đổi không gây breaking change cho khách hiện hữu · Dùng miễn phí, không tính quota.
          </span>
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-5 flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sessions */}
      <div className="space-y-3">
        {sessions.map((session) => {
          const canDelete = session.status === "Đã kết thúc" || session.status === "Nháp";
          const canStop = session.status === "Hoạt động";
          return (
            <Card key={session.code}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm text-muted-foreground">{session.code}</span>
                    <Badge className={sandboxStatusStyles[session.status]}>
                      {session.status}
                    </Badge>
                    <Badge variant="outline" className="text-[11px]">{session.cleanRoomType}</Badge>
                  </div>
                  <p className="font-semibold text-foreground">{session.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Datasets: {session.datasets.join(", ")} · {session.queries} queries · Tạo {session.created}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/seller/sandbox/${session.code}`)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Xem chi tiết</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(session)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Chỉnh sửa</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  {canStop && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-warning" onClick={() => handleStop(session.code)}>
                            <StopCircle className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Ngừng hoạt động</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  {canDelete && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteDialog({ open: true, code: session.code, name: session.name })}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Xóa</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={formDialog.open} onOpenChange={(open) => setFormDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formDialog.mode === "create" ? "Tạo phiên sandbox" : "Chỉnh sửa phiên sandbox"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm">Mã phiên</Label>
              <Input
                value={formDialog.code}
                onChange={(e) => setFormDialog(prev => ({ ...prev, code: e.target.value }))}
                placeholder="VD: SBX-S-005"
                disabled={formDialog.mode === "edit"}
              />
            </div>
            <div>
              <Label className="text-sm">Tên phiên sandbox</Label>
              <Input
                value={formDialog.name}
                onChange={(e) => setFormDialog(prev => ({ ...prev, name: e.target.value }))}
                placeholder="VD: Phân tích rủi ro tín dụng SME"
              />
            </div>
            <div>
              <Label className="text-sm">Mô tả</Label>
              <Textarea
                value={formDialog.description}
                onChange={(e) => setFormDialog(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Mô tả mục đích phiên sandbox"
                rows={2}
              />
            </div>
            <div>
              <Label className="text-sm">Clean Room Type</Label>
              <Select value={formDialog.cleanRoomType} onValueChange={(v) => setFormDialog(prev => ({ ...prev, cleanRoomType: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cleanRoomOptions.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm mb-2 block">Datasets</Label>
              <div className="border rounded-lg p-3 space-y-1 max-h-48 overflow-y-auto">
                {availableDatasets.map(d => (
                  <label key={d.code} className="flex items-center gap-3 cursor-pointer py-1.5 px-1 rounded hover:bg-muted">
                    <Checkbox
                      checked={formDialog.datasets.includes(d.code)}
                      onCheckedChange={() => toggleDataset(d.code)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.code}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-sm">Epsilon (ε)</Label>
                <Input
                  value={formDialog.epsilon}
                  onChange={(e) => setFormDialog(prev => ({ ...prev, epsilon: e.target.value }))}
                  placeholder="0.12"
                />
                <p className="text-[11px] text-muted-foreground mt-0.5">Cường độ bảo mật</p>
              </div>
              <div>
                <Label className="text-sm">K-Anonymity (K)</Label>
                <Input
                  value={formDialog.kAnonymity}
                  onChange={(e) => setFormDialog(prev => ({ ...prev, kAnonymity: e.target.value }))}
                  placeholder="100"
                />
                <p className="text-[11px] text-muted-foreground mt-0.5">Kích thước nhóm tối thiểu</p>
              </div>
              <div>
                <Label className="text-sm">Thời lượng (giờ)</Label>
                <Input
                  value={formDialog.duration}
                  onChange={(e) => setFormDialog(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="4"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setFormDialog(prev => ({ ...prev, open: false }))}>Hủy</Button>
            {formDialog.mode === "create" && (
              <Button variant="secondary" onClick={() => handleSave(true)}>Lưu nháp</Button>
            )}
            <Button onClick={() => handleSave(false)}>
              {formDialog.mode === "create" ? "Tạo & Chạy" : "Lưu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa phiên sandbox</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa phiên "{deleteDialog.name}"? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDelete}>
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SellerSandboxList;
