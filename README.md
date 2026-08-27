# National Data Hub - Bên bán

Sử dụng Shadcn UI để vẽ lại cho tôi hệ thống Sàn dữ liêu quốc gia dựa trên mẫu có sẵn đính kèm trong ảnh. Giữ nguyên bộ màu chủ đạo, bố cục và các thông tin như mẫu
Các luồng nghiệp vụ chính:
1. Màn đăng nhập (ảnh 1)
- Đăng nhập bằng VNeID thì sẽ chuyển sang app VNeID (mô phỏng các bước cho tới khi đăng nhập thành công bằng phương thức này)
- Đăng nhập bằng tài khoản
- Quên mật khẩu: 
2. Đăng ký tài khoản
- Phân loại: Cơ quan nhà nước, Doanh nghiệp
- Vai trò: Bên mua/ Bên bán
- Thông tin đăng ký cho doanh nghiệp cần đảm bảo có các trường thông tin như trong ảnh 2
- Thông tin đăng ký cho cơ quan nhà nước (CQNN): tự động gen các thông tin phù hợp với đặc thù của cqnn
- Ngoài các thông tin chi tiết trên cần đăng ký thông tin đăng nhập cho tài khoản: mặc định sử dụng email - pass. Sẽ nhập email => gửi OTP về email => Xác thực OTP => đúng mới có thể đăng ký tài khoản thành công
- Đăng ký xong sẽ hiển thị thông báo đã đăng ký thành công và chờ duyệt
3. Quên mật khẩu: Cần nhập email => gửi OTP về email => xác thực OTP => nếu đúng thì cho đặt lại mật khẩu

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://sandulieu-seller.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4824adf4-e663-4c84-bbca-56c49ec87f67).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
