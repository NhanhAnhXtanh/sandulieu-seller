import { useEffect, useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { generateOtp } from "@/data/eContracts";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  party: "Bên mua" | "Bên bán";
  signer: string;
  channel?: "email" | "sms";
  contact: string;
  onConfirmed: (info: { otpRef: string; signedAt: string; ip: string; device: string }) => void;
  title?: string;
}

const OtpSignDialog = ({ open, onOpenChange, party, signer, channel = "sms", contact, onConfirmed, title }: Props) => {
  const [otp, setOtp] = useState("");
  const [generated, setGenerated] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(120);

  useEffect(() => {
    if (!open) return;
    const code = generateOtp();
    setGenerated(code);
    setOtp("");
    setSecondsLeft(120);
    toast.info(`OTP đã gửi tới ${contact}: ${code}`, { duration: 8000 });
  }, [open, contact]);

  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [open]);

  const handleConfirm = () => {
    if (otp.length !== 6) {
      toast.error("Vui lòng nhập đủ 6 chữ số OTP");
      return;
    }
    if (secondsLeft === 0) {
      toast.error("OTP đã hết hạn, vui lòng gửi lại");
      return;
    }
    if (otp !== generated) {
      toast.error("OTP không chính xác");
      return;
    }
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    onConfirmed({
      otpRef: `OTP-${Date.now().toString().slice(-6)}`,
      signedAt: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      ip: "118.69." + Math.floor(Math.random() * 200) + "." + Math.floor(Math.random() * 200),
      device: navigator.userAgent.includes("Mac") ? "Safari / macOS" : "Chrome / Windows",
    });
    onOpenChange(false);
  };

  const resend = () => {
    const code = generateOtp();
    setGenerated(code);
    setSecondsLeft(120);
    toast.info(`OTP mới đã gửi tới ${contact}: ${code}`, { duration: 8000 });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-info" /> {title || "Ký xác nhận điện tử"}
          </DialogTitle>
          <DialogDescription>
            {party} · <span className="font-medium text-foreground">{signer}</span> đang thực hiện ký điện tử bằng OTP.
            Mã OTP là chữ ký điện tử có giá trị pháp lý theo Luật Giao dịch điện tử.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {channel === "sms" ? <Smartphone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            Mã OTP đã gửi tới: <span className="font-medium text-foreground">{contact}</span>
          </div>
          <div className="flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp}>
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map(i => <InputOTPSlot key={i} index={i} />)}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <div className="flex items-center justify-between text-sm">
            <Badge variant="outline">Còn hiệu lực: {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}</Badge>
            <Button variant="link" size="sm" onClick={resend} disabled={secondsLeft > 90}>Gửi lại OTP</Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
          <Button onClick={handleConfirm}>Ký xác nhận</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OtpSignDialog;
