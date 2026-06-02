import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Download, Upload, FileText, ShieldCheck, CheckCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type DataFormat = "File" | "Database" | "API";

const STEPS = [
  { n: 1, label: "Thông tin chung" },
  { n: 2, label: "Thông tin khai thác" },
  { n: 3, label: "Chính sách khai thác" },
  { n: 4, label: "Điều khoản bảo mật" },
  { n: 5, label: "Kiểm tra kết quả" },
] as const;

const apiTypes = ["REST", "GraphQL", "gRPC", "SOAP"];
const rateUnits = ["req/s", "req/phút", "req/giờ"];
const sizeUnits = ["MB", "GB", "TB"];
const expiryPolicies = [
  "Khóa truy cập & lưu trữ kết quả 7 ngày",
  "Khóa truy cập & xóa toàn bộ dữ liệu",
  "Chuyển sang chế độ chỉ đọc",
];

const checklistByFormat: Record<DataFormat, string[]> = {
  File: [
    "File đã được scan virus/malware",
    "Đã loại bỏ dữ liệu định danh cá nhân (PII)",
    "Đã đánh dấu watermark dữ liệu",
    "Ghi log mọi lượt tải/preview",
  ],
  Database: [
    "SELECT * bị chặn",
    "Áp dụng giới hạn LIMIT bắt buộc",
    "Chặn lệnh DDL/DML phá huỷ (DROP, DELETE)",
    "Mọi query ghi NDAChain",
    "Mask cột nhạy cảm trước khi trả kết quả",
  ],
  API: [
    "API key được cấp riêng, có thể thu hồi",
    "Bật rate limit & throttle theo IP",
    "Ghi log toàn bộ request/response",
    "Bật TLS bắt buộc cho mọi endpoint",
  ],
};

interface FileLike {
  name: string;
  size: number;
}

interface FormState {
  // step 1
  code: string;
  name: string;
  description: string;
  datasetFile: FileLike | null;
  licenseFile: FileLike | null;
  // step 2
  dataFormat: DataFormat;
  version: string;
  // File
  fileAttachment: FileLike | null;
  // Database
  dbDemoMode: "link" | "file";
  dbDemoLink: string;
  dbDemoFile: FileLike | null;
  // API
  apiType: string;
  apiBaseUrl: string;
  // step 3
  queryLimit: string;
  dbConstraints: string;
  requestLimit: string;
  rateNumber: string;
  rateUnit: string;
  storageNumber: string;
  storageUnit: string;
  concurrentSessions: string;
  totalSessions: string;
  trialDays: string;
  expiryPolicy: string;
  // step 4
  termsOfUse: string;
  dataSharingPolicy: string;
  usagePurpose: string;
  exploitRestrictions: string;
  securityChecklist: string[];
}

const initialState = (code: string): FormState => ({
  code,
  name: "",
  description: "",
  datasetFile: null,
  licenseFile: null,
  dataFormat: "File",
  version: "v1.0",
  fileAttachment: null,
  dbDemoMode: "link",
  dbDemoLink: "",
  dbDemoFile: null,
  apiType: "",
  apiBaseUrl: "",
  queryLimit: "",
  dbConstraints: "",
  requestLimit: "",
  rateNumber: "",
  rateUnit: "req/s",
  storageNumber: "",
  storageUnit: "GB",
  concurrentSessions: "",
  totalSessions: "",
  trialDays: "",
  expiryPolicy: "",
  termsOfUse: "",
  dataSharingPolicy: "",
  usagePurpose: "",
  exploitRestrictions: "",
  securityChecklist: [],
});

