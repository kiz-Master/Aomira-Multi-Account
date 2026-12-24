AOMIRA MULTI ACCOUNT V2.1 — HƯỚNG DẪN WINDOWS (64-BIT)
===================================================

1. CHUẨN BỊ
- Đây là mã nguồn ZIP, không phải file cài đặt EXE có sẵn.
- Cài Node.js bản LTS 64-bit từ https://nodejs.org/ (khuyên dùng Node.js 24 LTS).
  Mở bộ cài, bấm Next, giữ nguyên các tùy chọn mặc định, Install, Finish.
- Nếu đã cài Node.js từ trước, không cần cài lại nếu phiên bản phù hợp.
- Giải nén ZIP bằng chuột phải > Extract All (Giải nén tất cả).
  Ví dụ: giải nén vào D:\Q\AomiraMultiAccount_V21_Source
  Thư mục dự án bên trong là AomiraMultiAccountV21.
  Phải nhìn thấy package.json, main.js, index.html trong thư mục đó.

2. MỞ CMD ĐÚNG THƯ MỤC
Mở thư mục AomiraMultiAccountV21 trong File Explorer.
Bấm vào thanh địa chỉ trên cùng, gõ cmd, nhấn Enter.
Hoặc mở Command Prompt, chạy:
  cd /d "D:\Q\AomiraMultiAccount_V21_Source\AomiraMultiAccountV21"
Nếu dùng đường dẫn khác, thay bằng đường dẫn thực tế.
Kiểm tra:
  node -v
  npm -v
  dir
Phải thấy package.json. Nếu node/npm không nhận diện, cài Node.js rồi mở lại CMD.

3. CÀI THƯ VIỆN VÀ CHẠY THỬ (LẦN ĐẦU)
Gõ từng lệnh, nhấn Enter và đợi lệnh hoàn tất:
  npm install
  npm run check
  npm start
Lệnh npm install cần Internet và có thể mất vài phút.
Không đóng CMD trong khi thử app. Dùng nút Thoát để kết thúc.
Lần sau chỉ cần npm start nếu chưa tạo bộ cài.

4. TẠO FILE CÀI ĐẶT EXE
Thoát app đang chạy, trở lại CMD, gõ:
  npm run dist
Đợi kết thúc. Mở thư mục dist:
  explorer dist
Tìm file Setup .exe (tên chứa Aomira Multi Account V2 và phiên bản 2.1.0).
Nhấp đôi > chọn thư mục cài > Install > Finish.
Bộ cài chưa ký số; Windows có thể cảnh báo. Chỉ chạy nếu bạn đã xác minh
đây là file tự đóng gói từ mã nguồn đã kiểm tra. Không tắt antivirus.
Nếu build lỗi, gửi ảnh lỗi CMD (che mọi thông tin nhạy cảm).
Không cần dùng npm start sau khi cài thành công.

5. SỬ DỤNG
- Có 6 hồ sơ riêng biệt: cookie, cache, localStorage tách riêng.
- Mở: mở cửa sổ game chính thức; tự nhập tài khoản game.
- Hiện: đưa cửa sổ profile đang mở lên màn hình.
- Ẩn: giấu cửa sổ, profile vẫn được tính đang hoạt động.
  Game có thể giảm tốc hoặc ngắt kết nối khi ẩn; app không can thiệp.
- Dừng: đóng cửa sổ game, đóng các kết nối của profile và giữ dữ liệu phiên.
  Khi mở lại, việc còn đăng nhập phụ thuộc website.
- Cấu hình: đổi tên profile và cài mạng. Cần dừng profile trước.
- Ẩn xuống khay: mở lại từ biểu tượng gần đồng hồ Windows (có thể nằm dưới ^).
  Nhấp đúp biểu tượng để mở trình quản lý; chuột phải để mở menu.
- Dừng tất cả: đóng các phiên đang chạy.
- Thoát: đóng ứng dụng và tất cả cửa sổ game.
- Đóng bằng X trên cửa sổ quản lý hoặc cửa sổ game sẽ ẩn, không dừng.
- Tối đa 6 profile đang chạy: 1–3 trực tiếp, 4–6 HTTP proxy; mỗi nhóm tối đa 3, kể cả đang ẩn.
  Profile 4–6 chưa cấu hình proxy không thể mở. Không tự động đăng nhập lại.
- Chỉ chạy đồng thời khi nhà phát hành cho phép và hai nhóm thực sự có IP công cộng khác nhau.
  Ứng dụng kiểm soát nhóm cấu hình, không xác minh IP đầu ra thực tế.

