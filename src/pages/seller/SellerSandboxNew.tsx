import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { Download, Upload, FileText, ShieldCheck, CheckCircle, ArrowLeft, X, ImagePlus } from "lucide-react";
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
const authMechanisms = ["API keys", "OAuth2", "JWT", "Basic Auth", "mTLS", "IP whitelist"];
const responseFormats = ["JSON", "XML", "CSV", "Protobuf", "MessagePack"];
const rateUnits = ["req/s", "req/phút", "req/giờ"];
const queryRateUnits = ["query/s", "query/phút", "query/giờ"];
const expiryPolicies = [
  "Khóa truy cập & lưu trữ kết quả 7 ngày",
  "Khóa truy cập & xóa toàn bộ dữ liệu",
  "Chuyển sang chế độ chỉ đọc",
];

const mainFields = [
  "Tài chính - Ngân hàng",
  "Y tế - Sức khỏe",
  "Giáo dục",
  "Giao thông - Vận tải",
  "Thương mại điện tử",
  "Bất động sản",
  "Nông nghiệp",
  "Hành chính công",
];
const subCategoriesMap: Record<string, string[]> = {
  "Tài chính - Ngân hàng": ["Tín dụng SME", "Thanh toán điện tử", "Bảo hiểm"],
  "Y tế - Sức khỏe": ["Hồ sơ bệnh án", "Dược phẩm", "Bảo hiểm y tế"],
  "Giáo dục": ["Tuyển sinh", "Đào tạo trực tuyến", "Khảo thí"],
  "Giao thông - Vận tải": ["Logistics", "Vận tải hành khách", "Giao thông đô thị"],
  "Thương mại điện tử": ["Bán lẻ", "Marketplace", "Hành vi khách hàng"],
  "Bất động sản": ["Giá nhà đất", "Quy hoạch", "Cho thuê"],
  "Nông nghiệp": ["Trồng trọt", "Chăn nuôi", "Thủy sản"],
  "Hành chính công": ["Dân cư", "Doanh nghiệp", "Quy hoạch"],
};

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
  nameEn: string;
  mainField: string;
  subCategory: string;
  description: string;
  summary: string;
  servingContent: string;
  tags: string[];
  images: FileLike[];
  datasetFile: FileLike | null;
  licenseFile: FileLike | null;
  // step 2
  dataFormat: DataFormat;
  version: string;
  // File
  fileAttachment: FileLike | null;
  fileDictionary: FileLike | null;
  // Database
  dbDemoMode: "link" | "file";
  dbDemoLink: string;
  dbDemoFile: FileLike | null;
  dbDictionary: FileLike | null;
  // API
  apiType: string;
  apiBaseUrl: string;
  apiAuth: string;
  apiResponseFormat: string;
  apiResponseSchema: string;
  apiDoc: FileLike | null;
  // step 3
  totalSessions: string;
  concurrentSessions: string;
  // File
  trialDays: string;
  // Database
  queryLimit: string;
  queryRateNumber: string;
  queryRateUnit: string;
  dbConstraints: string;
  dbExpiryPolicy: string;
  // API
  requestLimit: string;
  rateNumber: string;
  rateUnit: string;
  apiConstraints: string;
  apiExpiryPolicy: string;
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
  nameEn: "",
  mainField: "",
  subCategory: "",
  description: "",
  summary: "",
  servingContent: "",
  tags: [],
  images: [],
  datasetFile: null,
  licenseFile: null,
  dataFormat: "File",
  version: "v1.0",
  fileAttachment: null,
  fileDictionary: null,
  dbDemoMode: "link",
  dbDemoLink: "",
  dbDemoFile: null,
  dbDictionary: null,
  apiType: "",
  apiBaseUrl: "",
  apiAuth: "",
  apiResponseFormat: "",
  apiResponseSchema: "",
  apiDoc: null,
  totalSessions: "",
  concurrentSessions: "",
  trialDays: "",
  queryLimit: "",
  queryRateNumber: "",
  queryRateUnit: "query/s",
  dbConstraints: "",
  dbExpiryPolicy: "",
  requestLimit: "",
  rateNumber: "",
  rateUnit: "req/s",
  apiConstraints: "",
  apiExpiryPolicy: "",
  termsOfUse: "",
  dataSharingPolicy: "",
  usagePurpose: "",
  exploitRestrictions: "",
  securityChecklist: [],
});

