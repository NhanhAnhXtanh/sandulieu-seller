import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { ArrowLeft, Mail, KeyRound, CheckCircle2, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";

type Step = "email" | "otp" | "reset" | "done";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
      toast.success("Mã OTP đã được gửi tới " + email);
    }, 1500);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("reset");
      toast.success("Xác thực OTP thành công!");
    }, 1000);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Mật khẩu không khớp!");
      return;
    }
    if (password.length < 8) {
      toast.error("Mật khẩu phải có ít nhất 8 ký tự!");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("done");
      toast.success("Đặt lại mật khẩu thành công!");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-navy-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/login")} className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground mb-8 text-base">
          <ArrowLeft className="w-4 h-4" />
          Quay lại đăng nhập
        </button>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full border-2 border-gold flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-gold" />
          </div>
        </div>

        <Card className="border-0 shadow-xl animate-fade-in">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              {step === "email" && "Quên mật khẩu"}
              {step === "otp" && "Xác thực OTP"}
              {step === "reset" && "Đặt lại mật khẩu"}
              {step === "done" && "Hoàn tất!"}
            </CardTitle>
            <CardDescription>
              {step === "email" && "Nhập email đã đăng ký để nhận mã OTP"}
              {step === "otp" && `Nhập mã OTP 6 số đã gửi tới ${email}`}
              {step === "reset" && "Nhập mật khẩu mới cho tài khoản của bạn"}
              {step === "done" && "Mật khẩu đã được đặt lại thành công"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === "email" && (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="flex justify-center mb-2">
                  <Mail className="w-12 h-12 text-info/30" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input placeholder="email@company.vn" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="h-11" />
                </div>
                <Button type="submit" className="w-full h-11" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Gửi mã OTP
                </Button>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      {[0,1,2,3,4,5].map(i => (
                        <InputOTPSlot key={i} index={i} className="w-11 h-11" />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button type="submit" className="w-full h-11" disabled={loading || otp.length !== 6}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Xác thực
                </Button>
                <Button type="button" variant="ghost" className="w-full text-base text-muted-foreground" onClick={() => toast.info("Đã gửi lại mã OTP")}>
                  Gửi lại mã OTP
                </Button>
              </form>
            )}

            {step === "reset" && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="flex justify-center mb-2">
                  <KeyRound className="w-12 h-12 text-info/30" />
                </div>
                <div className="space-y-2">
                  <Label>Mật khẩu mới</Label>
                  <Input type="password" placeholder="Tối thiểu 8 ký tự" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label>Xác nhận mật khẩu</Label>
                  <Input type="password" placeholder="Nhập lại mật khẩu" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="h-11" />
                </div>
                <Button type="submit" className="w-full h-11" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Đặt lại mật khẩu
                </Button>
              </form>
            )}

            {step === "done" && (
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                  </div>
                </div>
                <Button onClick={() => navigate("/login")} className="w-full h-11">
                  Đăng nhập ngay
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