// Mockup dữ liệu cho đơn đăng ký sandbox bị từ chối (dùng khi mở trang ở chế độ Sửa đơn đăng ký)
const rejectedMockState = (code: string): FormState => ({
  code,
  name: "Sandbox Bảo hiểm",
  description: "Bộ dữ liệu bảo hiểm xã hội theo địa phương phục vụ phân tích chính sách an sinh.",
  datasetFile: { name: "dang-ky-nguon-dataset-baohiem.pdf", size: 524288 },
  licenseFile: { name: "giay-phep-dang-ky-baohiem.pdf", size: 312456 },
  dataFormat: "File",
  version: "v1.0",
  fileAttachment: { name: "du-lieu-baohiem-2024.csv", size: 8421376 },
  dbDemoMode: "link",
  dbDemoLink: "",
  dbDemoFile: null,
  apiType: "",
  apiBaseUrl: "",
  queryLimit: "",
  dbConstraints: "",
  requestLimit: "",
  rateNumber: "",
  rateUnit: "req/s",
  storageNumber: "80",
  storageUnit: "GB",
  concurrentSessions: "3",
  totalSessions: "50",
  trialDays: "30",
  expiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
  termsOfUse: "Tuân thủ Luật An toàn thông tin và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.",
  dataSharingPolicy: "Dữ liệu chỉ phục vụ thử nghiệm nội bộ, không chia sẻ với bên thứ ba.",
  usagePurpose: "Phân tích chỉ số bao phủ bảo hiểm xã hội theo địa phương.",
  exploitRestrictions: "Không sử dụng cho mục đích thương mại trong giai đoạn sandbox.",
  // Checklist còn thiếu => lý do bị từ chối
  securityChecklist: [
    "File đã được scan virus/malware",
    "Đã loại bỏ dữ liệu định danh cá nhân (PII)",
  ],
});

const exploitMethodFor = (fmt: DataFormat) =>
  fmt === "File" ? "Preview" : fmt === "Database" ? "Query" : "Call request";

