// scripts/home.js - Trang chủ MindX Cinema v2.2: Hero động, tìm kiếm, lọc thể loại tự động & các khu vực danh mục CSS Grid

let danhSachPhimGoc = [];
let danhSachPhimDangHien = [];
let theLoaiDangChon = "Tất cả";

function hienThongBaoTrangThai(noiDung, loai) {
  const thanhTrangThai = document.getElementById("apiStatusBanner");
  if (!thanhTrangThai) {
    return;
  }
  if (!noiDung || noiDung === "") {
    thanhTrangThai.textContent = "";
    thanhTrangThai.className = "status-banner hidden";
    return;
  }
  thanhTrangThai.textContent = noiDung;
  thanhTrangThai.className = loai === "error" ? "status-banner status-error" : "status-banner status-fallback";
}

function capNhatHeroNoiBat(danhSach) {
  if (!Array.isArray(danhSach) || danhSach.length === 0) {
    return;
  }
  const viTri = new Date().getDate() % danhSach.length;
  const phim = danhSach[viTri];

  const badge = document.getElementById("heroBadge");
  const title = document.getElementById("heroTitle");
  const desc = document.getElementById("heroDesc");
  const poster = document.getElementById("heroPoster");
  const watchBtn = document.getElementById("heroWatchBtn");
  const infoBtn = document.getElementById("heroInfoBtn");

  if (badge) {
    badge.textContent = phim.category + " · Độ tuổi " + phim.ageRating + " · " + String(phim.year);
  }
  if (title) {
    title.textContent = phim.title;
  }
  if (desc) {
    desc.textContent = phim.overview;
  }
  if (poster) {
    poster.alt = "Khung hình phim " + phim.title;
    ganAnhCoDuPhong(poster, phim);
  }
  if (watchBtn) {
    watchBtn.href = "./watch.html?id=" + encodeURIComponent(phim.id);
  }
  if (infoBtn) {
    infoBtn.href = "./info.html?id=" + encodeURIComponent(phim.id);
  }
}

function layCacDanhMuc(danhSach) {
  const ds = [];
  for (let i = 0; i < danhSach.length; i = i + 1) {
    const cat = danhSach[i].category || "Phim tổng hợp";
    if (ds.indexOf(cat) === -1) {
      ds.push(cat);
    }
  }
  return ds;
}

function layCacTheLoai(danhSach) {
  const ds = ["Tất cả"];
  for (let i = 0; i < danhSach.length; i = i + 1) {
    const genres = danhSach[i].genres;
    if (Array.isArray(genres)) {
      for (let j = 0; j < genres.length; j = j + 1) {
        if (ds.indexOf(genres[j]) === -1) {
          ds.push(genres[j]);
        }
      }
    }
  }
  return ds;
}

function hienThiDanhSachPhim(danhSach, nhanMoTa) {
  const khungChua = document.getElementById("movieCatalogContainer");
  const nhanSoLuong = document.getElementById("movieCountLabel");
  if (!khungChua) {
    return;
  }

  danhSachPhimDangHien = Array.isArray(danhSach) ? danhSach : [];
  khungChua.textContent = "";

  if (nhanSoLuong) {
    if (nhanMoTa && nhanMoTa !== "") {
      nhanSoLuong.textContent = nhanMoTa + " (" + String(danhSachPhimDangHien.length) + " phim)";
    } else {
      nhanSoLuong.textContent = "Đang hiển thị " + String(danhSachPhimDangHien.length) + " phim an toàn (≤ " + String(MAX_ALLOWED_AGE) + " tuổi)";
    }
  }

  if (danhSachPhimDangHien.length === 0) {
    const hopTrong = document.createElement("div");
    hopTrong.className = "empty-state";
    hopTrong.textContent = "Không có phim nào khớp điều kiện lọc hiện tại.";
    khungChua.appendChild(hopTrong);
    return;
  }

  const dangLoc = (nhanMoTa && nhanMoTa !== "");
  if (dangLoc) {
    const luoi = document.createElement("div");
    luoi.className = "movie-grid";
    for (let i = 0; i < danhSachPhimDangHien.length; i = i + 1) {
      luoi.appendChild(taoThePhimChuan(danhSachPhimDangHien[i]));
    }
    khungChua.appendChild(luoi);
    return;
  }

  const cacDanhMuc = layCacDanhMuc(danhSachPhimDangHien);
  for (let i = 0; i < cacDanhMuc.length; i = i + 1) {
    const tenDanhMuc = cacDanhMuc[i];
    const nhomPhim = [];
    for (let j = 0; j < danhSachPhimDangHien.length; j = j + 1) {
      if (danhSachPhimDangHien[j].category === tenDanhMuc) {
        nhomPhim.push(danhSachPhimDangHien[j]);
      }
    }
    if (nhomPhim.length === 0) {
      continue;
    }

    const khoi = document.createElement("div");
    khoi.className = "category-block";

    const tieuDeNhom = document.createElement("div");
    tieuDeNhom.className = "section-heading";
    const h3 = document.createElement("h2");
    h3.textContent = tenDanhMuc;
    const dem = document.createElement("span");
    dem.className = "count-label";
    dem.textContent = String(nhomPhim.length) + " phim";
    tieuDeNhom.appendChild(h3);
    tieuDeNhom.appendChild(dem);

    const luoi = document.createElement("div");
    luoi.className = "movie-grid";
    for (let k = 0; k < nhomPhim.length; k = k + 1) {
      luoi.appendChild(taoThePhimChuan(nhomPhim[k]));
    }

    khoi.appendChild(tieuDeNhom);
    khoi.appendChild(luoi);
    khungChua.appendChild(khoi);
  }
}