6. HTTP PROXY (CHỈ DÙNG KHI ĐƯỢC PHÉP)
- Dừng profile muốn cấu hình; chọn Cấu hình.
- Bật Sử dụng HTTP proxy.
- Điền riêng IP/Host, cổng, tên đăng nhập và mật khẩu theo thông tin nhà cung cấp.
- Không dán nguyên chuỗi IP:PORT:USER:PASS vào một ô.
- Bấm Lưu cấu hình, sau đó Mở.
- Để trống mật khẩu khi chỉnh tên nếu host, cổng, user không đổi.
- Profile 1–3 chỉ dùng kết nối trực tiếp. Profile 4–6 chỉ mở khi đã bật HTTP proxy.
  Nhập cùng thông tin proxy cho profile 4, 5, 6 nếu sử dụng một proxy mua thêm.
  Có thể tắt proxy và lưu để xóa cấu hình cũ; profile 4–6 khi đó không thể mở.
- Nếu proxy không xác thực được: dừng, kiểm tra lại host/cổng/username/password.
- Không tự động chuyển sang kết nối trực tiếp khi proxy lỗi.
- Chỉ chọn dịch vụ proxy tin cậy. HTTP proxy không mã hóa riêng đường kết nối
  tới máy chủ proxy; HTTPS của trang game vẫn được kiểm tra chứng chỉ bình thường.
- Proxy áp dụng cho lưu lượng Chromium theo session; không phải VPN toàn máy.
  Không bảo đảm mọi giao thức ngoài luồng HTTP(S) đều qua proxy.
- Không dùng proxy để lách giới hạn IP, nhận thưởng nhiều lần hoặc vi phạm điều khoản.

7. DỮ LIỆU VÀ AN TOÀN
- Không có mật khẩu thật nào trong ZIP.
- Mật khẩu proxy lưu bằng Electron safeStorage/Windows DPAPI, không lưu văn bản rõ.
  Username và host là thông tin cấu hình thông thường.
- Mật khẩu game không được chương trình thu thập hay tự điền.
  Website/Chromium có thể lưu cookie phiên; không chia sẻ dữ liệu profile.
- Dữ liệu nằm trong %APPDATA%\Aomira Multi Account V2 (tên thư mục có thể
  tùy môi trường Electron). Tìm profiles-v2.json trong thư mục dữ liệu này.
- Không sao chép tệp cấu hình sang máy/tài khoản Windows khác để dùng mật khẩu cũ.
- V2.1 giữ nguyên tên app, app ID và partition của V2 để sử dụng dữ liệu V2 trên cùng máy và tài khoản Windows.
  Nếu trước đây profile 1–3 đã bật proxy, hãy mở Cấu hình để tắt trước khi mở.
  Không nhập dữ liệu đăng nhập từ V1.
- Game cập nhật trên máy chủ: thường chỉ cần đóng/mở lại profile. Không phải build lại
  nếu game không đổi yêu cầu trình duyệt. Cập nhật Electron định kỳ.
- Không có bot, macro, tự động chơi, thay đổi mã game, chống phát hiện hay bỏ qua TLS.
- App chỉ cho phép chuyển trang chính đến HTTPS thuộc aomira.net; cửa sổ bật lên
  và quyền nhạy cảm bị chặn. Một số tính năng yêu cầu cửa sổ ngoài có thể không chạy.
- Đây là ứng dụng độc lập, không phải sản phẩm chính thức của nhà phát hành.
  Điều khoản: https://www.aomira.net/terms
  Trang game: https://play.aomira.net/

8. KIỂM TRA SAU KHI CÀI
- Mở 1 profile và đăng nhập; mở profile khác và kiểm tra cookie độc lập.
- Ẩn profile, mở lại bằng nút Hiện, xác nhận trạng thái.
- Mở 3 profile trực tiếp. Profile 4 chưa cài proxy không thể mở. Sau khi cấu hình đúng
  cho profile 4–6, thử mở cả hai nhóm nếu nhà phát hành cho phép. Kiểm tra IP thực tế.
- Thử 1 proxy được phép với dữ liệu của bạn, rồi kiểm tra mạng và đăng nhập.
- Thoát app, mở lại, xác nhận tên và cấu hình được giữ (mật khẩu không hiển thị).
- Kiểm tra biểu tượng khay, menu chuột phải, thoát toàn bộ.
- Không thử tài khoản thật nếu nhà phát hành chưa đồng ý sử dụng app bên thứ ba.
