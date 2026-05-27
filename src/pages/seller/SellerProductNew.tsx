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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  Database, DollarSign, Send, X, CheckCircle, Save,
  AlertTriangle, Star, StarOff, Shield, HelpCircle
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const steps = [
  { num: 1, icon: Database, label: "Thông tin chung" },
  { num: 2, icon: FileText, label: "Cấu trúc dữ liệu" },
  { num: 3, icon: DollarSign, label: "Loại hình cung cấp dịch vụ" },
  { num: 4, icon: Shield, label: "Chính sách" },
  { num: 5, icon: Send, label: "Xuất bản" },
];

const SellerProductNew = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [tags, setTags] = useState(["Báo cáo tín dụng", "SME Analytics", "Credit Scoring", "Xếp hạng tín dụng", "Rủi ro"]);
  const [pricingMethod, setPricingMethod] = useState<"fixed" | "usage">("fixed");
  const [dataFormats, setDataFormats] = useState<string[]>([]);
  const [deliveryFormats, setDeliveryFormats] = useState<string[]>([]);

  // Tag dialog state
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [newTags, setNewTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");

  // Form data for checklist tracking
  const [productName, setProductName] = useState("");
  const [productNameEn, setProductNameEn] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [servicePackage, setServicePackage] = useState("");
  const [fieldMain, setFieldMain] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [overview, setOverview] = useState("");
  const [datasetContent, setDatasetContent] = useState("");
  const [dataOrigin, setDataOrigin] = useState("");

  // Attached docs
  type AttachedDoc = { id: string; name: string; title: string };
  const [attachedDocs, setAttachedDocs] = useState<AttachedDoc[]>([]);

  // Product images (max 10), one chosen as cover
  type ProductImage = { id: string; name: string; url?: string };
  const [productImages, setProductImages] = useState<ProductImage[]>([]);
  const [coverImageId, setCoverImageId] = useState<string>("");

  // Step 2 - exploitation method per data format
  const [fileExploit, setFileExploit] = useState<"download" | "sandbox" | "analysis" | "">("");
  const [dbExploit, setDbExploit] = useState<"query" | "sandbox" | "analysis" | "">("");
  const [apiExploit, setApiExploit] = useState<"apicall" | "sandbox" | "analysis" | "">("");
  const [analysisFileType, setAnalysisFileType] = useState<string>("");
  const [analysisDbFileType, setAnalysisDbFileType] = useState<string>("");
  const [analysisApiResponseFormat, setAnalysisApiResponseFormat] = useState<string>("");
  const serviceType: "free" | "paid" = servicePackage === "free" ? "free" : "paid";
  const [trialDuration, setTrialDuration] = useState("30");
  const [trialUnit, setTrialUnit] = useState<"day" | "week" | "month">("day");
  const [fileType, setFileType] = useState("");
  const [dbSource, setDbSource] = useState("");
  // API fields
  const [apiKind, setApiKind] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [apiAuth, setApiAuth] = useState("");
  const [apiRateLimit, setApiRateLimit] = useState("");
  const [apiResponseFormat, setApiResponseFormat] = useState("");
  const [apiResponseSchema, setApiResponseSchema] = useState("");
  const [apiDocFile, setApiDocFile] = useState("");

  const [totalRecords, setTotalRecords] = useState("");
  const [updateFrequency, setUpdateFrequency] = useState("");
  const [fixedPrice, setFixedPrice] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [usagePrice, setUsagePrice] = useState("");
  // Step 3 - Pricing
  const [exploitPolicy, setExploitPolicy] = useState<"current" | "current_updates">("current");
  const [priceModeFileDb, setPriceModeFileDb] = useState<"fixed" | "negotiate">("fixed");
  const [priceModeApi, setPriceModeApi] = useState<"usage" | "negotiate">("usage");
  const [vatStatus, setVatStatus] = useState<"included" | "excluded">("excluded");
  const [paymentTerm, setPaymentTerm] = useState<"postpaid" | "prepaid">("postpaid");

  // Confirm dialogs
  const [confirmDraft, setConfirmDraft] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Step 4: Payment - bank accounts loaded from Settings > Thanh toán & thuế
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

  // Step 4: Usage Policy
  const [usagePurpose, setUsagePurpose] = useState<"commercial" | "internal" | "research" | "contract">("commercial");
  const [aiPolicy, setAiPolicy] = useState<"no_ai" | "allow_ai">("no_ai");
  const [sharePolicy, setSharePolicy] = useState<"no_share" | "internal_share" | "partner_share" | "redistribute">("no_share");
  const [operatingLicenseText, setOperatingLicenseText] = useState("Dữ liệu được cấp phép theo Hợp đồng SLA Sàn Dữ liệu Quốc gia. Bên mua chỉ được sử dụng cho mục đích nội bộ và sản phẩm phái sinh đã đăng ký; không được phân phối lại dữ liệu thô cho bên thứ ba khi chưa có văn bản chấp thuận của đơn vị chủ quản.");
  const [operatingLicenseFile, setOperatingLicenseFile] = useState("giay-phep-su-dung.pdf");

  // Step 4: Refund (merged into Chính sách)
  const [refundEnabled, setRefundEnabled] = useState(true);
  const [refundWindow, setRefundWindow] = useState("7");
  const [refundRate, setRefundRate] = useState("100");
  const [refundConditions, setRefundConditions] = useState("Hoàn tiền 100% nếu dữ liệu bàn giao không đúng schema đã công bố hoặc bị lỗi quá 5%.");


  // Step 2 file uploads
  const [sampleFile, setSampleFile] = useState("");
  const [dictFile, setDictFile] = useState("");

  // Duplicate check
  const [dupOpen, setDupOpen] = useState(false);
  const [dupChecking, setDupChecking] = useState(false);
  const [dupResults, setDupResults] = useState<{ name: string; owner: string; similarity: number }[]>([]);

  // Condition check
  const [condOpen, setCondOpen] = useState(false);

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const toggleFormat = (fmt: string) => {
    setDataFormats(prev => prev.includes(fmt) ? prev.filter(f => f !== fmt) : [...prev, fmt]);
  };

  const toggleDeliveryFormat = (fmt: string) => {
    setDeliveryFormats(prev => prev.includes(fmt) ? prev.filter(f => f !== fmt) : [...prev, fmt]);
  };

  const showFileDbFields = dataFormats.includes("File") || dataFormats.includes("DB");
  const showApiFields = dataFormats.includes("API");

  const descriptionPlaceholder = `## Tổng quan\nMô tả tổng quan về bộ dữ liệu: nguồn gốc, phạm vi, đối tượng sử dụng...\n\n## Nội dung bộ dữ liệu\nMô tả chi tiết các trường dữ liệu, ý nghĩa, đơn vị, phương pháp thu thập...`;

  // Tag dialog handlers
  const handleAddTagInput = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !newTags.includes(trimmed) && !tags.includes(trimmed)) {
      setNewTags([...newTags, trimmed]);
      setNewTagInput("");
    }
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTagInput();
    }
  };

  const handleSaveTags = () => {
    setTags([...tags, ...newTags]);
    setNewTags([]);
    setNewTagInput("");
    setTagDialogOpen(false);
  };

  const handleCancelTags = () => {
    setNewTags([]);
    setNewTagInput("");
    setTagDialogOpen(false);
  };

  // Checklist logic
  const checklistItems = [
    { label: "Tên & mô tả", done: !!(productName && shortDesc) },
    { label: "Lĩnh vực & tags", done: !!(fieldMain && tags.length > 0) },
    { label: "Schema JSON Schema", done: showFileDbFields && dataFormats.length > 0 },
    { label: "Sample data upload", done: false },
    { label: "Định giá hợp lý", done: pricingMethod === "fixed" ? !!(fixedPrice && priceUnit) : !!usagePrice },
    { label: "Tuân thủ NĐ 13/2023", done: false },
    { label: "Xuất bản", done: false },
  ];

  const handleSaveDraft = () => {
    toast.success("Đã lưu sản phẩm ở trạng thái Nháp");
    setConfirmDraft(false);
    navigate("/seller/products");
  };

  const handleSubmitReview = () => {
    toast.success("Đã gửi sản phẩm đi thẩm định (Chờ thẩm định)");
    setConfirmSubmit(false);
    navigate("/seller/products");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Đăng sản phẩm dữ liệu mới</h1>
        </div>
      </div>

      {/* Step indicators - single row, no icons */}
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

      {/* Content */}
      <div className="space-y-6">
        <div className="space-y-6">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <Card>
              <CardContent className="space-y-5 pt-6">

                <div className="space-y-2">
                  <Label>Mã sản phẩm</Label>
                  <Input value="SP-TC-007" disabled className="bg-muted" />
                </div>

                <div className="space-y-2">
                  <Label>Tên sản phẩm *</Label>
                  <Input
                    placeholder="Báo cáo tín dụng SME theo ngành nghề Q1/2026"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Nên rõ ràng, có từ khóa, giúp bên mua tìm thấy dễ dàng</p>
                </div>

                <div className="space-y-2">
                  <Label>Tên tiếng Anh</Label>
                  <Input
                    placeholder="SME Credit Report by Industry Q1/2026"
                    value={productNameEn}
                    onChange={(e) => setProductNameEn(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Loại dịch vụ *</Label>
                    <Select value={serviceCategory} onValueChange={setServiceCategory}>
                      <SelectTrigger><SelectValue placeholder="Chọn loại dịch vụ" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dataset">Bộ dữ liệu</SelectItem>
                        <SelectItem value="api">Dịch vụ API</SelectItem>
                        <SelectItem value="analysis">Dịch vụ phân tích</SelectItem>
                        <SelectItem value="report">Báo cáo</SelectItem>
                        <SelectItem value="sandbox">Sandbox</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Gói dịch vụ *</Label>
                    <Select value={servicePackage} onValueChange={setServicePackage}>
                      <SelectTrigger><SelectValue placeholder="Chọn gói dịch vụ" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Miễn phí</SelectItem>
                        <SelectItem value="basic">Cơ bản</SelectItem>
                        <SelectItem value="advanced">Nâng cao</SelectItem>
                        <SelectItem value="enterprise">Doanh nghiệp</SelectItem>
                        <SelectItem value="custom">Theo yêu cầu</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">Giá trị được chọn sẽ ảnh hưởng đến thông tin ở bước tiếp theo.</p>
                  </div>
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
                        <SelectItem value="nhan-khau">Nhân khẩu học</SelectItem>
                        <SelectItem value="y-te">Y tế</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Danh mục con</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tin-dung-sme">Báo cáo tín dụng SME</SelectItem>
                        <SelectItem value="tin-dung-dn">Tín dụng doanh nghiệp</SelectItem>
                        <SelectItem value="chung-khoan">Chứng khoán</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Mô tả ngắn (hiển thị trên card catalog) *</Label>
                  <Input
                    placeholder="Phân tích tín dụng 200K SME theo 21 ngành nghề · Cập nhật hàng quý · Phù hợp cho ngân hàng và tổ chức cho vay."
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tổng quan *</Label>
                  <Textarea
                    rows={5}
                    value={overview}
                    onChange={(e) => setOverview(e.target.value)}
                    placeholder="Mô tả tổng quan về sản phẩm: nguồn gốc, phạm vi, đối tượng sử dụng..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nội dung bộ dữ liệu *</Label>
                  <Textarea
                    rows={6}
                    value={datasetContent}
                    onChange={(e) => setDatasetContent(e.target.value)}
                    placeholder="Mô tả chi tiết các trường dữ liệu, ý nghĩa, đơn vị, cấu trúc..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nguồn gốc dữ liệu</Label>
                  <Textarea
                    rows={3}
                    value={dataOrigin}
                    onChange={(e) => setDataOrigin(e.target.value)}
                    placeholder="Thông tin về nguồn gốc, phương thức thu thập và tính hợp pháp của dữ liệu"
                  />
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

                {/* Attached docs */}
                <div className="space-y-2">
                  <Label>Tài liệu đính kèm</Label>
                  {attachedDocs.length > 0 && (
                    <div className="space-y-2">
                      {attachedDocs.map((doc) => (
                        <div key={doc.id} className="border rounded-lg p-3 flex items-center gap-3 bg-muted/30">
                          <FileText className="w-5 h-5 text-primary shrink-0" />
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="text-sm font-medium truncate">{doc.name}</p>
                            <Input
                              placeholder="Nhập tiêu đề/mô tả tài liệu"
                              value={doc.title}
                              onChange={(e) => setAttachedDocs(prev => prev.map(d => d.id === doc.id ? { ...d, title: e.target.value } : d))}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            <Button variant="outline" size="sm" className="gap-1 h-7" onClick={() => { setAttachedDocs(prev => prev.map(d => d.id === doc.id ? { ...d, name: `${d.name.replace(/-v\d+/, "")}-v2.pdf` } : d)); toast.success("Đã thay thế tài liệu"); }}>
                              <Upload className="w-3 h-3" /> Thay
                            </Button>
                            <Button variant="outline" size="sm" className="gap-1 h-7 text-destructive hover:text-destructive" onClick={() => { setAttachedDocs(prev => prev.filter(d => d.id !== doc.id)); toast.success("Đã xóa tài liệu"); }}>
                              <X className="w-3 h-3" /> Xóa
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    <FileText className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">PDF, DOCX, XLSX · Có thể tải nhiều tài liệu</p>
                    <Button variant="outline" className="mt-3 gap-2" onClick={() => {
                      const id = `doc-${Date.now()}`;
                      setAttachedDocs(prev => [...prev, { id, name: `tai-lieu-${prev.length + 1}.pdf`, title: "" }]);
                      toast.success("Đã tải lên tài liệu");
                    }}>
                      <Plus className="w-4 h-4" /> Tải lên tài liệu
                    </Button>
                  </div>
                </div>

                {/* Product images (multi, choose cover) */}
                <div className="space-y-2">
                  <Label>Ảnh sản phẩm <span className="text-xs text-muted-foreground">(tối đa 10 ảnh, chọn 1 ảnh đại diện)</span></Label>
                  {productImages.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {productImages.map((img) => (
                        <div key={img.id} className={cn(
                          "relative border rounded-lg overflow-hidden bg-muted/30 aspect-[4/3] group",
                          coverImageId === img.id ? "ring-2 ring-info border-info" : ""
                        )}>
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground p-2 text-center">
                            <span className="truncate">{img.name}</span>
                          </div>
                          {coverImageId === img.id && (
                            <Badge className="absolute top-1 left-1 bg-info text-info-foreground text-[10px] gap-1 px-1.5 py-0.5">
                              <Star className="w-3 h-3 fill-current" /> Ảnh đại diện
                            </Badge>
                          )}
                          <div className="absolute bottom-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                            {coverImageId !== img.id && (
                              <Button size="sm" variant="secondary" className="h-6 px-2 text-[10px] gap-1" onClick={() => { setCoverImageId(img.id); toast.success("Đã chọn ảnh đại diện"); }}>
                                <StarOff className="w-3 h-3" /> Đặt ĐD
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" className="h-6 px-2 text-[10px]" onClick={() => {
                              setProductImages(prev => prev.filter(i => i.id !== img.id));
                              if (coverImageId === img.id) setCoverImageId("");
                              toast.success("Đã xóa ảnh");
                            }}>
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {productImages.length < 10 && (
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">PNG/JPG · Khuyến nghị 800×600px · Tối đa 2MB/ảnh · Còn lại {10 - productImages.length} ảnh</p>
                      <Button variant="outline" className="mt-3 gap-2" onClick={() => {
                        const id = `img-${Date.now()}`;
                        setProductImages(prev => {
                          const next = [...prev, { id, name: `anh-san-pham-${prev.length + 1}.jpg` }];
                          return next;
                        });
                        if (!coverImageId) setCoverImageId(id);
                        toast.success("Đã tải lên ảnh");
                      }}>
                        <Plus className="w-4 h-4" /> Chọn ảnh
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Schema & Data */}
          {currentStep === 2 && (
            <Card>
              <CardContent className="space-y-5 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Định dạng dữ liệu *</Label>
                    <RadioGroup
                      value={dataFormats[0] || ""}
                      onValueChange={(v) => setDataFormats([v])}
                      className="flex flex-wrap gap-6 pt-2"
                    >
                      {["File", "DB", "API"].map(fmt => (
                        <label key={fmt} className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value={fmt} />
                          <span className="text-sm font-medium">{fmt}</span>
                        </label>
                      ))}
                    </RadioGroup>
                  </div>
                  {dataFormats.includes("File") && (
                    <div className="space-y-2">
                      <Label>Hình thức khai thác *</Label>
                      <RadioGroup
                        value={fileExploit}
                        onValueChange={(v) => setFileExploit(v as "download" | "analysis")}
                        className="flex flex-wrap gap-6 pt-2"
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="download" /> <span className="text-sm">Tải về</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="analysis" /> <span className="text-sm">Phân tích dữ liệu</span>
                        </label>
                      </RadioGroup>
                    </div>
                  )}
                  {dataFormats.includes("DB") && (
                    <div className="space-y-2">
                      <Label>Hình thức khai thác *</Label>
                      <RadioGroup
                        value={dbExploit}
                        onValueChange={(v) => setDbExploit(v as "query" | "analysis")}
                        className="flex flex-wrap gap-6 pt-2"
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="query" /> <span className="text-sm">Query</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="analysis" /> <span className="text-sm">Phân tích dữ liệu</span>
                        </label>
                      </RadioGroup>
                    </div>
                  )}
                  {dataFormats.includes("API") && (
                    <div className="space-y-2">
                      <Label>Hình thức khai thác *</Label>
                      <RadioGroup
                        value={apiExploit}
                        onValueChange={(v) => setApiExploit(v as "apicall" | "analysis")}
                        className="flex flex-wrap gap-6 pt-2"
                      >
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="apicall" /> <span className="text-sm">API Call</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <RadioGroupItem value="analysis" /> <span className="text-sm">Phân tích dữ liệu</span>
                        </label>
                      </RadioGroup>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Tần suất cập nhật</Label>
                  <Select value={updateFrequency} onValueChange={setUpdateFrequency}>
                    <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Realtime</SelectItem>
                      <SelectItem value="hourly">Hàng giờ</SelectItem>
                      <SelectItem value="daily">Hàng ngày</SelectItem>
                      <SelectItem value="weekly">Hàng tuần</SelectItem>
                      <SelectItem value="monthly">Hàng tháng</SelectItem>
                      <SelectItem value="quarterly">Hàng quý</SelectItem>
                      <SelectItem value="yearly">Hàng năm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* === FILE format fields === */}
                {dataFormats.includes("File") && (
                  <div className="space-y-5 border rounded-lg p-4 bg-muted/20">
                    <p className="text-sm font-semibold">Thông tin định dạng File</p>
                    <div className="space-y-2">
                      <Label>Loại file *</Label>
                      <Select value={fileType} onValueChange={setFileType}>
                        <SelectTrigger><SelectValue placeholder="Chọn loại file" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="word">Word</SelectItem>
                          <SelectItem value="excel">Excel</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="zip">Zip</SelectItem>
                          <SelectItem value="csv">CSV</SelectItem>
                          <SelectItem value="plain">Plain text</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>File dữ liệu *</Label>
                      {sampleFile ? (
                        <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-background">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-5 h-5 text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{sampleFile}</p>
                              <p className="text-xs text-muted-foreground">Đã tải lên · 2.3 MB</p>
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => { setSampleFile("data-file-v2.csv"); toast.success("Đã thay thế file dữ liệu"); }}>
                              <Upload className="w-3.5 h-3.5" /> Thay thế
                            </Button>
                            <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => { setSampleFile(""); toast.success("Đã xóa file dữ liệu"); }}>
                              <X className="w-3.5 h-3.5" /> Xóa
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed rounded-lg p-8 text-center">
                          <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm font-medium">Tải lên file dữ liệu</p>
                          <p className="text-xs text-muted-foreground mt-1">CSV, JSON, Excel, Parquet · Tối đa 50MB</p>
                          <Button variant="outline" className="mt-3 gap-2" onClick={() => { setSampleFile("data-file.csv"); toast.success("Đã tải lên file dữ liệu"); }}>
                            <Plus className="w-4 h-4" /> Chọn file
                          </Button>
                        </div>
                      )}
                    </div>
                    {fileExploit === "analysis" && (
                      <div className="space-y-2 border-t pt-4">
                        <p className="text-sm font-semibold">Thông tin kết quả phân tích</p>
                        <Label>Loại file *</Label>
                        <Select value={analysisFileType} onValueChange={setAnalysisFileType}>
                          <SelectTrigger><SelectValue placeholder="Chọn loại file" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="word">Word</SelectItem>
                            <SelectItem value="excel">Excel</SelectItem>
                            <SelectItem value="pdf">PDF</SelectItem>
                            <SelectItem value="zip">Zip</SelectItem>
                            <SelectItem value="csv">CSV</SelectItem>
                            <SelectItem value="plain">Plain text</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* === DB format fields === */}
                {dataFormats.includes("DB") && (
                  <div className="space-y-5 border rounded-lg p-4 bg-muted/20">
                    <p className="text-sm font-semibold">Thông tin định dạng DB</p>
                    <div className="space-y-2">
                      <Label>DB nguồn *</Label>
                      <Input placeholder="vd: PostgreSQL · prod-db.cic.gov.vn / database / schema" value={dbSource} onChange={(e) => setDbSource(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>File dữ liệu *</Label>
                      {sampleFile ? (
                        <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-background">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-5 h-5 text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{sampleFile}</p>
                              <p className="text-xs text-muted-foreground">Đã tải lên · 2.3 MB</p>
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => { setSampleFile("data-file-v2.sql"); toast.success("Đã thay thế file dữ liệu"); }}>
                              <Upload className="w-3.5 h-3.5" /> Thay thế
                            </Button>
                            <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => { setSampleFile(""); toast.success("Đã xóa file dữ liệu"); }}>
                              <X className="w-3.5 h-3.5" /> Xóa
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed rounded-lg p-8 text-center">
                          <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm font-medium">Tải lên file dữ liệu</p>
                          <p className="text-xs text-muted-foreground mt-1">SQL dump, Parquet, CSV · Tối đa 50MB</p>
                          <Button variant="outline" className="mt-3 gap-2" onClick={() => { setSampleFile("data-file.sql"); toast.success("Đã tải lên file dữ liệu"); }}>
                            <Plus className="w-4 h-4" /> Chọn file
                          </Button>
                        </div>
                      )}
                    </div>
                    {dbExploit === "analysis" && (
                      <div className="space-y-2 border-t pt-4">
                        <p className="text-sm font-semibold">Thông tin kết quả phân tích</p>
                        <Label>Loại file *</Label>
                        <Select value={analysisDbFileType} onValueChange={setAnalysisDbFileType}>
                          <SelectTrigger><SelectValue placeholder="Chọn loại file" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="word">Word</SelectItem>
                            <SelectItem value="excel">Excel</SelectItem>
                            <SelectItem value="pdf">PDF</SelectItem>
                            <SelectItem value="zip">Zip</SelectItem>
                            <SelectItem value="csv">CSV</SelectItem>
                            <SelectItem value="plain">Plain text</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* === API format fields === */}
                {dataFormats.includes("API") && (
                  <div className="space-y-5 border rounded-lg p-4 bg-muted/20">
                    <p className="text-sm font-semibold">Thông tin định dạng API</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Kiểu API *</Label>
                        <Select value={apiKind} onValueChange={setApiKind}>
                          <SelectTrigger><SelectValue placeholder="Chọn kiểu API" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="rest">REST API</SelectItem>
                            <SelectItem value="graphql">GraphQL</SelectItem>
                            <SelectItem value="grpc">gRPC</SelectItem>
                            <SelectItem value="websocket">WebSocket</SelectItem>
                            <SelectItem value="soap">SOAP</SelectItem>
                            <SelectItem value="streaming">Streaming API</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Cơ chế xác thực *</Label>
                        <Select value={apiAuth} onValueChange={setApiAuth}>
                          <SelectTrigger><SelectValue placeholder="Chọn cơ chế xác thực" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="apikey">API Key</SelectItem>
                            <SelectItem value="oauth2">OAuth2</SelectItem>
                            <SelectItem value="jwt">JWT</SelectItem>
                            <SelectItem value="basic">Basic Auth</SelectItem>
                            <SelectItem value="mtls">mTLS</SelectItem>
                            <SelectItem value="ipwhitelist">IP whitelist</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Base URL *</Label>
                      <Input placeholder="vd: https://api.cic.gov.vn/v1" value={apiBaseUrl} onChange={(e) => setApiBaseUrl(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Rate limit</Label>
                        <Input placeholder="vd: 1000 req/phút · 50K req/tháng" value={apiRateLimit} onChange={(e) => setApiRateLimit(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Định dạng response *</Label>
                        <Select value={apiResponseFormat} onValueChange={setApiResponseFormat}>
                          <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="json">JSON</SelectItem>
                            <SelectItem value="xml">XML</SelectItem>
                            <SelectItem value="csv">CSV</SelectItem>
                            <SelectItem value="protobuf">Protobuf</SelectItem>
                            <SelectItem value="msgpack">MessagePack</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Schema response mẫu *</Label>
                      <Textarea
                        rows={6}
                        value={apiResponseSchema}
                        onChange={(e) => setApiResponseSchema(e.target.value)}
                        placeholder='{"status": "success", "data": [{"id": "string", "score": 0}]}'
                        className="font-mono text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tài liệu API</Label>
                      {apiDocFile ? (
                        <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-background">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-5 h-5 text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{apiDocFile}</p>
                              <p className="text-xs text-muted-foreground">Đã tải lên · 1.1 MB</p>
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => { setApiDocFile("api-spec-v2.yaml"); toast.success("Đã thay thế tài liệu API"); }}>
                              <Upload className="w-3.5 h-3.5" /> Thay thế
                            </Button>
                            <Button variant="outline" size="sm" className="gap-1 text-destructive hover:text-destructive" onClick={() => { setApiDocFile(""); toast.success("Đã xóa tài liệu API"); }}>
                              <X className="w-3.5 h-3.5" /> Xóa
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed rounded-lg p-6 text-center">
                          <FileText className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">OpenAPI/Swagger, Postman collection, PDF</p>
                          <Button variant="outline" className="mt-3 gap-2" onClick={() => { setApiDocFile("api-spec.yaml"); toast.success("Đã tải lên tài liệu API"); }}>
                            <Plus className="w-4 h-4" /> Chọn file
                          </Button>
                        </div>
                      )}
                    </div>
                    {apiExploit === "analysis" && (
                      <div className="space-y-2 border-t pt-4">
                        <p className="text-sm font-semibold">Thông tin kết quả phân tích</p>
                        <Label>Định dạng response *</Label>
                        <Select value={analysisApiResponseFormat} onValueChange={setAnalysisApiResponseFormat}>
                          <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="json">JSON</SelectItem>
                            <SelectItem value="xml">XML</SelectItem>
                            <SelectItem value="csv">CSV</SelectItem>
                            <SelectItem value="protobuf">Protobuf</SelectItem>
                            <SelectItem value="msgpack">MessagePack</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                {/* Data dictionary - hidden when format is API only */}
                {(dataFormats.includes("File") || dataFormats.includes("DB")) && (
                <div className="space-y-2">
                  <Label>Data Dictionary (tài liệu mô tả các trường)</Label>
                  {dictFile ? (
                    <div className="border rounded-lg p-4 flex items-center justify-between gap-3 bg-muted/30">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{dictFile}</p>
                          <p className="text-xs text-muted-foreground">Đã tải lên · 1.1 MB</p>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => { setDictFile("data-dictionary-v2.pdf"); toast.success("Đã thay thế tài liệu"); }}>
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
                      <p className="text-sm font-medium">Tải lên tài liệu</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, DOCX · Tối đa 20MB</p>
                      <Button variant="outline" className="mt-3 gap-2" onClick={() => { setDictFile("data-dictionary.pdf"); toast.success("Đã tải lên tài liệu"); }}>
                        <Plus className="w-4 h-4" /> Chọn file
                      </Button>
                    </div>
                  )}
                </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 3: Pricing */}
          {currentStep === 3 && (() => {
            const isApi = dataFormats.includes("API") && !dataFormats.includes("File") && !dataFormats.includes("DB");
            const hasFileDb = dataFormats.includes("File") || dataFormats.includes("DB");
            const isUsage = isApi && priceModeApi === "usage";
            const isFixed = hasFileDb && priceModeFileDb === "fixed";
            const showPriceInput = (isFixed || isUsage) && serviceType === "paid";
            return (
            <Card>
              <CardContent className="space-y-5 pt-6">
                {(hasFileDb || isApi) && (
                  <div className="space-y-2">
                    <Label>Giới hạn sử dụng *</Label>
                    <RadioGroup value={exploitPolicy} onValueChange={(v) => setExploitPolicy(v as any)} className="flex flex-col gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="current" />
                        <span className="text-sm">Chỉ phiên bản hiện tại</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="current_updates" />
                        <span className="text-sm">Phiên bản hiện tại và các phiên bản cập nhật</span>
                      </label>
                    </RadioGroup>
                  </div>
                )}

                {serviceType === "paid" && (
                <div className="space-y-2">
                  <Label>Hình thức giá *</Label>
                  {hasFileDb ? (
                    <RadioGroup value={priceModeFileDb} onValueChange={(v) => setPriceModeFileDb(v as any)} className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="fixed" /> <span className="text-sm">Giá niêm yết</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="negotiate" /> <span className="text-sm">Giá thương lượng</span>
                      </label>
                    </RadioGroup>
                  ) : isApi ? (
                    <RadioGroup value={priceModeApi} onValueChange={(v) => setPriceModeApi(v as any)} className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="usage" /> <span className="text-sm">Giá niêm yết</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="negotiate" /> <span className="text-sm">Giá thương lượng</span>
                      </label>
                    </RadioGroup>
                  ) : (
                    <p className="text-sm text-muted-foreground">Vui lòng chọn định dạng dữ liệu ở Bước 2 để cấu hình chính sách giá.</p>
                  )}
                </div>
                )}


                {showPriceInput && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Giá tham chiếu *</Label>
                      <Input
                        placeholder={isUsage ? "vd: 1.000" : "vd: 48.000.000"}
                        value={isUsage ? usagePrice : fixedPrice}
                        onChange={(e) => isUsage ? setUsagePrice(e.target.value) : setFixedPrice(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Đơn vị tính *</Label>
                      <Select value={priceUnit} onValueChange={setPriceUnit}>
                        <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                        <SelectContent>
                          {(() => {
                            const fmt = dataFormats[0];
                            const exp = fmt === "File" ? fileExploit : fmt === "DB" ? dbExploit : fmt === "API" ? apiExploit : "";
                            const opts: { value: string; label: string }[] = [];
                            if (fmt === "File" && exp === "download") {
                              opts.push({ value: "vnd-tep", label: "VND/tệp" });
                              opts.push({ value: "vnd-bo-du-lieu", label: "VND/bộ dữ liệu" });
                              opts.push({ value: "vnd-gb", label: "VND/GB" });
                              opts.push({ value: "vnd-luot-tai", label: "VND/lượt tải" });
                            } else if (fmt === "DB" && exp === "query") {
                              opts.push({ value: "vnd-query", label: "VND/query" });
                              opts.push({ value: "vnd-gb-query", label: "VND/GB query" });
                            } else if (fmt === "API" && exp === "apicall") {
                              opts.push({ value: "vnd-request", label: "VND/request" });
                            } else if (exp === "analysis") {
                              opts.push({ value: "vnd-phien-phan-tich", label: "VND/phiên phân tích" });
                              opts.push({ value: "vnd-bao-cao", label: "VND/báo cáo" });
                            }
                            return opts.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>);
                          })()}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {showPriceInput && (
                  <div className="space-y-2">
                    <Label>Giá đã gồm VAT hay chưa? *</Label>
                    <RadioGroup value={vatStatus} onValueChange={(v) => setVatStatus(v as any)} className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="included" /> <span className="text-sm">Đã bao gồm VAT</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="excluded" /> <span className="text-sm">Chưa bao gồm VAT</span>
                      </label>
                    </RadioGroup>
                  </div>
                )}

              </CardContent>
            </Card>
            );
          })()}

          {/* Step 4: Chính sách */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 4: Chính sách</CardTitle>
                <p className="text-sm text-muted-foreground">Chính sách sử dụng và hoàn tiền</p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Chính sách sử dụng */}
                <div className="space-y-5">
                  <h3 className="text-base font-semibold">Chính sách sử dụng</h3>

                  <div className="space-y-2">
                    <Label>Mục đích sử dụng *</Label>
                    <RadioGroup value={usagePurpose} onValueChange={(v) => setUsagePurpose(v as any)} className="flex flex-col gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="commercial" /> <span className="text-sm">Được thương mại hóa</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="internal" /> <span className="text-sm">Chỉ sử dụng nội bộ</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="research" /> <span className="text-sm">Chỉ dùng nghiên cứu</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="contract" /> <span className="text-sm">Theo hợp đồng</span>
                      </label>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label>Chính sách AI *</Label>
                    <RadioGroup value={aiPolicy} onValueChange={(v) => setAiPolicy(v as any)} className="flex flex-col gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="no_ai" /> <span className="text-sm">Không được dùng cho AI</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="allow_ai" /> <span className="text-sm">Được dùng cho AI</span>
                      </label>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label>Chia sẻ dữ liệu *</Label>
                    <RadioGroup value={sharePolicy} onValueChange={(v) => setSharePolicy(v as any)} className="flex flex-col gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="no_share" /> <span className="text-sm">Không được chia sẻ</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="internal_share" /> <span className="text-sm">Chỉ chia sẻ nội bộ</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="partner_share" /> <span className="text-sm">Được chia sẻ cho đối tác</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="redistribute" /> <span className="text-sm">Được phân phối lại</span>
                      </label>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label>Giấy phép sử dụng *</Label>
                    <Textarea
                      rows={4}
                      value={operatingLicenseText}
                      onChange={(e) => setOperatingLicenseText(e.target.value)}
                      placeholder="Mô tả điều khoản giấy phép sử dụng dữ liệu..."
                    />
                    <div className="flex items-center gap-2">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setOperatingLicenseFile(e.target.files?.[0]?.name ?? operatingLicenseFile)}
                        className="flex-1"
                      />
                      {operatingLicenseFile && (
                        <span className="text-sm text-muted-foreground truncate max-w-[240px]">{operatingLicenseFile}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">Nhập nội dung giấy phép và đính kèm file (PDF/DOC) nếu có.</p>
                  </div>

                  {(servicePackage === "free" || fileExploit === "sandbox" || dbExploit === "sandbox" || apiExploit === "sandbox") && (
                    <div className="space-y-2">
                      <Label>Thời hạn dùng thử *</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          min="1"
                          value={trialDuration}
                          onChange={(e) => setTrialDuration(e.target.value)}
                          placeholder="Nhập thời hạn"
                          className="flex-1"
                        />
                        <Select value={trialUnit} onValueChange={(v) => setTrialUnit(v as any)}>
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="day">Ngày</SelectItem>
                            <SelectItem value="week">Tuần</SelectItem>
                            <SelectItem value="month">Tháng</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <p className="text-xs text-muted-foreground">Khoảng thời gian người dùng được sử dụng miễn phí sản phẩm.</p>
                    </div>
                  )}

                  {servicePackage !== "free" && (
                    <div className="space-y-2">
                      <Label>Chu kỳ thanh toán *</Label>
                      <Select value={billingCycle} onValueChange={setBillingCycle}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn chu kỳ thanh toán" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Tháng</SelectItem>
                          <SelectItem value="quarterly">Quý</SelectItem>
                          <SelectItem value="yearly">Năm</SelectItem>
                          <SelectItem value="usage">Lượt sử dụng</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {serviceType === "paid" && <div className="border-t" />}

                {/* Chính sách hoàn tiền */}
                {serviceType === "paid" && (
                <div className="space-y-5">
                  <h3 className="text-base font-semibold">Chính sách hoàn tiền</h3>

                  <div className="space-y-2">
                    <Label>Cho phép hoàn tiền? *</Label>
                    <RadioGroup value={refundEnabled ? "yes" : "no"} onValueChange={(v) => setRefundEnabled(v === "yes")} className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="yes" /> <span className="text-sm">Cho phép hoàn tiền</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <RadioGroupItem value="no" /> <span className="text-sm">Không hoàn tiền</span>
                      </label>
                    </RadioGroup>
                  </div>

                  {refundEnabled && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="flex items-center gap-1.5">
                            Thời hạn yêu cầu hoàn tiền (ngày) *
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button type="button" className="text-muted-foreground hover:text-foreground">
                                    <HelpCircle className="w-4 h-4" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="text-sm">Tính từ ngày hoàn thành bàn giao</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </Label>
                          <Input type="number" placeholder="vd: 7" value={refundWindow} onChange={(e) => setRefundWindow(e.target.value)} className="w-full" />
                        </div>
                        <div className="space-y-2">
                          <Label>Mức hoàn tiền tối đa (%) *</Label>
                          <Input type="number" placeholder="vd: 100" value={refundRate} onChange={(e) => setRefundRate(e.target.value)} className="w-full" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Điều kiện hoàn tiền *</Label>
                        <Textarea rows={5} value={refundConditions} onChange={(e) => setRefundConditions(e.target.value)} />
                      </div>
                    </>
                  )}
                </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 5: Publish */}
          {currentStep === 5 && (() => {
            const isApi = dataFormats.includes("API") && !dataFormats.includes("File") && !dataFormats.includes("DB");
            const hasFileDb = dataFormats.includes("File") || dataFormats.includes("DB");
            const isUsage = isApi && priceModeApi === "usage";
            const isFixed = hasFileDb && priceModeFileDb === "fixed";
            const priceLabelMap: Record<string, string> = {
              "vnd-tep": "VND/tệp", "vnd-bo-du-lieu": "VND/bộ dữ liệu", "vnd-gb": "VND/GB", "vnd-luot-tai": "VND/lượt tải",
              "vnd-query": "VND/query", "vnd-gb-query": "VND/GB query",
              "vnd-request": "VND/request",
              "vnd-phien-phan-tich": "VND/phiên phân tích", "vnd-bao-cao": "VND/báo cáo",
            };
            const purposeMap = { commercial: "Được thương mại hóa", internal: "Chỉ sử dụng nội bộ", research: "Chỉ dùng nghiên cứu", contract: "Theo hợp đồng" };
            const aiMap = { no_ai: "Không được dùng cho AI", allow_ai: "Được dùng cho AI" };
            const shareMap = { no_share: "Không được chia sẻ", internal_share: "Chỉ chia sẻ nội bộ", partner_share: "Được chia sẻ cho đối tác", redistribute: "Được phân phối lại" };
            const exploitPolicyMap = { current: "Chỉ phiên bản hiện tại", current_updates: "Phiên bản hiện tại và các phiên bản cập nhật" };
            const formatLabel = dataFormats[0] || "—";
            const exploitMap: Record<string, string> = { download: "Tải về", sandbox: "Khai thác qua sandbox", query: "Query", apicall: "API Call", analysis: "Phân tích dữ liệu" };
            let exploitMethod = "—";
            if (formatLabel === "File") exploitMethod = exploitMap[fileExploit] || "—";
            else if (formatLabel === "DB") exploitMethod = exploitMap[dbExploit] || "—";
            else if (formatLabel === "API") exploitMethod = exploitMap[apiExploit] || "—";
            let priceDisplay = "Thương lượng";
            if (serviceType === "free") priceDisplay = "Miễn phí";
            else if (isFixed) priceDisplay = `${fixedPrice || "—"} ${priceLabelMap[priceUnit] || ""}`;
            else if (isUsage) priceDisplay = `${usagePrice || "—"} ${priceLabelMap[priceUnit] || ""}`;
            return (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 5: Xác nhận & Xuất bản</CardTitle>
                <p className="text-sm text-muted-foreground">Kiểm tra lại thông tin trước khi gửi thẩm định</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-3">
                  {[
                    { label: "Tên sản phẩm", value: productName || "—" },
                    { label: "Mã sản phẩm", value: "SP-TC-007" },
                    { label: "Lĩnh vực", value: fieldMain ? { "tc-nh": "Tài chính - Ngân hàng", "kinh-te": "Kinh tế vĩ mô", "bds": "Bất động sản", "nhan-khau": "Nhân khẩu học", "y-te": "Y tế" }[fieldMain] || fieldMain : "—" },
                    { label: "Định dạng dữ liệu", value: formatLabel },
                    { label: "Hình thức khai thác", value: exploitMethod },
                    { label: "Tần suất cập nhật", value: updateFrequency ? { realtime: "Realtime", hourly: "Hàng giờ", daily: "Hàng ngày", weekly: "Hàng tuần", monthly: "Hàng tháng", quarterly: "Hàng quý", yearly: "Hàng năm" }[updateFrequency] || updateFrequency : "—" },
                    { label: "Chính sách khai thác", value: (hasFileDb || isApi) ? exploitPolicyMap[exploitPolicy] : "—" },
                    { label: "Chính sách giá", value: priceDisplay },
                    { label: "VAT", value: (isFixed || isUsage) ? (vatStatus === "included" ? "Đã bao gồm VAT" : "Chưa bao gồm VAT") : "—" },
                    { label: "Mục đích sử dụng", value: purposeMap[usagePurpose] },
                    { label: "Chính sách AI", value: aiMap[aiPolicy] },
                    { label: "Chia sẻ dữ liệu", value: shareMap[sharePolicy] },
                    { label: "Chính sách hoàn tiền", value: refundEnabled ? `Hoàn ${refundRate}% trong ${refundWindow} ngày` : "Không hoàn tiền" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm py-2 border-b last:border-0 gap-4">
                      <span className="text-muted-foreground shrink-0">{item.label}</span>
                      <span className="font-medium text-right">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1 gap-2"
                    onClick={() => setConfirmDraft(true)}
                  >
                    <Save className="w-4 h-4" /> Lưu bản nháp
                  </Button>
                  <Button
                    className="flex-1 gap-2 bg-info hover:bg-info/90 text-info-foreground"
                    onClick={() => setConfirmSubmit(true)}
                  >
                    <Send className="w-4 h-4" /> Gửi thẩm định
                  </Button>
                </div>
              </CardContent>
            </Card>
            );
          })()}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="w-4 h-4" /> Bước trước
            </Button>
            {currentStep < 5 && (
              <Button
                className="gap-2 bg-info hover:bg-info/90 text-info-foreground"
                onClick={() => setCurrentStep(Math.min(5, currentStep + 1))}
              >
                Tiếp theo: {steps[currentStep]?.label} <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

      </div>

      {/* Tag Dialog */}
      <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm tag mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nhập tên tag *"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyDown}
                className="flex-1"
              />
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
              Sản phẩm sẽ được lưu ở trạng thái <strong>Nháp</strong>. Bạn có thể chỉnh sửa và gửi thẩm định sau.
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
              Sản phẩm sẽ được gửi đi thẩm định với trạng thái <strong>Chờ thẩm định</strong>. Hội đồng sẽ đánh giá trong 3-5 ngày làm việc.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitReview}>Xác nhận</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Duplicate registration check */}
      <Dialog open={dupOpen} onOpenChange={setDupOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Kết quả kiểm tra trùng đăng ký</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {dupChecking && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                Đang đối soát với các bộ dữ liệu đang mở bán trên thị trường...
              </div>
            )}
            {!dupChecking && dupResults.length === 0 && (
              <Alert className="border-success/30 bg-success/5">
                <CheckCircle className="w-4 h-4 text-success" />
                <AlertDescription className="text-sm">Chưa phát hiện sản phẩm trùng. Bạn có thể tiếp tục đăng ký.</AlertDescription>
              </Alert>
            )}
            {!dupChecking && dupResults.length > 0 && (
              <>
                <Alert className="border-warning/30 bg-warning/5">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <AlertDescription className="text-sm">
                    Phát hiện <strong>{dupResults.length}</strong> sản phẩm có nội dung tương tự đang mở bán. Vui lòng kiểm tra để tránh trùng lặp.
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setDupOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Condition check */}
      <Dialog open={condOpen} onOpenChange={setCondOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Kiểm tra điều kiện đăng ký</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {[
              { label: "Đã có tên sản phẩm và mô tả ngắn", done: !!(productName && shortDesc) },
              { label: "Đã chọn lĩnh vực chính", done: !!fieldMain },
              { label: "Đã khai báo định dạng dữ liệu", done: dataFormats.length > 0 },
              { label: "Đã định nghĩa giá bán", done: pricingMethod === "fixed" ? !!(fixedPrice && priceUnit) : !!usagePrice },
              { label: "Đã chọn phương thức thanh toán", done: paymentMethods.length > 0 },
              { label: "Đã khai báo chính sách hoàn tiền", done: !refundEnabled || !!(refundWindow && refundRate) },
              
              { label: "Tuân thủ Nghị định 13/2023/NĐ-CP về dữ liệu cá nhân", done: true },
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setCondOpen(false)}>Đóng</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerProductNew;