const rejectedMockState = (code: string): FormState => ({
  ...initialState(code),
  name: "Sandbox Bảo hiểm",
  nameEn: "Insurance Sandbox",
  mainField: "Tài chính - Ngân hàng",
  subCategory: "Bảo hiểm",
  description: "Bộ dữ liệu bảo hiểm xã hội theo địa phương phục vụ phân tích chính sách an sinh.",
  summary: "Sandbox khai thác dữ liệu bảo hiểm xã hội phục vụ nghiên cứu chính sách an sinh.",
  servingContent: "Phân tích bao phủ bảo hiểm theo địa phương, độ tuổi và loại hình lao động.",
  tags: ["bảo hiểm", "an sinh", "xã hội"],
  datasetFile: { name: "dang-ky-nguon-dataset-baohiem.pdf", size: 524288 },
  licenseFile: { name: "giay-phep-dang-ky-baohiem.pdf", size: 312456 },
  fileAttachment: { name: "du-lieu-baohiem-2024.csv", size: 8421376 },
  totalSessions: "50",
  concurrentSessions: "3",
  trialDays: "30",
  dbExpiryPolicy: "Khóa truy cập & lưu trữ kết quả 7 ngày",
  termsOfUse: "Tuân thủ Luật An toàn thông tin và Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.",
  dataSharingPolicy: "Dữ liệu chỉ phục vụ thử nghiệm nội bộ, không chia sẻ với bên thứ ba.",
  usagePurpose: "Phân tích chỉ số bao phủ bảo hiểm xã hội theo địa phương.",
  exploitRestrictions: "Không sử dụng cho mục đích thương mại trong giai đoạn sandbox.",
  securityChecklist: [
    "File đã được scan virus/malware",
    "Đã loại bỏ dữ liệu định danh cá nhân (PII)",
  ],
});

const exploitMethodFor = (fmt: DataFormat) =>
  fmt === "File" ? "Preview" : fmt === "Database" ? "Query" : "Call request";

