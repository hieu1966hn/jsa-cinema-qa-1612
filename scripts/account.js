// scripts/account.js - Hàm dùng chung về tài khoản demo (JSA v2.1)
// [GV cho sẵn] Học viên chưa cần tự viết; chỉ cần đọc và biết gọi: docNguoiDungHienTai(), yeuCauDangNhap(), duongDanDangNhap().
// CẢNH BÁO: tài khoản demo lưu trong localStorage, chỉ để học luồng đăng nhập. Không dùng mật khẩu thật.
// currentUser chỉ chứa { username, email }, không chứa mật khẩu.

// Trả về { username, email } của người đang đăng nhập; chưa đăng nhập thì trả về null
function docNguoiDungHienTai() {
  const chuoi = localStorage.getItem("currentUser");
  if (!chuoi) {
    return null;
  }
  try {
    const u = JSON.parse(chuoi);
    if (u && u.email) {
      return u;
    }
    return null;
  } catch (loi) {
    return null;
  }
}

// Tạo đường dẫn tới trang đăng nhập và nhớ trang hiện tại để quay lại sau khi đăng nhập
function duongDanDangNhap() {
  const trangHienTai = window.location.pathname.split("/").pop() + window.location.search;
  return "./login.html?redirect=" + encodeURIComponent(trangHienTai || "index.html");
}

// Chặn trang khi chưa đăng nhập (auth guard): chưa đăng nhập thì chuyển sang login.html, đã đăng nhập thì trả về người dùng
function yeuCauDangNhap() {
  const nguoiDung = docNguoiDungHienTai();
  if (!nguoiDung) {
    window.location.href = duongDanDangNhap();
    return null;
  }
  return nguoiDung;
}

// Đọc một mảng từ localStorage; không có hoặc hỏng thì trả về mảng rỗng
function docMangJson(khoa) {
  const chuoi = localStorage.getItem(khoa);
  if (!chuoi) {
    return [];
  }
  try {
    const mang = JSON.parse(chuoi);
    if (Array.isArray(mang)) {
      return mang;
    }
    return [];
  } catch (loi) {
    return [];
  }
}

// Danh sách phim "Xem sau" riêng của từng tài khoản: khóa watchlist_<email>, lưu mảng id phim (dạng chuỗi)
function docDanhSachXemSau(email) {
  return docMangJson("watchlist_" + email);
}

function luuDanhSachXemSau(email, mangId) {
  localStorage.setItem("watchlist_" + email, JSON.stringify(mangId));
}
