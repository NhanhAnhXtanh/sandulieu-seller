

## Plan: Kiểm tra so khớp Use Case (mức giao dịch) và xuất file Word

### Bối cảnh
- User cung cấp file `SanDuLieu_-_Use_case-3.docx` chứa danh sách use case chi tiết tới mức **giao dịch (transaction)**
- Cần so khớp với hệ thống seller portal hiện có (34 file trong `src/pages/seller/`)
- Kết quả xuất ra file **Word (.docx)** chuyên nghiệp
- Lọc bỏ các UC mobile (chỉ check web)

### Các bước thực hiện

**Bước 1: Parse file Use Case**
- Copy file upload vào `/tmp/` rồi dùng `pandoc` hoặc Python zipfile để trích xuất nội dung text từ docx
- Phân tích cấu trúc: Use Case ID, tên, actor, các transaction (giao dịch) chi tiết

**Bước 2: Rà soát hệ thống hiện tại**
- Đọc từng file seller page để xác định chức năng UI cụ thể đã có (buttons, forms, dialogs, tabs, tables...)
- Map từng transaction trong use case với chức năng tương ứng trên giao diện

**Bước 3: Phân loại kết quả**
- **Đã đáp ứng**: UC + transaction đã có giao diện tương ứng, ghi rõ route và component
- **Đáp ứng một phần**: UC có nhưng thiếu một số transaction
- **Chưa đáp ứng**: UC hoàn toàn chưa có, kèm đề xuất bổ sung cụ thể (module nào, menu nào)

**Bước 4: Xuất file Word**
- Dùng `docx` (npm) để tạo file Word chuyên nghiệp với:
  - Trang bìa + tóm tắt thống kê
  - Bảng UC đã đáp ứng (có cột transaction)
  - Bảng UC chưa đáp ứng + đề xuất
  - Bảng tổng hợp module cần bổ sung
- Output: `/mnt/documents/BaoCao_SoKhop_UseCase_BenBan_ChiTiet.docx`

### Lưu ý
- Không thay đổi code hiện tại
- Chỉ lọc UC web, bỏ qua UC mobile
- Kiểm tra tới mức giao dịch (transaction), không chỉ mức use case tổng

