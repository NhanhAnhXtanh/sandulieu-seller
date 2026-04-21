import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft, ArrowRight, Upload, Plus, Info, FileText,
  Send, X, CheckCircle, Save,
  Search as SearchIcon, ShieldCheck, AlertTriangle
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const steps = [
  { num: 1, label: "Thông tin chung" },
  { num: 2, label: "Cấu trúc dữ liệu" },
  { num: 3, label: "Giá bán" },
  { num: 4, label: "Thông tin thanh toán" },
  { num: 5, label: "Chính sách hoàn tiền" },
  { num: 6, label: "Kho lưu trữ" },
  { num: 7, label: "Xuất bản" },
];

const SellerAnalysisProductNew = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1
  const [tags, setTags] = useState(["ML", "Dự báo", "SME"]);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [newTags, setNewTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");
  const [productName, setProductName] = useState(isEdit ? "Dự báo doanh thu SME bằng Machine Learning" : "");
  const [productNameEn, setProductNameEn] = useState(isEdit ? "SME Revenue Forecasting with ML" : "");
  const [fieldMain, setFieldMain] = useState(isEdit ? "tc-nh" : "");
  const [shortDesc, setShortDesc] = useState(isEdit ? "Dự báo doanh thu 12 tháng cho SME · Mô hình ML · 5-10 phút/lần phân tích" : "");
  const [description, setDescription] = useState("## Tổng quan\n\n## Phương pháp luận\n\n## Use cases\n\n## Lưu ý sử dụng\n");

  // Step 2 — Analysis structure
  const [analysisType, setAnalysisType] = useState("Dự báo (Predictive)");
  const [methodology, setMethodology] = useState("Machine Learning");
  const [processingTime, setProcessingTime] = useState("5-10 phút");
  const [inputDataset, setInputDataset] = useState("");
  const [outputFormat, setOutputFormat] = useState<string[]>(["PDF Report", "JSON"]);
  const [accuracy, setAccuracy] = useState("");
  const [inputSchema, setInputSchema] = useState("");
  const [outputSchema, setOutputSchema] = useState("");
  const [sampleFile, setSampleFile] = useState("");
  const [dictFile, setDictFile] = useState("");

  // Step 3 — Pricing per run
  const [pricePerRun, setPricePerRun] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [hasFreeQuota, setHasFreeQuota] = useState(true);
  const [freeQuota, setFreeQuota] = useState("3");
  const [billingModel, setBillingModel] = useState("postpaid");

  // Step 4 — Payment
  const savedBankAccounts = [
    { id: "1", bank: "Vietcombank", accountNumber: "•••• 3847", accountName: "CTCP Dữ liệu Tài chính Việt", branch: "CN Hồ Chí Minh", isDefault: true },
    { id: "2", bank: "Techcombank", accountNumber: "•••• 9821", accountName: "CTCP Dữ liệu Tài chính Việt", branch: "CN Hà Nội", isDefault: false },
  ];
  const defaultBank = savedBankAccounts.find(b => b.isDefault) ?? savedBankAccounts[0];
  const [paymentMethods, setPaymentMethods] = useState<string[]>(["Chuyển khoản"]);
  const [paymentBankId, setPaymentBankId] = useState<string>(defaultBank.id);
  const selectedBank = savedBankAccounts.find(b => b.id === paymentBankId) ?? defaultBank;
  const [paymentNote, setPaymentNote] = useState("");
  const [vatIncluded, setVatIncluded] = useState(true);

  // Step 5 — Refund
  const [refundEnabled, setRefundEnabled] = useState(true);
  const [refundWindow, setRefundWindow] = useState("7");
  const [refundRate, setRefundRate] = useState("100");
  const [refundConditions, setRefundConditions] = useState("Hoàn tiền 100% nếu kết quả phân tích không đáp ứng SLA về độ chính xác đã cam kết hoặc lỗi từ phía nhà cung cấp.");

  // Step 6 — Storage
  const [needsStorage, setNeedsStorage] = useState(true);
  const [storageProvider, setStorageProvider] = useState("sandulieu");
  const [storageRegion, setStorageRegion] = useState("hn");
  const [storageQuota, setStorageQuota] = useState("20");
  const [storageRetention, setStorageRetention] = useState("12");

  // Confirms
  const [confirmDraft, setConfirmDraft] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Duplicate & Condition check
  const [dupOpen, setDupOpen] = useState(false);
  const [dupChecking, setDupChecking] = useState(false);
  const [dupResults, setDupResults] = useState<{ name: string; owner: string; similarity: number }[]>([]);
  const [condOpen, setCondOpen] = useState(false);

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));
  const toggleArr = (arr: string[], item: string, setter: (v: string[]) => void) =>
    setter(arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item]);

  const handleAddTagInput = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !newTags.includes(trimmed) && !tags.includes(trimmed)) {
      setNewTags([...newTags, trimmed]);
      setNewTagInput("");
    }
  };
  const handleSaveTags = () => {
    setTags([...tags, ...newTags]);
    setNewTags([]); setNewTagInput(""); setTagDialogOpen(false);
  };
  const handleCancelTags = () => { setNewTags([]); setNewTagInput(""); setTagDialogOpen(false); };

  const checklistItems = [
    { label: "Tên & mô tả", done: !!(productName && shortDesc) },
    { label: "Lĩnh vực & tags", done: !!(fieldMain && tags.length > 0) },
    { label: "Phương pháp luận & input/output", done: !!(methodology && inputDataset) },
    { label: "Sample data upload", done: !!sampleFile },
    { label: "Định giá hợp lý", done: !!(pricePerRun && priceUnit) },
    { label: "Tuân thủ NĐ 13/2023", done: false },
    { label: "Xuất bản", done: false },
  ];

  const handleSaveDraft = () => {
    toast.success(isEdit ? "Đã cập nhật bản nháp dịch vụ phân tích" : "Đã lưu dịch vụ phân tích dữ liệu ở trạng thái Nháp");
    setConfirmDraft(false);
    navigate("/seller/products");
  };
  const handleSubmitReview = () => {
    toast.success(isEdit ? "Đã cập nhật và gửi thẩm định" : "Đã gửi dịch vụ phân tích dữ liệu đi thẩm định");
    setConfirmSubmit(false);
    navigate("/seller/products");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isEdit ? "Chỉnh sửa dịch vụ phân tích dữ liệu" : "Đăng dịch vụ phân tích dữ liệu mới"}
          </h1>
          <p className="text-base text-muted-foreground mt-2">
            Quy trình 7 bước · Sau khi hoàn tất sẽ gửi tới Hội đồng thẩm định (3-5 ngày làm việc)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={() => {
            setDupChecking(true); setDupOpen(true); setDupResults([]);
            setTimeout(() => {
              setDupChecking(false);
              setDupResults([
                { name: "Dự báo doanh thu doanh nghiệp nhỏ bằng AI", owner: "Viettel AI", similarity: 78 },
                { name: "Forecast Revenue ML SME Vietnam", owner: "FPT.AI", similarity: 64 },
                { name: "Phân tích dự báo bán hàng SME", owner: "VNPT BigData", similarity: 47 },
              ]);
            }, 1200);
          }}>
            <SearchIcon className="w-4 h-4" /> Kiểm tra trùng đăng ký
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => setCondOpen(true)}>
            <ShieldCheck className="w-4 h-4" /> Kiểm tra điều kiện đăng ký
          </Button>
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex items-stretch gap-2 w-full overflow-x-auto">
        {steps.map((step) => (
          <button
            key={step.num}
            onClick={() => setCurrentStep(step.num)}
            className={cn(
              "flex-1 min-w-0 flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-colors text-left",
              currentStep === step.num
                ? "bg-primary text-primary-foreground border-primary"
                : currentStep > step.num
                ? "bg-success/10 border-success/30 text-success"
                : "bg-card border-border text-muted-foreground"
            )}
          >
            <span className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold",
              currentStep === step.num ? "bg-white/20" : currentStep > step.num ? "bg-success/20" : "bg-muted"
            )}>
              {currentStep > step.num ? <CheckCircle className="w-3.5 h-3.5" /> : step.num}
            </span>
            <span className="text-xs font-medium truncate">{step.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-6">

          {/* Step 1 */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 1: Thông tin chung</CardTitle>
                <p className="text-sm text-muted-foreground">Tên dịch vụ phân tích, mô tả, phân loại</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <Alert className="border-info/30 bg-info/5">
                  <Info className="w-4 h-4 text-info" />
                  <AlertDescription className="text-sm">
                    <strong className="text-info">Chuẩn DCAT-VN:</strong>{" "}
                    Mọi dịch vụ phân tích dữ liệu phải khai báo metadata, phương pháp luận và đầu ra rõ ràng.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <Label>Mã dịch vụ</Label>
                  <Input value={id ?? "AN-TC-009"} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Tên dịch vụ phân tích *</Label>
                  <Input placeholder="Dự báo doanh thu SME bằng Machine Learning" value={productName} onChange={(e) => setProductName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tên tiếng Anh</Label>
                  <Input placeholder="SME Revenue Forecasting with ML" value={productNameEn} onChange={(e) => setProductNameEn(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Lĩnh vực chính *</Label>
                    <Select value={fieldMain} onValueChange={setFieldMain}>
                      <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tc-nh">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="kinh-te">Kinh tế vĩ mô</SelectItem>
                        <SelectItem value="bds">Bất động sản</SelectItem>
                        <SelectItem value="y-te">Y tế</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Danh mục con</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="forecast">Dự báo doanh thu</SelectItem>
                        <SelectItem value="segmentation">Phân khúc khách hàng</SelectItem>
                        <SelectItem value="risk">Phân tích rủi ro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Mô tả ngắn (hiển thị trên card catalog) *</Label>
                  <Input placeholder="Dự báo doanh thu 12 tháng SME · Mô hình ML · 5-10 phút/lần" value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Mô tả chi tiết (markdown) *</Label>
                  <Textarea rows={8} value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tags & từ khóa</Label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1 pl-3 pr-1.5 py-1">
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:bg-muted-foreground/20 rounded-full p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                    <Button variant="outline" size="sm" className="gap-1 h-7" onClick={() => setTagDialogOpen(true)}>
                      <Plus className="w-3 h-3" /> Thêm tag
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Ảnh đại diện dịch vụ</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">PNG/JPG · Khuyến nghị 800×600px · Tối đa 2MB</p>
                    <Button variant="outline" className="mt-3">Chọn ảnh</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2 - Analysis Structure */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 2: Cấu trúc dữ liệu</CardTitle>
                <p className="text-sm text-muted-foreground">Phương pháp luận, input/output, dữ liệu mẫu</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Loại phân tích *</Label>
                    <Select value={analysisType} onValueChange={setAnalysisType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mô tả (Descriptive)">Mô tả (Descriptive)</SelectItem>
                        <SelectItem value="Chẩn đoán (Diagnostic)">Chẩn đoán (Diagnostic)</SelectItem>
                        <SelectItem value="Dự báo (Predictive)">Dự báo (Predictive)</SelectItem>
                        <SelectItem value="Đề xuất (Prescriptive)">Đề xuất (Prescriptive)</SelectItem>
                        <SelectItem value="Phân cụm (Clustering)">Phân cụm (Clustering)</SelectItem>
                        <SelectItem value="Hồi quy (Regression)">Hồi quy (Regression)</SelectItem>
                        <SelectItem value="NLP (Sentiment)">NLP (Sentiment)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Phương pháp luận *</Label>
                    <Select value={methodology} onValueChange={setMethodology}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                        <SelectItem value="Deep Learning">Deep Learning</SelectItem>
                        <SelectItem value="NLP">NLP</SelectItem>
                        <SelectItem value="Statistical">Statistical</SelectItem>
                        <SelectItem value="Time Series">Time Series</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Thời gian xử lý dự kiến *</Label>
                    <Input placeholder="vd: 5-10 phút" value={processingTime} onChange={(e) => setProcessingTime(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Độ chính xác cam kết (%)</Label>
                    <Input placeholder="vd: 92" value={accuracy} onChange={(e) => setAccuracy(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Bộ dữ liệu đầu vào yêu cầu *</Label>
                  <Textarea rows={3} placeholder="vd: Lịch sử doanh thu 24 tháng (CSV), thông tin ngành nghề, quy mô lao động..." value={inputDataset} onChange={(e) => setInputDataset(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Định dạng kết quả *</Label>
                  <div className="flex gap-4 flex-wrap">
                    {["PDF Report", "Excel", "JSON", "CSV", "Dashboard"].map(f => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox checked={outputFormat.includes(f)} onCheckedChange={() => toggleArr(outputFormat, f, setOutputFormat)} />
                        <span className="text-sm font-medium">{f}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Schema input (JSON Schema) *</Label>
                  <Textarea rows={5} placeholder='{"type":"object","properties":{"revenue_history":{"type":"array"}}}' value={inputSchema} onChange={(e) => setInputSchema(e.target.value)} className="font-mono text-sm" />
                </div>
                <div className="space-y-2">
                  <Label>Schema output (JSON Schema) *</Label>
                  <Textarea rows={5} placeholder='{"type":"object","properties":{"forecast":{"type":"array"},"confidence":{"type":"number"}}}' value={outputSchema} onChange={(e) => setOutputSchema(e.target.value)} className="font-mono text-sm" />
                </div>

                <div className="space-y-2">
                  <Label>Upload dữ liệu mẫu (input/output example) *</Label>
                  {sampleFile ? (
                    <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-muted/30">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{sampleFile}</p>
                          <p className="text-xs text-muted-foreground">Đã tải lên · 3.1 MB</p>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => { setSampleFile("analysis-sample-v2.zip"); toast.success("Đã thay thế file mẫu"); }}>
                          <Upload className="w-3.5 h-3.5" /> Thay thế
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => { setSampleFile(""); toast.success("Đã xóa file mẫu"); }}>
                          <X className="w-3.5 h-3.5" /> Xóa
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium">Tải lên ví dụ input/output</p>
                      <p className="text-xs text-muted-foreground mt-1">CSV, JSON, Excel, ZIP · Tối đa 50MB</p>
                      <Button variant="outline" className="mt-3 gap-2" onClick={() => { setSampleFile("analysis-sample.zip"); toast.success("Đã tải lên file mẫu"); }}>
                        <Plus className="w-4 h-4" /> Chọn file
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Tài liệu phương pháp luận (Whitepaper/Methodology PDF)</Label>
                  {dictFile ? (
                    <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-muted/30">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{dictFile}</p>
                          <p className="text-xs text-muted-foreground">Đã tải lên · 1.4 MB</p>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => { setDictFile("methodology-v2.pdf"); toast.success("Đã thay thế tài liệu"); }}>
                          <Upload className="w-3.5 h-3.5" /> Thay thế
                        </Button>
                        <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => { setDictFile(""); toast.success("Đã xóa tài liệu"); }}>
                          <X className="w-3.5 h-3.5" /> Xóa
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <FileText className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium">Tải lên tài liệu phương pháp luận</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, DOCX · Tối đa 20MB</p>
                      <Button variant="outline" className="mt-3 gap-2" onClick={() => { setDictFile("methodology.pdf"); toast.success("Đã tải lên tài liệu"); }}>
                        <Plus className="w-4 h-4" /> Chọn file
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3 - Pricing */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 3: Giá bán</CardTitle>
                <p className="text-sm text-muted-foreground">Định giá theo lượt phân tích</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Giá bán *</Label>
                    <Input placeholder="vd: 120.000" value={pricePerRun} onChange={(e) => setPricePerRun(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Đơn vị tính *</Label>
                    <Select value={priceUnit} onValueChange={setPriceUnit}>
                      <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vnd-run">VND/lần phân tích</SelectItem>
                        <SelectItem value="vnd-10-runs">VND/10 lần phân tích</SelectItem>
                        <SelectItem value="vnd-thang">VND/tháng (gói cố định)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Mô hình tính cước *</Label>
                  <Select value={billingModel} onValueChange={setBillingModel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="postpaid">Trả sau (theo số lần phân tích)</SelectItem>
                      <SelectItem value="prepaid">Trả trước (nạp số lần)</SelectItem>
                      <SelectItem value="subscription">Đăng ký gói (subscription)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={hasFreeQuota} onCheckedChange={(v) => setHasFreeQuota(!!v)} />
                    <span className="text-sm font-medium">Cho phép phân tích thử miễn phí (free tier)</span>
                  </label>
                </div>
                {hasFreeQuota && (
                  <div className="space-y-2">
                    <Label>Số lần phân tích miễn phí / tháng *</Label>
                    <Input type="number" placeholder="vd: 3" value={freeQuota} onChange={(e) => setFreeQuota(e.target.value)} />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 4 - Payment */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 4: Thông tin thanh toán</CardTitle>
                <p className="text-sm text-muted-foreground">Phương thức nhận tiền và thông tin xuất hóa đơn</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Phương thức thanh toán chấp nhận *</Label>
                  <div className="flex flex-wrap gap-4">
                    {["Chuyển khoản", "Ví điện tử", "Thẻ tín dụng", "Cấn trừ ví Sàn"].map(m => (
                      <label key={m} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox checked={paymentMethods.includes(m)} onCheckedChange={() => toggleArr(paymentMethods, m, setPaymentMethods)} />
                        <span className="text-sm font-medium">{m}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Ngân hàng nhận tiền *</Label>
                  <Select value={paymentBankId} onValueChange={setPaymentBankId}>
                    <SelectTrigger><SelectValue placeholder="Chọn ngân hàng" /></SelectTrigger>
                    <SelectContent>
                      {savedBankAccounts.map(b => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.bank} · {b.accountNumber}{b.isDefault ? " (Mặc định)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Danh sách lấy từ <Link to="/seller/settings" className="text-primary hover:underline">Cài đặt → Thanh toán & thuế</Link>. Mặc định chọn sẵn ngân hàng mặc định.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Số tài khoản</Label>
                    <Input value={selectedBank.accountNumber} disabled className="bg-muted" />
                  </div>
                  <div className="space-y-2">
                    <Label>Chủ tài khoản</Label>
                    <Input value={selectedBank.accountName} disabled className="bg-muted" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Chi nhánh</Label>
                  <Input value={selectedBank.branch} disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={vatIncluded} onCheckedChange={(v) => setVatIncluded(!!v)} />
                    <span className="text-sm font-medium">Giá đã bao gồm VAT 10%</span>
                  </label>
                </div>
                <div className="space-y-2">
                  <Label>Ghi chú thanh toán</Label>
                  <Textarea rows={3} placeholder="vd: Đối soát theo tháng vào ngày 5 tháng kế tiếp" value={paymentNote} onChange={(e) => setPaymentNote(e.target.value)} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5 - Refund */}
          {currentStep === 5 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 5: Chính sách hoàn tiền</CardTitle>
                <p className="text-sm text-muted-foreground">Điều kiện và mức hoàn tiền cho lượt phân tích lỗi/không đạt</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={refundEnabled} onCheckedChange={(v) => setRefundEnabled(!!v)} />
                    <span className="text-sm font-medium">Cho phép hoàn tiền</span>
                  </label>
                </div>
                {refundEnabled && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Thời hạn yêu cầu hoàn tiền (ngày) *</Label>
                        <Input type="number" placeholder="vd: 7" value={refundWindow} onChange={(e) => setRefundWindow(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mức hoàn tiền tối đa (%) *</Label>
                        <Input type="number" placeholder="vd: 100" value={refundRate} onChange={(e) => setRefundRate(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Điều kiện hoàn tiền *</Label>
                      <Textarea rows={5} value={refundConditions} onChange={(e) => setRefundConditions(e.target.value)} />
                    </div>
                    <Alert className="border-warning/30 bg-warning/5">
                      <AlertTriangle className="w-4 h-4 text-warning" />
                      <AlertDescription className="text-sm">
                        Chính sách hoàn tiền sẽ được hiển thị công khai trên trang chi tiết dịch vụ phân tích để bên mua tham khảo.
                      </AlertDescription>
                    </Alert>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 6 - Storage */}
          {currentStep === 6 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 6: Kho lưu trữ</CardTitle>
                <p className="text-sm text-muted-foreground">Cấu hình kho lưu trữ kết quả phân tích (nếu cần)</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={needsStorage} onCheckedChange={(v) => setNeedsStorage(!!v)} />
                    <span className="text-sm font-medium">Dịch vụ cần lưu trữ kết quả phân tích trên kho Sàn</span>
                  </label>
                  <p className="text-xs text-muted-foreground">Bỏ chọn nếu kết quả chỉ trả về trực tiếp cho khách hàng và không lưu lại.</p>
                </div>
                {needsStorage && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nhà cung cấp *</Label>
                        <Select value={storageProvider} onValueChange={setStorageProvider}>
                          <SelectTrigger><SelectValue placeholder="Chọn nhà cung cấp" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sandulieu">Kho Sàn Dữ liệu Quốc gia</SelectItem>
                            <SelectItem value="viettel">Viettel Cloud</SelectItem>
                            <SelectItem value="vng">VNG Cloud</SelectItem>
                            <SelectItem value="aws">AWS S3 (Vùng VN)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Khu vực lưu trữ *</Label>
                        <Select value={storageRegion} onValueChange={setStorageRegion}>
                          <SelectTrigger><SelectValue placeholder="Chọn khu vực" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hn">Hà Nội</SelectItem>
                            <SelectItem value="hcm">TP. Hồ Chí Minh</SelectItem>
                            <SelectItem value="dn">Đà Nẵng</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Dung lượng dự kiến (GB) *</Label>
                        <Input type="number" placeholder="vd: 20" value={storageQuota} onChange={(e) => setStorageQuota(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Thời gian lưu trữ (tháng) *</Label>
                        <Input type="number" placeholder="vd: 12" value={storageRetention} onChange={(e) => setStorageRetention(e.target.value)} />
                      </div>
                    </div>
                    <Alert className="border-info/30 bg-info/5">
                      <Info className="w-4 h-4 text-info" />
                      <AlertDescription className="text-sm">
                        Phí lưu trữ sẽ được trừ từ ví bên bán theo bảng giá hiện hành.
                      </AlertDescription>
                    </Alert>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 7 - Publish */}
          {currentStep === 7 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 7: Xác nhận & Xuất bản</CardTitle>
                <p className="text-sm text-muted-foreground">Kiểm tra lại thông tin trước khi gửi thẩm định</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <Alert className="border-success/30 bg-success/5">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <AlertDescription className="text-sm">
                    Dịch vụ phân tích dữ liệu đã sẵn sàng gửi thẩm định. Hội đồng sẽ đánh giá trong <strong>3-5 ngày làm việc</strong>.
                  </AlertDescription>
                </Alert>
                <div className="space-y-3">
                  {[
                    { label: "Tên dịch vụ", value: productName || "Dự báo doanh thu SME bằng Machine Learning" },
                    { label: "Mã dịch vụ", value: id ?? "AN-TC-009" },
                    { label: "Lĩnh vực", value: fieldMain ? { "tc-nh": "Tài chính - Ngân hàng", "kinh-te": "Kinh tế vĩ mô", "bds": "Bất động sản", "y-te": "Y tế", "marketing": "Marketing" }[fieldMain] || fieldMain : "—" },
                    { label: "Loại phân tích", value: analysisType },
                    { label: "Phương pháp luận", value: methodology },
                    { label: "Thời gian xử lý", value: processingTime || "—" },
                    { label: "Độ chính xác cam kết", value: accuracy ? `${accuracy}%` : "—" },
                    { label: "Định dạng kết quả", value: outputFormat.join(", ") || "—" },
                    { label: "Giá bán", value: (pricePerRun || "—") + " ₫" },
                    { label: "Mô hình tính cước", value: { postpaid: "Trả sau", prepaid: "Trả trước", subscription: "Subscription" }[billingModel] || billingModel },
                    { label: "Free tier", value: hasFreeQuota ? `${freeQuota} lần/tháng` : "Không có" },
                    { label: "Ngân hàng nhận tiền", value: `${selectedBank.bank} · ${selectedBank.accountNumber}` },
                    { label: "Phương thức thanh toán", value: paymentMethods.join(", ") || "—" },
                    { label: "Đã bao gồm VAT", value: vatIncluded ? "Có (10%)" : "Không" },
                    { label: "Chính sách hoàn tiền", value: refundEnabled ? `Hoàn ${refundRate}% trong ${refundWindow} ngày` : "Không hoàn tiền" },
                    { label: "Kho lưu trữ", value: needsStorage ? `${storageProvider || "—"} · ${storageQuota || "—"} GB · ${storageRetention || "—"} tháng` : "Không sử dụng kho Sàn" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-medium text-right max-w-[60%] truncate">{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-4">
                  <Button variant="outline" className="flex-1 gap-2" onClick={() => setConfirmDraft(true)}>
                    <Save className="w-4 h-4" /> Lưu bản nháp
                  </Button>
                  <Button className="flex-1 gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={() => setConfirmSubmit(true)}>
                    <Send className="w-4 h-4" /> Gửi thẩm định
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" className="gap-2" onClick={() => setCurrentStep(Math.max(1, currentStep - 1))} disabled={currentStep === 1}>
              <ArrowLeft className="w-4 h-4" /> Bước trước
            </Button>
            {currentStep < 7 && (
              <Button className="gap-2 bg-info hover:bg-info/90 text-info-foreground" onClick={() => setCurrentStep(Math.min(7, currentStep + 1))}>
                Tiếp theo: {steps[currentStep]?.label} <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-3">
              <p className="font-semibold">Tiến trình</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Hoàn thành</span>
                <span className="font-medium text-info">{currentStep}/7 bước</span>
              </div>
              <Progress value={(currentStep / 7) * 100} className="h-2" />
              <div className="space-y-2 mt-2">
                {steps.map((step) => (
                  <div key={step.num} className="flex items-center gap-2 text-sm">
                    <span className={cn(
                      "w-2.5 h-2.5 rounded-full shrink-0",
                      currentStep > step.num ? "bg-success" : currentStep === step.num ? "bg-gold" : "bg-muted"
                    )} />
                    <span className={currentStep >= step.num ? "text-foreground" : "text-muted-foreground"}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-3">
              <p className="font-semibold">Checklist DCAT-VN</p>
              <div className="space-y-2">
                {checklistItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-sm">
                    <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", item.done ? "bg-success" : "bg-muted")} />
                    <span className={item.done ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <p className="font-semibold">Mẹo cho dịch vụ phân tích</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Mô tả rõ phương pháp luận tăng độ tin cậy</li>
                <li>• Cung cấp báo cáo mẫu giúp khách dễ hình dung</li>
                <li>• Free tier giúp tăng conversion 35%</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tag Dialog */}
      <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Thêm tag mới</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input placeholder="Nhập tên tag *" value={newTagInput} onChange={(e) => setNewTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddTagInput(); } }} className="flex-1" />
              <Button variant="outline" size="sm" onClick={handleAddTagInput} disabled={!newTagInput.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {newTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {newTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pl-3 pr-1.5 py-1">
                    {tag}
                    <button onClick={() => setNewTags(newTags.filter(t => t !== tag))} className="hover:bg-muted-foreground/20 rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelTags}>Hủy</Button>
            <Button onClick={handleSaveTags} disabled={newTags.length === 0}>Lưu ({newTags.length} tag)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Draft */}
      <AlertDialog open={confirmDraft} onOpenChange={setConfirmDraft}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Lưu bản nháp?</AlertDialogTitle>
            <AlertDialogDescription>
              Dịch vụ sẽ được lưu ở trạng thái <strong>Nháp</strong>. Bạn có thể chỉnh sửa và gửi thẩm định sau.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleSaveDraft}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Submit */}
      <AlertDialog open={confirmSubmit} onOpenChange={setConfirmSubmit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gửi thẩm định?</AlertDialogTitle>
            <AlertDialogDescription>
              Dịch vụ phân tích dữ liệu sẽ được gửi đi thẩm định với trạng thái <strong>Chờ tiếp nhận</strong>. Hội đồng sẽ đánh giá trong 3-5 ngày làm việc.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitReview}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Duplicate check */}
      <Dialog open={dupOpen} onOpenChange={setDupOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader><DialogTitle>Kết quả kiểm tra trùng đăng ký</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {dupChecking && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                Đang đối soát với các dịch vụ phân tích dữ liệu đang mở bán...
              </div>
            )}
            {!dupChecking && dupResults.length === 0 && (
              <Alert className="border-success/30 bg-success/5">
                <CheckCircle className="w-4 h-4 text-success" />
                <AlertDescription className="text-sm">Chưa phát hiện dịch vụ trùng. Bạn có thể tiếp tục đăng ký.</AlertDescription>
              </Alert>
            )}
            {!dupChecking && dupResults.length > 0 && (
              <>
                <Alert className="border-warning/30 bg-warning/5">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <AlertDescription className="text-sm">
                    Phát hiện <strong>{dupResults.length}</strong> dịch vụ tương tự đang mở bán.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  {dupResults.map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="text-sm font-semibold">{r.name}</p>
                        <p className="text-xs text-muted-foreground">Bên bán: {r.owner}</p>
                      </div>
                      <Badge className={r.similarity >= 70 ? "bg-destructive text-destructive-foreground" : r.similarity >= 50 ? "bg-warning text-warning-foreground" : "bg-info text-info-foreground"}>
                        Tương đồng {r.similarity}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDupOpen(false)}>Đóng</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Condition check */}
      <Dialog open={condOpen} onOpenChange={setCondOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader><DialogTitle>Kiểm tra điều kiện đăng ký</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {[
              { label: "Đã có tên dịch vụ và mô tả ngắn", done: !!(productName && shortDesc) },
              { label: "Đã chọn lĩnh vực chính", done: !!fieldMain },
              { label: "Đã khai báo phương pháp luận và loại phân tích", done: !!(methodology && analysisType) },
              { label: "Đã khai báo input/output dataset & schema", done: !!(inputDataset && inputSchema && outputSchema) },
              { label: "Đã định nghĩa giá bán", done: !!(pricePerRun && priceUnit) },
              { label: "Đã chọn phương thức thanh toán", done: paymentMethods.length > 0 },
              { label: "Đã khai báo chính sách hoàn tiền", done: !refundEnabled || !!(refundWindow && refundRate) },
              { label: "Cấu hình kho lưu trữ (nếu có)", done: !needsStorage || !!(storageProvider && storageRegion && storageQuota) },
              { label: "Tuân thủ Nghị định 13/2023/NĐ-CP", done: true },
            ].map((c, i) => (
              <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                {c.done
                  ? <CheckCircle className="w-5 h-5 text-success shrink-0" />
                  : <AlertTriangle className="w-5 h-5 text-warning shrink-0" />}
                <span className={`text-sm ${c.done ? "text-foreground" : "text-muted-foreground"}`}>{c.label}</span>
                <Badge className={`ml-auto ${c.done ? "bg-success/15 text-success border-0" : "bg-warning/15 text-warning border-0"}`}>
                  {c.done ? "Đạt" : "Chưa đạt"}
                </Badge>
              </div>
            ))}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setCondOpen(false)}>Đóng</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerAnalysisProductNew;
