// scripts/profile.js - Trang Tài khoản (profile.html): thống kê, đổi tên hiển thị, danh sách "Bình luận của tôi".
// Trang bị chặn khi chưa đăng nhập (yeuCauDangNhap). Tài khoản demo lưu localStorage, chỉ để học.
const nguoiDungHoSo = yeuCauDangNhap();

// [GV cho sẵn] Tìm tài khoản trong danh sách users theo email
function timTaiKhoan(danhSach, email) {
  for (let i = 0; i < danhSach.length; i = i + 1) {
    if (danhSach[i].email === email) {
      return danhSach[i];
    }
  }
  return null;
}

// [GV cho sẵn] Hiện tên, email và số phim đã lưu
function hienHoSo() {
  document.getElementById("pfName").textContent = nguoiDungHoSo.username;
  document.getElementById("pfEmail").textContent = nguoiDungHoSo.email;
  document.getElementById("pfInputName").value = nguoiDungHoSo.username;
  document.getElementById("statWatchlist").textContent = String(docDanhSachXemSau(nguoiDungHoSo.email).length);
}

// Đổi tên hiển thị: cập nhật ở cả danh sách users (tìm theo email) và currentUser; trả về lỗi (chuỗi) hoặc "" nếu thành công
function luuTenHienThi(tenMoi) {
  if (tenMoi.length < 6) {
    return "Tên hiển thị cần từ 6 ký tự trở lên.";
  }
  const danhSach = docMangJson("users");
  const taiKhoan = timTaiKhoan(danhSach, nguoiDungHoSo.email);
  if (taiKhoan) {
    taiKhoan.username = tenMoi;
  }
  localStorage.setItem("users", JSON.stringify(danhSach));
  nguoiDungHoSo.username = tenMoi;
  localStorage.setItem("currentUser", JSON.stringify({ username: tenMoi, email: nguoiDungHoSo.email }));
  return "";
}

function xuLyLuuHoSo(suKien) {
  suKien.preventDefault();
  const ketQua = luuTenHienThi(document.getElementById("pfInputName").value.trim());
  document.getElementById("pfError").textContent = ketQua;
  if (ketQua === "") {
    hienHoSo();
    capNhatThanhDieuHuong();
    document.getElementById("pfMsg").textContent = "Đã lưu. Tên mới hiện ở thanh trên và ở bình luận mới.";
  } else {
    document.getElementById("pfMsg").textContent = "";
  }
}

// [GV cho sẵn] Thống kê số phim đã chấm, số bình luận và liệt kê bình luận của tôi
function hienHoatDong(danhSachPhim) {
  const email = nguoiDungHoSo.email;
  const khung = document.getElementById("myComments");
  khung.textContent = "";
  let soBinhLuan = 0;
  let soPhimDaCham = 0;

  for (let i = 0; i < danhSachPhim.length; i = i + 1) {
    const phim = danhSachPhim[i];
    const id = String(phim.id);
    const dsBinhLuan = docMangJson("comments-" + id);
    for (let j = 0; j < dsBinhLuan.length; j = j + 1) {
      if (dsBinhLuan[j].email === email) {
        soBinhLuan = soBinhLuan + 1;
        const muc = document.createElement("div");
        muc.className = "comment-item";
        const than = document.createElement("div");
        const link = document.createElement("a");
        link.className = "comment-author";
        link.href = "./watch.html?id=" + encodeURIComponent(id);
        link.textContent = phim.title;
        const chu = document.createElement("p");
        chu.className = "comment-text";
        chu.textContent = dsBinhLuan[j].content;
        than.appendChild(link);
        than.appendChild(chu);
        muc.appendChild(than);
        khung.appendChild(muc);
      }
    }
    const chuoiDiem = localStorage.getItem("ratings-" + id);
    if (chuoiDiem && JSON.parse(chuoiDiem)[email]) {
      soPhimDaCham = soPhimDaCham + 1;
    }
  }
  if (soBinhLuan === 0) {
    const p = document.createElement("p");
    p.className = "comment-text";
    p.textContent = "Em chưa viết bình luận nào.";
    khung.appendChild(p);
  }
  document.getElementById("statComments").textContent = String(soBinhLuan);
  document.getElementById("statRatings").textContent = String(soPhimDaCham);
}

if (nguoiDungHoSo) {
  hienHoSo();
  document.getElementById("profileForm").addEventListener("submit", xuLyLuuHoSo);
  taiPhimRoiXuLy(hienHoatDong);
}