const Hint = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs text-muted-foreground mt-1">{children}</p>
);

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
  const [tagInput, setTagInput] = useState("");

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const checklistItems = checklistByFormat[form.dataFormat];

  const handleFile = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    set(key, { name: f.name, size: f.size } as FormState[typeof key]);
  };

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const remain = 10 - form.images.length;
    const added = files.slice(0, remain).map((f) => ({ name: f.name, size: f.size }));
    set("images", [...form.images, ...added]);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (form.tags.includes(t)) {
      setTagInput("");
      return;
    }
    set("tags", [...form.tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => set("tags", form.tags.filter((x) => x !== t));
  const removeImage = (idx: number) => set("images", form.images.filter((_, i) => i !== idx));

  // Validation
  const validateStep = (s: number): Record<string, string> => {
    const er: Record<string, string> = {};
    if (s >= 1) {
      if (!form.name.trim()) er.name = "Không được bỏ trường bắt buộc";
      if (!form.summary.trim()) er.summary = "Không được bỏ trường bắt buộc";
      if (!form.datasetFile) er.datasetFile = "Vui lòng upload file Đăng ký nguồn Dataset";
      if (!form.licenseFile) er.licenseFile = "Vui lòng upload Giấy phép đăng ký";
    }
    if (s >= 2) {
      if (form.dataFormat === "File") {
        if (!form.fileAttachment) er.fileAttachment = "Vui lòng tải lên dữ liệu đính kèm";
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
        if (!form.apiAuth) er.apiAuth = "Không được bỏ trường bắt buộc";
        if (!form.apiResponseFormat) er.apiResponseFormat = "Không được bỏ trường bắt buộc";
        if (!form.apiResponseSchema.trim()) er.apiResponseSchema = "Không được bỏ trường bắt buộc";
      }
    }
    if (s >= 3) {
      const isNum = (v: string) => v.trim() !== "" && !isNaN(Number(v));
      if (!isNum(form.totalSessions)) er.totalSessions = "Không được bỏ trường bắt buộc";
      if (!isNum(form.concurrentSessions)) er.concurrentSessions = "Không được bỏ trường bắt buộc";
      if (form.dataFormat === "File" && !isNum(form.trialDays))
        er.trialDays = "Không được bỏ trường bắt buộc";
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
      const order: Array<[number, string[]]> = [
        [1, ["name", "summary", "datasetFile", "licenseFile"]],
        [2, ["fileAttachment", "dbDemoLink", "dbDemoFile", "apiType", "apiBaseUrl", "apiAuth", "apiResponseFormat", "apiResponseSchema"]],
        [3, ["totalSessions", "concurrentSessions", "trialDays"]],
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
    hint,
  }: {
    label: string;
    required?: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    accept?: string;
    value: FileLike | null;
    error?: string;
    hint?: string;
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
      {hint && <Hint>{hint}</Hint>}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );

  const subOptions = form.mainField ? subCategoriesMap[form.mainField] ?? [] : [];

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
                  <Hint>Mã do hệ thống tự sinh.</Hint>
                </div>
                <div>
                  <Label className="text-sm">Tên sandbox *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="VD: Phân tích rủi ro tín dụng SME"
                    className={errors.name ? "border-destructive" : ""}
                  />
                  <Hint>Tên tiếng Việt hiển thị trên catalog sàn.</Hint>
                  {errMsg("name")}
                </div>
                <div>
                  <Label className="text-sm">Tên tiếng Anh</Label>
                  <Input
                    value={form.nameEn}
                    onChange={(e) => set("nameEn", e.target.value)}
                    placeholder="VD: SME Credit Risk Analytics"
                  />
                  <Hint>Tên tiếng Anh dùng cho khách hàng quốc tế (tuỳ chọn).</Hint>
                </div>
                <div>
                  <Label className="text-sm">Phiên bản</Label>
                  <Input
                    value={form.version}
                    onChange={(e) => set("version", e.target.value)}
                    placeholder="VD: v1.0"
                  />
                  <Hint>Theo định dạng vX.Y; mặc định v1.0.</Hint>
                </div>
                <div>
                  <Label className="text-sm">Lĩnh vực chính</Label>
                  <Select value={form.mainField} onValueChange={(v) => { set("mainField", v); set("subCategory", ""); }}>
                    <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                    <SelectContent>
                      {mainFields.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Hint>Lĩnh vực chính giúp phân loại sandbox trên catalog.</Hint>
                </div>
                <div>
                  <Label className="text-sm">Danh mục con</Label>
                  <Select value={form.subCategory} onValueChange={(v) => set("subCategory", v)} disabled={!form.mainField}>
                    <SelectTrigger><SelectValue placeholder={form.mainField ? "Chọn danh mục con" : "Chọn lĩnh vực trước"} /></SelectTrigger>
                    <SelectContent>
                      {subOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Hint>Danh mục con xuất hiện sau khi chọn lĩnh vực chính.</Hint>
                </div>
              </div>

              <div>
                <Label className="text-sm">Mô tả (hiển thị trên card catalog)</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Mô tả ngắn 1-2 câu hiển thị trên card sandbox ở catalog"
                  rows={2}
                />
                <Hint>Khuyến nghị 150-200 ký tự để hiển thị đẹp trên card.</Hint>
              </div>

              <div>
                <Label className="text-sm">Tổng quan *</Label>
                <Textarea
                  value={form.summary}
                  onChange={(e) => set("summary", e.target.value)}
                  placeholder="Tổng quan về sandbox, giá trị mang lại cho người khai thác"
                  rows={3}
                  className={errors.summary ? "border-destructive" : ""}
                />
                <Hint>Mô tả tổng quan dài, hiển thị trên trang chi tiết sandbox.</Hint>
                {errMsg("summary")}
              </div>

              <div>
                <Label className="text-sm">Nội dung sandbox phục vụ</Label>
                <Textarea
                  value={form.servingContent}
                  onChange={(e) => set("servingContent", e.target.value)}
                  placeholder="Các bài toán/nhóm phân tích sandbox này phục vụ"
                  rows={3}
                />
                <Hint>Liệt kê các bài toán, nhóm phân tích, hoặc use-case cụ thể.</Hint>
              </div>

              <div>
                <Label className="text-sm">Tag &amp; từ khoá</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Nhập tag rồi Enter để thêm"
                  />
                  <Button type="button" variant="outline" onClick={addTag}>Thêm</Button>
                </div>
                {form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="gap-1">
                        {t}
                        <button type="button" onClick={() => removeTag(t)} className="hover:text-destructive">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <Hint>Nhấn Enter hoặc dấu phẩy để thêm nhiều tag/từ khoá.</Hint>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm">Đăng ký nguồn Dataset *</Label>
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 text-sm text-info hover:underline"
                    onClick={(e) => { e.preventDefault(); toast.info("Đang tải biểu mẫu đăng ký nguồn Dataset"); }}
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
                    hint="DOCX, PDF, XLSX · Tối đa 10MB."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Đăng ký sử dụng sandbox *</Label>
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 text-sm text-info hover:underline"
                    onClick={(e) => { e.preventDefault(); toast.info("Đang tải biểu mẫu giấy phép đăng ký"); }}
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
                    hint="DOCX, PDF, XLSX · Tối đa 10MB."
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm">Ảnh minh hoạ sandbox</Label>
                <div className="mt-1 border-2 border-dashed rounded-lg p-3">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted hover:bg-muted/80 cursor-pointer text-sm">
                    <ImagePlus className="w-4 h-4" /> Tải ảnh
                    <input
                      type="file"
                      className="hidden"
                      accept="image/png,image/jpeg"
                      multiple
                      onChange={handleImages}
                      disabled={form.images.length >= 10}
                    />
                  </label>
                  {form.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.images.map((img, idx) => (
                        <div key={idx} className="flex items-center gap-2 px-2 py-1 bg-muted rounded text-sm">
                          <span className="truncate max-w-[160px]">{img.name}</span>
                          <button type="button" onClick={() => removeImage(idx)} className="hover:text-destructive">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Hint>
                  PNG/JPG · Khuyến nghị 800×600px · Tối đa 2MB/ảnh · Còn lại {10 - form.images.length}x ảnh
                </Hint>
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
                  <Hint>Định dạng quyết định hình thức khai thác và các trường cấu hình bên dưới.</Hint>
                </div>
                <div>
                  <Label className="text-sm">Hình thức khai thác</Label>
                  <Input value={exploitMethodFor(form.dataFormat)} disabled />
                  <Hint>Tự động theo định dạng dữ liệu đã chọn.</Hint>
                </div>
              </div>

              <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                <p className="font-semibold text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Thông tin định dạng
                </p>

                {form.dataFormat === "File" && (
                  <>
                    <FileField
                      label="Dữ liệu đính kèm"
                      required
                      onChange={handleFile("fileAttachment")}
                      accept=".docx,.xlsx,.csv,.pdf,.txt"
                      value={form.fileAttachment}
                      error={errors.fileAttachment}
                      hint="DOCX, XLSX, CSV, PDF, Plain text"
                    />
                    <FileField
                      label="Tài liệu mô tả các trường (Data Dictionary)"
                      onChange={handleFile("fileDictionary")}
                      accept=".docx,.pdf"
                      value={form.fileDictionary}
                      hint="DOCX, PDF."
                    />
                  </>
                )}

                {form.dataFormat === "Database" && (
                  <>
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
                          <Hint>Connection string read-only đến database demo.</Hint>
                          {errMsg("dbDemoLink")}
                        </div>
                      ) : (
                        <FileField
                          label="File cơ sở dữ liệu"
                          onChange={handleFile("dbDemoFile")}
                          accept=".sql,.db,.sqlite,.dump,.zip"
                          value={form.dbDemoFile}
                          error={errors.dbDemoFile}
                          hint="SQL, DB, SQLite, DUMP, ZIP."
                        />
                      )}
                    </div>
                    <FileField
                      label="Tài liệu mô tả các trường (Data Dictionary)"
                      onChange={handleFile("dbDictionary")}
                      accept=".docx,.pdf"
                      value={form.dbDictionary}
                      hint="DOCX, PDF."
                    />
                  </>
                )}

                {form.dataFormat === "API" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm">Kiểu API *</Label>
                        <Select value={form.apiType} onValueChange={(v) => set("apiType", v)}>
                          <SelectTrigger className={errors.apiType ? "border-destructive" : ""}>
                            <SelectValue placeholder="Chọn kiểu API" />
                          </SelectTrigger>
                          <SelectContent>
                            {apiTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Hint>REST/GraphQL/gRPC/SOAP — chọn theo kiến trúc thực tế.</Hint>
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
                        <Hint>URL gốc của API, bắt buộc dùng https.</Hint>
                        {errMsg("apiBaseUrl")}
                      </div>
                      <div>
                        <Label className="text-sm">Cơ chế xác thực *</Label>
                        <Select value={form.apiAuth} onValueChange={(v) => set("apiAuth", v)}>
                          <SelectTrigger className={errors.apiAuth ? "border-destructive" : ""}>
                            <SelectValue placeholder="Chọn cơ chế xác thực" />
                          </SelectTrigger>
                          <SelectContent>
                            {authMechanisms.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Hint>API keys, OAuth2, JWT, Basic Auth, mTLS hoặc IP whitelist.</Hint>
                        {errMsg("apiAuth")}
                      </div>
                      <div>
                        <Label className="text-sm">Định dạng response *</Label>
                        <Select value={form.apiResponseFormat} onValueChange={(v) => set("apiResponseFormat", v)}>
                          <SelectTrigger className={errors.apiResponseFormat ? "border-destructive" : ""}>
                            <SelectValue placeholder="Chọn định dạng" />
                          </SelectTrigger>
                          <SelectContent>
                            {responseFormats.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Hint>JSON, XML, CSV, Protobuf hoặc MessagePack.</Hint>
                        {errMsg("apiResponseFormat")}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm">Schema response mẫu *</Label>
                      <Textarea
                        value={form.apiResponseSchema}
                        onChange={(e) => set("apiResponseSchema", e.target.value)}
                        placeholder='{"id": "string", "name": "string", "value": "number"}'
                        rows={5}
                        className={cn("font-mono text-sm", errors.apiResponseSchema ? "border-destructive" : "")}
                      />
                      <Hint>Dán schema mẫu (JSON/XML) thể hiện cấu trúc dữ liệu trả về.</Hint>
                      {errMsg("apiResponseSchema")}
                    </div>
                    <FileField
                      label="Tài liệu API sandbox"
                      onChange={handleFile("apiDoc")}
                      accept=".json,.yaml,.yml,.pdf"
                      value={form.apiDoc}
                      hint="OpenAPI/Swagger, Postman collection, PDF."
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-bold">Chính sách khai thác</h2>

              {/* Common */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <Hint>Tổng số phiên khai thác được cấp cho toàn bộ sandbox.</Hint>
                  {errMsg("totalSessions")}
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
                  <Hint>Số phiên tối đa chạy song song tại cùng thời điểm.</Hint>
                  {errMsg("concurrentSessions")}
                </div>
              </div>

              <div className="border-t pt-4 space-y-4">
                <p className="font-semibold text-sm">
                  Chính sách riêng theo định dạng: {form.dataFormat}
                </p>

                {form.dataFormat === "File" && (
                  <div>
                    <Label className="text-sm">Giới hạn số ngày xem thử *</Label>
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
                    <Hint>Số ngày người khai thác được preview/tải file.</Hint>
                    {errMsg("trialDays")}
                  </div>
                )}

                {form.dataFormat === "Database" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm">Giới hạn tổng số query</Label>
                      <Input
                        type="number"
                        value={form.queryLimit}
                        onChange={(e) => set("queryLimit", e.target.value)}
                        placeholder="VD: 1000"
                      />
                      <Hint>Tổng số query được phép thực thi trên sandbox.</Hint>
                    </div>
                    <div>
                      <Label className="text-sm">Giới hạn tốc độ query</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={form.queryRateNumber}
                          onChange={(e) => set("queryRateNumber", e.target.value)}
                          placeholder="10"
                        />
                        <Select value={form.queryRateUnit} onValueChange={(v) => set("queryRateUnit", v)}>
                          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {queryRateUnits.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <Hint>Số query tối đa theo đơn vị thời gian.</Hint>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-sm">Các ràng buộc an toàn</Label>
                      <Textarea
                        value={form.dbConstraints}
                        onChange={(e) => set("dbConstraints", e.target.value)}
                        placeholder="VD: Chặn SELECT *, ép LIMIT 1000, không cho DDL/DML phá huỷ..."
                        rows={3}
                      />
                      <Hint>Liệt kê các ràng buộc bắt buộc khi query trên database sandbox.</Hint>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-sm">Chính sách hết hạn</Label>
                      <Select value={form.dbExpiryPolicy} onValueChange={(v) => set("dbExpiryPolicy", v)}>
                        <SelectTrigger><SelectValue placeholder="Chọn chính sách" /></SelectTrigger>
                        <SelectContent>
                          {expiryPolicies.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Hint>Hành vi mặc định khi sandbox hết hạn sử dụng.</Hint>
                    </div>
                  </div>
                )}

                {form.dataFormat === "API" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm">Giới hạn số request</Label>
                      <Input
                        type="number"
                        value={form.requestLimit}
                        onChange={(e) => set("requestLimit", e.target.value)}
                        placeholder="VD: 10000"
                      />
                      <Hint>Tổng số request được phép gọi vào sandbox.</Hint>
                    </div>
                    <div>
                      <Label className="text-sm">Giới hạn tốc độ request</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={form.rateNumber}
                          onChange={(e) => set("rateNumber", e.target.value)}
                          placeholder="100"
                        />
                        <Select value={form.rateUnit} onValueChange={(v) => set("rateUnit", v)}>
                          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {rateUnits.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <Hint>Tốc độ tối đa theo req/s, req/phút hoặc req/giờ.</Hint>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-sm">Các ràng buộc an toàn</Label>
                      <Textarea
                        value={form.apiConstraints}
                        onChange={(e) => set("apiConstraints", e.target.value)}
                        placeholder="VD: Bắt buộc TLS, ràng buộc IP, throttle theo API key..."
                        rows={3}
                      />
                      <Hint>Các ràng buộc kỹ thuật/bảo mật áp dụng cho request.</Hint>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-sm">Chính sách hết hạn</Label>
                      <Select value={form.apiExpiryPolicy} onValueChange={(v) => set("apiExpiryPolicy", v)}>
                        <SelectTrigger><SelectValue placeholder="Chọn chính sách" /></SelectTrigger>
                        <SelectContent>
                          {expiryPolicies.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Hint>Hành vi mặc định khi sandbox hết hạn sử dụng.</Hint>
                    </div>
                  </div>
                )}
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
                <Hint>Trích dẫn các văn bản pháp lý liên quan nếu có.</Hint>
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
                <Hint>Quy định rõ ai được nhận, mục đích, thời hạn lưu trữ.</Hint>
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
                <Hint>VD: Nghiên cứu, đào tạo mô hình, phân tích chính sách...</Hint>
              </div>
              <div>
                <Label className="text-sm">Hạn chế khai thác</Label>
                <Textarea
                  value={form.exploitRestrictions}
                  onChange={(e) => set("exploitRestrictions", e.target.value)}
                  rows={2}
                  placeholder="Các hành vi/đối tượng bị hạn chế"
                />
                <Hint>Ví dụ: không thương mại hoá, không chia sẻ ra ngoài tổ chức.</Hint>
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
                <Hint>Tick toàn bộ mục để đạt điều kiện gửi kiểm duyệt.</Hint>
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
            <Button className="bg-muted text-foreground hover:bg-muted/80" onClick={handleSaveDraft}>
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
      onClick={(e) => { e.preventDefault(); toast.info(`Xem tệp: ${f.name}`); }}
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
          <Row k="Tên tiếng Anh" v={form.nameEn} />
          <Row k="Phiên bản" v={form.version} />
          <Row k="Lĩnh vực chính" v={form.mainField} />
          <Row k="Danh mục con" v={form.subCategory} />
          <Row k="Mô tả (card catalog)" v={form.description} />
          <Row k="Tổng quan" v={form.summary} />
          <Row k="Nội dung sandbox phục vụ" v={form.servingContent} />
          <Row
            k="Tag & từ khoá"
            v={form.tags.length ? (
              <div className="flex flex-wrap gap-1">
                {form.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
              </div>
            ) : ""}
          />
          <Row
            k="Ảnh minh hoạ"
            v={form.images.length ? (
              <ul className="list-disc pl-5 space-y-0.5">
                {form.images.map((img, i) => <li key={i}>{img.name}</li>)}
              </ul>
            ) : ""}
          />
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
          {form.dataFormat === "File" && (
            <>
              <Row k="Dữ liệu đính kèm" v={<FileLink f={form.fileAttachment} />} />
              <Row k="Data Dictionary" v={<FileLink f={form.fileDictionary} />} />
            </>
          )}
          {form.dataFormat === "Database" && (
            <>
              <Row
                k="Database demo"
                v={form.dbDemoMode === "link"
                  ? <span className="break-all">{form.dbDemoLink}</span>
                  : <FileLink f={form.dbDemoFile} />}
              />
              <Row k="Data Dictionary" v={<FileLink f={form.dbDictionary} />} />
            </>
          )}
          {form.dataFormat === "API" && (
            <>
              <Row k="Kiểu API" v={form.apiType} />
              <Row k="Base URL" v={form.apiBaseUrl} />
              <Row k="Cơ chế xác thực" v={form.apiAuth} />
              <Row k="Định dạng response" v={form.apiResponseFormat} />
              <Row
                k="Schema response mẫu"
                v={form.apiResponseSchema ? (
                  <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap">{form.apiResponseSchema}</pre>
                ) : ""}
              />
              <Row k="Tài liệu API sandbox" v={<FileLink f={form.apiDoc} />} />
            </>
          )}
        </tbody>
      </table>
    </div>
    <div>
      <h3 className="font-semibold mb-2">3. Chính sách khai thác</h3>
      <table className="w-full border rounded-lg overflow-hidden">
        <tbody>
          <Row k="Tổng số phiên" v={form.totalSessions ? `${form.totalSessions} phiên` : ""} />
          <Row k="Số phiên đồng thời" v={form.concurrentSessions ? `${form.concurrentSessions} phiên` : ""} />
          {form.dataFormat === "File" && (
            <Row k="Giới hạn số ngày xem thử" v={form.trialDays ? `${form.trialDays} ngày` : ""} />
          )}
          {form.dataFormat === "Database" && (
            <>
              <Row k="Giới hạn tổng số query" v={form.queryLimit} />
              <Row k="Giới hạn tốc độ query" v={form.queryRateNumber ? `${form.queryRateNumber} ${form.queryRateUnit}` : ""} />
              <Row k="Các ràng buộc an toàn" v={form.dbConstraints} />
              <Row k="Chính sách hết hạn" v={form.dbExpiryPolicy} />
            </>
          )}
          {form.dataFormat === "API" && (
            <>
              <Row k="Giới hạn số request" v={form.requestLimit} />
              <Row k="Giới hạn tốc độ request" v={form.rateNumber ? `${form.rateNumber} ${form.rateUnit}` : ""} />
              <Row k="Các ràng buộc an toàn" v={form.apiConstraints} />
              <Row k="Chính sách hết hạn" v={form.apiExpiryPolicy} />
            </>
          )}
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
            v={form.securityChecklist.length ? (
              <ul className="list-disc pl-5 space-y-0.5">
                {checklistItems
                  .filter((i) => form.securityChecklist.includes(i))
                  .map((i) => <li key={i}>{i}</li>)}
              </ul>
            ) : ""}
          />
        </tbody>
      </table>
    </div>
  </div>
);

export default SellerSandboxNew;
