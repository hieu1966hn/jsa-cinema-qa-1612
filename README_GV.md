# HƯỚNG DẪN GIẢNG VIÊN – JSA BÀI 8: MINDX CINEMA & AI FEATURE (BẢN ANSWER)

- **Dùng ở buổi:** Web Developer Advanced (`JSA`) – **Bài 8: Hoàn thiện MindX Cinema & AI Feature**.
- **Mở file nào trước:** Mở thư mục `JSA_B08_Cinema_AI_Answer` bằng **VS Code Live Server** hoặc `npx serve .`, mở `index.html` trên Chrome và bật sẵn **DevTools -> Network** + **Console**.
- **Thiết kế kỹ thuật & bảo mật (`P0-6`, `S7`):**
  - Bỏ hoàn toàn chatbot cũ; thay bằng tính năng **"Gợi ý phim theo tâm trạng"** (ô gõ tự do + 4 nút nhanh: *Vui vẻ, Hồi hộp, Thư giãn, Truyền cảm hứng*).
  - Khóa Gemini nhập vào `<input type="password" autocomplete="off">`, chỉ đọc vào biến cục bộ trong RAM khi bấm gọi, không lưu `localStorage`/`sessionStorage`/cookie, đóng trang là mất.
  - Gửi khóa qua HTTP Header `x-goog-api-key` (tuyệt đối không gắn `?key=` lên URL để không lộ trên URL tab Network). Hằng model đặt tại `scripts/config.js`: `GEMINI_MODEL = "gemini-2.5-flash"`.
  - Ép `generationConfig.responseMimeType = "application/json"`, dùng `lamSachJson()` + `try...catch` + so khớp tên phim bằng `.trim().toLowerCase()` chỉ trong danh sách phim đang hiện trên trang.
  - Luôn hiển thị dòng nhắc: **`"Gợi ý do AI tạo, có thể chưa đúng"`**. Có nút **"Chế độ demo"** và tự bật Demo khi ô khóa trống hoặc khi chạy trên `*.github.io`.
- **Bảng 5 ca kiểm thử chuẩn trên lớp (LP Bài 8 – 40 phút):**
  1. **Bình thường:** Chọn/gõ *"Vui vẻ"*, *"Hồi hộp"* hoặc *"Truyền cảm hứng"* -> Trang lọc và hiện tối đa 3 thẻ phim mở có trong danh sách.
  2. **Để trống:** Xóa trắng ô tâm trạng rồi bấm *"Gợi ý phim"* -> Trang hiện đúng câu **`"Chưa gợi ý được, mời chọn thể loại"`**.
  3. **Lạc đề:** Gõ *"giải bài toán giúp tôi"* vào ô tự do -> AI/Demo trả `{"phim": []}` -> Trang hiện đúng câu **`"Chưa gợi ý được, mời chọn thể loại"`**.
  4. **Lỗi mạng:** Nhập một chuỗi vào ô khóa, chuyển tab Network sang chế độ **Offline** rồi bấm *"Gợi ý phim"* -> `fetch().catch()` bắt lỗi và hiện **`"Chưa gợi ý được, mời chọn thể loại"`**.
  5. **Sai khóa:** Bật lại mạng, nhập khóa giả `FAKE_DEMO_KEY_123` vào ô password rồi bấm *"Gợi ý phim"* -> Gemini trả lỗi `400/403`, trang hiện **`"Chưa gợi ý được, mời chọn thể loại"`** mà không làm văng ứng dụng.
- **Cách Golive lên GitHub Pages (15 phút đầu buổi):**
  - Học viên kiểm tra lần cuối trong code **không chứa khóa API**, commit lên repository GitHub của MindX Cinema, vào **Settings -> Pages -> Deploy from a branch (`main`)**; khi mở link `https://<ten-tk>.github.io/<ten-repo>/`, Chế độ Demo tự động hoạt động mượt mà không cần khóa.

## Cập nhật v2.1 – Xem sau (Watchlist) & trang Tài khoản
- `detail.html` có nút **"Lưu vào Xem sau"**; `batTatXemSau(email, idPhim)` thêm/bỏ id phim trong `localStorage["watchlist_" + email]` (mỗi tài khoản một danh sách; chưa đăng nhập bấm nút → chuyển sang đăng nhập rồi quay lại).
- `watchlist.html` (chặn khi chưa đăng nhập) liệt kê phim đã lưu, có nút "Bỏ khỏi danh sách" và "Xóa hết".
- `profile.html`: thống kê (phim đã lưu, đã chấm, bình luận), đổi **tên hiển thị** (cập nhật cả `users` và `currentUser`, không chép mật khẩu), danh sách bình luận của tôi.
- Khối AI (gợi ý theo tâm trạng) **không đổi**; 5 ca kiểm thử AI vẫn như v2.