const SellerSandboxNew = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editCode = searchParams.get("edit");
  const isEdit = Boolean(editCode);
  const generatedCode = useMemo(
    () => editCode ?? `SBX-S-${String(Math.floor(Math.random() * 900) + 100)}`,
    [editCode],
  );
  const [form, setForm] = useState<FormState>(() => isEdit ? rejectedMockState(generatedCode) : initialState(generatedCode));
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const checklistItems = checklistByFormat[form.dataFormat];

  const handleFile = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    set(key, { name: f.name, size: f.size } as FormState[typeof key]);
  };

  // Validation by step
  const validateStep = (s: number): Record<string, string> => {
    const er: Record<string, string> = {};
    if (s >= 1) {
      if (!form.name.trim()) er.name = "Không được bỏ trường bắt buộc";
      if (!form.datasetFile) er.datasetFile = "Vui lòng upload file Đăng ký nguồn Dataset";
      if (!form.licenseFile) er.licenseFile = "Vui lòng upload Giấy phép đăng ký";
    }
    if (s >= 2) {
      if (form.dataFormat === "File") {
        if (!form.fileAttachment) er.fileAttachment = "Vui lòng tải lên dữ liệu đính kèm";
        else if (
          !/\.(docx|xlsx|pdf|json|txt)$/i.test(form.fileAttachment.name)
        )
          er.fileAttachment = "Kiểm tra lại định dạng (docx, xlsx, pdf, json, txt)";
      }
      if (form.dataFormat === "Database") {
        if (form.dbDemoMode === "link" && !form.dbDemoLink.trim())
          er.dbDemoLink = "Không được bỏ trường bắt buộc";
        if (form.dbDemoMode === "file" && !form.dbDemoFile)
          er.dbDemoFile = "Vui lòng upload file cơ sở dữ liệu";
      }
      if (form.dataFormat === "API") {
        if (!form.apiType) er.apiType = "Không được bỏ trường bắt buộc";
        if (!form.apiBaseUrl.trim()) er.apiBaseUrl = "Không được bỏ trường bắt buộc";
        else if (!/^https?:\/\//i.test(form.apiBaseUrl))
          er.apiBaseUrl = "Kiểm tra lại định dạng URL (http/https)";
      }
    }
    if (s >= 3) {
      const isNum = (v: string) => v.trim() !== "" && !isNaN(Number(v));
      if (form.dataFormat === "Database" && form.queryLimit && !isNum(form.queryLimit))
        er.queryLimit = "Kiểm tra lại định dạng (số)";
      if (form.dataFormat === "API") {
        if (!isNum(form.requestLimit)) er.requestLimit = "Không được bỏ trường bắt buộc";
        if (!isNum(form.rateNumber)) er.rateNumber = "Không được bỏ trường bắt buộc";
      }
      if (!isNum(form.storageNumber)) er.storageNumber = "Không được bỏ trường bắt buộc";
      if (!isNum(form.concurrentSessions)) er.concurrentSessions = "Không được bỏ trường bắt buộc";
      if (!isNum(form.totalSessions)) er.totalSessions = "Không được bỏ trường bắt buộc";
      if (!isNum(form.trialDays)) er.trialDays = "Không được bỏ trường bắt buộc";
      if (!form.expiryPolicy) er.expiryPolicy = "Không được bỏ trường bắt buộc";
    }
    if (s >= 4) {
      if (!form.termsOfUse.trim()) er.termsOfUse = "Không được bỏ trường bắt buộc";
      if (!form.dataSharingPolicy.trim()) er.dataSharingPolicy = "Không được bỏ trường bắt buộc";
    }
    return er;
  };

  const goNext = () => {
    const er = validateStep(step);
    if (Object.keys(er).length) {
      setErrors(er);
      toast.error("Vui lòng kiểm tra lại các trường bắt buộc");
      return;
    }
    setErrors({});
    setStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5);
  };

  const goBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5);
  };

  const handleSaveDraft = () => {
    if (!form.name.trim()) {
      setErrors({ name: "Không được bỏ trường bắt buộc" });
      setStep(1);
      toast.error("Vui lòng nhập Tên sandbox trước khi lưu nháp");
      return;
    }
    toast.success("Đã lưu nháp sandbox");
    navigate("/seller/sandbox");
  };

  const tryReview = () => {
    const er = { ...validateStep(1), ...validateStep(2), ...validateStep(3), ...validateStep(4) };
    if (Object.keys(er).length) {
      setErrors(er);
      // jump to earliest bad step
      const order: Array<[number, string[]]> = [
        [1, ["name", "datasetFile", "licenseFile"]],
        [2, ["fileAttachment", "dbDemoLink", "dbDemoFile", "apiType", "apiBaseUrl"]],
        [3, ["queryLimit", "requestLimit", "rateNumber", "storageNumber", "concurrentSessions", "totalSessions", "trialDays", "expiryPolicy"]],
        [4, ["termsOfUse", "dataSharingPolicy"]],
      ];
      for (const [s, keys] of order) {
        if (keys.some((k) => er[k])) {
          setStep(s as 1 | 2 | 3 | 4 | 5);
          break;
        }
      }
      toast.error("Vui lòng kiểm tra lại các trường bắt buộc");
      return;
    }
    setConfirmOpen(true);
  };

  const confirmReview = () => {
    setConfirmOpen(false);
    toast.success(isEdit ? "Đã gửi lại đơn đăng ký sandbox" : "Đã gửi yêu cầu kiểm duyệt sandbox");
    navigate("/seller/sandbox");
  };

  const errMsg = (k: string) =>
    errors[k] ? <p className="text-xs text-destructive mt-1">{errors[k]}</p> : null;

  const FileField = ({
    label,
    required,
    onChange,
    accept,
    value,
    error,
  }: {
    label: string;
    required?: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    accept?: string;
    value: FileLike | null;
    error?: string;
  }) => (
    <div>
      <Label className="text-sm">
        {label} {required && "*"}
      </Label>
      <div className={cn("mt-1 border-2 border-dashed rounded-lg p-3 flex items-center gap-3", error ? "border-destructive" : "border-border")}>
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted hover:bg-muted/80 cursor-pointer text-sm">
          <Upload className="w-4 h-4" /> Chọn tệp
          <input type="file" className="hidden" accept={accept} onChange={onChange} />
        </label>
        <span className="text-sm text-muted-foreground truncate">
          {value ? value.name : "Chưa có tệp nào được chọn"}
        </span>
      </div>
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/seller/sandbox")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{isEdit ? "Sửa đơn đăng ký sandbox" : "Tạo sandbox"}</h1>
          <p className="text-base text-muted-foreground mt-1">
            {isEdit ? `Chỉnh sửa và gửi lại đơn đăng ký cho sandbox ${editCode}` : "Khởi tạo phiên sandbox mới gồm 5 bước"}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((s, idx) => (
              <div key={s.n} className="flex items-center gap-2 flex-1">
                <button
                  type="button"
                  onClick={() => setStep(s.n)}
                  className={cn(
                    "w-9 h-9 rounded-full text-sm font-semibold flex items-center justify-center shrink-0",
                    step === s.n
                      ? "bg-primary text-primary-foreground"
                      : step > s.n
                        ? "bg-success text-success-foreground"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {s.n}
                </button>
                <span
                  className={cn(
                    "text-sm hidden md:block",
                    step === s.n ? "font-semibold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {s.label}
                </span>
                {idx < STEPS.length - 1 && <div className="flex-1 h-px bg-border" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      <Card>
        <CardContent className="p-6 space-y-5">
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold">Thông tin chung về sandbox</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Mã sandbox</Label>
                  <Input value={form.code} disabled />
                  <p className="text-xs text-muted-foreground mt-1">Mã do hệ thống tự sinh.</p>
                </div>
                <div>
                  <Label className="text-sm">Tên sandbox *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="VD: Phân tích rủi ro tín dụng SME"
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errMsg("name")}
                </div>
              </div>
              <div>
                <Label className="text-sm">Mô tả</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Mô tả mục đích sandbox phục vụ"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm">Đăng ký nguồn Dataset *</Label>
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 text-sm text-info hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info("Đang tải biểu mẫu đăng ký nguồn Dataset");
                    }}
                  >
                    <Download className="w-4 h-4" /> Tải biểu mẫu đăng ký nguồn
                  </a>
                  <FileField
                    label="Upload biểu mẫu đã hoàn thành"
                    required
                    onChange={handleFile("datasetFile")}
                    accept=".docx,.pdf,.xlsx"
                    value={form.datasetFile}
                    error={errors.datasetFile}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Đăng ký sử dụng sandbox *</Label>
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 text-sm text-info hover:underline"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info("Đang tải biểu mẫu giấy phép đăng ký");
                    }}
                  >
                    <Download className="w-4 h-4" /> Tải biểu mẫu giấy phép đăng ký
                  </a>
                  <FileField
                    label="Upload giấy phép đăng ký"
                    required
                    onChange={handleFile("licenseFile")}
                    accept=".docx,.pdf,.xlsx"
                    value={form.licenseFile}
                    error={errors.licenseFile}
                  />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-bold">Thông tin khai thác</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Định dạng dữ liệu *</Label>
                  <RadioGroup
                    value={form.dataFormat}
                    onValueChange={(v) => set("dataFormat", v as DataFormat)}
                    className="flex flex-wrap gap-6 pt-2"
                  >
                    {(["File", "Database", "API"] as DataFormat[]).map((f) => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value={f} /> <span className="text-sm">{f}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
                <div>
                  <Label className="text-sm">Hình thức khai thác</Label>
                  <Input value={exploitMethodFor(form.dataFormat)} disabled />
                </div>
              </div>

              <div>
                <Label className="text-sm">Phiên bản</Label>
                <Input
                  value={form.version}
                  onChange={(e) => set("version", e.target.value)}
                  placeholder="VD: v1.0"
                />
              </div>

              {/* Thông tin định dạng theo loại */}
              <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                <p className="font-semibold text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Thông tin định dạng
                </p>
                {form.dataFormat === "File" && (
                  <FileField
                    label="Dữ liệu đính kèm"
                    required
                    onChange={handleFile("fileAttachment")}
                    accept=".docx,.xlsx,.pdf,.json,.txt"
                    value={form.fileAttachment}
                    error={errors.fileAttachment}
                  />
                )}
                {form.dataFormat === "Database" && (
                  <div className="space-y-3">
                    <Label className="text-sm">Database demo *</Label>
                    <RadioGroup
                      value={form.dbDemoMode}
                      onValueChange={(v) => set("dbDemoMode", v as "link" | "file")}
                      className="flex gap-6"
                    >
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="link" /> <span className="text-sm">Link database demo</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="file" /> <span className="text-sm">File cơ sở dữ liệu</span>
                      </label>
                    </RadioGroup>
                    {form.dbDemoMode === "link" ? (
                      <div>
                        <Input
                          value={form.dbDemoLink}
                          onChange={(e) => set("dbDemoLink", e.target.value)}
                          placeholder="postgresql://user:pass@host:5432/db"
                          className={errors.dbDemoLink ? "border-destructive" : ""}
                        />
                        {errMsg("dbDemoLink")}
                      </div>
                    ) : (
                      <FileField
                        label="File cơ sở dữ liệu"
                        onChange={handleFile("dbDemoFile")}
                        accept=".sql,.db,.sqlite,.dump,.zip"
                        value={form.dbDemoFile}
                        error={errors.dbDemoFile}
                      />
                    )}
                  </div>
                )}
                {form.dataFormat === "API" && (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm">Kiểu API *</Label>
                      <Select value={form.apiType} onValueChange={(v) => set("apiType", v)}>
                        <SelectTrigger className={errors.apiType ? "border-destructive" : ""}>
                          <SelectValue placeholder="Chọn kiểu API" />
                        </SelectTrigger>
                        <SelectContent>
                          {apiTypes.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errMsg("apiType")}
                    </div>
                    <div>
                      <Label className="text-sm">Base URL *</Label>
                      <Input
                        value={form.apiBaseUrl}
                        onChange={(e) => set("apiBaseUrl", e.target.value)}
                        placeholder="https://api.example.com/v1"
                        className={errors.apiBaseUrl ? "border-destructive" : ""}
                      />
                      {errMsg("apiBaseUrl")}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-bold">Chính sách khai thác</h2>
              {/* Riêng theo định dạng */}
              {form.dataFormat === "Database" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Giới hạn số lượng query</Label>
                    <Input
                      type="number"
                      value={form.queryLimit}
                      onChange={(e) => set("queryLimit", e.target.value)}
                      placeholder="VD: 1000"
                      className={errors.queryLimit ? "border-destructive" : ""}
                    />
                    {errMsg("queryLimit")}
                  </div>
                  <div>
                    <Label className="text-sm">Các ràng buộc an toàn</Label>
                    <Textarea
                      value={form.dbConstraints}
                      onChange={(e) => set("dbConstraints", e.target.value)}
                      placeholder="VD: Chặn SELECT *, ép LIMIT 1000..."
                      rows={2}
                    />
                  </div>
                </div>
              )}
              {form.dataFormat === "API" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Giới hạn số request *</Label>
                    <Input
                      type="number"
                      value={form.requestLimit}
                      onChange={(e) => set("requestLimit", e.target.value)}
                      placeholder="VD: 10000"
                      className={errors.requestLimit ? "border-destructive" : ""}
                    />
                    {errMsg("requestLimit")}
                  </div>
                  <div>
                    <Label className="text-sm">Giới hạn tốc độ *</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={form.rateNumber}
                        onChange={(e) => set("rateNumber", e.target.value)}
                        placeholder="100"
                        className={errors.rateNumber ? "border-destructive" : ""}
                      />
                      <Select value={form.rateUnit} onValueChange={(v) => set("rateUnit", v)}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {rateUnits.map((u) => (
                            <SelectItem key={u} value={u}>{u}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {errMsg("rateNumber")}
                  </div>
                </div>
              )}

              {/* Phần chung */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                <div>
                  <Label className="text-sm">Dung lượng *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={form.storageNumber}
                      onChange={(e) => set("storageNumber", e.target.value)}
                      placeholder="5"
                      className={errors.storageNumber ? "border-destructive" : ""}
                    />
                    <Select value={form.storageUnit} onValueChange={(v) => set("storageUnit", v)}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {sizeUnits.map((u) => (
                          <SelectItem key={u} value={u}>{u}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {errMsg("storageNumber")}
                </div>
                <div>
                  <Label className="text-sm">Số phiên đồng thời *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={form.concurrentSessions}
                      onChange={(e) => set("concurrentSessions", e.target.value)}
                      placeholder="3"
                      className={errors.concurrentSessions ? "border-destructive" : ""}
                    />
                    <span className="px-3 py-2 text-sm text-muted-foreground border rounded-md">phiên</span>
                  </div>
                  {errMsg("concurrentSessions")}
                </div>
                <div>
                  <Label className="text-sm">Tổng số phiên *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={form.totalSessions}
                      onChange={(e) => set("totalSessions", e.target.value)}
                      placeholder="100"
                      className={errors.totalSessions ? "border-destructive" : ""}
                    />
                    <span className="px-3 py-2 text-sm text-muted-foreground border rounded-md">phiên</span>
                  </div>
                  {errMsg("totalSessions")}
                </div>
                <div>
                  <Label className="text-sm">Thời gian dùng thử *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={form.trialDays}
                      onChange={(e) => set("trialDays", e.target.value)}
                      placeholder="30"
                      className={errors.trialDays ? "border-destructive" : ""}
                    />
                    <span className="px-3 py-2 text-sm text-muted-foreground border rounded-md">ngày</span>
                  </div>
                  {errMsg("trialDays")}
                </div>
                <div className="md:col-span-2">
                  <Label className="text-sm">Chính sách hết hạn *</Label>
                  <Select value={form.expiryPolicy} onValueChange={(v) => set("expiryPolicy", v)}>
                    <SelectTrigger className={errors.expiryPolicy ? "border-destructive" : ""}>
                      <SelectValue placeholder="Chọn chính sách" />
                    </SelectTrigger>
                    <SelectContent>
                      {expiryPolicies.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errMsg("expiryPolicy")}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-bold">Điều khoản bảo mật</h2>
              <div>
                <Label className="text-sm">Điều khoản sử dụng *</Label>
                <Textarea
                  value={form.termsOfUse}
                  onChange={(e) => set("termsOfUse", e.target.value)}
                  rows={3}
                  placeholder="Điều khoản người dùng phải tuân thủ khi sử dụng sandbox"
                  className={errors.termsOfUse ? "border-destructive" : ""}
                />
                {errMsg("termsOfUse")}
              </div>
              <div>
                <Label className="text-sm">Chính sách chia sẻ dữ liệu *</Label>
                <Textarea
                  value={form.dataSharingPolicy}
                  onChange={(e) => set("dataSharingPolicy", e.target.value)}
                  rows={3}
                  placeholder="Quy định về việc chia sẻ kết quả ra ngoài sandbox"
                  className={errors.dataSharingPolicy ? "border-destructive" : ""}
                />
                {errMsg("dataSharingPolicy")}
              </div>
              <div>
                <Label className="text-sm">Mục đích sử dụng</Label>
                <Textarea
                  value={form.usagePurpose}
                  onChange={(e) => set("usagePurpose", e.target.value)}
                  rows={2}
                  placeholder="Mục đích khai thác dữ liệu"
                />
              </div>
              <div>
                <Label className="text-sm">Hạn chế khai thác</Label>
                <Textarea
                  value={form.exploitRestrictions}
                  onChange={(e) => set("exploitRestrictions", e.target.value)}
                  rows={2}
                  placeholder="Các hành vi/đối tượng bị hạn chế"
                />
              </div>
              <div>
                <Label className="text-sm mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Checklist bảo mật (theo định dạng: {form.dataFormat})
                </Label>
                <div className="border rounded-lg p-3 space-y-2">
                  {checklistItems.map((item) => {
                    const checked = form.securityChecklist.includes(item);
                    return (
                      <label
                        key={item}
                        className="flex items-center gap-3 cursor-pointer py-1 px-1 rounded hover:bg-muted"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() =>
                            set(
                              "securityChecklist",
                              checked
                                ? form.securityChecklist.filter((i) => i !== item)
                                : [...form.securityChecklist, item],
                            )
                          }
                        />
                        <CheckCircle
                          className={cn(
                            "w-3.5 h-3.5 shrink-0",
                            checked ? "text-success" : "text-muted-foreground",
                          )}
                        />
                        <span className="text-sm">{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <h2 className="text-xl font-bold">Kiểm tra kết quả</h2>
              <p className="text-sm text-muted-foreground">
                Kiểm tra lại thông tin trước khi gửi yêu cầu mở sandbox.
              </p>
              <ReviewTable form={form} checklistItems={checklistItems} />
            </>
          )}
        </CardContent>
      </Card>

      {/* Footer actions */}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button variant="outline" onClick={() => navigate("/seller/sandbox")}>
          Huỷ
        </Button>
        {step > 1 && (
          <Button variant="outline" onClick={goBack}>
            Quay lại
          </Button>
        )}
        {step < 5 && (
          <Button className="bg-foreground text-background hover:bg-foreground/90" onClick={goNext}>
            Tiếp theo
          </Button>
        )}
        {step === 5 && (
          <>
            <Button
              className="bg-muted text-foreground hover:bg-muted/80"
              onClick={handleSaveDraft}
            >
              Lưu nháp
            </Button>
            <Button
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={tryReview}
            >
              {isEdit ? "Gửi lại kiểm duyệt" : "Gửi kiểm duyệt"}
            </Button>
          </>
        )}
      </div>

      {/* Confirm review dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận gửi kiểm duyệt</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn xác nhận gửi yêu cầu kiểm duyệt cấp phép tạo sandbox?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmReview}
            >
              Xác nhận
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <tr className="border-b last:border-0">
    <td className="py-2 pr-4 text-sm text-muted-foreground w-1/3 align-top">{k}</td>
    <td className="py-2 text-sm text-foreground align-top">{v || <span className="text-muted-foreground italic">—</span>}</td>
  </tr>
);

const FileLink = ({ f }: { f: FileLike | null }) =>
  f ? (
    <a
      href="#"
      className="inline-flex items-center gap-1 text-info hover:underline"
      onClick={(e) => {
        e.preventDefault();
        toast.info(`Xem tệp: ${f.name}`);
      }}
    >
      <FileText className="w-4 h-4" /> {f.name}
    </a>
  ) : (
    <span className="text-muted-foreground italic">—</span>
  );

const ReviewTable = ({ form, checklistItems }: { form: FormState; checklistItems: string[] }) => (
  <div className="space-y-6">
    <div>
      <h3 className="font-semibold mb-2">1. Thông tin chung</h3>
      <table className="w-full border rounded-lg overflow-hidden">
        <tbody>
          <Row k="Mã sandbox" v={form.code} />
          <Row k="Tên sandbox" v={form.name} />
          <Row k="Mô tả" v={form.description} />
          <Row k="Đăng ký nguồn Dataset" v={<FileLink f={form.datasetFile} />} />
          <Row k="Giấy phép đăng ký" v={<FileLink f={form.licenseFile} />} />
        </tbody>
      </table>
    </div>
    <div>
      <h3 className="font-semibold mb-2">2. Thông tin khai thác</h3>
      <table className="w-full border rounded-lg overflow-hidden">
        <tbody>
          <Row k="Định dạng dữ liệu" v={form.dataFormat} />
          <Row k="Hình thức khai thác" v={exploitMethodFor(form.dataFormat)} />
          <Row k="Phiên bản" v={form.version} />
          {form.dataFormat === "File" && (
            <Row k="Dữ liệu đính kèm" v={<FileLink f={form.fileAttachment} />} />
          )}
          {form.dataFormat === "Database" && (
            <Row
              k="Database demo"
              v={
                form.dbDemoMode === "link" ? (
                  <span className="break-all">{form.dbDemoLink}</span>
                ) : (
                  <FileLink f={form.dbDemoFile} />
                )
              }
            />
          )}
          {form.dataFormat === "API" && (
            <>
              <Row k="Kiểu API" v={form.apiType} />
              <Row k="Base URL" v={form.apiBaseUrl} />
            </>
          )}
        </tbody>
      </table>
    </div>
    <div>
      <h3 className="font-semibold mb-2">3. Chính sách khai thác</h3>
      <table className="w-full border rounded-lg overflow-hidden">
        <tbody>
          {form.dataFormat === "Database" && (
            <>
              <Row k="Giới hạn số lượng query" v={form.queryLimit} />
              <Row k="Ràng buộc an toàn" v={form.dbConstraints} />
            </>
          )}
          {form.dataFormat === "API" && (
            <>
              <Row k="Giới hạn số request" v={form.requestLimit} />
              <Row k="Giới hạn tốc độ" v={`${form.rateNumber} ${form.rateUnit}`} />
            </>
          )}
          <Row k="Dung lượng" v={`${form.storageNumber} ${form.storageUnit}`} />
          <Row k="Số phiên đồng thời" v={`${form.concurrentSessions} phiên`} />
          <Row k="Tổng số phiên" v={`${form.totalSessions} phiên`} />
          <Row k="Thời gian dùng thử" v={`${form.trialDays} ngày`} />
          <Row k="Chính sách hết hạn" v={form.expiryPolicy} />
        </tbody>
      </table>
    </div>
    <div>
      <h3 className="font-semibold mb-2">4. Điều khoản bảo mật</h3>
      <table className="w-full border rounded-lg overflow-hidden">
        <tbody>
          <Row k="Điều khoản sử dụng" v={form.termsOfUse} />
          <Row k="Chính sách chia sẻ dữ liệu" v={form.dataSharingPolicy} />
          <Row k="Mục đích sử dụng" v={form.usagePurpose} />
          <Row k="Hạn chế khai thác" v={form.exploitRestrictions} />
          <Row
            k="Checklist bảo mật"
            v={
              form.securityChecklist.length ? (
                <ul className="list-disc pl-5 space-y-0.5">
                  {checklistItems
                    .filter((i) => form.securityChecklist.includes(i))
                    .map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                </ul>
              ) : (
                ""
              )
            }
          />
        </tbody>
      </table>
    </div>
  </div>
);

export default SellerSandboxNew;
