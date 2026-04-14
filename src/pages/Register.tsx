import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ArrowLeft, ArrowRight, Building2, Landmark, ShoppingCart, Store, Shield, CheckCircle2, Loader2, Upload, User, Handshake, ClipboardCheck, RefreshCw, QrCode, Smartphone, FileText } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

type Classification = "" | "ca_nhan" | "to_chuc";
type Role = "" | "ben_mua" | "ben_ban" | "trung_gian" | "tham_dinh";
type OrgType = "" | "doanh_nghiep" | "cqnn";
type Step = "classification" | "role" | "org_type" | "reg_method" | "vneid_auth" | "info" | "account" | "otp" | "done";
type VerifyMethod = "captcha" | "otp";
type RegMethod = "manual" | "vneid";

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("classification");
  const [classification, setClassification] = useState<Classification>("");
  const [role, setRole] = useState<Role>("");
  const [orgType, setOrgType] = useState<OrgType>("");
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaGenerated, setCaptchaGenerated] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [verifyMethod, setVerifyMethod] = useState<VerifyMethod>("captcha");
  const [regMethod, setRegMethod] = useState<RegMethod>("manual");
  const [vneidStep, setVneidStep] = useState(0);
  const [vneidLoading, setVneidLoading] = useState(false);

  const generateCaptcha = () => {
    setCaptchaLoading(true);
    setTimeout(() => {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
      setCaptchaCode(code);
      setCaptchaInput("");
      setCaptchaGenerated(true);
      setCaptchaLoading(false);
      toast.success("Mã captcha đã được tạo");
    }, 800);
  };

  // Business fields
  const [biz, setBiz] = useState({
    tenDayDu: "", tenTiengAnh: "", maSoThue: "", soDKKD: "",
    ngayCapPhep: "", noiCapPhep: "", vonDieuLe: "", loaiHinh: "",
    linhVucChinh: "", trangThai: "Đang hoạt động", diaChi: "",
    nguoiDaiDien: "", chucVu: "", cccd: "", emailDD: "", sdtDD: "",
    namSinh: "", quocTich: "Việt Nam",
    soNhanVien: "", namThanhLap: "", nganhNghe: "",
    linhVucQuanTam: "",
    quyMoSuDung: "", mucDichCuThe: "",
  });

  // Individual fields
  const [individual, setIndividual] = useState({
    hoTen: "", ngaySinh: "", gioiTinh: "", quocTich: "Việt Nam",
    cccd: "", ngayCapCCCD: "", noiCapCCCD: "",
    diaChi: "", email: "", sdt: "",
    ngheNghiep: "", noiCongTac: "",
    linhVucQuanTam: "", mucDichSuDung: "",
    quyMoDuKien: "",
  });

  // Gov fields
  const [gov, setGov] = useState({
    tenCoQuan: "", maDinhDanh: "", capCoQuan: "", linhVuc: "",
    diaChi: "", nguoiDaiDien: "", chucVu: "", email: "", sdt: "",
    mucDichSuDung: "", quyMoDuKien: "", linhVucQuanTam: "",
  });

  // Account fields
  const [account, setAccount] = useState({
    email: "", password: "", confirmPassword: "",
  });

  

  const handleSubmitAccount = () => {
    if (!account.email) { toast.error("Vui lòng nhập email"); return; }
    if (account.password.length < 8) { toast.error("Mật khẩu tối thiểu 8 ký tự"); return; }
    if (account.password !== account.confirmPassword) { toast.error("Mật khẩu không khớp"); return; }
    if (verifyMethod === "captcha") {
      if (!captchaGenerated) { toast.error("Vui lòng lấy mã captcha"); return; }
      if (captchaInput.toUpperCase() !== captchaCode) { toast.error("Mã captcha không đúng"); return; }
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setStep("done");
        toast.success("Đăng ký thành công!");
      }, 1500);
    } else {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setStep("otp");
        toast.success("Mã OTP đã gửi tới " + account.email);
      }, 1500);
    }
  };

  const handleVerifyOTP = () => {
    if (otp.length !== 6) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("done");
      toast.success("Đăng ký thành công!");
    }, 1500);
  };

  const simulateVNeIDAuth = () => {
    setVneidLoading(true);
    setVneidStep(0);
    const steps = [1, 2, 3];
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setVneidStep(steps[i]);
        i++;
      } else {
        clearInterval(interval);
        setVneidLoading(false);
        // Auto-fill citizen data from VNeID
        if (classification === "ca_nhan") {
          setIndividual(prev => ({
            ...prev,
            hoTen: "Nguyễn Văn Minh",
            ngaySinh: "1990-05-15",
            gioiTinh: "nam",
            quocTich: "Việt Nam",
            cccd: "079090012345",
            ngayCapCCCD: "2021-08-20",
            noiCapCCCD: "Cục Cảnh sát QLHC về TTXH",
            diaChi: "Số 25, Phố Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
          }));
        } else if (orgType === "doanh_nghiep") {
          setBiz(prev => ({
            ...prev,
            nguoiDaiDien: "Nguyễn Văn Minh",
            cccd: "079090012345",
            quocTich: "Việt Nam",
            namSinh: "1990",
          }));
        } else if (orgType === "cqnn") {
          setGov(prev => ({
            ...prev,
            nguoiDaiDien: "Nguyễn Văn Minh",
          }));
        }
        toast.success("Xác thực VNeID thành công! Thông tin công dân đã được điền tự động.");
        setStep("info");
      }
    }, 1200);
  };

  const goBack = () => {
    switch (step) {
      case "classification": navigate("/login"); break;
      case "role": setStep("classification"); break;
      case "org_type": setStep("role"); break;
      case "reg_method": setStep(classification === "to_chuc" ? "org_type" : "role"); break;
      case "vneid_auth": setStep("reg_method"); break;
      case "info": setStep("reg_method"); break;
      case "account": setStep("info"); break;
      case "otp": setStep("account"); break;
      default: setStep("classification");
    }
  };

  const getStepLabels = () => {
    if (classification === "to_chuc") {
      return ["Phân loại", "Vai trò", "Loại TC", "Phương thức", "Thông tin", "Tài khoản", "Xác thực"];
    }
    return ["Phân loại", "Vai trò", "Phương thức", "Thông tin", "Tài khoản", "Xác thực"];
  };

  const getStepIndex = () => {
    const isTochuc = classification === "to_chuc";
    const map: Record<Step, number> = isTochuc
      ? { classification: 0, role: 1, org_type: 2, reg_method: 3, vneid_auth: 3, info: 4, account: 5, otp: 6, done: 7 }
      : { classification: 0, role: 1, org_type: 1, reg_method: 2, vneid_auth: 2, info: 3, account: 4, otp: 5, done: 6 };
    return map[step];
  };

  const StepIndicator = () => {
    const allSteps = getStepLabels();
    const current = getStepIndex();
    return (
      <div className="flex items-center justify-center gap-1 mb-6">
        {allSteps.map((s, i) => (
          <div key={s} className="flex items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
              i < current ? "bg-success text-primary-foreground" :
              i === current ? "bg-gold text-foreground" :
              "bg-muted text-muted-foreground"
            }`}>
              {i < current ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
            </div>
            {i < allSteps.length - 1 && <div className={`w-8 h-0.5 ${i < current ? "bg-success" : "bg-muted"}`} />}
          </div>
        ))}
      </div>
    );
  };

  const getRoleLabel = () => {
    const labels: Record<string, string> = { ben_mua: "Bên mua", ben_ban: "Bên bán", trung_gian: "Tổ chức trung gian", tham_dinh: "Tổ chức thẩm định" };
    return labels[role] || "";
  };

  return (
    <div className="min-h-screen bg-navy-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <button onClick={goBack} className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground mb-6 text-base">
          <ArrowLeft className="w-4 h-4" />
          {step === "classification" ? "Quay lại đăng nhập" : "Quay lại"}
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full border-2 border-gold flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6 text-gold" />
          </div>
          <h1 className="text-2xl font-bold text-primary-foreground">Đăng ký tài khoản</h1>
        </div>

        {step !== "done" && <StepIndicator />}

        <Card className="border-0 shadow-xl animate-fade-in">
          <CardContent className="p-6">
            {/* Step 1: Classification - Cá nhân / Tổ chức */}
            {step === "classification" && (
              <div className="space-y-4">
                <CardTitle className="text-lg text-center">Chọn phân loại</CardTitle>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  {[
                    { value: "ca_nhan" as Classification, icon: User, title: "Cá nhân", desc: "Cá nhân, hộ kinh doanh" },
                    { value: "to_chuc" as Classification, icon: Building2, title: "Tổ chức", desc: "Doanh nghiệp, cơ quan nhà nước" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { setClassification(opt.value); setRole(""); setOrgType(""); setStep("role"); }}
                      className={`p-6 rounded-xl border-2 text-center hover:border-info transition-colors ${classification === opt.value ? "border-info bg-info/5" : "border-border"}`}
                    >
                      <opt.icon className="w-10 h-10 mx-auto mb-3 text-info" />
                      <p className="font-semibold text-foreground">{opt.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Role */}
            {step === "role" && (
              <div className="space-y-4">
                <CardTitle className="text-lg text-center">Chọn vai trò đăng ký</CardTitle>
                <p className="text-sm text-muted-foreground text-center">
                  Phân loại: <Badge variant="secondary">{classification === "ca_nhan" ? "Cá nhân" : "Tổ chức"}</Badge>
                </p>
                <div className={`grid ${classification === "to_chuc" ? "grid-cols-2" : "grid-cols-2"} gap-4 pt-2`}>
                  {[
                    { value: "ben_mua" as Role, icon: ShoppingCart, title: "Bên mua", desc: "Khai thác, sử dụng dữ liệu" },
                    { value: "ben_ban" as Role, icon: Store, title: "Bên bán", desc: "Chào bán sản phẩm dữ liệu" },
                    ...(classification === "to_chuc" ? [
                      { value: "trung_gian" as Role, icon: Handshake, title: "Tổ chức trung gian", desc: "Môi giới, kết nối dữ liệu" },
                      { value: "tham_dinh" as Role, icon: ClipboardCheck, title: "Tổ chức thẩm định", desc: "Thẩm định, đánh giá dữ liệu" },
                    ] : []),
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setRole(opt.value);
                        if (classification === "ca_nhan") {
                          setStep("reg_method");
                        } else {
                          setStep("org_type");
                        }
                      }}
                      className={`p-6 rounded-xl border-2 text-center hover:border-info transition-colors ${role === opt.value ? "border-info bg-info/5" : "border-border"}`}
                    >
                      <opt.icon className="w-10 h-10 mx-auto mb-3 text-info" />
                      <p className="font-semibold text-foreground">{opt.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Org Type (only for Tổ chức) */}
            {step === "org_type" && (
              <div className="space-y-4">
                <CardTitle className="text-lg text-center">Chọn phân loại tổ chức</CardTitle>
                <p className="text-sm text-muted-foreground text-center">
                  Vai trò: <Badge variant="secondary">{getRoleLabel()}</Badge>
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  {[
                    { value: "cqnn" as OrgType, icon: Landmark, title: "Cơ quan nhà nước", desc: "Bộ, Sở, Ban, Ngành" },
                    { value: "doanh_nghiep" as OrgType, icon: Building2, title: "Doanh nghiệp", desc: "Công ty, tổ chức kinh tế" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { setOrgType(opt.value); setStep("reg_method"); }}
                      className={`p-6 rounded-xl border-2 text-center hover:border-info transition-colors ${orgType === opt.value ? "border-info bg-info/5" : "border-border"}`}
                    >
                      <opt.icon className="w-10 h-10 mx-auto mb-3 text-info" />
                      <p className="font-semibold text-foreground">{opt.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step: Registration Method */}
            {step === "reg_method" && (
              <div className="space-y-4">
                <CardTitle className="text-lg text-center">Chọn phương thức đăng ký</CardTitle>
                <p className="text-sm text-muted-foreground text-center">
                  Phân loại: <Badge variant="secondary">{classification === "ca_nhan" ? "Cá nhân" : "Tổ chức"}</Badge>
                  {" · "}Vai trò: <Badge variant="secondary">{getRoleLabel()}</Badge>
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <button
                    onClick={() => { setRegMethod("manual"); setStep("info"); }}
                    className={`p-6 rounded-xl border-2 text-center hover:border-info transition-colors ${regMethod === "manual" ? "border-info bg-info/5" : "border-border"}`}
                  >
                    <FileText className="w-10 h-10 mx-auto mb-3 text-info" />
                    <p className="font-semibold text-foreground">Nhập thủ công</p>
                    <p className="text-sm text-muted-foreground mt-1">Điền thông tin đăng ký bằng tay</p>
                  </button>
                  <button
                    onClick={() => { setRegMethod("vneid"); setStep("vneid_auth"); }}
                    className={`p-6 rounded-xl border-2 text-center hover:border-info transition-colors ${regMethod === "vneid" ? "border-info bg-info/5" : "border-border"}`}
                  >
                    <Shield className="w-10 h-10 mx-auto mb-3 text-gold" />
                    <p className="font-semibold text-foreground">Qua VNeID</p>
                    <p className="text-sm text-muted-foreground mt-1">Xác thực bằng định danh điện tử quốc gia</p>
                  </button>
                </div>
              </div>
            )}

            {/* Step: VNeID Authentication */}
            {step === "vneid_auth" && (
              <div className="space-y-5 text-center">
                <CardTitle className="text-lg">Đăng ký qua VNeID</CardTitle>
                <p className="text-sm text-muted-foreground">Xác thực danh tính qua Hệ thống Định danh & Xác thực Điện tử</p>

                {/* VNeID progress steps */}
                <div className="flex items-center justify-center gap-2 my-4">
                  {["Mở VNeID", "Quét QR", "Xác thực", "Hoàn tất"].map((label, i) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        i < vneidStep ? "bg-success text-primary-foreground" :
                        i === vneidStep ? "bg-gold text-foreground" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {i < vneidStep ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
                      </div>
                      {i < 3 && <div className={`w-6 h-0.5 ${i < vneidStep ? "bg-success" : "bg-muted"}`} />}
                    </div>
                  ))}
                </div>

                <div className="py-4">
                  {vneidStep === 0 && !vneidLoading && (
                    <div className="space-y-4">
                      <Smartphone className="w-20 h-20 mx-auto text-info/30" />
                      <p className="text-sm text-muted-foreground">Nhấn nút bên dưới để chuyển hướng tới Hệ thống ĐD&XTĐT</p>
                    </div>
                  )}
                  {vneidStep === 0 && vneidLoading && (
                    <div className="space-y-3">
                      <Smartphone className="w-20 h-20 mx-auto text-info/50" />
                      <p className="text-sm text-muted-foreground">Đang mở ứng dụng VNeID...</p>
                    </div>
                  )}
                  {vneidStep === 1 && (
                    <div className="space-y-3">
                      <div className="w-40 h-40 mx-auto bg-muted rounded-xl flex items-center justify-center border-2 border-dashed border-border">
                        <QrCode className="w-28 h-28 text-foreground/20" />
                      </div>
                      <p className="text-sm text-muted-foreground">Đang quét mã QR...</p>
                    </div>
                  )}
                  {vneidStep === 2 && (
                    <div className="space-y-3">
                      <Loader2 className="w-16 h-16 mx-auto text-info animate-spin" />
                      <p className="text-sm text-muted-foreground">Đang xác thực với Hệ thống ĐD&XTĐT...</p>
                    </div>
                  )}
                  {vneidStep === 3 && (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full bg-success/10 flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-success" />
                      </div>
                      <p className="text-sm text-success font-medium">Xác thực thành công!</p>
                    </div>
                  )}
                </div>

                {!vneidLoading && vneidStep === 0 && (
                  <Button onClick={simulateVNeIDAuth} className="w-full h-11">
                    <Shield className="w-4 h-4 mr-2" />
                    Xác thực qua VNeID
                  </Button>
                )}
              </div>
            )}


            {step === "info" && (classification === "to_chuc" && orgType === "doanh_nghiep") && (
              <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2">
                <CardTitle className="text-lg">Thông tin doanh nghiệp</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Vai trò: <Badge variant="secondary">{getRoleLabel()}</Badge>
                  {regMethod === "vneid" && <Badge className="ml-2 bg-gold/20 text-gold border-gold/30">VNeID</Badge>}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Tên đầy đủ *</Label>
                    <Input placeholder="Công ty Cổ phần FinTech Việt Nam" value={biz.tenDayDu} onChange={(e) => setBiz({...biz, tenDayDu: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tên tiếng Anh</Label>
                    <Input placeholder="FinTech Vietnam JSC" value={biz.tenTiengAnh} onChange={(e) => setBiz({...biz, tenTiengAnh: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mã số thuế *</Label>
                    <Input placeholder="0108234567" value={biz.maSoThue} onChange={(e) => setBiz({...biz, maSoThue: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số ĐKKD *</Label>
                    <Input placeholder="0108234567-001" value={biz.soDKKD} onChange={(e) => setBiz({...biz, soDKKD: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ngày cấp phép</Label>
                    <Input type="date" value={biz.ngayCapPhep} onChange={(e) => setBiz({...biz, ngayCapPhep: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nơi cấp phép</Label>
                    <Input placeholder="Sở KH&ĐT Hà Nội" value={biz.noiCapPhep} onChange={(e) => setBiz({...biz, noiCapPhep: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Vốn điều lệ (VNĐ)</Label>
                    <Input placeholder="50.000.000.000" value={biz.vonDieuLe} onChange={(e) => setBiz({...biz, vonDieuLe: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Loại hình *</Label>
                    <Select value={biz.loaiHinh} onValueChange={(v) => setBiz({...biz, loaiHinh: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn loại hình" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ctcp">Công ty cổ phần</SelectItem>
                        <SelectItem value="tnhh">Công ty TNHH</SelectItem>
                        <SelectItem value="dntn">Doanh nghiệp tư nhân</SelectItem>
                        <SelectItem value="hd">Hợp danh</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ngành nghề *</Label>
                    <Select value={biz.nganhNghe} onValueChange={(v) => setBiz({...biz, nganhNghe: v, linhVucChinh: ""})}>
                      <SelectTrigger><SelectValue placeholder="Chọn ngành nghề" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tai_chinh">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="cong_nghe">Công nghệ thông tin</SelectItem>
                        <SelectItem value="bat_dong_san">Bất động sản</SelectItem>
                        <SelectItem value="san_xuat">Sản xuất - Chế biến</SelectItem>
                        <SelectItem value="thuong_mai">Thương mại - Dịch vụ</SelectItem>
                        <SelectItem value="giao_duc">Giáo dục - Đào tạo</SelectItem>
                        <SelectItem value="y_te">Y tế - Dược phẩm</SelectItem>
                        <SelectItem value="nong_nghiep">Nông nghiệp</SelectItem>
                        <SelectItem value="xay_dung">Xây dựng</SelectItem>
                        <SelectItem value="van_tai">Vận tải - Logistics</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Lĩnh vực chính *</Label>
                    <Select value={biz.linhVucChinh} onValueChange={(v) => setBiz({...biz, linhVucChinh: v})} disabled={!biz.nganhNghe}>
                      <SelectTrigger><SelectValue placeholder={biz.nganhNghe ? "Chọn lĩnh vực" : "Chọn ngành nghề trước"} /></SelectTrigger>
                      <SelectContent>
                        {biz.nganhNghe === "tai_chinh" && <>
                          <SelectItem value="ngan_hang">Ngân hàng</SelectItem>
                          <SelectItem value="chung_khoan">Chứng khoán</SelectItem>
                          <SelectItem value="bao_hiem">Bảo hiểm</SelectItem>
                          <SelectItem value="fintech">FinTech</SelectItem>
                        </>}
                        {biz.nganhNghe === "cong_nghe" && <>
                          <SelectItem value="phan_mem">Phần mềm</SelectItem>
                          <SelectItem value="ai_ml">AI / Machine Learning</SelectItem>
                          <SelectItem value="an_ninh_mang">An ninh mạng</SelectItem>
                          <SelectItem value="dich_vu_cntt">Dịch vụ CNTT</SelectItem>
                        </>}
                        {biz.nganhNghe === "bat_dong_san" && <>
                          <SelectItem value="du_an">Phát triển dự án</SelectItem>
                          <SelectItem value="moi_gioi">Môi giới</SelectItem>
                        </>}
                        {biz.nganhNghe && !["tai_chinh","cong_nghe","bat_dong_san"].includes(biz.nganhNghe) && <>
                          <SelectItem value="linh_vuc_1">Lĩnh vực 1</SelectItem>
                          <SelectItem value="linh_vuc_2">Lĩnh vực 2</SelectItem>
                          <SelectItem value="linh_vuc_khac">Khác</SelectItem>
                        </>}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số nhân viên</Label>
                    <Input placeholder="120" value={biz.soNhanVien} onChange={(e) => setBiz({...biz, soNhanVien: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Năm thành lập</Label>
                    <Input placeholder="2019" value={biz.namThanhLap} onChange={(e) => setBiz({...biz, namThanhLap: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Địa chỉ trụ sở *</Label>
                  <Input placeholder="Tầng 15, Tòa nhà Việt Tower, Số 88 Láng Hạ..." value={biz.diaChi} onChange={(e) => setBiz({...biz, diaChi: e.target.value})} />
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Người đại diện pháp luật</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Họ và tên *</Label>
                    <Input placeholder="Nguyễn Văn An" value={biz.nguoiDaiDien} onChange={(e) => setBiz({...biz, nguoiDaiDien: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Chức vụ *</Label>
                    <Input placeholder="Tổng Giám đốc" value={biz.chucVu} onChange={(e) => setBiz({...biz, chucVu: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email</Label>
                    <Input placeholder="an.nv@fintech.vn" value={biz.emailDD} onChange={(e) => setBiz({...biz, emailDD: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số điện thoại</Label>
                    <Input placeholder="+84 912 345 678" value={biz.sdtDD} onChange={(e) => setBiz({...biz, sdtDD: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quốc tịch</Label>
                    <Select value={biz.quocTich} onValueChange={(v) => setBiz({...biz, quocTich: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn quốc tịch" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Việt Nam">Việt Nam</SelectItem>
                        <SelectItem value="Hoa Kỳ">Hoa Kỳ</SelectItem>
                        <SelectItem value="Nhật Bản">Nhật Bản</SelectItem>
                        <SelectItem value="Hàn Quốc">Hàn Quốc</SelectItem>
                        <SelectItem value="Trung Quốc">Trung Quốc</SelectItem>
                        <SelectItem value="Singapore">Singapore</SelectItem>
                        <SelectItem value="Khác">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Hộ chiếu / CCCD *</Label>
                    <Input placeholder="079...xxx" value={biz.cccd} onChange={(e) => setBiz({...biz, cccd: e.target.value})} />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label>Năm sinh</Label>
                    <Input placeholder="1985" value={biz.namSinh} onChange={(e) => setBiz({...biz, namSinh: e.target.value})} />
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Hồ sơ đính kèm</h3>
                <div className="grid grid-cols-2 gap-3">
                  {["Giấy chứng nhận ĐKKD", "Điều lệ công ty", "BCTC đã kiểm toán", "CMND/CCCD người đại diện", "Giấy phép hoạt động", "Cam kết tuân thủ NĐ 13/2023"].map((doc) => (
                    <div key={doc} className="flex items-center gap-2 p-3 border border-dashed border-border rounded-lg cursor-pointer hover:border-info/50 hover:bg-muted/30 transition-colors">
                      <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground truncate">{doc}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label>Hồ sơ khác</Label>
                  <div className="flex items-center gap-2 p-3 border border-dashed border-border rounded-lg cursor-pointer hover:border-info/50 hover:bg-muted/30 transition-colors">
                    <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-sm text-muted-foreground">Nhấn để tải lên hồ sơ khác (không giới hạn)</span>
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Mục đích sử dụng Sàn DL</h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Lĩnh vực quan tâm</Label>
                    <Select value={biz.linhVucQuanTam} onValueChange={(v) => setBiz({...biz, linhVucQuanTam: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tai_chinh">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="cong_nghe">Công nghệ thông tin</SelectItem>
                        <SelectItem value="bat_dong_san">Bất động sản</SelectItem>
                        <SelectItem value="giao_duc">Giáo dục</SelectItem>
                        <SelectItem value="y_te">Y tế</SelectItem>
                        <SelectItem value="nghien_cuu">Nghiên cứu khoa học</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quy mô sử dụng dự kiến</Label>
                    <Input placeholder="Khoảng 200.000-500.000 lượt gọi API/tháng" value={biz.quyMoSuDung} onChange={(e) => setBiz({...biz, quyMoSuDung: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mục đích cụ thể</Label>
                    <Textarea placeholder="Mô tả mục đích sử dụng dữ liệu từ Sàn DL..." value={biz.mucDichCuThe} onChange={(e) => setBiz({...biz, mucDichCuThe: e.target.value})} rows={3} />
                  </div>
                </div>

                <Button onClick={() => setStep("account")} className="w-full h-11">
                  Tiếp tục <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Step 4: Info - Cá nhân */}
            {step === "info" && classification === "ca_nhan" && (
              <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2">
                <CardTitle className="text-lg">Thông tin cá nhân</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Vai trò: <Badge variant="secondary">{getRoleLabel()}</Badge>
                  {regMethod === "vneid" && <Badge className="ml-2 bg-gold/20 text-gold border-gold/30">VNeID</Badge>}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Họ và tên *</Label>
                    <Input placeholder="Nguyễn Văn An" value={individual.hoTen} onChange={(e) => setIndividual({...individual, hoTen: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ngày sinh *</Label>
                    <Input type="date" value={individual.ngaySinh} onChange={(e) => setIndividual({...individual, ngaySinh: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Giới tính *</Label>
                    <Select value={individual.gioiTinh} onValueChange={(v) => setIndividual({...individual, gioiTinh: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn giới tính" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nam">Nam</SelectItem>
                        <SelectItem value="nu">Nữ</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quốc tịch</Label>
                    <Select value={individual.quocTich} onValueChange={(v) => setIndividual({...individual, quocTich: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn quốc tịch" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Việt Nam">Việt Nam</SelectItem>
                        <SelectItem value="Hoa Kỳ">Hoa Kỳ</SelectItem>
                        <SelectItem value="Nhật Bản">Nhật Bản</SelectItem>
                        <SelectItem value="Hàn Quốc">Hàn Quốc</SelectItem>
                        <SelectItem value="Trung Quốc">Trung Quốc</SelectItem>
                        <SelectItem value="Singapore">Singapore</SelectItem>
                        <SelectItem value="Khác">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số CCCD / Hộ chiếu *</Label>
                    <Input placeholder="079xxxxxxxxx" value={individual.cccd} onChange={(e) => setIndividual({...individual, cccd: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ngày cấp CCCD</Label>
                    <Input type="date" value={individual.ngayCapCCCD} onChange={(e) => setIndividual({...individual, ngayCapCCCD: e.target.value})} />
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <Label>Nơi cấp CCCD</Label>
                    <Input placeholder="Cục Cảnh sát QLHC về TTXH" value={individual.noiCapCCCD} onChange={(e) => setIndividual({...individual, noiCapCCCD: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Địa chỉ thường trú *</Label>
                  <Input placeholder="Số 10, Nguyễn Trãi, Thanh Xuân, Hà Nội" value={individual.diaChi} onChange={(e) => setIndividual({...individual, diaChi: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Email liên hệ *</Label>
                    <Input type="email" placeholder="email@gmail.com" value={individual.email} onChange={(e) => setIndividual({...individual, email: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số điện thoại *</Label>
                    <Input placeholder="+84 912 345 678" value={individual.sdt} onChange={(e) => setIndividual({...individual, sdt: e.target.value})} />
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Nghề nghiệp & Công tác</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Nghề nghiệp</Label>
                    <Select value={individual.ngheNghiep} onValueChange={(v) => setIndividual({...individual, ngheNghiep: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn nghề nghiệp" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ky_su">Kỹ sư / Lập trình viên</SelectItem>
                        <SelectItem value="nghien_cuu">Nghiên cứu / Học thuật</SelectItem>
                        <SelectItem value="kinh_doanh">Kinh doanh / Freelancer</SelectItem>
                        <SelectItem value="nhan_vien_vp">Nhân viên văn phòng</SelectItem>
                        <SelectItem value="sinh_vien">Sinh viên</SelectItem>
                        <SelectItem value="nha_bao">Nhà báo / Truyền thông</SelectItem>
                        <SelectItem value="tu_do">Lao động tự do</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nơi công tác / Học tập</Label>
                    <Input placeholder="Công ty ABC / Đại học XYZ" value={individual.noiCongTac} onChange={(e) => setIndividual({...individual, noiCongTac: e.target.value})} />
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Hồ sơ đính kèm</h3>
                <div className="grid grid-cols-2 gap-3">
                  {["CMND / CCCD (mặt trước)", "CMND / CCCD (mặt sau)"].map((doc) => (
                    <div key={doc} className="flex items-center gap-2 p-3 border border-dashed border-border rounded-lg cursor-pointer hover:border-info/50 hover:bg-muted/30 transition-colors">
                      <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground truncate">{doc}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label>Hồ sơ khác</Label>
                  <div className="flex items-center gap-2 p-3 border border-dashed border-border rounded-lg cursor-pointer hover:border-info/50 hover:bg-muted/30 transition-colors">
                    <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span className="text-sm text-muted-foreground">Nhấn để tải lên hồ sơ khác</span>
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Mục đích sử dụng Sàn DL</h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Lĩnh vực quan tâm</Label>
                    <Select value={individual.linhVucQuanTam} onValueChange={(v) => setIndividual({...individual, linhVucQuanTam: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tai_chinh">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="cong_nghe">Công nghệ thông tin</SelectItem>
                        <SelectItem value="bat_dong_san">Bất động sản</SelectItem>
                        <SelectItem value="giao_duc">Giáo dục</SelectItem>
                        <SelectItem value="y_te">Y tế</SelectItem>
                        <SelectItem value="nghien_cuu">Nghiên cứu khoa học</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mục đích cụ thể</Label>
                    <Textarea placeholder="Mô tả mục đích sử dụng dữ liệu từ Sàn DL..." value={individual.mucDichSuDung} onChange={(e) => setIndividual({...individual, mucDichSuDung: e.target.value})} rows={3} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quy mô sử dụng dự kiến</Label>
                    <Input placeholder="Khoảng 1.000-5.000 lượt/tháng" value={individual.quyMoDuKien} onChange={(e) => setIndividual({...individual, quyMoDuKien: e.target.value})} />
                  </div>
                </div>

                <Button onClick={() => setStep("account")} className="w-full h-11">
                  Tiếp tục <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Step 4: Info - CQNN */}
            {step === "info" && (classification === "to_chuc" && orgType === "cqnn") && (
              <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2">
                <CardTitle className="text-lg">Thông tin cơ quan nhà nước</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Vai trò: <Badge variant="secondary">{getRoleLabel()}</Badge>
                  {regMethod === "vneid" && <Badge className="ml-2 bg-gold/20 text-gold border-gold/30">VNeID</Badge>}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Tên cơ quan *</Label>
                    <Input placeholder="Bộ Công an" value={gov.tenCoQuan} onChange={(e) => setGov({...gov, tenCoQuan: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mã định danh *</Label>
                    <Input placeholder="BOCONGAN-001" value={gov.maDinhDanh} onChange={(e) => setGov({...gov, maDinhDanh: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Cấp cơ quan *</Label>
                    <Select value={gov.capCoQuan} onValueChange={(v) => setGov({...gov, capCoQuan: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn cấp" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bo">Bộ / Cơ quan ngang Bộ</SelectItem>
                        <SelectItem value="tinh">Cấp Tỉnh / Thành phố</SelectItem>
                        <SelectItem value="xa">Cấp Xã / Phường</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Lĩnh vực *</Label>
                    <Select value={gov.linhVuc} onValueChange={(v) => setGov({...gov, linhVuc: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="an_ninh">An ninh - Quốc phòng</SelectItem>
                        <SelectItem value="tai_chinh">Tài chính - Ngân sách</SelectItem>
                        <SelectItem value="giao_duc">Giáo dục - Đào tạo</SelectItem>
                        <SelectItem value="y_te">Y tế</SelectItem>
                        <SelectItem value="cong_thuong">Công Thương</SelectItem>
                        <SelectItem value="khcn">Khoa học - Công nghệ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Địa chỉ *</Label>
                  <Input placeholder="Số 44 Yết Kiêu, Hoàn Kiếm, Hà Nội" value={gov.diaChi} onChange={(e) => setGov({...gov, diaChi: e.target.value})} />
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Người đại diện</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Họ và tên *</Label>
                    <Input value={gov.nguoiDaiDien} onChange={(e) => setGov({...gov, nguoiDaiDien: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Chức vụ *</Label>
                    <Input value={gov.chucVu} onChange={(e) => setGov({...gov, chucVu: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email công vụ *</Label>
                    <Input value={gov.email} onChange={(e) => setGov({...gov, email: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Số điện thoại</Label>
                    <Input value={gov.sdt} onChange={(e) => setGov({...gov, sdt: e.target.value})} />
                  </div>
                </div>

                <Separator />
                <h3 className="font-semibold text-base text-info">Mục đích sử dụng</h3>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label>Lĩnh vực quan tâm</Label>
                    <Select value={gov.linhVucQuanTam} onValueChange={(v) => setGov({...gov, linhVucQuanTam: v})}>
                      <SelectTrigger><SelectValue placeholder="Chọn lĩnh vực" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tai_chinh">Tài chính - Ngân hàng</SelectItem>
                        <SelectItem value="cong_nghe">Công nghệ thông tin</SelectItem>
                        <SelectItem value="bat_dong_san">Bất động sản</SelectItem>
                        <SelectItem value="giao_duc">Giáo dục</SelectItem>
                        <SelectItem value="y_te">Y tế</SelectItem>
                        <SelectItem value="nghien_cuu">Nghiên cứu khoa học</SelectItem>
                        <SelectItem value="khac">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mục đích sử dụng Sàn DL</Label>
                    <Textarea placeholder="Tra cứu, xác thực thông tin công dân phục vụ giải quyết TTHC..." value={gov.mucDichSuDung} onChange={(e) => setGov({...gov, mucDichSuDung: e.target.value})} rows={3} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Quy mô dự kiến</Label>
                    <Input placeholder="50.000-100.000 lượt/tháng" value={gov.quyMoDuKien} onChange={(e) => setGov({...gov, quyMoDuKien: e.target.value})} />
                  </div>
                </div>

                <Button onClick={() => setStep("account")} className="w-full h-11">
                  Tiếp tục <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Step 5: Account */}
            {step === "account" && (
              <div className="space-y-5">
                <CardTitle className="text-lg text-center">Tạo tài khoản đăng nhập</CardTitle>
                <p className="text-base text-muted-foreground text-center">Nhập email và mật khẩu, sau đó chọn phương thức xác thực.</p>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Email đăng nhập *</Label>
                    <Input type="email" placeholder="email@company.vn" value={account.email} onChange={(e) => setAccount({...account, email: e.target.value})} className="h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mật khẩu *</Label>
                    <Input type="password" placeholder="Tối thiểu 8 ký tự" value={account.password} onChange={(e) => setAccount({...account, password: e.target.value})} className="h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Xác nhận mật khẩu *</Label>
                    <Input type="password" placeholder="Nhập lại mật khẩu" value={account.confirmPassword} onChange={(e) => setAccount({...account, confirmPassword: e.target.value})} className="h-11" />
                  </div>
                  <div className="flex items-start gap-2">
                    <Checkbox id="terms" />
                    <Label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                      Tôi đồng ý với <span className="text-info font-medium">Điều khoản sử dụng</span> và <span className="text-info font-medium">Chính sách bảo mật</span> của Sàn Dữ liệu Quốc gia
                    </Label>
                  </div>

                  {/* Verification Method Selection */}
                  <Separator />
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Chọn phương thức xác thực</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setVerifyMethod("captcha")}
                        className={`p-3 rounded-lg border-2 text-center transition-colors ${verifyMethod === "captcha" ? "border-info bg-info/5" : "border-border hover:border-info/50"}`}
                      >
                        <Shield className="w-5 h-5 mx-auto mb-1 text-info" />
                        <p className="text-sm font-medium text-foreground">Mã Captcha</p>
                        <p className="text-xs text-muted-foreground">Nhập mã xác thực hình ảnh</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerifyMethod("otp")}
                        className={`p-3 rounded-lg border-2 text-center transition-colors ${verifyMethod === "otp" ? "border-info bg-info/5" : "border-border hover:border-info/50"}`}
                      >
                        <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-info" />
                        <p className="text-sm font-medium text-foreground">Mã OTP</p>
                        <p className="text-xs text-muted-foreground">Gửi mã xác thực qua email</p>
                      </button>
                    </div>

                    {/* Captcha Section - only if captcha selected */}
                    {verifyMethod === "captcha" && (
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-semibold text-info">Mã xác thực (Captcha)</Label>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={generateCaptcha}
                            disabled={captchaLoading}
                            className="text-xs"
                          >
                            {captchaLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <RefreshCw className="w-3 h-3 mr-1" />}
                            {captchaGenerated ? "Lấy mã mới" : "Lấy mã captcha"}
                          </Button>
                        </div>
                        {captchaGenerated && (
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0 px-4 py-2 rounded-lg bg-muted border border-border select-none">
                              <span className="text-xl font-mono font-bold tracking-[0.3em] text-foreground" style={{ textDecoration: "line-through", textDecorationColor: "hsl(var(--muted-foreground) / 0.3)" }}>
                                {captchaCode}
                              </span>
                            </div>
                            <Input
                              placeholder="Nhập mã captcha"
                              value={captchaInput}
                              onChange={(e) => setCaptchaInput(e.target.value)}
                              className="h-11 flex-1"
                              maxLength={6}
                            />
                          </div>
                        )}
                        {!captchaGenerated && (
                          <p className="text-xs text-muted-foreground">Nhấn "Lấy mã captcha" để nhận mã xác thực.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <Button onClick={handleSubmitAccount} className="w-full h-11" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {verifyMethod === "captcha" ? "Xác thực & Đăng ký" : "Gửi mã OTP xác thực"}
                </Button>
              </div>
            )}

            {/* Step 6: OTP */}
            {step === "otp" && (
              <div className="space-y-5 text-center">
                <CardTitle className="text-lg">Xác thực OTP</CardTitle>
                <p className="text-base text-muted-foreground">Nhập mã OTP 6 số đã gửi tới <strong>{account.email}</strong></p>
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} className="w-11 h-11" />)}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button onClick={handleVerifyOTP} className="w-full h-11" disabled={loading || otp.length !== 6}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Xác thực & Đăng ký
                </Button>
                <Button variant="ghost" className="w-full text-base text-muted-foreground" onClick={() => toast.info("Đã gửi lại mã OTP")}>
                  Gửi lại mã OTP
                </Button>
              </div>
            )}

            {/* Done */}
            {step === "done" && (
              <div className="text-center space-y-5 py-4">
                <div className="flex justify-center">
                  <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle2 className="w-12 h-12 text-success" />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Đăng ký thành công!</h2>
                  <p className="text-base text-muted-foreground mt-2 max-w-sm mx-auto">
                    Hồ sơ của bạn đã được ghi nhận. Hệ thống sẽ xét duyệt và thông báo kết quả qua email.
                  </p>
                </div>
                <Button onClick={() => navigate("/login")} className="w-full h-11">
                  Quay lại đăng nhập
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {step === "classification" && (
          <p className="text-center text-sm text-primary-foreground/50 mt-4">
            Đã có tài khoản? <Link to="/login" className="text-gold hover:underline">Đăng nhập</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Register;
