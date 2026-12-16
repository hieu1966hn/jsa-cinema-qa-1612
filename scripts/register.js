// scripts/register.js - Đăng ký tài khoản Demo lưu vào LocalStorage
// Chỉ dùng cú pháp JSA Buổi 1–6: không dùng RegExp, kiểm tra độ dài >= 6 và trùng email.

// [GV cho sẵn] Sau khi đăng ký xong, chuyển sang đăng nhập và nhớ trang cần quay lại (tham số redirect)
const trangSauDangKy = new URLSearchParams(window.location.search).get("redirect") || "index.html";

if (localStorage.getItem("currentUser")) {
  window.location.href = "./index.html";
}

function docDanhSachTaiKhoan() {
  const chuoi = localStorage.getItem("users");
  if (!chuoi) {
    return [];
  }
  try {
    const danhSach = JSON.parse(chuoi);
    if (Array.isArray(danhSach)) {
      return danhSach;
    }
    return [];
  } catch (loi) {
    return [];
  }
}

const registerForm = document.getElementById("registerForm");
const registerError = document.getElementById("registerError");

if (registerForm) {
  registerForm.addEventListener("submit", function (suKien) {
    suKien.preventDefault();
    registerError.textContent = "";

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    if (username.length < 6) {
      registerError.textContent = "Tên hiển thị cần có từ 6 ký tự trở lên.";
      return;
    }

    if (email === "" || email.indexOf("@") === -1) {
      registerError.textContent = "Vui lòng nhập email giả lập hợp lệ (ví dụ: hocvien@vidu.com).";
      return;
    }

    if (password.length < 6) {
      registerError.textContent = "Mật khẩu demo cần có từ 6 ký tự trở lên.";
      return;
    }

    const danhSach = docDanhSachTaiKhoan();
    for (let i = 0; i < danhSach.length; i = i + 1) {
      if (danhSach[i].email === email) {
        registerError.textContent = "Email demo này đã được đăng ký trước đó.";
        return;
      }
    }

    danhSach.push({
      username: username,
      email: email,
      password: password
    });

    localStorage.setItem("users", JSON.stringify(danhSach));
    window.location.href = "./login.html?redirect=" + encodeURIComponent(trangSauDangKy);
  });
}
