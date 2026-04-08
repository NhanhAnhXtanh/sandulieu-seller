import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Search, TrendingUp, Building2, ArrowRight, Shield, CheckCircle2 } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login
    navigate("/");
  };

  const handleVNeIDLogin = () => {
    navigate("/vneid-login");
  };

  const demoRoles = [
    {
      icon: Search,
      title: "Bên mua",
      desc: "Khai thác, sử dụng dữ liệu",
      color: "bg-info",
      path: "/",
    },
    {
      icon: TrendingUp,
      title: "Bên bán",
      desc: "Chào bán sản phẩm dữ liệu",
      color: "bg-success",
      path: "/seller",
    },
    {
      icon: Building2,
      title: "CB-SĐL",
      desc: "Cán bộ vận hành Sàn",
      color: "bg-gold",
      path: "/",
    },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-gradient flex-col justify-between p-10 text-primary-foreground relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-navy-light/20 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-navy-light/10 translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="w-12 h-12 rounded-full border-2 border-gold flex items-center justify-center">
              <Shield className="w-6 h-6 text-gold" />
            </div>
            <div>
              <p className="text-base font-medium opacity-80">TRUNG TÂM DỮ LIỆU QUỐC GIA</p>
              <p className="text-xl font-bold">Sàn Dữ liệu Quốc gia</p>
            </div>
          </div>

          <div className="space-y-6">
            <span className="inline-block px-3 py-1 text-sm font-medium border border-gold rounded-full text-gold">
              Nền tảng dữ liệu quốc gia
            </span>
            <h1 className="text-4xl font-bold leading-tight">
              Đăng nhập vào<br />
              <span className="text-gold">Sàn Dữ liệu Quốc gia</span>
            </h1>
            <p className="text-base opacity-80 max-w-md leading-relaxed">
              Một tài khoản duy nhất — truy cập toàn bộ dịch vụ dữ liệu CQNN, sản phẩm dữ liệu thương mại và tiện ích nghiệp vụ theo vai trò của bạn.
            </p>

            <div className="space-y-3 pt-4">
              {[
                "Đăng nhập một lần (SSO) qua VNeID cho công dân",
                "Xác thực 2 yếu tố (2FA) cho tài khoản tổ chức",
                "Tuân thủ Nghị định 13/2023 và Luật BVDLCN 2025",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-base opacity-90">
                  <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative z-10 text-sm opacity-50">© 2026 Trung tâm Dữ liệu Quốc gia</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Đăng nhập</h2>
            <p className="text-base text-muted-foreground mt-1">
              Chưa có tài khoản?{" "}
              <Link to="/register" className="font-semibold text-info hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>

          {/* VNeID Button */}
          <Button
            variant="outline"
            className="w-full h-12 text-base font-medium border-2"
            onClick={handleVNeIDLogin}
          >
            <Shield className="w-5 h-5 mr-2 text-info" />
            Đăng nhập bằng VNeID
          </Button>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-sm text-muted-foreground uppercase tracking-wider">Hoặc tiếp tục với tài khoản</span>
            <Separator className="flex-1" />
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>Tên đăng nhập / Email / Số ĐKKD</Label>
              <Input
                placeholder="vd: nguyenvana@company.vn"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label>Mật khẩu</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v as boolean)}
                />
                <Label htmlFor="remember" className="text-base text-muted-foreground cursor-pointer">
                  Ghi nhớ đăng nhập
                </Label>
              </div>
              <Link to="/forgot-password" className="text-base font-medium text-info hover:underline">
                Quên mật khẩu?
              </Link>
            </div>

            <Button type="submit" className="w-full h-12 text-base font-medium">
              Đăng nhập
            </Button>
          </form>

          {/* Demo Role Cards */}
          <div className="space-y-3 pt-2">
            <p className="text-sm text-muted-foreground uppercase tracking-wider text-center">
              Truy cập nhanh theo vai trò (DEMO)
            </p>
            {demoRoles.map((role) => (
              <button
                key={role.title}
                onClick={() => navigate(role.path)}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:border-info/50 hover:bg-muted/50 transition-colors group"
              >
                <div className={`w-10 h-10 rounded-lg ${role.color} flex items-center justify-center`}>
                  <role.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-base font-semibold text-foreground">{role.title}</p>
                  <p className="text-sm text-muted-foreground">{role.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-info transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
