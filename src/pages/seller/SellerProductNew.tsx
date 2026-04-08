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
import {
  ArrowLeft, ArrowRight, Upload, Plus, Info, FileText,
  Database, DollarSign, ShieldCheck, Send, X, CheckCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const steps = [
  { num: 1, icon: Database, label: "Thông tin cơ bản" },
  { num: 2, icon: FileText, label: "Schema & Dữ liệu" },
  { num: 3, icon: DollarSign, label: "Định giá & Gói cước" },
  { num: 4, icon: ShieldCheck, label: "Cam kết chất lượng" },
  { num: 5, icon: Send, label: "Xuất bản" },
];

const checklistItems = [
  "Tên & mô tả",
  "Lĩnh vực & tags",
  "Schema JSON Schema",
  "Sample data upload",
  "Định giá hợp lý",
  "Cam kết SLA",
  "Tuân thủ NĐ 13/2023",
  "Xuất bản",
];

const SellerProductNew = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [tags, setTags] = useState(["Báo cáo tín dụng", "SME Analytics", "Credit Scoring", "Xếp hạng tín dụng", "Rủi ro"]);

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Đăng sản phẩm dữ liệu mới</h1>
        <p className="text-base text-muted-foreground mt-2">
          Quy trình 5 bước theo chuẩn DCAT-VN · Sau khi hoàn tất sẽ gửi tới Hội đồng thẩm định (3-5 ngày)
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {steps.map((step, i) => (
          <div key={step.num} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => setCurrentStep(step.num)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors w-full",
                currentStep === step.num
                  ? "bg-primary text-primary-foreground border-primary"
                  : currentStep > step.num
                  ? "bg-success/10 border-success/30 text-success"
                  : "bg-card border-border text-muted-foreground"
              )}
            >
              <div className={cn(
                "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                currentStep === step.num ? "bg-white/20" : currentStep > step.num ? "bg-success/20" : "bg-muted"
              )}>
                {currentStep > step.num ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <step.icon className="w-5 h-5" />
                )}
              </div>
              <div className="text-left min-w-0">
                <p className="text-[11px] opacity-70">BƯỚC {step.num}</p>
                <p className="text-sm font-medium truncate">{step.label}</p>
              </div>
            </button>
            {i < steps.length - 1 && <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-6">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 1: Thông tin cơ bản</CardTitle>
                <p className="text-sm text-muted-foreground">Tên, mô tả, phân loại</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <Alert className="border-info/30 bg-info/5">
                  <Info className="w-4 h-4 text-info" />
                  <AlertDescription className="text-sm">
                    <strong className="text-info">Chuẩn DCAT-VN:</strong>{" "}
                    Mọi sản phẩm dữ liệu phải khai báo metadata đầy đủ để tương thích với catalog quốc gia và dễ dàng tìm kiếm bởi bên mua.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label>Mã sản phẩm (auto-generated)</Label>
                  <Input value="SP-TC-007" disabled className="bg-muted" />
                </div>

                <div className="space-y-2">
                  <Label>Tên sản phẩm *</Label>
                  <Input placeholder="Báo cáo tín dụng SME theo ngành nghề Q1/2026" />
                  <p className="text-xs text-muted-foreground">Nên rõ ràng, có từ khóa, giúp bên mua tìm thấy dễ dàng</p>
                </div>

                <div className="space-y-2">
                  <Label>Tên tiếng Anh (cho giao dịch xuyên biên giới)</Label>
                  <Input placeholder="SME Credit Report by Industry Q1/2026" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Lĩnh vực chính *</Label>
                    <Select>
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
                  <Input placeholder="Phân tích tín dụng 200K SME theo 21 ngành nghề · Cập nhật hàng quý · Phù hợp cho ngân hàng và tổ chức cho vay." />
                </div>

                <div className="space-y-2">
                  <Label>Mô tả chi tiết (markdown) *</Label>
                  <Textarea
                    rows={8}
                    defaultValue={`## Tổng quan\nBộ dữ liệu tín dụng toàn diện cho 200.000 doanh nghiệp SME tại Việt Nam, phân loại theo 21 ngành nghề chính.\n\n## Nội dung bộ dữ liệu\n- Điểm tín dụng 0-1000 (cập nhật hàng quý)\n- Xếp hạng AAA → CCC theo chuẩn S&P\n- Lịch sử thanh toán 3 năm gần nhất`}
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
                    <Button variant="outline" size="sm" className="gap-1 h-7">
                      <Plus className="w-3 h-3" /> Thêm tag
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Ảnh đại diện sản phẩm</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">PNG/JPG · Khuyến nghị 800×600px · Tối đa 2MB</p>
                    <Button variant="outline" className="mt-3">Chọn ảnh</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Schema & Data */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 2: Schema & Dữ liệu</CardTitle>
                <p className="text-sm text-muted-foreground">Định nghĩa schema, upload sample data</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Định dạng dữ liệu *</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn định dạng" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="api">REST API (JSON)</SelectItem>
                      <SelectItem value="csv">CSV/Excel</SelectItem>
                      <SelectItem value="parquet">Parquet</SelectItem>
                      <SelectItem value="database">Database dump</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>JSON Schema (nếu có)</Label>
                  <Textarea rows={6} placeholder='{"type": "object", "properties": {"company_id": {"type": "string"}, "credit_score": {"type": "integer"}}}' className="font-mono text-sm" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tổng số bản ghi</Label>
                    <Input placeholder="vd: 200.000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tần suất cập nhật</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtime">Realtime</SelectItem>
                        <SelectItem value="daily">Hàng ngày</SelectItem>
                        <SelectItem value="weekly">Hàng tuần</SelectItem>
                        <SelectItem value="monthly">Hàng tháng</SelectItem>
                        <SelectItem value="quarterly">Hàng quý</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Upload dữ liệu mẫu (sample data)</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium">Tải lên file mẫu</p>
                    <p className="text-xs text-muted-foreground mt-1">CSV, JSON, Excel, Parquet · Tối đa 50MB</p>
                    <Button variant="outline" className="mt-3 gap-2">
                      <Plus className="w-4 h-4" /> Chọn file
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Data Dictionary (tài liệu mô tả các trường)</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <FileText className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium">Tải lên tài liệu</p>
                    <p className="text-xs text-muted-foreground mt-1">PDF, DOCX · Tối đa 20MB</p>
                    <Button variant="outline" className="mt-3 gap-2">
                      <Plus className="w-4 h-4" /> Chọn file
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Pricing */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 3: Định giá & Gói cước</CardTitle>
                <p className="text-sm text-muted-foreground">Thiết lập giá bán và các gói dịch vụ</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Giá cơ bản *</Label>
                    <Input placeholder="vd: 48.000.000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Đơn vị tính *</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bo">/bộ</SelectItem>
                        <SelectItem value="thang">/tháng</SelectItem>
                        <SelectItem value="quy">/quý</SelectItem>
                        <SelectItem value="nam">/năm</SelectItem>
                        <SelectItem value="luot">/lượt truy vấn</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Cho phép đấu giá</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Có — Cho phép bên mua đặt giá</SelectItem>
                      <SelectItem value="no">Không — Chỉ bán giá cố định</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Giá dùng thử (trial)</Label>
                  <Input placeholder="vd: 5.000.000 (để trống nếu không hỗ trợ trial)" />
                </div>

                <Alert className="border-info/30 bg-info/5">
                  <Info className="w-4 h-4 text-info" />
                  <AlertDescription className="text-sm">
                    Phí nền tảng Sàn Dữ liệu Quốc gia: <strong>5%</strong> trên mỗi giao dịch thành công. Bạn sẽ nhận 95% giá bán.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}

          {/* Step 4: SLA */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 4: Cam kết chất lượng</CardTitle>
                <p className="text-sm text-muted-foreground">SLA, uptime, thời gian phản hồi</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Uptime cam kết (%)</Label>
                    <Input placeholder="vd: 99.9" />
                  </div>
                  <div className="space-y-2">
                    <Label>Thời gian phản hồi tối đa</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1h">&lt; 1 giờ</SelectItem>
                        <SelectItem value="2h">&lt; 2 giờ</SelectItem>
                        <SelectItem value="4h">&lt; 4 giờ</SelectItem>
                        <SelectItem value="24h">&lt; 24 giờ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Cam kết độ chính xác dữ liệu (%)</Label>
                  <Input placeholder="vd: 98.5" />
                </div>
                <div className="space-y-2">
                  <Label>Chính sách hoàn tiền</Label>
                  <Textarea rows={3} placeholder="Mô tả chính sách hoàn tiền nếu dữ liệu không đạt chất lượng cam kết..." />
                </div>
                <div className="space-y-2">
                  <Label>Tuân thủ Nghị định 13/2023</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Chọn" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Đã tuân thủ đầy đủ</SelectItem>
                      <SelectItem value="partial">Đang hoàn thiện</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Publish */}
          {currentStep === 5 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bước 5: Xác nhận & Xuất bản</CardTitle>
                <p className="text-sm text-muted-foreground">Kiểm tra lại thông tin trước khi gửi thẩm định</p>
              </CardHeader>
              <CardContent className="space-y-5">
                <Alert className="border-success/30 bg-success/5">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <AlertDescription className="text-sm">
                    Sản phẩm của bạn đã sẵn sàng gửi thẩm định. Hội đồng sẽ đánh giá trong <strong>3-5 ngày làm việc</strong>.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  {[
                    { label: "Tên sản phẩm", value: "Báo cáo tín dụng SME theo ngành nghề Q1/2026" },
                    { label: "Mã sản phẩm", value: "SP-TC-007" },
                    { label: "Lĩnh vực", value: "Tài chính - Ngân hàng" },
                    { label: "Giá", value: "48.000.000 ₫/quý" },
                    { label: "Số bản ghi", value: "200.000" },
                    { label: "Tần suất cập nhật", value: "Hàng quý" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm py-2 border-b last:border-0">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1 gap-2 bg-info hover:bg-info/90 text-info-foreground">
                    <Send className="w-4 h-4" /> Gửi thẩm định
                  </Button>
                  <Button variant="outline" className="gap-2">
                    Lưu bản nháp
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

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
            <Button variant="outline">Lưu bản nháp</Button>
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

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Progress */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <p className="font-semibold">Tiến trình</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Hoàn thành</span>
                <span className="font-medium text-info">{currentStep}/5 bước</span>
              </div>
              <Progress value={(currentStep / 5) * 100} className="h-2" />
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

          {/* Checklist */}
          <Card>
            <CardContent className="p-5 space-y-3">
              <p className="font-semibold">Checklist DCAT-VN</p>
              <div className="space-y-2">
                {checklistItems.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-muted shrink-0" />
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardContent className="p-5 space-y-2">
              <p className="font-semibold">Mẹo</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Tên rõ ràng, có từ khóa giúp SEO trên Catalog</li>
                <li>• Mô tả chi tiết tăng conversion rate 40%</li>
                <li>• Thêm ảnh đại diện giúp nổi bật</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SellerProductNew;
