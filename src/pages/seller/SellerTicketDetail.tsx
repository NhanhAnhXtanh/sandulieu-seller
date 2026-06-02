import { useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Send, CheckCircle2, Plus, X, Tag as TagIcon, UserCheck, Paperclip, FileText, Handshake, CalendarIcon, Building2, User, Smile, Image as ImageIcon, AtSign, HelpCircle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { ticketsSeed, TicketStatus } from "./SellerTickets";
import { toast } from "sonner";

type Attachment = { name: string; size: number };
type Msg = { id: number; author: string; org?: string; role: "Bên mua" | "Bên bán"; date: string; content: string; attachments?: Attachment[]; internal?: boolean };

// Tài khoản seller đang đăng nhập (mock)
const CURRENT_SELLER = { name: "Trần Thị Mai", org: "Sàn Dữ liệu Việt" };

const initialMsgs: Msg[] = [
  { id: 1, author: "Nguyễn Văn Hùng", org: "VietinBank", role: "Bên mua", date: "05/05/2026 09:30", content: "Chào shop, mình gọi API /credit-score thấy trả về 500 với một số mã DN cụ thể (mã 0312345678). Nhờ shop hỗ trợ kiểm tra giúp." },
  { id: 2, author: "Trần Thị Mai", org: "Sàn Dữ liệu Việt", role: "Bên bán", date: "05/05/2026 10:15", content: "Cảm ơn anh đã phản hồi. Bên em đang kiểm tra và sẽ cập nhật trong vòng 24h ạ." },
];

const statusBadge: Record<TicketStatus, string> = {
  "Mới": "bg-info text-info-foreground",
  "Đang xử lý": "bg-warning text-warning-foreground",
  "Đóng": "bg-muted text-muted-foreground",
  "Chờ xác nhận GD": "bg-info text-info-foreground",
  "Tạo giao dịch": "bg-success text-success-foreground",
  "Từ chối": "bg-destructive text-destructive-foreground",
  "Hết hạn": "bg-muted text-muted-foreground",
};

const SellerTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ticket = ticketsSeed.find(t => t.id === id) || ticketsSeed[0];

  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [msgs, setMsgs] = useState<Msg[]>(initialMsgs);
  const [reply, setReply] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [priority, setPriority] = useState(ticket.priority);
  const [category, setCategory] = useState(ticket.category);
  const [assignee] = useState(CURRENT_SELLER.name);
  const [tags, setTags] = useState<string[]>(["Quan trọng"]);
  const [newTag, setNewTag] = useState("");
  const [showTxn, setShowTxn] = useState(false);
  const [replyTab, setReplyTab] = useState<"reply" | "note">("reply");

  const closed = status === "Đóng" || status === "Hết hạn" || status === "Từ chối";
  const readonly = closed;

  // Transaction form
  const [txn, setTxn] = useState<{ code: string; expiry?: Date; sellerNote: string }>({
    code: `GD-${Date.now().toString().slice(-6)}`,
    expiry: undefined,
    sellerNote: "",
  });

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const arr: Attachment[] = Array.from(files).map(f => ({ name: f.name, size: f.size }));
    setAttachments(prev => [...prev, ...arr]);
  };

  const handleSend = () => {
    if (!reply.trim() && attachments.length === 0) return;
    const isNote = replyTab === "note";
    setMsgs(prev => [...prev, {
      id: Date.now(), author: CURRENT_SELLER.name, org: CURRENT_SELLER.org, role: "Bên bán",
      date: new Date().toLocaleString("vi-VN"), content: reply.trim(),
      attachments: attachments.length ? attachments : undefined,
      internal: isNote,
    }]);
    setReply("");
    setAttachments([]);
    if (!isNote && status === "Mới") setStatus("Đang xử lý");
    toast.success(isNote ? "Đã lưu ghi chú nội bộ" : "Đã gửi phản hồi");
  };

  const requestMoreInfo = () => {
    setMsgs(prev => [...prev, {
      id: Date.now(), author: CURRENT_SELLER.name, org: CURRENT_SELLER.org, role: "Bên bán",
      date: new Date().toLocaleString("vi-VN"),
      content: "Để hỗ trợ chính xác, bên em cần thêm thông tin: mã giao dịch, thời điểm phát sinh lỗi và ảnh chụp màn hình (nếu có). Mong anh/chị bổ sung giúp em ạ.",
    }]);
    if (status === "Mới") setStatus("Đang xử lý");
    toast.success("Đã gửi yêu cầu bổ sung thông tin");
  };

  const handleClose = () => {
    setStatus("Đóng");
    toast.success("Đã đóng ticket");
  };

  const submitTxn = () => {
    if (!txn.expiry) {
      toast.error("Vui lòng nhập thời hạn hiệu lực");
      return;
    }
    setStatus("Chờ xác nhận GD");
    setShowTxn(false);
    toast.success("Đã gửi giao dịch chờ bên mua xác nhận");
  };

  const addTag = () => {
    const t = newTag.trim();
    if (!t || tags.includes(t)) return;
    setTags(prev => [...prev, t]);
    setNewTag("");
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/seller/tickets")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách ticket
      </button>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="font-mono font-semibold text-info">{ticket.id}</span>
              <Badge className={statusBadge[status]}>{status}</Badge>
              <Badge variant="outline">{priority}</Badge>
              <Badge variant="outline">{category}</Badge>
            </div>
            <CardTitle className="text-xl">
              <Link to={`/seller/products/${ticket.productId}`} className="text-info hover:underline">{ticket.product}</Link>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Yêu cầu bởi <span className="font-medium">{ticket.requester}</span> · {ticket.requestDate}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {status === "Đang xử lý" && (
              <Button className="gap-2" onClick={() => setShowTxn(true)}>
                <Handshake className="w-4 h-4" /> Khởi tạo giao dịch
              </Button>
            )}
            {(status === "Chờ xác nhận GD" || status === "Tạo giao dịch") && (
              <Button asChild variant="outline" className="gap-2">
                <Link to={`/transactions/GD-240501/confirm`}>
                  <Handshake className="w-4 h-4" /> Xem trang xác nhận GD (bên mua)
                </Link>
              </Button>
            )}
            {!readonly && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Đóng ticket
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Xác nhận đóng ticket?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Sau khi đóng, ticket sẽ chuyển sang chế độ chỉ xem và không thể phản hồi thêm.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Hủy</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClose}>Đóng ticket</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-lg">Trao đổi</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {msgs.map(m => (
              <div key={m.id} className={`p-3 rounded-lg border-l-4 ${m.internal ? "border-gold bg-gold/5" : m.role === "Bên bán" ? "border-info bg-info/5" : "border-muted bg-muted/30"}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    {m.author}
                    {m.org && <span className="text-xs font-normal text-muted-foreground"> · {m.org}</span>}
                    <span className="text-xs font-normal text-muted-foreground"> · {m.role}</span>
                    {m.internal && <Badge variant="outline" className="text-[10px] border-gold text-gold">Ghi chú nội bộ</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">{m.date}</p>
                </div>
                <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                {m.attachments && m.attachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.attachments.map((a, i) => (
                      <Badge key={i} variant="outline" className="gap-1 font-normal">
                        <Paperclip className="w-3 h-3" /> {a.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!readonly && (
              <div className="border rounded-lg p-3 space-y-3">
                <Tabs value={replyTab} onValueChange={(v) => setReplyTab(v as "reply" | "note")}>
                  <TabsList>
                    <TabsTrigger value="reply">Phản hồi</TabsTrigger>
                    <TabsTrigger value="note">Ghi chú nội bộ</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Textarea
                  rows={3}
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder={replyTab === "note" ? "Nhập ghi chú nội bộ (chỉ bên bán nhìn thấy)..." : "Nhập nội dung phản hồi..."}
                  className="border-0 focus-visible:ring-0 p-0 resize-none"
                />
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((a, i) => (
                      <Badge key={i} variant="outline" className="gap-1 font-normal">
                        <Paperclip className="w-3 h-3" /> {a.name}
                        <button onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <input ref={fileRef} type="file" multiple className="hidden" onChange={e => { handleFiles(e.target.files); if (fileRef.current) fileRef.current.value = ""; }} />
                    <button type="button" onClick={() => fileRef.current?.click()} title="Đính kèm tệp"><Paperclip className="w-4 h-4 hover:text-foreground" /></button>
                    <button type="button" title="Chèn icon" onClick={() => setReply(r => r + " 🙂")}><Smile className="w-4 h-4 hover:text-foreground" /></button>
                    <button type="button" title="Đính kèm ảnh" onClick={() => fileRef.current?.click()}><ImageIcon className="w-4 h-4 hover:text-foreground" /></button>
                    <button type="button" title="Gắn thẻ người dùng" onClick={() => setReply(r => r + " @")}><AtSign className="w-4 h-4 hover:text-foreground" /></button>
                  </div>
                  <div className="flex items-center gap-2">
                    {replyTab === "reply" && (
                      <Button variant="outline" size="sm" className="gap-1" onClick={requestMoreInfo}>
                        <HelpCircle className="w-4 h-4" /> Yêu cầu thêm thông tin
                      </Button>
                    )}
                    <Button size="sm" onClick={handleSend} className="gap-1">
                      <Send className="w-4 h-4" /> {replyTab === "note" ? "Lưu ghi chú" : "Gửi phản hồi"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><UserCheck className="w-4 h-4" /> Người xử lý</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-info" />
                </div>
                <div>
                  <p className="font-medium">{assignee}</p>
                  <p className="text-xs text-muted-foreground">{CURRENT_SELLER.org} · Tài khoản đang đăng nhập</p>
                </div>
              </div>
            </CardContent>
          </Card>


          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><TagIcon className="w-4 h-4" /> Tag & Phân loại</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">Độ ưu tiên</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)} disabled={readonly}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Thấp", "Trung bình", "Cao", "Khẩn cấp"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Phân loại</Label>
                <Select value={category} onValueChange={setCategory} disabled={readonly}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Hỗ trợ kỹ thuật", "Lỗi dữ liệu", "Yêu cầu tính năng", "Tư vấn sử dụng", "Khác"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Tag tùy chỉnh</Label>
                <div className="flex flex-wrap gap-1 mb-2">
                  {tags.map(t => (
                    <Badge key={t} variant="outline" className="gap-1">
                      {t}
                      {!readonly && <button onClick={() => setTags(prev => prev.filter(x => x !== t))}><X className="w-3 h-3" /></button>}
                    </Badge>
                  ))}
                </div>
                {!readonly && (
                  <div className="flex gap-2">
                    <Input value={newTag} onChange={e => setNewTag(e.target.value)} placeholder="Thêm tag mới..." onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())} />
                    <Button size="icon" variant="outline" onClick={addTag}><Plus className="w-4 h-4" /></Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Transaction Dialog — đồng bộ với màn xác nhận của bên mua */}
      <Dialog open={showTxn} onOpenChange={setShowTxn}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Handshake className="w-5 h-5" /> Khởi tạo giao dịch</DialogTitle>
            <DialogDescription>Bên mua sẽ nhận được yêu cầu xác nhận với đúng nội dung dưới đây.</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 text-sm">
            {/* Thông tin giao dịch */}
            <section>
              <h4 className="font-semibold mb-3">Thông tin giao dịch</h4>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Mã giao dịch</span><span className="col-span-2 font-mono">{txn.code}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Trạng thái</span><span className="col-span-2"><Badge className="bg-foreground text-background">Chờ bên mua xác nhận</Badge></span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Ngày tạo</span><span className="col-span-2">{new Date().toLocaleString("vi-VN")}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Ticket nguồn</span><span className="col-span-2 font-mono text-info">{ticket.id}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Người tạo giao dịch</span><span className="col-span-2">Trần Thị Mai</span></div>
              </div>
            </section>

            <Separator />

            {/* Bên bán & Bên mua */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border rounded-lg p-4 space-y-2">
                <p className="font-semibold flex items-center gap-2 mb-2 text-info"><Building2 className="w-4 h-4" /> Bên bán</p>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Loại</span><span className="col-span-2">Tổ chức</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Tên</span><span className="col-span-2">CTCP Dữ liệu Tài chính Việt</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">MST</span><span className="col-span-2">0312345678</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Địa chỉ</span><span className="col-span-2">Tầng 12, Tòa Sunwah, 115 Nguyễn Huệ, Q.1, TP.HCM</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Email</span><span className="col-span-2">contract@datafin.vn</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">SĐT</span><span className="col-span-2">028.3822.1234</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Đại diện pháp luật</span><span className="col-span-2">Trần Thị Mai - Tổng Giám đốc</span></div>
              </div>
              <div className="border rounded-lg p-4 space-y-2">
                <p className="font-semibold flex items-center gap-2 mb-2 text-info"><User className="w-4 h-4" /> Bên mua</p>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Loại</span><span className="col-span-2">Tổ chức</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Tên</span><span className="col-span-2">{ticket.requester}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">MST</span><span className="col-span-2">0100111948</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Địa chỉ</span><span className="col-span-2">108 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Email</span><span className="col-span-2">procurement@vietinbank.vn</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">SĐT</span><span className="col-span-2">024.3942.1030</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Đại diện pháp luật</span><span className="col-span-2">Nguyễn Văn Hùng - Phó TGĐ</span></div>
              </div>
            </section>

            <Separator />

            {/* Sản phẩm dữ liệu */}
            <section>
              <p className="font-semibold flex items-center gap-2 mb-3 text-info"><FileText className="w-4 h-4" /> Sản phẩm dữ liệu</p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Tên sản phẩm</span><span className="col-span-2">{ticket.product}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Mã sản phẩm</span><span className="col-span-2">{ticket.productId}</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Định dạng</span><span className="col-span-2">API</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Phiên bản</span><span className="col-span-2">v1.2.0</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Danh mục</span><span className="col-span-2">Tài chính – Tín dụng</span></div>
                <div className="grid grid-cols-3 gap-2"><span className="text-muted-foreground">Tần suất cập nhật</span><span className="col-span-2">Realtime</span></div>
              </div>
            </section>

            <Separator />

            {/* Form điều chỉnh thêm */}
            <section className="space-y-3">
              <h4 className="font-semibold">Bổ sung từ bên bán</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Thời hạn hiệu lực giao dịch *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !txn.expiry && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {txn.expiry ? format(txn.expiry, "dd/MM/yyyy") : <span>dd/mm/yyyy</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={txn.expiry} onSelect={(d) => setTxn({ ...txn, expiry: d })} initialFocus className="p-3 pointer-events-auto" />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label className="text-xs">Tài liệu đính kèm</Label>
                  <Button variant="outline" className="w-full gap-2"><Paperclip className="w-4 h-4" /> Thêm tài liệu</Button>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs">Ghi chú thêm bên bán</Label>
                  <Textarea rows={2} value={txn.sellerNote} onChange={e => setTxn({ ...txn, sellerNote: e.target.value })} placeholder="Bổ sung thông tin liên hệ, điều khoản..." />
                </div>
              </div>
            </section>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTxn(false)}>Hủy</Button>
            <Button onClick={submitTxn}>Gửi giao dịch</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerTicketDetail;