function apDungTimKiemVaTheLoai() {
  const oTimKiem = document.getElementById("searchInput");
  const tuKhoa = oTimKiem ? oTimKiem.value.trim().toLowerCase() : "";

  const ketQua = [];
  for (let i = 0; i < danhSachPhimGoc.length; i = i + 1) {
    const phim = danhSachPhimGoc[i];
    const khopTen = tuKhoa === "" || String(phim.title || "").toLowerCase().indexOf(tuKhoa) !== -1;

    let khopTheLoai = theLoaiDangChon === "Tất cả";
    if (!khopTheLoai && Array.isArray(phim.genres)) {
      for (let j = 0; j < phim.genres.length; j = j + 1) {
        if (phim.genres[j] === theLoaiDangChon) {
          khopTheLoai = true;
          break;
        }
      }
    }

    if (khopTen && khopTheLoai) {
      ketQua.push(phim);
    }
  }

  let moTa = "";
  if (theLoaiDangChon !== "Tất cả") {
    moTa = "Thể loại: " + theLoaiDangChon;
  } else if (tuKhoa !== "") {
    moTa = "Kết quả tìm nhanh: \"" + tuKhoa + "\"";
  }
  hienThiDanhSachPhim(ketQua, moTa);
}

function khoiTaoThanhTheLoai() {
  const khung = document.getElementById("genreChips");
  if (!khung) {
    return;
  }
  khung.textContent = "";

  const cacTheLoai = layCacTheLoai(danhSachPhimGoc);
  for (let i = 0; i < cacTheLoai.length; i = i + 1) {
    const tenTL = cacTheLoai[i];
    const nut = document.createElement("button");
    nut.type = "button";
    nut.className = tenTL === theLoaiDangChon ? "chip-btn active" : "chip-btn";
    nut.textContent = tenTL;
    nut.addEventListener("click", function () {
      theLoaiDangChon = tenTL;
      khoiTaoThanhTheLoai();
      apDungTimKiemVaTheLoai();
    });
    khung.appendChild(nut);
  }
}

function taiDanhSachPhim() {
  taiDanhSachPhimChuan(function (danhSach, dangDungDuPhong) {
    danhSachPhimGoc = danhSach;
    if (dangDungDuPhong) {
      hienThongBaoTrangThai("Đang dùng dữ liệu nội bộ (27 phim v2.2)", "fallback");
    } else {
      hienThongBaoTrangThai("", "");
    }
    capNhatHeroNoiBat(danhSachPhimGoc);
    khoiTaoThanhTheLoai();
    hienThiDanhSachPhim(danhSachPhimGoc, "");
  }, function () {
    hienThongBaoTrangThai("Không tải được danh sách phim.", "error");
    hienThiDanhSachPhim([], "");
  });
}

const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", apDungTimKiemVaTheLoai);
}

const clearSearchBtn = document.getElementById("clearSearchBtn");
if (clearSearchBtn) {
  clearSearchBtn.addEventListener("click", function () {
    if (searchInput) {
      searchInput.value = "";
    }
    theLoaiDangChon = "Tất cả";
    khoiTaoThanhTheLoai();
    hienThiDanhSachPhim(danhSachPhimGoc, "");
  });
}

taiDanhSachPhim();
