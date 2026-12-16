// scripts/navbar.js - Thanh điều hướng theo trạng thái đăng nhập (dùng textContent, không nối chuỗi HTML)
// v2.2: thêm link Tìm kiếm (search.html) trên mọi buổi; giữ nguyên Xem sau + Hồ sơ (B08/Showcase).

function taoLinkNut(chu, href, lop) {
  const a = document.createElement("a");
  a.href = href;
  a.className = lop;
  a.textContent = chu;
  return a;
}

function capNhatThanhDieuHuong() {
  const khungTaiKhoan = document.getElementById("navAccountArea");
  if (!khungTaiKhoan) {
    return;
  }
  khungTaiKhoan.textContent = "";

  khungTaiKhoan.appendChild(taoLinkNut("Tìm kiếm", "./search.html", "btn btn-secondary btn-small"));

  const nguoiDung = docNguoiDungHienTai();
  if (nguoiDung) {
    if (typeof docDanhSachXemSau === "function" && window.location.pathname.indexOf("B07") === -1) {
      const soPhim = docDanhSachXemSau(nguoiDung.email).length;
      khungTaiKhoan.appendChild(taoLinkNut("Danh sách của tôi (" + soPhim + ")", "./watchlist.html", "btn btn-secondary btn-small"));

      const hopNguoiDung = document.createElement("a");
      hopNguoiDung.className = "user-pill";
      hopNguoiDung.href = "./profile.html";
      const anhDaiDien = document.createElement("img");
      anhDaiDien.src = typeof anhDaiDienCua === "function" ? anhDaiDienCua(nguoiDung.email) : "./images/default-avatar.svg";
      anhDaiDien.alt = "Ảnh đại diện";
      const tenHienThi = document.createElement("span");
      tenHienThi.textContent = nguoiDung.username;
      hopNguoiDung.appendChild(anhDaiDien);
      hopNguoiDung.appendChild(tenHienThi);
      khungTaiKhoan.appendChild(hopNguoiDung);
    } else {
      const hopNguoiDung = document.createElement("div");
      hopNguoiDung.className = "user-pill";
      const anhDaiDien = document.createElement("img");
      anhDaiDien.src = "./images/default-avatar.svg";
      anhDaiDien.alt = "Ảnh đại diện";
      const tenHienThi = document.createElement("span");
      tenHienThi.textContent = nguoiDung.username;
      hopNguoiDung.appendChild(anhDaiDien);
      hopNguoiDung.appendChild(tenHienThi);
      khungTaiKhoan.appendChild(hopNguoiDung);
    }

    const nutDangXuat = document.createElement("button");
    nutDangXuat.type = "button";
    nutDangXuat.className = "btn btn-secondary btn-small";
    nutDangXuat.textContent = "Đăng xuất";
    nutDangXuat.addEventListener("click", function () {
      localStorage.removeItem("currentUser");
      window.location.href = "./index.html";
    });
    khungTaiKhoan.appendChild(nutDangXuat);
  } else {
    khungTaiKhoan.appendChild(taoLinkNut("Đăng nhập", duongDanDangNhap(), "btn btn-secondary btn-small"));
    khungTaiKhoan.appendChild(taoLinkNut("Đăng ký", "./register.html", "btn btn-primary btn-small"));
  }
}

capNhatThanhDieuHuong();
