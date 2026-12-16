// scripts/login.js - Đăng nhập tài khoản Demo (CHỈ để học, không dùng mật khẩu thật)
// Bảo mật dữ liệu: currentUser chỉ lưu { username, email }, KHÔNG chép mật khẩu sang currentUser.

// [GV cho sẵn] Trang cần quay lại sau khi đăng nhập, ví dụ login.html?redirect=detail.html%3Fid%3D2
// Luôn nối "./" ở đầu để chỉ quay về trang trong cùng thư mục (không nhảy sang địa chỉ lạ).
const trangQuayLai = new URLSearchParams(window.location.search).get("redirect") || "index.html";
const linkSangDangKy = document.getElementById("toRegister");
if (linkSangDangKy) {
  linkSangDangKy.href = "./register.html?redirect=" + encodeURIComponent(trangQuayLai);
}

if (localStorage.getItem("currentUser")) {
  window.location.href = "./" + trangQuayLai;
}

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

if (loginForm) {
  loginForm.addEventListener("submit", function (suKien) {
    suKien.preventDefault();
    loginError.textContent = "";

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    const chuoiUsers = localStorage.getItem("users");
    if (!chuoiUsers) {
      loginError.textContent = "Chưa có tài khoản nào trên trình duyệt này. Mời em đăng ký trước.";
      return;
    }

    let danhSach = [];
    try {
      danhSach = JSON.parse(chuoiUsers);
    } catch (loi) {
      danhSach = [];
    }

    let timThay = null;
    for (let i = 0; i < danhSach.length; i = i + 1) {
      if (danhSach[i].email === email && danhSach[i].password === password) {
        timThay = danhSach[i];
        break;
      }
    }

    if (!timThay) {
      loginError.textContent = "Email hoặc mật khẩu chưa đúng.";
      return;
    }

    // Chỉ lưu username và email vào currentUser, tuyệt đối không lưu password
    const phienDangNhap = {
      username: timThay.username,
      email: timThay.email
    };
    localStorage.setItem("currentUser", JSON.stringify(phienDangNhap));
    window.location.href = "./" + trangQuayLai;
  });
}
