import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Smartphone, QrCode, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  { title: "Mở ứng dụng VNeID", desc: "Mở ứng dụng VNeID trên điện thoại của bạn" },
  { title: "Quét mã QR", desc: "Sử dụng VNeID để quét mã QR bên dưới" },
  { title: "Xác nhận trên VNeID", desc: "Xác nhận yêu cầu đăng nhập trên ứng dụng VNeID" },
  { title: "Đăng nhập thành công", desc: "Đã xác thực thành công qua VNeID" },
];

const VNeIDLogin = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setLoading(true);
      setTimeout(() => {
        setCurrentStep((s) => s + 1);
        setLoading(false);
      }, 1500);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-navy-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <button onClick={() => navigate("/login")} className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground mb-8 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Quay lại đăng nhập
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full border-2 border-gold flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-gold" />
          </div>
          <h1 className="text-2xl font-bold text-primary-foreground">Đăng nhập bằng VNeID</h1>
          <p className="text-sm text-primary-foreground/60 mt-2">Xác thực danh tính điện tử quốc gia</p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                i < currentStep ? "bg-success text-primary-foreground" :
                i === currentStep ? "bg-gold text-foreground" :
                "bg-navy-light text-primary-foreground/50"
              }`}>
                {i < currentStep ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${i < currentStep ? "bg-success" : "bg-navy-light"}`} />
              )}
            </div>
          ))}
        </div>

        <Card className="border-0 shadow-xl">
          <CardContent className="p-8 text-center space-y-6">
            <h2 className="text-lg font-semibold text-foreground">{steps[currentStep].title}</h2>
            <p className="text-sm text-muted-foreground">{steps[currentStep].desc}</p>

            {currentStep === 0 && (
              <div className="flex justify-center">
                <Smartphone className="w-24 h-24 text-info/30" />
              </div>
            )}

            {currentStep === 1 && (
              <div className="flex justify-center">
                <div className="w-48 h-48 bg-muted rounded-xl flex items-center justify-center border-2 border-dashed border-border">
                  <QrCode className="w-32 h-32 text-foreground/20" />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex justify-center">
                <Loader2 className="w-16 h-16 text-info animate-spin" />
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="w-12 h-12 text-success" />
                </div>
              </div>
            )}

            <Button onClick={handleNext} className="w-full h-11" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {currentStep === steps.length - 1 ? "Vào Sàn Dữ liệu" : "Tiếp tục"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VNeIDLogin;
